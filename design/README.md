# Portfolio design system

The codebase owns the shipped design. Edit [tokens.json](tokens.json) to change shared values. The generated CSS is loaded once at the app entry point. [motion.css](../src/motion.css) owns the reusable effects and consumes the same tokens. Portfolio previews, future routes, and Figma handoffs should start from this system.

| Artifact | Owner | Workflow |
|---|---|---|
| Tokens and variables | Code | Edit the canonical source and regenerate CSS and the Figma exchange manifest. Compare a read-only Figma snapshot against that manifest. |
| Component API | Code | Review React props before mirroring them as Figma properties. |
| Shipped variants | Code | Implement and review the supported states in code. Mirror those states in Figma when mapped. |
| Content | Code | Use route copy and project data as the source for design references. |
| Shipped layouts | Code | Review the running routes and update Figma reference frames after approval. |

## Change and review

1. Reuse an existing intent token where it fits. Add a token to the shared system when three real consumers need the same decision. Keep one-off exhibit styles scoped to the exhibit.
2. Submit the proposed source change with the affected pages, states, and screenshots. Drew Moody or the delegated portfolio maintainer approves the change. Direct Figma edits are proposals until incorporated into the code source. If both sides changed, compare the edits and approve one code change before updating the mirror.
3. Run `npm run design:generate` and review both generated diffs. Run `npm run build`. The build rejects stale outputs, direct primitive usage, shared token overrides in consumers, unknown shared tokens, increases in tracked raw colors, and registered text pairings below 4.5:1.
4. Record the scope and migration in the change description. Version token changes in the source. Use a patch for corrections, a minor version for additive tokens, and a major version for removals, renames, or changed meanings. For example, announce a replacement token in 1.1, preserve the old name until a stated date, migrate its consumers, then remove it in 2.0.

The initial baseline is 60 tokens, one Default mode, six checked text pairs, and 155 existing raw color literals. The literal guard tracks hex and common functional color formats by file and value. Keep the baseline flat or shrinking. It does not judge composition, copy, or visual parity, so review previews when a change affects them.

## Names and tiers

Names have the form `primitive/group/name`, `semantic/intent`, or `component/scope/role`. The first segment records the tier. Figma uses the canonical slash name. CSS prefixes it with `--ds-` and changes slashes to hyphens. Primitive groups and component scopes are single words, making the reverse transform deterministic.

Primitive values may change with a brand revision. Semantic aliases name the intended use. Component aliases connect reusable roles to semantic tokens. Shared CSS and React consume the semantic or component tiers. There is one shipped mode. The current web generator rejects additional modes until the application defines how to select them.

## Figma handoff and drift review

The generated [exchange manifest](figma-variables.generated.json) records collection, mode, variable names, types, aliases, and values. It is a normalized handoff format. Opaque hex colors use COLOR. CSS dimensions, formulas, timing, and font stacks use STRING and need a mapping decision before binding to native properties.

The Figma Design file is pending. The Figma Make scaffold contains no Design file key or variable collection reference. There is no verified live mirror, component parity claim, or scheduled Figma job yet.

Once the file is identified, probe one known variable collection and one component set read-only. Record the observed fields, modes, and properties. Stop if the shape differs from the adapter assumptions. Normalize Figma IDs to canonical names, review the diff with the maintainer before applying updates, and re-read after any write. Compare each component’s actual Figma variants to its code contract as a separate check. Initial mapping candidates are primary navigation (default/current and collapsed/expanded), project cards (project data and link states), and the shared button link (primary/secondary). All are pending Figma inventory.

After setup, the portfolio maintainer should compare a fresh read-only snapshot on each design change and weekly until a scheduled check exists. Use `npm run design:figma-check -- path/to/snapshot.json`. The file must use the exchange manifest shape. A locally generated manifest is useful for verifying serialization, but a fresh read from the target Figma file is required to verify live parity.
