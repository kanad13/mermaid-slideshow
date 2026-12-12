/**
 * Global Vitest setup for jsdom unit and component tests. Mocks Mermaid because jsdom cannot run
 * SVG layout measurement; real Mermaid rendering is verified in Playwright browser tests.
 */
import '@testing-library/jest-dom';
import { vi } from 'vitest';

vi.mock('mermaid', () => ({
  default: {
    initialize: vi.fn(),
    render: vi.fn().mockResolvedValue({ svg: '<svg>test</svg>' }),
  },
}));
