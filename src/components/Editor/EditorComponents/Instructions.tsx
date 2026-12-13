/**
 * Landing-page product overview below the Markdown workspace.
 *
 * Presents preview screenshots first so visitors see the live presentation and grid layout
 * immediately, followed by a single six-card `#features` overview (free open source, no login or
 * tracking, PowerPoint export, PDF export, existing docs + images, and modern diagrams/themes),
 * offline channels (`#run-offline`), companion VS Code extensions (`#vscode-extensions`), six
 * non-competitive FAQs (`#faq`), and author attribution (`#author`). Uses local bundled preview
 * images inside `<picture>` elements so light/dark previews adapt via `prefers-color-scheme`
 * without scripts or external requests across web, offline, and Docker builds. Guide links open in
 * a new tab so exploring docs never clears unsaved Markdown in memory. Offline channels stay
 * separate from companion VS Code extensions because the extensions live in separate repositories
 * and do not export PDF or PowerPoint. FAQ entries mirror the `FAQPage` JSON-LD in `index.html`.
 */
import {
  BookOpen,
  ChevronDown,
  Code2,
  Container,
  Download,
  ExternalLink,
  FileCode2,
  FileDown,
  FileText,
  Globe,
  HardDrive,
  Layers,
  Scale,
  ShieldCheck,
} from 'lucide-react';

const FEATURES = [
  {
    icon: Scale,
    tint: 'bg-blue-50 text-blue-600 dark:bg-blue-950/70 dark:text-blue-400',
    title: 'Free & open source',
    description:
      'Every presentation and export feature is free under the MIT License — no paywalls, watermarks, or usage limits.',
    guideHref: 'guides/mermaid-presentations/',
    guideLabel: 'Presentation guide',
  },
  {
    icon: ShieldCheck,
    tint: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/70 dark:text-emerald-400',
    title: 'No login, no tracking',
    description:
      'Start immediately with no account, cookies, analytics, or uploads. Your Markdown stays on your device.',
    guideHref: 'guides/offline-and-docker/',
    guideLabel: 'Offline & privacy guide',
  },
  {
    icon: FileDown,
    tint: 'bg-violet-50 text-violet-600 dark:bg-violet-950/70 dark:text-violet-400',
    title: 'Export to PowerPoint',
    description:
      'Downloads a PowerPoint (.pptx) deck with editable slide titles and crisp diagrams for PowerPoint, Google Slides, and Keynote.',
    guideHref: 'guides/mermaid-to-powerpoint/',
    guideLabel: 'PowerPoint export guide',
  },
  {
    icon: FileText,
    tint: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400',
    title: 'Save as PDF',
    description:
      'Saves one clean, numbered page per slide directly through your browser so diagrams stay sharp when zoomed or printed.',
    guideHref: 'guides/mermaid-to-pdf/',
    guideLabel: 'PDF export guide',
  },
  {
    icon: FileCode2,
    tint: 'bg-rose-50 text-rose-600 dark:bg-rose-950/70 dark:text-rose-400',
    title: 'Straight from your docs',
    description:
      'Reads existing Markdown files, skips surrounding notes, and mixes screenshots or photos right beside your diagrams.',
    guideHref: 'guides/markdown-to-slides/',
    guideLabel: 'Markdown guide',
  },
  {
    icon: Layers,
    tint: 'bg-amber-50 text-amber-600 dark:bg-amber-950/70 dark:text-amber-400',
    title: 'Modern diagrams & themes',
    description:
      'Supports all Mermaid diagram types, matches your light or dark mode while keeping exports bright, and isolates broken diagrams.',
    guideHref: 'guides/mermaid-12-elk-and-frontmatter/',
    guideLabel: 'Diagram & theme guide',
  },
];

const VSCODE_EXTENSIONS = [
  {
    name: 'Lightweight Markdown Preview',
    marketplaceHref:
      'https://marketplace.visualstudio.com/items?itemName=KunalPathak.lightweight-markdown-preview',
    openVsxHref:
      'https://open-vsx.org/extension/KunalPathak/lightweight-markdown-preview',
    description:
      'Private Markdown preview beside your editor with Mermaid and D2 diagrams, math equations, highlighted code, and an outline sidebar.',
  },
  {
    name: 'Mermaid Slideshow',
    marketplaceHref:
      'https://marketplace.visualstudio.com/items?itemName=KunalPathak.mermaid-slideshow',
    openVsxHref:
      'https://open-vsx.org/extension/KunalPathak/mermaid-slideshow',
    description:
      'Present every Mermaid diagram in a Markdown file directly inside VS Code, keeping surrounding notes out of the way.',
  },
  {
    name: 'Markdown Presentation Tool',
    marketplaceHref:
      'https://marketplace.visualstudio.com/items?itemName=KunalPathak.markdown-presentation-tool',
    openVsxHref:
      'https://open-vsx.org/extension/KunalPathak/markdown-presentation-tool',
    description:
      'Turn marked Markdown sections and Mermaid diagrams into a live presentation beside your editor.',
  },
];

