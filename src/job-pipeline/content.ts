export const images = {
  capture: ["Capture Job", "Phone showing the Capture Job input and available capture methods", 320, 650],
  jobs: ["Jobs list", "Phone showing job cards with application status badges", 302, 620],
  expanded: ["Expanded job card", "Phone showing salary, location, and View Details in an expanded job card", 300, 620],
  detail: ["Job detail", "Phone showing the Junior Product Designer application and its timeline", 300, 620],
  desktop: ["Desktop showcase", "Laptop displaying the Junior Product Designer job detail and Notes section", 1537, 1023],
  "comparison-wireframe": ["Wireframe", "Mobile Capture Job wireframe with vertically stacked placeholder cards", 406, 852],
  "comparison-one": ["Iteration 1", "Mobile Capture Job screen with branded cards for each input method", 406, 854],
  "comparison-two": ["Iteration 2", "Mobile Capture Job screen with a primary input above secondary methods", 406, 853],
  wireframe: ["Wireframe", "Desktop Capture Job wireframe with a two-by-two grid of placeholder cards", 853, 457],
  "iteration-one": ["Iteration 1", "Capture Job with four equally prominent method cards", 1742, 922],
  "iteration-two": ["Iteration 2", "Capture Job with a large primary input and a grid of six secondary methods", 1358, 1570],
} as const;

export type ImageId = keyof typeof images;
export const mobileImages = ["capture", "jobs", "expanded", "detail"] as const;
export const comparisonImages = ["comparison-wireframe", "comparison-one", "comparison-two"] as const;
export const imagePath = (id: ImageId) => `/images/job-pipeline/${id}.webp`;

type FlowNode = {
  id: string;
  label: string;
  kind: "terminal" | "screen" | "action" | "decision" | "error";
  x: number;
  y: number;
  width: number;
  height: number;
  step?: number;
  description: string;
};

export const nodes: FlowNode[] = [
  { id: "start", label: "Start", kind: "terminal", x: 99, y: 33, width: 44, height: 44, description: "Begin the journey to update job notes." },
  { id: "landing", label: "Landing Page", kind: "screen", x: 99, y: 135, width: 143, height: 82, step: 1, description: "The user lands on the home dashboard." },
  { id: "navigate", label: "Navigate to Jobs List", kind: "action", x: 99, y: 267, width: 173, height: 54, description: "Open Jobs from the navigation menu." },
  { id: "list", label: "Jobs List Page", kind: "screen", x: 99, y: 389, width: 143, height: 82, step: 2, description: "The Jobs List shows the cards available to expand." },
  { id: "caret", label: "Click Dropdown Caret", kind: "action", x: 99, y: 520, width: 165, height: 54, description: "Expand the selected job using its dropdown caret." },
  { id: "expanded", label: "Expanded Job Card", kind: "screen", x: 99, y: 643, width: 143, height: 82, step: 3, description: "The expanded card shows additional job information and the detail action." },
  { id: "view", label: "Click “View Detail”", kind: "action", x: 99, y: 774, width: 141, height: 54, description: "Open the full job information." },
  { id: "detail", label: "Job Detail Screen", kind: "screen", x: 99, y: 896, width: 143, height: 82, step: 4, description: "The job detail screen contains the Notes card." },
  { id: "edit", label: "Click Edit on Notes", kind: "action", x: 300, y: 135, width: 125, height: 54, step: 5, description: "Choose Edit on the Notes card." },
  { id: "edit-mode", label: "Notes Edit Mode", kind: "screen", x: 300, y: 267, width: 147, height: 82, step: 6, description: "The note is available to edit." },
  { id: "modify", label: "Modify Note Content", kind: "action", x: 300, y: 389, width: 128, height: 54, description: "Add or edit the note text." },
  { id: "save", label: "Click “Save”", kind: "action", x: 300, y: 528, width: 128, height: 54, step: 7, description: "Submit the updated note for validation." },
  { id: "valid", label: "Notes Valid?", kind: "decision", x: 300, y: 643, width: 95, height: 76, description: "Valid notes lead to confirmation. Invalid notes show an error. The design does not specify the validation rules." },
  { id: "error", label: "Show Error Message", kind: "error", x: 477, y: 643, width: 146, height: 82, description: "Show an error and return to Notes Edit Mode." },
  { id: "success", label: "Success Confirmation", kind: "screen", x: 300, y: 783, width: 147, height: 84, step: 8, description: "Confirm that the note was updated." },
  { id: "end", label: "End", kind: "terminal", x: 300, y: 900, width: 44, height: 44, description: "Finish the notes update journey." },
];

