/**
 * Extracts slides from Markdown: each Mermaid fence becomes a diagram slide and each Markdown image
 * becomes an image slide. The nearest preceding heading titles the next slide only.
 *
 * The scanner follows the CommonMark fence rules that change which slides appear: a fence opens with
 * three or more backticks or tildes indented at most three spaces, closes with the same character
 * repeated at least as often, and runs to the end of the document when unclosed. Headings and images
 * inside non-Mermaid fences are source text, not slides.
 */
import { Diagram, DiagramType } from '../types/diagram';

const FENCE_OPEN = /^ {0,3}(`{3,}|~{3,})\s*([^`\s]*)[^`]*$/;
const HEADING = /^ {0,3}#{1,6}\s+(.+?)(?:\s+#+)?\s*$/;
// Destinations stop at the first `)`; balanced parentheses are a recorded backlog item.
// Unencoded spaces stay part of the destination because earlier releases accepted them.
const IMAGE = /!\[([^\]]*)\]\(([^)]+?)(?:\s+"[^"]*")?\)/g;

const isFenceClose = (line: string, fence: string): boolean => {
  const trimmed = line.trim();
  return (
    trimmed.length >= fence.length &&
    /^ {0,3}\S/.test(line) &&
    [...trimmed].every((character) => character === fence[0])
  );
};

export const parseMermaidDiagrams = (text: string): Diagram[] => {
  const diagrams: Diagram[] = [];
  const lines = text.split(/\r\n|\r|\n/);
  let currentTitle: string | undefined;

  for (let index = 0; index < lines.length; index++) {
    const line = lines[index];
    const fence = line.match(FENCE_OPEN);

    if (fence) {
      let endIndex = index + 1;
      while (
        endIndex < lines.length &&
        !isFenceClose(lines[endIndex], fence[1])
      ) {
        endIndex++;
      }

      if (fence[2].toLowerCase() === 'mermaid') {
        const code = lines
          .slice(index + 1, endIndex)
          .join('\n')
          .trim();
        diagrams.push({
          code,
          id: `slide-${diagrams.length}`,
          type: getDiagramType(code),
          title: currentTitle,
        });
        currentTitle = undefined;
      }

      index = endIndex;
      continue;
    }

    const heading = line.match(HEADING);
    if (heading) {
      currentTitle = heading[1].trim();
      continue;
    }

    for (const image of line.matchAll(IMAGE)) {
      diagrams.push({
        code: '',
        id: `slide-${diagrams.length}`,
        type: 'image',
        src: image[2],
        alt: image[1],
        title: currentTitle,
      });
      currentTitle = undefined;
    }
  }

  return diagrams;
};

const DECLARATIONS: ReadonlyArray<[RegExp, DiagramType]> = [
  [/^sequenceDiagram\b/, 'sequence'],
  [/^erDiagram\b/, 'er'],
  [/^(?:graph|flowchart)\b/, 'flowchart'],
  [/^gantt\b/, 'gantt'],
  [/^pie\b/, 'pie'],
  [/^gitGraph\b/, 'git'],
  [/^classDiagram\b/, 'class'],
  [/^stateDiagram\b/, 'state'],
];

/** Classifies a diagram by its declaration line, after optional front matter, directives, and comments. */
export const getDiagramType = (code: string): DiagramType => {
  const lines = code.split('\n').map((line) => line.trim());
  let index = 0;

  if (lines[0] === '---') {
    const end = lines.indexOf('---', 1);
    index = end === -1 ? lines.length : end + 1;
  }

  const declaration = lines
    .slice(index)
    .find((line) => line !== '' && !line.startsWith('%%'));

  const match = DECLARATIONS.find(([pattern]) =>
    pattern.test(declaration ?? '')
  );
  return match ? match[1] : 'diagram';
};