const FAQ_ITEMS = [
  {
    question: 'How do I export Mermaid diagrams to PowerPoint (PPT / PPTX)?',
    answer:
      'Open or paste your Markdown, click Start Presentation, and choose Export PDF / PPTX in the top bar to download a .pptx file. Each slide has an editable title and a crisp diagram on a white background, ready for PowerPoint, Google Slides, or Keynote. Linked web images are included when their website allows downloading them.',
  },
  {
    question: 'How do I export Mermaid diagrams to PDF?',
    answer:
      'Open Export PDF / PPTX in the viewer header and choose Save as PDF (via Print). Your browser opens its print dialog with one numbered landscape page per slide and keeps diagrams sharp at any zoom level. Chrome, Edge, and Firefox produce exact slide-sized pages, while Safari prints onto the paper selected in its dialog.',
  },
  {
    question: 'Does this app upload or store my Markdown?',
    answer:
      'No. Reading your Markdown, rendering diagrams, and creating PDF or PowerPoint files all happen locally in your browser. This app has no login, backend, analytics, tracking, cookies, or browser storage. On the hosted website, Cloudflare and GitHub Pages receive basic connection details (including your IP address) to deliver the page, and external image links in your Markdown are loaded directly by your browser.',
  },
  {
    question: 'What parts of my Markdown file become slides?',
    answer:
      'Each Mermaid code block and each Markdown image becomes its own slide, titled by the heading directly above it. Regular paragraphs, lists, and quoted code examples stay in your document and out of the presentation.',
  },
  {
    question: 'Can I run this app completely offline or behind a firewall?',
    answer:
      'Yes. Download the offline zip package (with ready-to-run launchers for Windows, macOS, and Linux) or run the Docker container locally on your computer. When paired with local images, both options work with zero external internet requests.',
  },
  {
    question: 'Which Mermaid diagram types and themes are supported?',
    answer:
      'This app bundles Mermaid 12 and supports flowcharts, sequence diagrams, architecture, C4, ER, class, state, Gantt, mind maps, timelines, pie charts, git graphs, and more. It follows your computer light or dark mode on screen, always uses clean white backgrounds for exports, and respects custom per-diagram theme or layout settings.',
  },
];

