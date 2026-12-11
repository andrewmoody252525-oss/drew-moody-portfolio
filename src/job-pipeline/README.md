# Job Pipeline case study

Open the portfolio preview at **Work → Job Pipeline** or navigate directly to **/project/job-pipeline**. The case study uses the existing React route shell and navigation. Run `npm run build` to generate the production site and validate the design tokens. Run `node node_modules/typescript/bin/tsc --noEmit` to check the TypeScript source.

- `JobPipelineCase.tsx` contains the page, gallery, workflow inspector, and reusable iteration panel.
- `CaseStudyContent.tsx` renders the editorial sections and placeholders, with the reading estimate calculated from the visible copy at 225 words per minute.
- `content.ts` contains the editable narrative, Full Story and Quick Read section configuration, media references, and workflow graph.
- `job-pipeline.css` scopes the typography, layout, responsive rules, and motion to this case study. Color values come from the portfolio’s design token generator.
- `manifest.json` maps the Figma layers to the implementation and lists the corresponding production assets.
- `public/images/job-pipeline` holds WebP files derived from the original Figma image fills. The four individual phone crops come from the original showcase composite.
- `public/fonts/job-pipeline` holds the four Latin variable fonts and their Open Font License notices.

See the [content report](../../CASE-STUDY-CONTENT-REPORT.md), [layout report](../../CASE-STUDY-LAYOUT-REPORT.md), [design system integration report](../../DESIGN-SYSTEM-INTEGRATION-REPORT.md), and [motion report](../../CASE-STUDY-MOTION-REPORT.md) for current implementation details and verification. The notes below describe the original Figma implementation.

## Visual source and deviations

The linked Figma frame supplies the imagery, typography, color palette, layer positions, and visible copy. The supplied portfolio image confirms section order and provides readable copy for image-based elements. The logos and iteration panels reproduce the Figma viewport crops. Screen content inside product imagery is raster. The portfolio’s running text, flow steps, legend, nodes, and results are selectable. The green annotations are separate overlays and scale with their underlying screenshots.

The Figma layer for the mobile showcase is one raster composite. The desktop view preserves that asset’s composition. Narrow layouts show the source crops in a two-by-two grid. The diagram’s original two-column topology includes a visual break after Job Detail Screen. The inspector identifies the documented transition from Job Detail Screen to Edit on Notes. Figma does not specify the note-validation rule. The experience presents documented application screens as inspectable images and makes the documented notes workflow explorable in the diagram.

Orange accents and green result text were darkened where they carry text. Dark labels on the original blue action shapes improve contrast. At narrow widths, the legend wraps and the workflow scrolls horizontally. The portfolio navigation and the gallery, annotation, and zoom controls add vertical space relative to the source.

## Verification

- Built with Vite and checked with TypeScript. The color-token check includes the case study’s principal text and focus pairs. It measured 6.11:1 for dark text on the blue action nodes, 5.64:1 for orange on the paper surface, and 4.50:1 for green on the results surface.
- Rendered the production build in Edge at 1440, 900, 375, and 320 CSS pixels. Checked page-level overflow and decoded the rendered case-study images at every width. Captured desktop and mobile screenshots and reviewed the section order, image proportions, overlay alignment, and mobile phone layout against the source.
- Exercised Enter to open the gallery, arrow navigation, touch swipe, Escape dismissal, and focus return. Also checked actual-size viewing, side-by-side comparison, flow-step activation, the validation decision’s three incident paths, zoom and horizontal scrolling, annotation selection and hiding, the desktop gallery, and discovery through the Work index. The browser check reported zero JavaScript exceptions.
- Verified that reduced-motion preferences remove media transitions. Live regions announce gallery titles, diagram details, zoom values, and annotation text. A full assistive-technology audit and pixel-difference measurement were outside the completed verification.
