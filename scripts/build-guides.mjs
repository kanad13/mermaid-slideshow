#!/usr/bin/env node
/**
 * Compiles `content/guides/*.md` into static, zero-JavaScript HTML guide pages, the `/guides/` hub,
 * `sitemap.xml`, and the guide directory inside `llms.txt` for both web (`--base /`) and offline
 * (`--base ./`) builds.
 *
 * Guide pages reuse the built Tailwind stylesheet from `<outDir>/index.html`, enforce a strict
 * `script-src 'none'` Content Security Policy, and render verified Mermaid diagrams via adaptive
 * light/dark `<picture>` images paired with collapsible Mermaid source blocks.
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CONTENT_DIR = path.join(REPO_ROOT, 'content', 'guides');
const BASE_LLMS_PATH = path.join(REPO_ROOT, 'public', 'llms.txt');
const SITE_ORIGIN = 'https://mermaid-slides.com';
const REPOSITORY_URL = 'https://github.com/kanad13/mermaid-slideshow';
const AUTHOR_URL = 'https://www.kunal-pathak.com/';

// Guide pages run no scripts and load only same-origin stylesheets and bundled images.
const GUIDE_CSP = [
  "default-src 'self'",
  "script-src 'none'",
  "style-src 'self'",
  "img-src 'self' data:",
  "font-src 'self' data:",
  "connect-src 'none'",
  "frame-src 'none'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ');

const CATEGORY_GROUPS = [
  { label: 'Export', categories: ['Export'] },
  { label: 'Authoring', categories: ['Authoring'] },
  { label: 'Rendering & Self-hosting', categories: ['Rendering', 'Self-hosting'] },
];

const EXTENSION_CATALOG = {
  'lightweight-markdown-preview': {
    name: 'Lightweight Markdown Preview',
    summary:
      'Private Markdown preview beside your editor with Mermaid and D2 diagrams, math equations, highlighted code, and an outline sidebar.',
    marketplace:
      'https://marketplace.visualstudio.com/items?itemName=KunalPathak.lightweight-markdown-preview',
    openVsx: 'https://open-vsx.org/extension/KunalPathak/lightweight-markdown-preview',
  },
  'mermaid-slideshow': {
    name: 'Mermaid Slideshow',
    summary:
      'Present every Mermaid diagram in a Markdown file directly inside VS Code, keeping surrounding notes out of the way.',
    marketplace:
      'https://marketplace.visualstudio.com/items?itemName=KunalPathak.mermaid-slideshow',
    openVsx: 'https://open-vsx.org/extension/KunalPathak/mermaid-slideshow',
  },
  'markdown-presentation-tool': {
    name: 'Markdown Presentation Tool',
    summary:
      'Turn marked Markdown sections and Mermaid diagrams into a live presentation beside your editor.',
    marketplace:
      'https://marketplace.visualstudio.com/items?itemName=KunalPathak.markdown-presentation-tool',
    openVsx: 'https://open-vsx.org/extension/KunalPathak/markdown-presentation-tool',
  },
};

function parseCliArgs(argv) {
  let outDir = 'dist';
  let base = '/';
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--outDir' && argv[i + 1]) {
      outDir = argv[i + 1];
      i++;
    } else if (argv[i] === '--base' && argv[i + 1]) {
      base = argv[i + 1];
      i++;
    }
  }
  return {
    outDir: path.resolve(REPO_ROOT, outDir),
    isRelativeBase: base === './',
  };
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function slugifyHeading(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Resolves a site-root path (such as `/guides/mermaid-to-pdf/` or `/assets/index.css`) to either a
 * root-relative URL for web hosting or a depth-adjusted relative URL for offline and Docker builds.
 */
function resolveSiteUrl(sitePath, depth, isRelativeBase) {
  if (/^https?:\/\//.test(sitePath) || sitePath.startsWith('#')) {
    return sitePath;
  }
  const normalized = sitePath.startsWith('/') ? sitePath.slice(1) : sitePath;
  if (!isRelativeBase) {
    return `/${normalized}`;
  }
  const prefix = depth === 0 ? './' : '../'.repeat(depth);
  if (!normalized || normalized.startsWith('?') || normalized.startsWith('#')) {
    return `${prefix}index.html${normalized}`;
  }
  return `${prefix}${normalized}`;
}

/**
 * Parses the simple YAML frontmatter header used by `content/guides/*.md`.
 */
