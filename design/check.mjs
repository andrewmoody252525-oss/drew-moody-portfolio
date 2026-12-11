import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const path = (relative) => new URL(relative, import.meta.url);
const json = (url) => JSON.parse(readFileSync(url, "utf8"));
const stringify = (value) => JSON.stringify(value, null, 2) + "\n";
const source = json(path("tokens.json"));
const tiers = ["primitive", "semantic", "component"];
const [command = "--check", snapshot] = process.argv.slice(2);
const mode = source.modes[0];
const tokenName = /^[a-z]+(?:-[a-z0-9]+)*$/;
const collection = "Portfolio Design Tokens";

function requireDesign(condition, message) {
  if (!condition) throw new Error(message);
}

function cssName(name) {
  return "--ds-" + name.replaceAll("/", "-");
}

function canonicalName(css) {
  const [, tier, rest] = /^--ds-([a-z]+)-(.+)$/.exec(css);
  return tier + "/" + (tier === "semantic" ? rest : rest.replace("-", "/"));
}

function luminance(hex) {
  requireDesign(/^#[0-9a-f]{6}$/i.test(hex), `Contrast requires an opaque six-digit color: ${hex}`);
  const [r, g, b] = hex.slice(1).match(/../g).map((channel) => {
    const value = parseInt(channel, 16) / 255;
    return value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4;
  });
  return .2126 * r + .7152 * g + .0722 * b;
}

function sourceVariables() {
  requireDesign(source.modes.length === 1 && mode === "Default", "The web adapter currently supports one Default mode.");
  const variables = new Map();
  for (const [index, tier] of tiers.entries()) {
    for (const [name, values] of Object.entries(source[tier])) {
      const segments = name.split("/");
      const canonical = `${tier}/${name}`;
      requireDesign(segments.length === (tier === "semantic" ? 1 : 2) && segments.every((part) => tokenName.test(part)) &&
        canonicalName(cssName(canonical)) === canonical, `Token name cannot round-trip: ${canonical}`);
      requireDesign(Object.keys(values).length === 1 && typeof values[mode] === "string", `Missing or extra mode: ${canonical}`);
      const value = values[mode];
      if (index === 0) {
        requireDesign(value.trim() && !/[;{}\r\n]/.test(value), `Invalid CSS value: ${canonical}`);
        const type = /^#[0-9a-f]{6}$/i.test(value) ? "COLOR" : "STRING";
        variables.set(canonical, { name: canonical, type, values: { [mode]: { value } } });
      } else {
        const target = variables.get(value);
        requireDesign(value.startsWith(tiers[index - 1] + "/") && target, `Invalid tier alias: ${canonical} → ${value}`);
        variables.set(canonical, { name: canonical, type: target.type, values: { [mode]: { alias: value } } });
      }
    }
  }
  return variables;
}

const variables = sourceVariables();
function valueOf(name) {
  const entry = variables.get(name)?.values[mode];
  requireDesign(entry, `Unknown token: ${name}`);
  return entry.alias ? valueOf(entry.alias) : entry.value;
}

const contrast = source.contrast.map(([foreground, background]) => {
  const values = [foreground, background].map((name) => luminance(valueOf("semantic/" + name)));
  const ratio = (Math.max(...values) + .05) / (Math.min(...values) + .05);
  requireDesign(ratio >= 4.5, `Text contrast below 4.5:1 for ${foreground} on ${background} (${ratio.toFixed(2)})`);
  return { foreground, background, ratio: ratio.toFixed(2) };
});

const manifest = { generatedFrom: "design/tokens.json", schema: 1, collection, modes: source.modes, variables: [...variables.values()] };
const css = "/* Generated from design/tokens.json. Run npm run design:generate. */\n:root {\n" +
  manifest.variables.map(({ name, values }) => {
    const { alias, value } = values[mode];
    return `  ${cssName(name)}: ${alias ? `var(${cssName(alias)})` : value};\n`;
  }).join("") + "}\n";

const outputs = [
  [path("../src/tokens.generated.css"), css],
  [path("figma-variables.generated.json"), stringify(manifest)],
];

function verifySnapshot(observed) {
  requireDesign(observed.schema === manifest.schema && observed.collection === collection &&
    stringify(observed.modes) === stringify(manifest.modes) && Array.isArray(observed.variables),
  "Figma snapshot probe failed. Check the snapshot schema, collection, and modes before comparing.");
  const found = new Map(observed.variables.map((entry) => [entry.name, entry]));
  requireDesign(found.size === observed.variables.length, "Figma snapshot contains duplicate variable names.");
  const drift = [];
  for (const expected of manifest.variables) {
    const actual = found.get(expected.name);
    if (!actual) drift.push(`Missing in Figma: ${expected.name}`);
    else if (actual.type !== expected.type || stringify(actual.values) !== stringify(expected.values)) {
      drift.push(`Changed in Figma: ${expected.name}: ${JSON.stringify(actual.values)} (code expects ${JSON.stringify(expected.values)})`);
    }
    found.delete(expected.name);
  }
  for (const name of found.keys()) drift.push(`Only in Figma: ${name}`);
  requireDesign(!drift.length, drift.join("\n"));
}

function checkConsumers() {
  const allowed = new Set([...variables.keys()].map(cssName));
  const baseline = json(path("legacy-colors.json"));
  const failures = [];
  let literals = 0;
  const sourceRoot = fileURLToPath(path("../src/"));
  for (const entry of readdirSync(sourceRoot, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile() || !/\.(?:css|tsx?)$/.test(entry.name) || entry.name === "tokens.generated.css") continue;
    const file = join(entry.parentPath, entry.name);
    const relativePath = relative(sourceRoot, file).replaceAll("\\", "/");
    const content = readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    for (const match of content.matchAll(/(--ds-[a-z0-9-]+)(\s*:)?/g)) {
      const [, name, declaration] = match;
      if (declaration || name.startsWith("--ds-primitive-") || !allowed.has(name)) failures.push(`${relativePath}: invalid consumer token ${name}`);
    }
    const seen = {};
    for (const match of content.matchAll(/#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch|hwb|color)\(\s*[-.\d\w% ,/]+\)/gi)) {
      const value = match[0].toLowerCase().replace(/\s+/g, "");
      seen[value] = (seen[value] ?? 0) + 1;
      literals++;
      if (seen[value] > (baseline[relativePath]?.[value] ?? 0)) failures.push(`${relativePath}: new raw color ${value}`);
    }
  }
  requireDesign(!failures.length, failures.join("\n"));
  return literals;
}

try {
  requireDesign(["--write", "--check", "--figma"].includes(command), "Use --write, --check, or --figma <snapshot.json>.");
  if (command === "--write") for (const [target, output] of outputs) writeFileSync(target, output);
  for (const [target, output] of outputs) {
    requireDesign(readFileSync(target, "utf8").replaceAll("\r\n", "\n") === output, `Stale generated file: ${target.pathname}. Run npm run design:generate.`);
  }
  verifySnapshot(json(outputs[1][0]));
  const literals = checkConsumers();
  console.log(`Design checks passed: ${variables.size} tokens × ${source.modes.length} mode, ${literals} grandfathered color literals.`);
  for (const pair of contrast) console.log(`  ${pair.foreground} on ${pair.background}: ${pair.ratio}:1`);
  if (command === "--figma") {
    requireDesign(snapshot, "Provide the normalized read-only Figma snapshot path.");
    verifySnapshot(json(resolve(snapshot)));
    console.log("Snapshot matches code for names, types, aliases, values and modes.");
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