export const edges = [
  ["start", "landing", "M99 33V135"], ["landing", "navigate", "M99 135V267"],
  ["navigate", "list", "M99 267V389"], ["list", "caret", "M99 389V520"],
  ["caret", "expanded", "M99 520V643"], ["expanded", "view", "M99 643V774"],
  ["view", "detail", "M99 774V896"], ["detail", "edit", ""],
  ["edit", "edit-mode", "M300 135V267"], ["edit-mode", "modify", "M300 267V389"],
  ["modify", "save", "M300 389V528"], ["save", "valid", "M300 528V643"],
  ["valid", "error", "M300 643H477"], ["error", "edit-mode", "M477 643V267H300"],
  ["valid", "success", "M300 643V783"], ["success", "end", "M300 783V900"],
] as const;
export type EditorialText = string | { placeholder: string };
const missing = (placeholder: string) => ({ placeholder });

export const sections = {
  overview: { title: "Overview", tldr: true },
  challenge: { title: "Challenge", tldr: true },
  "early-feedback": { title: "Early Feedback", tldr: true },
  impact: { title: "Impact", tldr: true },
  "feature-mapping": { title: "Feature Mapping", tldr: false },
  "design-process": { title: "Design Process", tldr: false },
  "design-iterations": { title: "Design Iterations", tldr: false },
  interactions: { title: "Polishing Interactions", tldr: false },
  branding: { title: "Visual Identity & Design System", tldr: true },
  feedback: { title: "Feedback and Next Steps", tldr: true },
  "related-projects": { title: "More of My Work", tldr: false },
} as const;

export type SectionId = keyof typeof sections;
export type CaseStudyMode = "full" | "tldr";
const conciseTitles: Partial<Record<SectionId, string>> = {
  challenge: "Key design decision",
  branding: "Design System",
};
export const sectionTitle = (id: SectionId, mode: CaseStudyMode) =>
  mode === "tldr" ? conciseTitles[id] ?? sections[id].title : sections[id].title;
export const visibleSections = (mode: CaseStudyMode) =>
  (Object.keys(sections) as SectionId[]).filter(id => mode === "tldr" ? sections[id].tldr : id !== "early-feedback");

export const overview = {
  prototypeUrl: "https://job-pipeline-v-02-drew-moody.replit.app/",
  title: "Job Pipeline",
  subtitle: "Your job hunt. Organized.",
  intro: "I built Job Pipeline to organize my own job search and to help other professionals. It brings job opportunities, application statuses, and notes into one place and uses AI to help capture job information.",
  capture: "Paste a job description or URL, or upload a file to get started.",
  logo: "/images/job-pipeline/logo.webp",
  mobile: "/images/job-pipeline/mobile.webp",
  desktop: "desktop" as const,
  metadata: [
    ["Role", "Product Designer"],
    ["Project type", "Independent project"],
    ["Timeline", "March–June 2026"],
    ["Scope", "Product design, interaction design, and AI-assisted job capture"],
    ["Tools", "Figma, Figma Make, Claude, Codex, Replit, Google Gemini, and 21st.dev"],
    ["Team", "Solo project"],
  ] satisfies [string, EditorialText][],
};

export const challenge = {
  problem: "67% of active job seekers have paused their job search for at least one week due to feeling overwhelmed (Berndt).",
  opportunityEvidence: "Research demonstrates that job seekers who develop a structured job search plan receive 30% more job offers without increasing the time spent searching (Abel et al. 284).",
  opportunity: "How might we help job seekers feel less overwhelmed by keeping their applications organized, seeing where they get stuck, and following through on next steps?",
  painPoints: [
    {
      title: "High cognitive load",
      metric: "Mental effort rating",
      copy: "Keeping track of opportunities, application statuses, and notes across multiple places can make the job search feel difficult to manage.",
      quote: "“There’s a lot of information here. Sometimes I just wanna see the important stuff without having to read through everything.”",
    },
    {
      title: "Low AI feature discoverability",
      metric: "Unprompted feature discovery rate",
      copy: "Users did not immediately recognize that the product offered AI-assisted job capture when they arrived on the landing page. The original design lacked clear visual cues communicating this functionality.",
      quote: "“When I first opened the app, I had no idea it used AI. I thought it was just a regular job tracker.”",
    },
  ],
};

export type VerifiedValue = {
  number: number;
  final: string;
  decimals?: number;
  prefix?: string;
  suffix?: string;
};

export type MetricValue = EditorialText | VerifiedValue;

export type ProductRecording = {
  source: string;
  label: string;
  captions?: string;
  description?: string;
};

export const impact = {
  heading: "Redesign and early user-reported impact",
  response: "I simplified the capture interface, made AI features more visible, and improved interaction feedback.",
  observations: [
    {
      title: "Greater perceived self-efficacy",
      metric: "Job-search confidence rating",
      copy: "Users reported feeling more confident in their job search process.",
      quote: "“I just feel like I’d have a little more control over my job search if I had something like this.”",
    },
    {
      title: "Lower perceived task difficulty",
      metric: "Single Ease Question score",
      copy: "Users reported less friction in the job capture flow, with clearer input fields and next steps.",
      quote: "“It’s much easier to know what to do next.”",
    },
    {
      title: "Clearer mental model of AI assistance",
      metric: "AI purpose comprehension rate",
      copy: "Users could recognize where AI was being used and better understand its role in extracting job information.",
      quote: "“I read the part about pasting text for AI extraction, and I was like, okay, so I don’t actually have to fill all this stuff out myself.”",
    },
  ],
  researchStatus: "Findings reflect informal user feedback. Formal usability testing will assess capture time, task completion, AI comprehension, and job search confidence.",
};

