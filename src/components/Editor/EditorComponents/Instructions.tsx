/**
 * Landing-page product overview below the Markdown workspace.
 *
 * Uses local bundled preview images inside <picture> elements so light/dark previews adapt via
 * prefers-color-scheme without scripts or external requests across web, offline, and Docker builds.
 * FAQ entries mirror the FAQPage JSON-LD in index.html.
 */
import {
  ChevronDown,
  Code2,
  Container,
  Download,
  FileDown,
  FileText,
  Globe,
  HardDrive,
  Layers,
  MoonStar,
  Presentation,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Load your Markdown',
    description:
      'Choose a .md file, drop it onto the editor, or paste text. Each fenced mermaid block and image becomes one slide, titled by its nearest heading.',
  },
  {
    step: '02',
    title: 'Present full-screen',
    description:
      'Move with arrow keys, Home, End, and ESC. Open the grid to jump between slides, toggle titles, or auto-hide the header while presenting.',
  },
  {
    step: '03',
    title: 'Export PDF or PowerPoint',
    description:
      'Open Export PDF / PPTX in the viewer header for numbered 16:9 vector PDFs or editable-title .pptx files.',
  },
];

const CAPABILITIES = [
  {
    icon: Layers,
    tint: 'bg-blue-50 text-blue-600 dark:bg-blue-950/70 dark:text-blue-400',
    title: 'Mermaid 12 with ELK layout',
    description:
      'Renders flowcharts, sequence, ER, class, state, Gantt, pie, and gitGraph diagrams, and keeps per-diagram YAML frontmatter settings.',
  },
  {
    icon: FileText,
    tint: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400',
    title: '16:9 vector PDF export',
    description:
      'Prints numbered widescreen pages from your browser with vector diagrams and selectable text in Chrome and Edge.',
  },
  {
    icon: FileDown,
    tint: 'bg-violet-50 text-violet-600 dark:bg-violet-950/70 dark:text-violet-400',
    title: 'Editable PowerPoint (.pptx)',
    description:
      'Builds .pptx files locally with editable slide titles and high-DPI diagram images on white slides.',
  },
  {
    icon: ShieldCheck,
    tint: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/70 dark:text-emerald-400',
    title: 'Local processing',
    description:
      'Runs without a backend, accounts, analytics, tracking, cookies, or browser storage. Your Markdown stays on your device.',
  },
  {
    icon: MoonStar,
    tint: 'bg-amber-50 text-amber-600 dark:bg-amber-950/70 dark:text-amber-400',
    title: 'OS light and dark themes',
    description:
      'Matches your OS color scheme automatically while keeping PDF and PowerPoint exports in light mode.',
  },
  {
    icon: ShieldAlert,
    tint: 'bg-rose-50 text-rose-600 dark:bg-rose-950/70 dark:text-rose-400',
    title: 'Isolated slide errors',
    description:
      'Runs Mermaid in strict security mode and shows syntax or image failures on their own card so the rest of the deck still works.',
  },
];

const VSCODE_TOOLS = [
  {
    href: 'https://marketplace.visualstudio.com/items?itemName=KunalPathak.mermaid-slideshow',
    label: 'Mermaid Slideshow',
    description: 'Present Mermaid diagrams from Markdown files inside VS Code.',
  },
  {
    href: 'https://marketplace.visualstudio.com/items?itemName=KunalPathak.markdown-presentation-tool',
    label: 'Markdown Presentation Tool',
    description: 'Turn Markdown documents into slide presentations inside VS Code.',
  },
];

