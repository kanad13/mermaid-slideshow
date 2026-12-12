/**
 * Verifies Markdown slide extraction (fences, headings, images, Windows line endings, quoted
 * code blocks) and diagram-type classification in mermaidParser.
 */
import { describe, it, expect } from 'vitest';
import { parseMermaidDiagrams, getDiagramType } from '../mermaidParser';

describe('mermaidParser', () => {
  describe('parseMermaidDiagrams', () => {
    it('extracts mermaid diagrams from markdown text', () => {
      const markdown = `
# Title

Some text

\`\`\`mermaid
graph TD
    A --> B
\`\`\`

More text

\`\`\`mermaid
sequenceDiagram
    A->>B: Hello
\`\`\`
      `;

      const diagrams = parseMermaidDiagrams(markdown);

      expect(diagrams).toHaveLength(2);
      expect(diagrams[0].code).toBe('graph TD\n    A --> B');
      expect(diagrams[0].type).toBe('flowchart');
      expect(diagrams[1].code).toBe('sequenceDiagram\n    A->>B: Hello');
      expect(diagrams[1].type).toBe('sequence');
    });

    it('extracts image references from markdown', () => {
      const markdown = `
# Title

![Alt text](image1.png)

Some text

![Another image](path/to/image2.jpg)
      `;

      const diagrams = parseMermaidDiagrams(markdown);

      expect(diagrams).toHaveLength(2);
      expect(diagrams[0].type).toBe('image');
      expect(diagrams[0].src).toBe('image1.png');
      expect(diagrams[0].alt).toBe('Alt text');
      expect(diagrams[1].src).toBe('path/to/image2.jpg');
    });

    it('returns empty array for text without diagrams', () => {
      const markdown = 'Just some plain text without any diagrams';
      const diagrams = parseMermaidDiagrams(markdown);

      expect(diagrams).toHaveLength(0);
    });

    it('extracts titles from preceding headers for diagrams', () => {
      const markdown = `
# Main Title

## Database Schema

\`\`\`mermaid
erDiagram
    USER { id int }
\`\`\`

## Process Flow

\`\`\`mermaid
graph TD
    A --> B
\`\`\`

### Image Example

![Sample image](example.png)
      `;

      const diagrams = parseMermaidDiagrams(markdown);

      expect(diagrams).toHaveLength(3);
      expect(diagrams[0].title).toBe('Database Schema');
      expect(diagrams[0].type).toBe('er');
      expect(diagrams[1].title).toBe('Process Flow');
      expect(diagrams[1].type).toBe('flowchart');
      expect(diagrams[2].title).toBe('Image Example');
      expect(diagrams[2].type).toBe('image');
    });

    it('handles diagrams without preceding headers', () => {
      const markdown = `
Some text without header

\`\`\`mermaid
graph TD
    A --> B
\`\`\`

![No header image](test.png)
      `;

      const diagrams = parseMermaidDiagrams(markdown);

      expect(diagrams).toHaveLength(2);
      expect(diagrams[0].title).toBeUndefined();
      expect(diagrams[1].title).toBeUndefined();
    });
  });

  describe('parseMermaidDiagrams with real-world Markdown', () => {
    it('keeps headings from files saved with Windows line endings', () => {
      const markdown =
        '# Windows title\r\n\r\n```mermaid\r\ngraph TD\r\n  A --> B\r\n```\r\n';

      const [diagram] = parseMermaidDiagrams(markdown);

      expect(diagram.title).toBe('Windows title');
      expect(diagram.code).toBe('graph TD\n  A --> B');
    });

    it('ignores headings, images, and Mermaid fences quoted inside other code blocks', () => {
      const markdown = [
        '# Install',
        '```bash',
        '# not a heading',
        '![not an image](quoted.png)',
        '```',
        '````markdown',
        '```mermaid',
        'graph TD',
        '  Quoted --> Example',
        '```',
        '````',
        '```mermaid',
        'graph TD',
        '  Real --> Slide',
        '```',
      ].join('\n');

      const diagrams = parseMermaidDiagrams(markdown);

      expect(diagrams).toHaveLength(1);
      expect(diagrams[0].title).toBe('Install');
      expect(diagrams[0].code).toBe('graph TD\n  Real --> Slide');
    });

    it('accepts tilde fences and longer backtick fences for Mermaid', () => {
      const markdown =
        '~~~mermaid\npie\n  "A" : 1\n~~~\n\n````mermaid\ngraph TD\n  A --> B\n````\n';

      const diagrams = parseMermaidDiagrams(markdown);

      expect(diagrams.map((diagram) => diagram.type)).toEqual([
        'pie',
        'flowchart',
      ]);
    });

    it('extracts every image on a line', () => {
      const diagrams = parseMermaidDiagrams(
        '![One](one.png) and ![Two](two.png)'
      );

      expect(diagrams.map((diagram) => diagram.src)).toEqual([
        'one.png',
        'two.png',
      ]);
    });

    it('drops an optional image title but keeps spaces in the destination', () => {
      const diagrams = parseMermaidDiagrams(
        '![Titled](titled.png "Caption") ![Spaced](my image.png)'
      );

      expect(diagrams.map((diagram) => diagram.src)).toEqual([
        'titled.png',
        'my image.png',
      ]);
    });

    it('gives every slide a unique id regardless of kind', () => {
      const diagrams = parseMermaidDiagrams(
        '![One](one.png)\n```mermaid\ngraph TD\n  A --> B\n```\n![Two](two.png)'
      );

      expect(new Set(diagrams.map((diagram) => diagram.id)).size).toBe(3);
    });
  });

  describe('getDiagramType', () => {
    it('classifies git graphs', () => {
      expect(getDiagramType('gitGraph\n  commit')).toBe('git');
    });

    it('classifies mindmap diagrams', () => {
      expect(getDiagramType('mindmap\n  root((Mermaid Slides))')).toBe('mindmap');
    });

    it('classifies the flowchart keyword', () => {
      expect(getDiagramType('flowchart LR\n  A --> B')).toBe('flowchart');
    });

    it('classifies by the declaration, not by words inside labels', () => {
      expect(getDiagramType('stateDiagram-v2\n  idle --> graphing')).toBe(
        'state'
      );
      expect(getDiagramType('classDiagram\n  class piechart')).toBe('class');
      expect(getDiagramType('gantt\n  title Sequence of graph work')).toBe(
        'gantt'
      );
    });

    it('skips front matter, directives, and comments before the declaration', () => {
      const code =
        '---\ntitle: Example\n---\n%%{init: {"theme": "forest"}}%%\n%% comment\nsequenceDiagram\n  A->>B: Hi';

      expect(getDiagramType(code)).toBe('sequence');
    });

    it('correctly identifies sequence diagrams', () => {
      expect(getDiagramType('sequenceDiagram\nA->>B: Hello')).toBe('sequence');
    });

    it('correctly identifies flowchart diagrams', () => {
      expect(getDiagramType('graph TD\nA --> B')).toBe('flowchart');
    });

    it('correctly identifies ER diagrams', () => {
      expect(getDiagramType('erDiagram\nUSER { id int }')).toBe('er');
    });

    it('defaults to diagram for unknown types', () => {
      expect(getDiagramType('unknown diagram type')).toBe('diagram');
    });
  });
});