function parseGuideFile(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8').replace(/\r\n/g, '\n');
  const match = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) {
    throw new Error(`Missing YAML frontmatter in ${filePath}`);
  }
  const meta = {};
  const lines = match[1].split('\n');
  let activeListKey = null;

  for (const line of lines) {
    if (!line.trim()) {
      continue;
    }
    const listItem = line.match(/^\s*-\s+(.+)$/);
    if (listItem && activeListKey) {
      meta[activeListKey].push(stripQuotes(listItem[1].trim()));
      continue;
    }
    const kv = line.match(/^([a-zA-Z0-9_]+):\s*(.*)$/);
    if (!kv) {
      throw new Error(`Invalid frontmatter line in ${filePath}: ${line}`);
    }
    const [, key, rawVal] = kv;
    const val = rawVal.trim();
    if (val === '') {
      meta[key] = [];
      activeListKey = key;
    } else {
      meta[key] = stripQuotes(val);
      activeListKey = null;
    }
  }

  for (const required of ['slug', 'title', 'h1', 'description', 'category', 'order', 'summary']) {
    if (!meta[required]) {
      throw new Error(`Missing required frontmatter field "${required}" in ${filePath}`);
    }
  }
  meta.order = Number(meta.order);
  meta.related = Array.isArray(meta.related) ? meta.related : [];
  meta.preset = typeof meta.preset === 'string' ? meta.preset : '';
  meta.extension = typeof meta.extension === 'string' ? meta.extension : '';

  return {
    meta,
    body: match[2].trim(),
  };
}

function stripQuotes(value) {
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    return value.slice(1, -1);
  }
  return value;
}

/**
 * Formats inline Markdown (`code`, **bold**, and [links](href)) into escaped HTML.
 */
function renderInline(text, depth, isRelativeBase) {
  const codeSpans = [];
  let working = text.replace(/`([^`]+)`/g, (_m, code) => {
    const token = `\u0000CODE${codeSpans.length}\u0000`;
    codeSpans.push(
      `<code class="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[0.85em] text-slate-900 dark:bg-slate-800 dark:text-slate-100">${escapeHtml(code)}</code>`
    );
    return token;
  });

  working = escapeHtml(working);

  working = working.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_m, label, rawHref) => {
    const isExternal = /^https?:\/\//.test(rawHref);
    const href = resolveSiteUrl(rawHref, depth, isRelativeBase);
    const externalAttrs = isExternal ? ' target="_blank" rel="noopener noreferrer"' : '';
    return `<a href="${escapeHtml(href)}"${externalAttrs} class="font-medium text-blue-600 underline-offset-2 hover:underline dark:text-blue-400">${label}</a>`;
  });

  working = working.replace(
    /\*\*([^*]+)\*\*/g,
    '<strong class="font-semibold text-slate-900 dark:text-slate-100">$1</strong>'
  );

  for (let i = 0; i < codeSpans.length; i++) {
    working = working.replace(`\u0000CODE${i}\u0000`, codeSpans[i]);
  }
  return working;
}

function renderDiagramFigure(slug, caption, source, depth, isRelativeBase) {
  const lightSrc = resolveSiteUrl(`/guides/diagrams/${slug}-light.png`, depth, isRelativeBase);
  const darkSrc = resolveSiteUrl(`/guides/diagrams/${slug}-dark.png`, depth, isRelativeBase);
  return `
<figure class="my-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
  <div class="bg-white p-4 sm:p-6 dark:bg-slate-950/60">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="${escapeHtml(darkSrc)}" />
      <img
        src="${escapeHtml(lightSrc)}"
        alt="${escapeHtml(caption)}"
        loading="lazy"
        class="mx-auto block h-auto max-w-full rounded-lg"
      />
    </picture>
  </div>
  <figcaption class="border-t border-slate-200/80 px-5 py-3 text-xs font-medium text-slate-700 dark:border-slate-800 dark:text-slate-300">
    Diagram: ${escapeHtml(caption)}
  </figcaption>
  <details class="border-t border-slate-200/80 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-900/60">
    <summary class="cursor-pointer px-5 py-2.5 text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200">
      View Mermaid source
    </summary>
    <pre class="overflow-x-auto border-t border-slate-200/80 bg-slate-950 p-4 text-xs leading-relaxed text-slate-100 dark:border-slate-800"><code>${escapeHtml(source)}</code></pre>
  </details>