const FAQ_ITEMS = [
  {
    question: 'Does Mermaid Slides upload or store my Markdown?',
    answer:
      'No. Markdown parsing, Mermaid rendering, and PDF or PowerPoint exports run locally in your browser. Mermaid Slides has no backend, accounts, analytics, tracking, cookies, or browser storage. On the hosted web app, Cloudflare and GitHub Pages receive standard page-request metadata (including your IP address), and remote image URLs in your Markdown are requested directly by your browser.',
  },
  {
    question: 'What Markdown syntax becomes a slide?',
    answer:
      'Each fenced mermaid block (backticks or tildes) becomes a diagram slide, and each Markdown image becomes an image slide. The nearest preceding heading becomes the slide title, while prose and blocks quoted inside other fenced code blocks stay untouched.',
  },
  {
    question: 'What is the difference between PDF and PowerPoint (.pptx) export?',
    answer:
      'PDF export opens the browser print dialog with one numbered 16:9 landscape page per slide and keeps diagrams as vectors with selectable text in Chrome and Edge (use Chrome, Edge, or Firefox for exact 16:9 sizing; Safari prints onto the paper selected in its dialog). PowerPoint export builds a .pptx file locally with editable slide titles and high-DPI diagram images.',
  },
  {
    question: 'How do dark mode and exports work together?',
    answer:
      'Mermaid Slides follows your operating system light or dark theme automatically without a manual switch or browser storage. PDF and PowerPoint exports always use white slide backgrounds and Mermaid light colors so printed and shared decks stay readable.',
  },
  {
    question: 'Can I use Mermaid Slides completely offline or behind a firewall?',
    answer:
      'Yes. Download the offline package zip (with Windows, macOS, and Linux launchers bound to 127.0.0.1) or run the GitHub Packages Docker container locally. Using local or bundled images in those modes avoids all external network requests.',
  },
  {
    question: 'Which Mermaid diagram types and versions are supported?',
    answer:
      'Mermaid Slides bundles Mermaid 12 with ELK layout support, covering flowcharts, sequence, ER, class, state, Gantt, pie, gitGraph, and other diagram types in Mermaid 12. Any theme or layout set in a diagram YAML frontmatter block takes precedence.',
  },
];

const DOCKER_COMMAND =
  'docker run --rm -p 127.0.0.1:3000:3000 ghcr.io/kanad13/mermaid-slideshow:latest';

