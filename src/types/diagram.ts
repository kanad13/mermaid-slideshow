/**
 * Core slide model shared by the Markdown parser, presentation viewer, grid, and exporters.
 */
export interface Diagram {
  id: string;
  code: string;
  type?: DiagramType;
  src?: string; // For image diagrams
  alt?: string; // For image alt text
  title?: string; // For preceding markdown headers
}

export type DiagramType = 'sequence' | 'er' | 'flowchart' | 'diagram' | 'gantt' | 'pie' | 'git' | 'class' | 'state' | 'mindmap' | 'image';