</figure>`;
}

/**
 * Converts guide Markdown into semantic HTML sections, tables, lists, code blocks, and diagram figures.
 */
function renderMarkdownBody(markdown, slug, depth, isRelativeBase) {
  const lines = markdown.split('\n');
  const html = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (!line.trim()) {
      i++;
      continue;
    }

    // Diagram block: bold **Diagram: <Caption>** followed by a fenced mermaid block.
    const diagramCaptionMatch = line.match(/^\*\*Diagram:\s+(.+)\*\*$/);
    if (diagramCaptionMatch) {
      let j = i + 1;
      while (j < lines.length && !lines[j].trim()) {
        j++;
      }
      const fenceStart = lines[j]?.match(/^(`{3,})mermaid\s*$/);
      if (fenceStart) {
        const fence = fenceStart[1];
        const sourceLines = [];
        j++;
        while (j < lines.length && lines[j].trim() !== fence) {
          sourceLines.push(lines[j]);
          j++;
        }
        html.push(
          renderDiagramFigure(
            slug,
            diagramCaptionMatch[1].trim(),
            sourceLines.join('\n'),
            depth,
            isRelativeBase
          )
        );
        i = j + 1;
        continue;
      }
    }

    // Fenced code blocks (supports 3 or 4 backticks so Markdown examples can nest ```mermaid fences).
    const codeFenceMatch = line.match(/^(`{3,}|~{3,})([a-zA-Z0-9_-]*)\s*$/);
    if (codeFenceMatch) {
      const fence = codeFenceMatch[1];
      const lang = codeFenceMatch[2] || 'text';
      const codeLines = [];
      i++;
      while (i < lines.length && lines[i].trim() !== fence) {
        codeLines.push(lines[i]);
        i++;
      }
      i++;
      html.push(`
<div class="my-6 overflow-hidden rounded-xl border border-slate-200 bg-slate-950 shadow-sm dark:border-slate-800">
  <div class="border-b border-slate-800 bg-slate-900/90 px-4 py-2 font-mono text-[11px] font-medium uppercase tracking-wider text-slate-400">
    ${escapeHtml(lang)}
  </div>
  <pre class="overflow-x-auto p-4 text-xs leading-relaxed text-slate-100"><code>${escapeHtml(codeLines.join('\n'))}</code></pre>
</div>`);
      continue;
    }

    // Headings (H2 and H3).
    const headingMatch = line.match(/^(#{2,3})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const text = headingMatch[2].trim();
      const id = slugifyHeading(text);
      if (level === 2) {
        html.push(
          `<h2 id="${escapeHtml(id)}" class="mt-12 scroll-mt-24 border-t border-slate-200/80 pt-8 text-2xl font-bold tracking-tight text-slate-900 dark:border-slate-800 dark:text-white">${renderInline(text, depth, isRelativeBase)}</h2>`
        );
      } else {
        html.push(
          `<h3 id="${escapeHtml(id)}" class="mt-7 scroll-mt-24 text-lg font-semibold text-slate-900 dark:text-slate-100">${renderInline(text, depth, isRelativeBase)}</h3>`
        );
      }
      i++;
      continue;
    }

    // GFM tables.
    if (line.trim().startsWith('|') && lines[i + 1]?.trim().match(/^\|[\s:|-]+\|$/)) {
      const parseCells = (row) =>
        row
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((cell) => cell.trim());
      const headers = parseCells(line);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(parseCells(lines[i]));
        i++;
      }
      const headHtml = headers
        .map(
          (cell) =>
            `<th scope="col" class="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">${renderInline(cell, depth, isRelativeBase)}</th>`
        )
        .join('');
      const bodyHtml = rows
        .map(
          (row) =>
            `<tr class="border-t border-slate-200/80 dark:border-slate-800">${row
              .map(
                (cell) =>
                  `<td class="px-4 py-3 align-top text-sm leading-relaxed text-slate-700 dark:text-slate-300">${renderInline(cell, depth, isRelativeBase)}</td>`
              )
              .join('')}</tr>`
        )
        .join('');
      html.push(`
<div class="my-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
  <table class="min-w-full border-collapse">
    <thead class="bg-slate-50/90 dark:bg-slate-900"><tr>${headHtml}</tr></thead>
    <tbody>${bodyHtml}</tbody>
  </table>
</div>`);
      continue;
    }

    // Unordered list (supports one nested child bullet level).
    if (/^-\s+/.test(line)) {
      const items = [];
      while (i < lines.length && (/^-\s+/.test(lines[i]) || /^\s{2,}-\s+/.test(lines[i]))) {
        if (/^-\s+/.test(lines[i])) {
          items.push({ text: lines[i].replace(/^-\s+/, ''), children: [] });
        } else if (items.length > 0) {
          items[items.length - 1].children.push(lines[i].replace(/^\s+-\s+/, ''));
        }
        i++;
      }
      const itemsHtml = items
        .map((item) => {
          const childHtml = item.children.length
            ? `<ul class="mt-2 list-disc space-y-1.5 pl-5 text-slate-600 dark:text-slate-400">${item.children
                .map((child) => `<li>${renderInline(child, depth, isRelativeBase)}</li>`)
                .join('')}</ul>`
            : '';
          return `<li>${renderInline(item.text, depth, isRelativeBase)}${childHtml}</li>`;
        })
        .join('');
      html.push(
        `<ul class="my-4 list-disc space-y-2.5 pl-6 text-sm leading-relaxed text-slate-700 dark:text-slate-300">${itemsHtml}</ul>`
      );
      continue;
    }

    // Ordered list.
    if (/^\d+\.\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\d+\.\s+/, ''));
        i++;
      }
      const itemsHtml = items
        .map((item) => `<li>${renderInline(item, depth, isRelativeBase)}</li>`)
        .join('');
      html.push(
        `<ol class="my-4 list-decimal space-y-2.5 pl-6 text-sm leading-relaxed text-slate-700 dark:text-slate-300">${itemsHtml}</ol>`
      );
      continue;
    }

    // Paragraph (gather contiguous prose lines).
    const paraLines = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^#{2,3}\s+/.test(lines[i]) &&
      !/^(`{3,}|~{3,})/.test(lines[i]) &&
      !/^-\s+/.test(lines[i]) &&
      !/^\d+\.\s+/.test(lines[i]) &&
      !lines[i].trim().startsWith('|') &&
      !/^\*\*Diagram:\s+/.test(lines[i])
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    html.push(
      `<p class="my-4 text-base leading-relaxed text-slate-700 dark:text-slate-300">${renderInline(paraLines.join(' '), depth, isRelativeBase)}</p>`
    );
  }

  return html.join('\n');
}