export const Instructions = () => {
  return (
    <div className="mt-16 space-y-20">
      <section id="showcase" aria-labelledby="showcase-heading" className="scroll-mt-20">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wider text-blue-600 uppercase dark:text-blue-400">
            Preview
          </p>
          <h2
            id="showcase-heading"
            className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white"
          >
            Present full-screen or see every slide at once
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Step through slides cleanly with your keyboard, or open the grid view to jump anywhere
            and check diagrams before exporting to PDF or PowerPoint.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <figure className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-1.5 border-b border-slate-200/80 bg-slate-100/80 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-900">
              <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
              <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
              <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
              <span className="ml-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                Full-screen Presentation &amp; Export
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
              Clean full-screen view with keyboard shortcuts, progress bar, and{' '}
              <strong className="whitespace-nowrap font-medium text-slate-900 dark:text-slate-200">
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
                Slide Grid Overview
              </span>
            </div>
            <picture>
              <source media="(prefers-color-scheme: dark)" srcSet="previews/grid-dark.png" />
              <img
                src="previews/grid-light.png"
                alt="Mermaid Slides grid overview displaying six rendered diagram and image slide thumbnails"
                width={1280}
                height={760}
                loading="lazy"
                className="block w-full"
              />
            </picture>
            <figcaption className="border-t border-slate-200/80 px-4 py-3 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:text-slate-400">
              See every slide together so you can jump straight to any diagram or catch syntax
              mistakes early.
            </figcaption>
          </figure>
        </div>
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
            Built for fast, private Mermaid presentations
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Present diagrams straight from your Markdown files, export to PDF or PowerPoint, and
            keep everything on your own device.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <article
                key={feature.title}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/70"
              >
                <div>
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
                </div>
                <div className="mt-4">
                  <a
                    href={feature.guideHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
                  >
                    <span>{feature.guideLabel}</span>
                    <ExternalLink size={12} aria-hidden="true" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section
        id="run-offline"
        aria-labelledby="run-offline-heading"
        className="scroll-mt-20 border-t border-slate-200/90 pt-16 dark:border-slate-800"
      >
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wider text-blue-600 uppercase dark:text-blue-400">
            Run offline
          </p>
          <h2
            id="run-offline-heading"
            className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white"
          >
            Use it offline or on your own machine
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Working on a flight, behind a firewall, or without internet access? Run the exact same
            app privately on your own computer — accessible only to you by default.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
            <div>
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                <HardDrive
                  size={16}
                  className="text-emerald-600 dark:text-emerald-400"
                  aria-hidden="true"
                />
                <h3>Offline download (zip)</h3>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Download a self-contained zip with ready-to-run launchers for Windows, macOS, and
                Linux. Works completely offline with no install required.
              </p>
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
              <a
                href="https://github.com/kanad13/mermaid-slideshow/releases/latest"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:underline dark:text-blue-400"
              >
                <Download size={14} aria-hidden="true" />
                <span>Download offline package</span>
                <ExternalLink size={12} aria-hidden="true" />
              </a>
              <a
                href="guides/offline-and-docker/#option-1-offline-zip-package"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 hover:underline dark:text-slate-400 dark:hover:text-slate-200"
              >
                <BookOpen size={14} aria-hidden="true" />
                <span>Offline zip guide</span>
                <ExternalLink size={12} aria-hidden="true" />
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
                Run the official container locally from GitHub Packages for reproducible setups on
                your machine or inside private team networks.
              </p>
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
              <a
                href="https://github.com/kanad13/mermaid-slideshow/pkgs/container/mermaid-slideshow"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:underline dark:text-blue-400"
              >
                <Container size={14} aria-hidden="true" />
                <span>Docker image</span>
                <ExternalLink size={12} aria-hidden="true" />
              </a>
              <a
                href="guides/offline-and-docker/#option-2-non-root-docker-container"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 hover:underline dark:text-slate-400 dark:hover:text-slate-200"
              >
                <BookOpen size={14} aria-hidden="true" />
                <span>Docker guide</span>
                <ExternalLink size={12} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      <section
        id="vscode-extensions"
        aria-labelledby="vscode-extensions-heading"
        className="scroll-mt-20 border-t border-slate-200/90 pt-16 dark:border-slate-800"
      >
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wider text-blue-600 uppercase dark:text-blue-400">
            VS Code
          </p>
          <h2
            id="vscode-extensions-heading"
            className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white"
          >
            Companion VS Code extensions
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Separate open-source extensions for previewing and presenting Markdown inside VS Code,
            Cursor, and VSCodium. These are editor tools and do not export PDF or PowerPoint.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
          {VSCODE_EXTENSIONS.map((ext) => (
            <article
              key={ext.name}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/70"
            >
              <div>
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                  <Code2
                    size={16}
                    className="shrink-0 text-blue-600 dark:text-blue-400"
                    aria-hidden="true"
                  />
                  <h3>
                    <a
                      href={ext.marketplaceHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-slate-900 transition-colors hover:text-blue-600 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-slate-100 dark:hover:text-blue-400"
                    >
                      {ext.name}
                    </a>
                  </h3>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600 [text-wrap:pretty] dark:text-slate-400">
                  {ext.description}
                </p>
              </div>
              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-100 pt-3.5 text-xs font-medium dark:border-slate-800/80">
                <a
                  href={ext.marketplaceHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${ext.name} on VS Code Marketplace`}
                  className="inline-flex items-center gap-1 text-blue-600 hover:underline dark:text-blue-400"
                >
                  <span>VS Code Marketplace</span>
                  <ExternalLink size={12} aria-hidden="true" />
                </a>
                <a
                  href={ext.openVsxHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${ext.name} on Open VSX`}
                  className="inline-flex items-center gap-1 text-slate-600 hover:text-slate-900 hover:underline dark:text-slate-400 dark:hover:text-slate-200"
                >
                  <span>Open VSX</span>
                  <ExternalLink size={12} aria-hidden="true" />
                </a>
              </div>
            </article>
          ))}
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

      <section
        id="author"
        aria-labelledby="author-heading"
        className="scroll-mt-20 border-t border-slate-200/90 pt-16 dark:border-slate-800"
      >
        <div className="flex flex-col justify-between gap-6 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900/70">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-blue-600 uppercase dark:text-blue-400">
              Author
            </p>
            <h2
              id="author-heading"
              className="mt-1 text-lg font-semibold tracking-tight text-slate-900 dark:text-white"
            >
              Built by Kunal Pathak
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 [text-wrap:pretty] dark:text-slate-400">
              Mermaid Slides is an independent open-source project by Kunal Pathak, a Data &amp; AI
              platform leader writing about data platforms, applied AI, cloud architecture, and
              local-first developer tools.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-x-5 gap-y-2.5 text-sm font-medium sm:flex-col sm:items-end">
            <a
              href="https://www.kunal-pathak.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-blue-600 hover:underline dark:text-blue-400"
            >
              <Globe size={14} aria-hidden="true" />
              <span>kunal-pathak.com</span>
              <ExternalLink size={12} aria-hidden="true" />
            </a>
            <a
              href="https://www.kunal-pathak.com/blog/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-slate-600 hover:text-slate-900 hover:underline dark:text-slate-400 dark:hover:text-slate-200"
            >
              <BookOpen size={14} aria-hidden="true" />
              <span>Technical blog</span>
              <ExternalLink size={12} aria-hidden="true" />
            </a>
            <a
              href="https://www.kunal-pathak.com/blog/mermaid-slides-pdf-powerpoint-mermaid-12/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-slate-600 hover:text-slate-900 hover:underline dark:text-slate-400 dark:hover:text-slate-200"
            >
              <FileText size={14} aria-hidden="true" />
              <span>Project write-up</span>
              <ExternalLink size={12} aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