export const featureMap = {
  diagram: {
    src: "/images/job-pipeline/feature-map.svg",
    alt: "Job Pipeline feature map with four branches: Capture, Organize, Inspect, and Manage.",
  },
};

export const designProcess = {
  exhibit: {
    title: "Iterative Design Process",
    intro: "From initial concepts to a clearer, more consistent job capture experience.",
    stages: [
      ["Low-Fidelity Wireframing", "Explore interface structure and capture methods."],
      ["High-Fidelity Prototyping", "Develop the first visual interface and capture flow."],
      ["Formative Usability Evaluation", "Identify friction through informal user feedback."],
      ["Iterative Design Refinement", "Improve hierarchy, AI discoverability and interaction feedback."],
      ["Design System Integration", "Standardize reusable components, styles and interaction states."],
    ],
    method: "Feedback-informed iteration based on informal evaluation.",
  },
  intro: "This workflow follows a job seeker from the dashboard to an existing opportunity, where they can update its notes.",
  progression: "The mobile designs progress from stacked wireframe cards to branded capture options and then to a primary input with secondary options below it.",
  steps: [
    "Land on the home dashboard.",
    "Open the Jobs List from the navigation menu.",
    "Expand a job card with its dropdown caret.",
    "Open the full job information with View Detail.",
    "Choose Edit in the Notes section.",
    "Add or edit the note text.",
    "Save the updated note.",
    "Receive confirmation that the note was updated.",
  ],
};

export const iterations = [
  {
    id: "wireframe",
    title: "Wireframe: Exploring multiple capture methods",
    objective: "Explore how different ways of adding a job could fit on one screen.",
    decision: "Give each capture method its own card in a flexible grid.",
    patterns: "Selection Cards / Multi-Entry Input Grid",
  },
  {
    id: "iteration-one",
    title: "Iteration 01: Introducing visual hierarchy",
    objective: "Make the available capture methods easier to scan.",
    friction: "Users were unclear about where to enter job information and where AI assistance began.",
    decision: "Use heavier type for headings and brand colors to differentiate the method cards.",
  },
  {
    id: "iteration-two",
    title: "Iteration 02: Establishing a clear starting point",
    objective: "Make the first action clear while keeping other ways to capture a job available.",
    friction: "The previous layout lacked a clear hierarchy because it gave the capture methods similar prominence.",
    decision: "Put one primary input first and group secondary methods below it.",
    patterns: "Primary Input Field, Progressive Disclosure, and Multi-Method Input Grid",
    outcome: "Reported observations included less hesitation at the primary input and a clearer understanding of how to start.",
  },
] as const;

type InteractionDemo = {
  title: string;
  trigger: string;
  response: string;
  benefit?: string;
  feedback?: string;
  accessibility?: EditorialText;
  recording?: ProductRecording;
  poster?: string;
  videoPlaceholder: ReturnType<typeof missing>;
};

const interactionVideo = missing("Insert product interaction screen recording");
export const interactions: InteractionDemo[] = [
  {
    title: "Expanding a job card",
    trigger: "Select the dropdown caret.",
    response: "The card reveals more job information.",
    benefit: "Stay in the Jobs list.",
    recording: { source: "/videos/job-pipeline/expanding-job-card.mp4", label: "Expanding and collapsing a job card" },
    poster: "/images/job-pipeline/expanding-job-card-poster.webp",
    videoPlaceholder: interactionVideo,
  },
  {
    title: "Opening job details and saving notes",
    trigger: "Select View Job Details on an expanded card, then choose Edit in the Notes area.",
    response: "The Edit Notes dialog lets you update the note and save it.",
    benefit: "Keep notes with the opportunity they refer to.",
    recording: { source: "/videos/job-pipeline/saving-job-notes.mp4", label: "Opening job details, editing a note, and saving it" },
    poster: "/images/job-pipeline/saving-job-notes-poster.webp",
    videoPlaceholder: interactionVideo,
  },
];

export const branding = {
  componentLibrary: missing("Insert component library for input fields, buttons, job cards, and status indicators"),
};

export const feedback = {
  userFeedback: "Informal feedback identified opportunities to refine page transitions and improve the dashboard’s visual polish.",
  limitations: "Limited API and MCP integrations restrict access to external websites.",
  nextSteps: [
    "Refine dashboard UI and motion design.",
    "Introduce job search metrics and data visualizations.",
    "Add contextual follow-up reminders.",
    "Conduct formal usability testing.",
  ],
  lessons: [
    "Visual hierarchy helps users identify primary actions.",
    "Familiar design patterns improve AI feature discoverability.",
    "Consistent interactions create a more cohesive user experience.",
  ],
};

export const relatedProjectSlugs = ["technician-handoff", "governance-alive", "etheridge-law"] as const;