function findBuiltCssAsset(outDir) {
  const indexHtmlPath = path.join(outDir, 'index.html');
  const indexHtml = fs.readFileSync(indexHtmlPath, 'utf8');
  const match = indexHtml.match(/href="(?:\.?\/)?(assets\/[^"]+\.css)"/);
  if (!match) {
    throw new Error(`Could not locate built CSS asset inside ${indexHtmlPath}`);
  }
  return `/${match[1]}`;
}

function renderNavbar(depth, isRelativeBase, activeGuides) {
  const homeHref = resolveSiteUrl('/', depth, isRelativeBase);
  const guidesHref = resolveSiteUrl('/guides/', depth, isRelativeBase);
  const guidesClass = activeGuides
    ? 'font-semibold text-blue-600 dark:text-blue-400'
    : 'transition-colors hover:text-slate-900 dark:hover:text-slate-100';

  return `
<div class="sticky top-0 z-20 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/85">
  <div class="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-6 py-3.5">
    <a href="${escapeHtml(homeHref)}" class="flex items-center gap-2.5 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
      <span aria-hidden="true" class="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white shadow-sm">
        <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h20"/><path d="M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3"/><path d="m7 21 5-5 5 5"/></svg>
      </span>
      <span class="text-sm font-semibold tracking-tight text-slate-900 dark:text-slate-100">Mermaid Slides</span>
    </a>
    <nav aria-label="Primary" class="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-slate-600 dark:text-slate-400">
      <a href="${escapeHtml(homeHref)}" class="transition-colors hover:text-slate-900 dark:hover:text-slate-100">Open App</a>
      <a href="${escapeHtml(guidesHref)}" class="${guidesClass}">Guides</a>
      <a href="${REPOSITORY_URL}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"><span>GitHub</span><svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg></a>
    </nav>
  </div>
</div>`;
}

function renderFooter(depth, isRelativeBase) {
  const homeHref = resolveSiteUrl('/', depth, isRelativeBase);
  const guidesHref = resolveSiteUrl('/guides/', depth, isRelativeBase);
  const legalHref = resolveSiteUrl('/#legal', depth, isRelativeBase);
  return `
<footer class="mt-20 border-t border-slate-200 pt-8 text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
  <div class="flex flex-col items-center justify-between gap-4 sm:flex-row">
    <p class="text-xs text-slate-500 dark:text-slate-400">
      Mermaid Slides by <a href="${AUTHOR_URL}" target="_blank" rel="noopener noreferrer" class="font-medium text-slate-700 transition-colors hover:text-slate-900 hover:underline dark:text-slate-300 dark:hover:text-slate-100">Kunal Pathak</a> · MIT License
    </p>
    <div class="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-medium">
      <a href="${escapeHtml(homeHref)}" class="whitespace-nowrap transition-colors hover:text-slate-900 hover:underline dark:hover:text-slate-200">Open App</a>
      <a href="${escapeHtml(guidesHref)}" class="whitespace-nowrap transition-colors hover:text-slate-900 hover:underline dark:hover:text-slate-200">All Guides</a>
      <a href="${escapeHtml(legalHref)}" class="whitespace-nowrap transition-colors hover:text-slate-900 hover:underline dark:hover:text-slate-200">Privacy &amp; Legal</a>
      <a href="${REPOSITORY_URL}" target="_blank" rel="noopener noreferrer" class="whitespace-nowrap transition-colors hover:text-slate-900 hover:underline dark:hover:text-slate-200">GitHub</a>
      <a href="${REPOSITORY_URL}/releases/latest" target="_blank" rel="noopener noreferrer" class="whitespace-nowrap transition-colors hover:text-slate-900 hover:underline dark:hover:text-slate-200">Releases</a>
    </div>
  </div>
</footer>`;
}