export const Instructions = () => {
  return (
    <div className="mt-20 space-y-20">
      <section id="showcase" aria-labelledby="showcase-heading" className="scroll-mt-20">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wider text-blue-600 uppercase dark:text-blue-400">
            Preview
          </p>
          <h2
            id="showcase-heading"
            className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white"
          >
            What your Markdown becomes
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Keep diagrams and images in your Markdown files. Mermaid Slides extracts each one into a
            slide you can present or export.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <figure className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-1.5 border-b border-slate-200/80 bg-slate-100/80 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-900">
              <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
              <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
              <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
              <span className="ml-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                Full-screen Viewer &amp; Export
              </span>
            </div>
            <picture>
              <source media="(prefers-color-scheme: dark)" srcSet="previews/viewer-dark.png" />
              <img
                src="previews/viewer-light.png"
                alt="Mermaid Slides full-screen viewer displaying a Mermaid flowchart slide with progress bar and Export PDF / PPTX controls"
                width={1280}
                height={760}
                loading="lazy"
                className="block w-full"
              />
            </picture>
            <figcaption className="border-t border-slate-200/80 px-4 py-3 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:text-slate-400">
              Full-screen slide view with keyboard navigation, progress bar, and{' '}
              <strong className="font-medium text-slate-900 dark:text-slate-200">
                Export PDF / PPTX
              </strong>
              .
            </figcaption>
          </figure>

          <figure className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-1.5 border-b border-slate-200/80 bg-slate-100/80 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-900">
              <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
              <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
              <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
              <span className="ml-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                Thumbnail Grid Overview
              </span>
            </div>
            <picture>
              <source media="(prefers-color-scheme: dark)" srcSet="previews/grid-dark.png" />
              <img
                src="previews/grid-light.png"
                alt="Mermaid Slides grid overview displaying nine rendered diagram and image slide thumbnails"
                width={1280}
                height={760}
                loading="lazy"
                className="block w-full"
              />
            </picture>
            <figcaption className="border-t border-slate-200/80 px-4 py-3 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:text-slate-400">
              Thumbnail grid showing all slides at once so you can jump to any slide or catch
              syntax errors.
            </figcaption>
          </figure>
        </div>
      </section>

      <section
        id="how-it-works"
        aria-labelledby="how-it-works-heading"
        className="scroll-mt-20 border-t border-slate-200/90 pt-16 dark:border-slate-800"
      >
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wider text-blue-600 uppercase dark:text-blue-400">
            How it works
          </p>
          <h2
            id="how-it-works-heading"
            className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white"
          >
            Three steps from Markdown to slides
          </h2>
        </div>

        <ol className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
          {WORKFLOW_STEPS.map((item) => (
            <li
              key={item.step}
              className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/70"
            >
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-blue-50 font-mono text-xs font-semibold text-blue-700 dark:bg-blue-950/70 dark:text-blue-300">
                {item.step}
              </span>
              <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-slate-100">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 [text-wrap:pretty] dark:text-slate-400">
                {item.description}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section
        id="features"
        aria-labelledby="features-heading"
        className="scroll-mt-20 border-t border-slate-200/90 pt-16 dark:border-slate-800"
      >
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wider text-blue-600 uppercase dark:text-blue-400">
            Features
          </p>
          <h2
            id="features-heading"
            className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white"
          >
            What Mermaid Slides supports
          </h2>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {CAPABILITIES.map((feature) => {
            const Icon = feature.icon;
            return (
              <article
                key={feature.title}
                className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/70"
              >
                <div
                  aria-hidden="true"
                  className={`inline-flex h-9 w-9 items-center justify-center rounded-lg ${feature.tint}`}
                >
                  <Icon size={18} />
                </div>
                <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-slate-100">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 [text-wrap:pretty] dark:text-slate-400">
                  {feature.description}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      <section
        id="run-locally"
        aria-labelledby="run-locally-heading"
        className="scroll-mt-20 border-t border-slate-200/90 pt-16 dark:border-slate-800"
      >
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wider text-blue-600 uppercase dark:text-blue-400">
            Run locally
          </p>
          <h2
            id="run-locally-heading"
            className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white"
          >
            Web, offline zip, Docker, or VS Code
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Every channel serves the same static app. Use the offline zip or Docker image to avoid
            external hosting requests.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
            <div>
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                <Globe size={16} className="text-blue-600 dark:text-blue-400" aria-hidden="true" />
                <h3>Web app</h3>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Open this page in current Chrome, Edge, Firefox, or Safari. Paste or drop a file
                above to start.
              </p>
            </div>
            <div className="mt-5">
              <a
                href="#top"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:underline dark:text-blue-400"
              >
                <Presentation size={14} aria-hidden="true" />
                <span>Jump to workspace</span>
              </a>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
            <div>
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                <HardDrive
                  size={16}
                  className="text-emerald-600 dark:text-emerald-400"
                  aria-hidden="true"
                />
                <h3>Offline package</h3>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Download the release zip with Python, Node.js, shell, and Windows launchers
                listening on <code className="font-mono text-xs">127.0.0.1</code>.
              </p>
            </div>
            <div className="mt-5">
              <a
                href="https://github.com/kanad13/mermaid-slideshow/releases/latest"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:underline dark:text-blue-400"
              >
                <Download size={14} aria-hidden="true" />
                <span>Download offline package</span>
              </a>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
            <div>
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                <Container
                  size={16}
                  className="text-indigo-600 dark:text-indigo-400"
                  aria-hidden="true"
                />
                <h3>Docker container</h3>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Run the non-root image from GitHub Packages on{' '}
                <code className="font-mono text-xs">127.0.0.1</code>:
              </p>
              <pre className="mt-3 whitespace-pre-wrap break-all rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] leading-relaxed text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
                <code className="select-all">{DOCKER_COMMAND}</code>
              </pre>
            </div>
            <div className="mt-4">
              <a
                href="https://github.com/kanad13/mermaid-slideshow/pkgs/container/mermaid-slideshow"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:underline dark:text-blue-400"
              >
                <Container size={14} aria-hidden="true" />
                <span>Docker image</span>
              </a>
            </div>
          </div>
        </div>

        <div className="mt-5 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
            <Code2 size={15} aria-hidden="true" />
            <span>Related VS Code extensions</span>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 md:divide-x md:divide-slate-200 dark:md:divide-slate-800">
            {VSCODE_TOOLS.map((tool, index) => (
              <div key={tool.href} className={index > 0 ? 'md:pl-6' : ''}>
                <a
                  href={tool.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-semibold text-blue-600 hover:underline dark:text-blue-400"
                >
                  {tool.label}
                </a>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  {tool.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        id="faq"
        aria-labelledby="faq-heading"
        className="scroll-mt-20 border-t border-slate-200/90 pt-16 dark:border-slate-800"
      >
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wider text-blue-600 uppercase dark:text-blue-400">
            FAQ
          </p>
          <h2
            id="faq-heading"
            className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white"
          >
            Frequently asked questions
          </h2>
        </div>

        <div className="mt-8 divide-y divide-slate-200/90 overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900/70">
          {FAQ_ITEMS.map((item) => (
            <details key={item.question} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-4 text-left text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500 dark:text-slate-100 dark:hover:bg-slate-800/50 [&::-webkit-details-marker]:hidden">
                <span>{item.question}</span>
                <ChevronDown
                  size={16}
                  aria-hidden="true"
                  className="shrink-0 text-slate-400 transition-transform group-open:rotate-180"
                />
              </summary>
              <p className="px-6 pb-5 text-sm leading-relaxed text-slate-600 [text-wrap:pretty] dark:text-slate-400">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
};
