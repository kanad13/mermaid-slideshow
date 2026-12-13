/**
 * Landing-page product overview below the Markdown workspace.
 *
 * Opens with a unified four-pillar `#why-mermaid-slides` summary (MIT open source, local-first
 * privacy, zero-setup Markdown workflow, and multi-channel deployment) before preview screenshots,
 * workflow steps, detailed capability cards, offline channels, companion VS Code extensions, FAQ,
 * and author attribution. Uses local bundled preview images inside `<picture>` elements so
 * light/dark previews adapt via `prefers-color-scheme` without scripts or external requests across
 * web, offline, and Docker builds. Guide links open in a new tab so exploring docs never clears
 * unsaved Markdown in memory. Offline channels (`#run-offline`) stay separate from companion VS
 * Code extensions (`#vscode-extensions`) because the extensions live in separate repositories and
 * do not export PDF or PowerPoint. FAQ entries mirror the `FAQPage` JSON-LD in `index.html`.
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
  Image as ImageIcon,
  Layers,
  Scale,
  ShieldCheck,
  Zap,
} from 'lucide-react';

const CORE_PILLARS = [
  {
    icon: Scale,
    tint: 'bg-blue-50 text-blue-600 dark:bg-blue-950/70 dark:text-blue-400',
    title: 'Free & MIT open source',
    description:
      'Every presentation and export feature is free with no paywalls, seat limits, watermarks, or vendor lock-in.',
  },
  {
    icon: ShieldCheck,
    tint: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/70 dark:text-emerald-400',
    title: 'Private by architecture',
    description:
      'No backend, accounts, analytics, tracking, cookies, or browser storage. Your Markdown stays on your device.',
  },
  {
    icon: Zap,
    tint: 'bg-amber-50 text-amber-600 dark:bg-amber-950/70 dark:text-amber-400',
    title: 'Zero-setup workflow',
    description:
      'Load any Markdown file straight into a full-screen presentation or export 16:9 vector PDF and PowerPoint (.pptx) with no build step.',
  },
  {
    icon: Globe,
    tint: 'bg-violet-50 text-violet-600 dark:bg-violet-950/70 dark:text-violet-400',
    title: 'Multiple ways to deploy',
    description:
      'Use the hosted web app, run the offline zip or non-root Docker image locally on 127.0.0.1, or pair with companion VS Code extensions.',
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Load your Markdown',
    description:
      'Choose a .md file, drop it onto the editor, or paste text. Each fenced Mermaid block and Markdown image becomes one slide, titled by its nearest preceding heading.',
  },
  {
    step: '02',
    title: 'Present full-screen',
    description:
      'Move with arrow keys, Home, End, and ESC. Open the thumbnail grid to jump between slides, toggle titles, or auto-hide the header while presenting.',
  },
  {
    step: '03',
    title: 'Export to PDF or PowerPoint',
    description:
      'Open Export PDF / PPTX in the viewer header for numbered 16:9 vector PDFs or PowerPoint (.pptx) decks ready for PowerPoint, Google Slides, and Keynote.',
  },
];

const CAPABILITIES = [
  {
    icon: FileDown,
    tint: 'bg-violet-50 text-violet-600 dark:bg-violet-950/70 dark:text-violet-400',
    title: 'Mermaid to PowerPoint (PPT / PPTX)',
    description:
      'Builds .pptx decks in your browser with editable slide titles and high-DPI diagram images on white slides. Opens in PowerPoint, Google Slides, and Keynote.',
    guideHref: 'guides/mermaid-to-powerpoint/',
    guideLabel: 'PowerPoint export guide',
  },
  {
    icon: FileText,
    tint: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400',
    title: 'Mermaid to 16:9 vector PDF',
    description:
      'Prints numbered widescreen slides from your browser with crisp vector diagrams and selectable diagram text in Chrome and Edge.',
    guideHref: 'guides/mermaid-to-pdf/',
    guideLabel: 'Vector PDF guide',
  },
  {
    icon: Layers,
    tint: 'bg-blue-50 text-blue-600 dark:bg-blue-950/70 dark:text-blue-400',
    title: 'Mermaid 12, ELK & frontmatter',
    description:
      'Renders Mermaid 12 diagrams with ELK layout, adapts to your OS light or dark theme automatically while keeping exports light, and honors per-diagram YAML frontmatter.',
    guideHref: 'guides/mermaid-12-elk-and-frontmatter/',
    guideLabel: 'Mermaid 12 & frontmatter guide',
  },
  {
    icon: ShieldCheck,
    tint: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/70 dark:text-emerald-400',
    title: 'Offline zip & Docker mode',
    description:
      'Run the exact same static app on 127.0.0.1 behind a firewall with strict CSP and zero external requests when paired with local images.',
    guideHref: 'guides/offline-and-docker/',
    guideLabel: 'Offline & self-hosting guide',
  },
  {
    icon: ImageIcon,
    tint: 'bg-amber-50 text-amber-600 dark:bg-amber-950/70 dark:text-amber-400',
    title: 'Markdown images as slides',
    description:
      'Extracts Markdown images alongside Mermaid diagrams in document order, fits portrait and landscape images inside the viewport, and includes them in exports.',
    guideHref: 'guides/markdown-images-to-slides/',
    guideLabel: 'Markdown images guide',
  },
  {
    icon: FileCode2,
    tint: 'bg-rose-50 text-rose-600 dark:bg-rose-950/70 dark:text-rose-400',
    title: 'Markdown docs straight to slides',
    description:
      'Keeps surrounding prose untouched while extracting fenced Mermaid blocks. Runs Mermaid in strict mode and isolates syntax or image errors to their own card.',
    guideHref: 'guides/markdown-to-slides/',
    guideLabel: 'Markdown-to-slides guide',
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
      'Private Markdown preview beside your editor with D2 diagrams, Mermaid (GitHub and Azure DevOps syntax), LaTeX math, highlighted code, and an outline sidebar.',
  },
  {
    name: 'Mermaid Slideshow',
    marketplaceHref:
      'https://marketplace.visualstudio.com/items?itemName=KunalPathak.mermaid-slideshow',
    openVsxHref:
      'https://open-vsx.org/extension/KunalPathak/mermaid-slideshow',
    description:
      'Live full-panel slideshow of every Mermaid diagram in a Markdown file inside VS Code, keeping surrounding prose out of the way.',
  },
  {
    name: 'Markdown Presentation Tool',
    marketplaceHref:
      'https://marketplace.visualstudio.com/items?itemName=KunalPathak.markdown-presentation-tool',
    openVsxHref:
      'https://open-vsx.org/extension/KunalPathak/markdown-presentation-tool',
    description:
      'Turn Markdown slide sections and Mermaid diagrams into a live slide deck beside your editor without exporting.',
  },
];

const FAQ_ITEMS = [
  {
    question: 'How do I export Mermaid diagrams to PowerPoint (PPT / PPTX)?',
    answer:
      'Load or paste your Markdown, click Start Slideshow, and open Export PDF / PPTX in the viewer header to download a .pptx file. Each slide has a native editable title and a high-DPI PNG diagram on a white background, ready to open in PowerPoint, Google Slides, or Keynote. Remote images embed only when their host allows cross-origin requests.',
  },
  {
    question: 'How do I export Mermaid diagrams to a 16:9 vector PDF?',
    answer:
      'Open Export PDF / PPTX in the viewer header and choose PDF. Your browser opens its print dialog with one numbered 16:9 landscape page per slide and keeps diagrams as vectors with selectable text in Chrome and Edge. Use Chrome, Edge, or Firefox for exact 16:9 sizing, because Safari prints onto the paper selected in its dialog.',
  },
  {
    question: 'Does this app upload or store my Markdown?',
    answer:
      'No. Markdown parsing, Mermaid rendering, and PDF or PowerPoint exports run locally in your browser. This app has no backend, accounts, analytics, tracking, cookies, or browser storage. On the hosted web version, Cloudflare and GitHub Pages receive standard page-request metadata (including your IP address), and remote image URLs in your Markdown are requested directly by your browser.',
  },
  {
    question: 'What Markdown syntax becomes a slide?',
    answer:
      'Each fenced Mermaid block (three or more backticks or tildes) becomes a diagram slide, and each Markdown image becomes an image slide. The nearest preceding heading becomes that slide title. Prose and blocks quoted inside other fenced code blocks stay out of the slides.',
  },
  {
    question: 'Can I run this app completely offline or behind a firewall?',
    answer:
      'Yes. Download the offline zip package (with Windows, macOS, and Linux launchers bound to 127.0.0.1) or run the GitHub Packages Docker container locally. Using local or bundled images in those modes avoids all external network requests.',
  },
  {
    question: 'Which Mermaid diagram types and versions are supported?',
    answer:
      'This app bundles Mermaid 12 with ELK layout support, covering flowcharts, sequence, architecture, C4, ER, class, state, Gantt, mindmap, pie, gitGraph, and other Mermaid 12 diagram types. Any theme or layout set in a diagram YAML frontmatter block takes precedence, and exports always use light colors even when your OS uses dark mode.',
  },
  {
    question:
      'When should I use Mermaid Slides instead of Marp, Slidev, or Mermaid Chart for presentations?',
    answer:
      'Use this app when your diagrams already live in Markdown docs and you want an instant, private, zero-install presentation or PowerPoint and PDF export without writing slide delimiters. Use Marp, Slidev, or Reveal.js when you need prose-heavy bullet slides, custom layouts, or interactive components, and use Mermaid Chart when your team needs hosted collaboration or cloud link sharing.',
  },
];

export const Instructions = () => {
  return (
    <div className="mt-20 space-y-20">
      <section
        id="why-mermaid-slides"
        aria-labelledby="why-mermaid-slides-heading"
        className="scroll-mt-20"
      >
        <div className="max-w-3xl">
          <p className="text-xs font-semibold tracking-wider text-blue-600 uppercase dark:text-blue-400">
            Why Mermaid Slides
          </p>
          <h2
            id="why-mermaid-slides-heading"
            className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white"
          >
            Open-source, private Mermaid presentations without cloud lock-in
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Unlike account-gated cloud slide editors or build-heavy presentation frameworks, this
            app combines zero-install browser presenting, local PDF and PowerPoint export, and
            self-hosted offline deployment in one MIT-licensed tool.{' '}
            <a
              href="guides/mermaid-presentations/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-blue-600 hover:underline dark:text-blue-400"
            >
              <span>Compare Mermaid presentation tools</span>
              <ExternalLink size={12} aria-hidden="true" />
            </a>
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {CORE_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <article
                key={pillar.title}
                className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/70"
              >
                <div
                  aria-hidden="true"
                  className={`inline-flex h-9 w-9 items-center justify-center rounded-lg ${pillar.tint}`}
                >
                  <Icon size={18} />
                </div>
                <h3 className="mt-3.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {pillar.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 [text-wrap:pretty] dark:text-slate-400">
                  {pillar.description}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      <section
        id="showcase"
        aria-labelledby="showcase-heading"
        className="scroll-mt-20 border-t border-slate-200/90 pt-16 dark:border-slate-800"
      >
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wider text-blue-600 uppercase dark:text-blue-400">
            Preview
          </p>
          <h2
            id="showcase-heading"
            className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white"
          >
            Full-screen viewer and slide grid overview
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Present one slide at a time with keyboard controls or scan the entire deck in a
            thumbnail grid before exporting to PDF or PowerPoint.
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
                Thumbnail Grid Overview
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
            Built for Markdown-first technical decks
          </h2>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {CAPABILITIES.map((feature) => {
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
            Offline zip package or Docker container
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Both channels serve the same static app locally on{' '}
            <code className="font-mono text-xs">127.0.0.1</code>. Pair either with local or bundled
            images to avoid all external network requests.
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
                <h3>Offline zip package</h3>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Download the self-contained release zip with Python, Node.js, shell, and Windows
                launchers listening on <code className="font-mono text-xs">127.0.0.1</code>.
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
                Run the non-root image from GitHub Packages bound to{' '}
                <code className="font-mono text-xs">127.0.0.1:3000</code> for air-gapped or local
                team environments.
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
            Separate open-source extensions by{' '}
            <a
              href="https://www.kunal-pathak.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-blue-600 hover:underline dark:text-blue-400"
            >
              Kunal Pathak
            </a>{' '}
            for previewing and presenting Markdown inside VS Code, Cursor, and VSCodium. They are
            independent editor tools and do not export PDF or PowerPoint.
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