function renderDocumentShell({
  title,
  description,
  canonicalUrl,
  jsonLd,
  cssSitePath,
  depth,
  isRelativeBase,
  bodyHtml,
}) {
  const cssHref = resolveSiteUrl(cssSitePath, depth, isRelativeBase);
  const faviconIco = resolveSiteUrl('/favicon.ico', depth, isRelativeBase);
  const faviconSvg = resolveSiteUrl('/favicon.svg', depth, isRelativeBase);
  const appleTouch = resolveSiteUrl('/apple-touch-icon.png', depth, isRelativeBase);

  return `<!doctype html>
<html lang="en">
  <head>
    <meta http-equiv="Content-Security-Policy" content="${escapeHtml(GUIDE_CSP)}" />
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="referrer" content="no-referrer" />
    <meta name="color-scheme" content="light dark" />
    <meta name="theme-color" content="#f8fafc" media="(prefers-color-scheme: light)" />
    <meta name="theme-color" content="#020617" media="(prefers-color-scheme: dark)" />
    <meta name="application-name" content="Mermaid Slides" />
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}" />
    <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />
    <meta property="og:type" content="article" />
    <meta property="og:site_name" content="Mermaid Slides" />
    <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />
    <meta property="og:title" content="${escapeHtml(title)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:image" content="${SITE_ORIGIN}/og-image.png" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(title)}" />
    <meta name="twitter:description" content="${escapeHtml(description)}" />
    <meta name="twitter:image" content="${SITE_ORIGIN}/og-image.png" />
    <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
    <link rel="icon" href="${escapeHtml(faviconIco)}" sizes="16x16 32x32 48x48" />
    <link rel="icon" href="${escapeHtml(faviconSvg)}" type="image/svg+xml" />
    <link rel="apple-touch-icon" href="${escapeHtml(appleTouch)}" />
    <link rel="stylesheet" href="${escapeHtml(cssHref)}" />
  </head>
  <body class="min-h-screen bg-slate-50/70 text-slate-900 antialiased dark:bg-slate-950 dark:text-slate-100">
    ${bodyHtml}
  </body>
</html>
`;
}

function renderGuidesIndex(guides, cssSitePath, isRelativeBase) {
  const depth = 1;
  const canonicalUrl = `${SITE_ORIGIN}/guides/`;
  const title = 'Mermaid Slides Guides — Presentations, Export & Offline Workflows';
  const description =
    'Practical guides for turning Mermaid diagrams in Markdown into presentations, exporting to PowerPoint and PDF, customizing themes, and running offline.';

  const featuredGuide = guides.find((g) => g.meta.slug === 'mermaid-presentations');
  const remainingGuides = featuredGuide
    ? guides.filter((g) => g.meta.slug !== featuredGuide.meta.slug)
    : guides;

  const featuredHtml = featuredGuide
    ? (() => {
        const href = resolveSiteUrl(
          `/guides/${featuredGuide.meta.slug}/`,
          depth,
          isRelativeBase
        );
        return `
<section class="mt-12">
  <article class="flex flex-col justify-between gap-6 rounded-2xl border border-blue-200/80 bg-white p-6 shadow-sm transition-colors hover:border-blue-300 sm:flex-row sm:items-center dark:border-blue-900/70 dark:bg-slate-900/80 dark:hover:border-blue-800">
    <div class="max-w-2xl">
      <p class="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">Start here</p>
      <h2 class="mt-1.5 text-xl font-bold tracking-tight text-slate-900 dark:text-white">
        <a href="${escapeHtml(href)}" class="hover:text-blue-600 hover:underline dark:hover:text-blue-400">${escapeHtml(featuredGuide.meta.h1)}</a>
      </h2>
      <p class="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">${escapeHtml(featuredGuide.meta.summary)}</p>
    </div>
    <div class="shrink-0">
      <a href="${escapeHtml(href)}" class="inline-flex items-center rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700 transition-colors hover:bg-blue-100 dark:border-blue-900 dark:bg-blue-950/70 dark:text-blue-300 dark:hover:bg-blue-950">Read guide &rarr;</a>
    </div>
  </article>
</section>`;
      })()
    : '';

  const grouped = CATEGORY_GROUPS.map((group) => ({
    category: group.label,
    items: remainingGuides.filter((g) => group.categories.includes(g.meta.category)),
  })).filter((group) => group.items.length > 0);

  const sectionsHtml = grouped
    .map((group) => {
      const cards = group.items
        .map((guide) => {
          const href = resolveSiteUrl(`/guides/${guide.meta.slug}/`, depth, isRelativeBase);
          return `
<article class="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm transition-colors hover:border-blue-300 dark:border-slate-800 dark:bg-slate-900/70 dark:hover:border-blue-800">
  <div>
    <h3 class="text-base font-semibold text-slate-900 dark:text-slate-100">
      <a href="${escapeHtml(href)}" class="hover:text-blue-600 hover:underline dark:hover:text-blue-400">${escapeHtml(guide.meta.h1)}</a>
    </h3>
    <p class="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">${escapeHtml(guide.meta.summary)}</p>
  </div>
  <div class="mt-5">
    <a href="${escapeHtml(href)}" class="text-sm font-medium text-blue-600 hover:underline dark:text-blue-400">Read guide &rarr;</a>
  </div>
</article>`;
        })
        .join('');
      return `
<section class="mt-14 border-t border-slate-200/90 pt-10 dark:border-slate-800">
  <h2 class="text-xl font-bold tracking-tight text-slate-900 dark:text-white">${escapeHtml(group.category)}</h2>
  <div class="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">${cards}</div>
</section>`;
    })
    .join('');

  const appHref = resolveSiteUrl('/', depth, isRelativeBase);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: title,
        url: canonicalUrl,
        description,
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: guides.map((guide, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: guide.meta.h1,
            url: `${SITE_ORIGIN}/guides/${guide.meta.slug}/`,
          })),
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Mermaid Slides', item: `${SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: 'Guides', item: canonicalUrl },
        ],
      },
    ],
  };

  const bodyHtml = `
${renderNavbar(depth, isRelativeBase, true)}
<div class="mx-auto max-w-5xl px-6 pb-16">
  <main class="pt-12">
    <header class="max-w-3xl">
      <p class="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">Workflow guides</p>
      <h1 class="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
        Mermaid Slides workflow guides
      </h1>
      <p class="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-400">
        Step-by-step guides for creating Mermaid presentations from Markdown, exporting to PowerPoint and PDF, customizing diagram themes, and running completely offline.
      </p>
      <div class="mt-6">
        <a href="${escapeHtml(appHref)}" class="inline-flex items-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 dark:hover:bg-blue-500">
          Open Mermaid Slides
        </a>
      </div>
    </header>
    ${featuredHtml}
    ${sectionsHtml}
  </main>
  ${renderFooter(depth, isRelativeBase)}
</div>`;

  return renderDocumentShell({
    title,
    description,
    canonicalUrl,
    jsonLd,
    cssSitePath,
    depth,
    isRelativeBase,
    bodyHtml,
  });
}

function renderGuidePage(guide, guidesBySlug, cssSitePath, isRelativeBase) {
  const depth = 2;
  const canonicalUrl = `${SITE_ORIGIN}/guides/${guide.meta.slug}/`;
  const homeHref = resolveSiteUrl('/', depth, isRelativeBase);
  const guidesHref = resolveSiteUrl('/guides/', depth, isRelativeBase);
  const presetHref = guide.meta.preset
    ? resolveSiteUrl(`/?preset=${guide.meta.preset}`, depth, isRelativeBase)
    : homeHref;
  const ctaLabel = guide.meta.preset
    ? 'Try this example in Mermaid Slides'
    : 'Open Mermaid Slides';

  const articleHtml = renderMarkdownBody(guide.body, guide.meta.slug, depth, isRelativeBase);

  const extension = guide.meta.extension ? EXTENSION_CATALOG[guide.meta.extension] : null;
  const extensionHtml = extension
    ? `
<aside class="mt-12 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
  <p class="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">Companion VS Code extension</p>
  <h2 class="mt-1.5 text-lg font-semibold text-slate-900 dark:text-slate-100">${escapeHtml(extension.name)}</h2>
  <p class="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">${escapeHtml(extension.summary)}</p>
  <div class="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium">
    <a href="${escapeHtml(extension.marketplace)}" target="_blank" rel="noopener noreferrer" class="text-blue-600 hover:underline dark:text-blue-400">VS Code Marketplace</a>
    <a href="${escapeHtml(extension.openVsx)}" target="_blank" rel="noopener noreferrer" class="text-slate-600 hover:text-slate-900 hover:underline dark:text-slate-400 dark:hover:text-slate-200">Open VSX</a>
  </div>
</aside>`
    : '';

  const relatedGuides = guide.meta.related
    .map((slug) => guidesBySlug.get(slug))
    .filter(Boolean);
  const relatedHtml = relatedGuides.length
    ? `
<section aria-labelledby="related-guides-heading" class="mt-14 border-t border-slate-200/90 pt-10 dark:border-slate-800">
  <h2 id="related-guides-heading" class="text-xl font-bold tracking-tight text-slate-900 dark:text-white">Related guides</h2>
  <div class="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
    ${relatedGuides
      .map((item) => {
        const href = resolveSiteUrl(`/guides/${item.meta.slug}/`, depth, isRelativeBase);
        return `
<article class="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
  <div>
    <h3 class="text-base font-semibold text-slate-900 dark:text-slate-100">
      <a href="${escapeHtml(href)}" class="hover:text-blue-600 hover:underline dark:hover:text-blue-400">${escapeHtml(item.meta.h1)}</a>
    </h3>
    <p class="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">${escapeHtml(item.meta.summary)}</p>
  </div>
  <div class="mt-4">
    <a href="${escapeHtml(href)}" class="text-sm font-medium text-blue-600 hover:underline dark:text-blue-400">Read guide &rarr;</a>
  </div>
</article>`;
      })
      .join('')}
  </div>
</section>`
    : '';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TechArticle',
        headline: guide.meta.h1,
        description: guide.meta.description,
        url: canonicalUrl,
        image: `${SITE_ORIGIN}/guides/diagrams/${guide.meta.slug}-light.png`,
        author: {
          '@type': 'Person',
          name: 'Kunal Pathak',
          url: 'https://www.kunal-pathak.com',
        },
        publisher: {
          '@type': 'Organization',
          name: 'Mermaid Slides',
          url: `${SITE_ORIGIN}/`,
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Mermaid Slides', item: `${SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: 'Guides', item: `${SITE_ORIGIN}/guides/` },
          { '@type': 'ListItem', position: 3, name: guide.meta.h1, item: canonicalUrl },
        ],
      },
    ],
  };

  const bodyHtml = `
${renderNavbar(depth, isRelativeBase, true)}
<div class="mx-auto max-w-4xl px-6 pb-16">
  <main class="pt-10">
    <nav aria-label="Breadcrumb" class="text-xs font-medium text-slate-500 dark:text-slate-400">
      <ol class="flex flex-wrap items-center gap-2">
        <li><a href="${escapeHtml(homeHref)}" class="hover:text-slate-900 hover:underline dark:hover:text-slate-200">Mermaid Slides</a></li>
        <li aria-hidden="true">/</li>
        <li><a href="${escapeHtml(guidesHref)}" class="hover:text-slate-900 hover:underline dark:hover:text-slate-200">Guides</a></li>
        <li aria-hidden="true">/</li>
        <li class="text-slate-700 dark:text-slate-200">${escapeHtml(guide.meta.category)}</li>
      </ol>
    </nav>

    <header class="mt-6">
      <p class="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">${escapeHtml(guide.meta.category)}</p>
      <h1 class="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
        ${escapeHtml(guide.meta.h1)}
      </h1>
      <p class="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-400">
        ${escapeHtml(guide.meta.summary)}
      </p>
      <div class="mt-6 flex flex-wrap items-center gap-3">
        <a href="${escapeHtml(presetHref)}" class="inline-flex items-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 dark:hover:bg-blue-500">
          ${escapeHtml(ctaLabel)}
        </a>
        <a href="${escapeHtml(guidesHref)}" class="inline-flex items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800">
          All guides
        </a>
      </div>
    </header>

    <article class="mt-10">
      ${articleHtml}
    </article>

    ${extensionHtml}
    ${relatedHtml}
  </main>
  ${renderFooter(depth, isRelativeBase)}
</div>`;

  return renderDocumentShell({
    title: guide.meta.title,
    description: guide.meta.description,
    canonicalUrl,
    jsonLd,
    cssSitePath,
    depth,
    isRelativeBase,
    bodyHtml,
  });
}

/**
 * Resolves the latest YYYY-MM-DD modification date across repo-relative paths.
 * Uses git commit dates for clean tracked files (deterministic in CI) and falls back to file mtime
 * for newly created, locally edited, or non-git builds.
 *
 * @param {string[]} repoRelativePaths Repo-relative source files that determine a page's freshness.
 * @returns {string} Latest ISO calendar date (`YYYY-MM-DD`), or empty string when none exist.
 */
function resolveLastMod(repoRelativePaths) {
  let latest = '';
  const update = (dateStr) => {
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr) && dateStr > latest) {
      latest = dateStr;
    }
  };

  for (const relPath of repoRelativePaths) {
    const absPath = path.join(REPO_ROOT, relPath);
    if (!fs.existsSync(absPath)) {
      continue;
    }
    let resolved = '';
    try {
      const status = execFileSync('git', ['status', '--porcelain', '--', relPath], {
        cwd: REPO_ROOT,
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
      }).trim();
      if (!status) {
        resolved = execFileSync('git', ['log', '-1', '--format=%cs', '--', relPath], {
          cwd: REPO_ROOT,
          encoding: 'utf8',
          stdio: ['ignore', 'pipe', 'ignore'],
        }).trim();
      }
    } catch {
      // Fall back to filesystem mtime when git is unavailable (for example, source tarballs).
    }
    if (!resolved) {
      resolved = fs.statSync(absPath).mtime.toISOString().slice(0, 10);
    }
    update(resolved);
  }
  return latest;
}

function buildSitemapXml(guides) {
  const homeLastMod = resolveLastMod([
    'index.html',
    'src/components/Editor/EditorComponents/EditorHeader.tsx',
    'src/components/Editor/EditorComponents/Instructions.tsx',
  ]);
  const guideEntries = guides.map((guide) => ({
    loc: `${SITE_ORIGIN}/guides/${guide.meta.slug}/`,
    lastmod: resolveLastMod([
      `content/guides/${guide.meta.slug}.md`,
      `public/guides/diagrams/${guide.meta.slug}-light.png`,
    ]),
  }));
  const guidesHubLastMod = [
    resolveLastMod(['scripts/build-guides.mjs']),
    ...guideEntries.map((entry) => entry.lastmod),
  ]
    .filter(Boolean)
    .sort()
    .at(-1);

  const entries = [
    { loc: `${SITE_ORIGIN}/`, lastmod: homeLastMod },
    { loc: `${SITE_ORIGIN}/guides/`, lastmod: guidesHubLastMod },
    ...guideEntries,
  ];
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries.map((entry) =>
      entry.lastmod
        ? `  <url>\n    <loc>${entry.loc}</loc>\n    <lastmod>${entry.lastmod}</lastmod>\n  </url>`
        : `  <url>\n    <loc>${entry.loc}</loc>\n  </url>`
    ),
    '</urlset>',
    '',
  ].join('\n');
}

function buildLlmsTxt(guides) {
  const base = fs.readFileSync(BASE_LLMS_PATH, 'utf8').trimEnd();
  const guideLines = [
    '',
    '## Workflow guides',
    '',
    `- [All Mermaid Slides guides](${SITE_ORIGIN}/guides/)`,
    ...guides.map(
      (guide) =>
        `- [${guide.meta.h1}](${SITE_ORIGIN}/guides/${guide.meta.slug}/): ${guide.meta.summary}`
    ),
    '',
  ];
  return `${base}\n${guideLines.join('\n')}`;
}

function renderNotFoundPage(cssSitePath, isRelativeBase) {
  const homeHref = resolveSiteUrl('/', 0, isRelativeBase);
  const guidesHref = resolveSiteUrl('/guides/', 0, isRelativeBase);
  const cssHref = resolveSiteUrl(cssSitePath, 0, isRelativeBase);
  const faviconIco = resolveSiteUrl('/favicon.ico', 0, isRelativeBase);
  const faviconSvg = resolveSiteUrl('/favicon.svg', 0, isRelativeBase);
  return `<!doctype html>
<html lang="en">
  <head>
    <meta http-equiv="Content-Security-Policy" content="${escapeHtml(GUIDE_CSP)}" />
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="referrer" content="no-referrer" />
    <meta name="robots" content="noindex" />
    <meta name="color-scheme" content="light dark" />
    <title>Page not found — Mermaid Slides</title>
    <link rel="icon" href="${escapeHtml(faviconIco)}" sizes="16x16 32x32 48x48" />
    <link rel="icon" href="${escapeHtml(faviconSvg)}" type="image/svg+xml" />
    <link rel="stylesheet" href="${escapeHtml(cssHref)}" />
  </head>
  <body class="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-6 text-center text-slate-900 antialiased dark:bg-slate-950 dark:text-slate-100">
    <main class="max-w-md space-y-4">
      <p class="text-sm font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">404</p>
      <h1 class="text-3xl font-bold tracking-tight">Page not found</h1>
      <p class="text-sm text-slate-600 dark:text-slate-400">This page does not exist on Mermaid Slides.</p>
      <div class="flex flex-wrap items-center justify-center gap-3 pt-2 text-sm font-medium">
        <a href="${escapeHtml(homeHref)}" class="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">Open Mermaid Slides</a>
        <a href="${escapeHtml(guidesHref)}" class="rounded-lg border border-slate-300 px-4 py-2 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-900">Browse guides</a>
      </div>
    </main>
  </body>
</html>
`;
}

function main() {
  const { outDir, isRelativeBase } = parseCliArgs(process.argv.slice(2));
  const cssSitePath = findBuiltCssAsset(outDir);

  const guideFiles = fs
    .readdirSync(CONTENT_DIR)
    .filter((file) => file.endsWith('.md'))
    .sort();

  const guides = guideFiles
    .map((file) => parseGuideFile(path.join(CONTENT_DIR, file)))
    .sort((a, b) => a.meta.order - b.meta.order);

  const guidesBySlug = new Map(guides.map((guide) => [guide.meta.slug, guide]));

  const guidesOutDir = path.join(outDir, 'guides');
  fs.mkdirSync(guidesOutDir, { recursive: true });
  fs.writeFileSync(
    path.join(guidesOutDir, 'index.html'),
    renderGuidesIndex(guides, cssSitePath, isRelativeBase)
  );

  for (const guide of guides) {
    const pageDir = path.join(guidesOutDir, guide.meta.slug);
    fs.mkdirSync(pageDir, { recursive: true });
    fs.writeFileSync(
      path.join(pageDir, 'index.html'),
      renderGuidePage(guide, guidesBySlug, cssSitePath, isRelativeBase)
    );
  }

  fs.writeFileSync(
    path.join(outDir, '404.html'),
    renderNotFoundPage(cssSitePath, isRelativeBase)
  );
  fs.writeFileSync(path.join(outDir, 'sitemap.xml'), buildSitemapXml(guides));
  fs.writeFileSync(path.join(outDir, 'llms.txt'), buildLlmsTxt(guides));
}

main();
