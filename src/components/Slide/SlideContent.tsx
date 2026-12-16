/**
 * Renders one slide body (a Mermaid diagram or a Markdown image) for the viewer, the grid, and the
 * print deck, and reports when it has settled so printing can wait for it.
 *
 * Markdown-derived values (image URLs, alt text, diagram source, error text) reach the DOM only
 * through React text and attributes. The only injected markup is SVG returned by Mermaid, which runs
 * with `securityLevel: 'strict'`.
 */
import { useEffect, useRef, useState } from 'react';
import { renderMermaid } from '../../utils/mermaidRenderer';
import type { Diagram } from '../../types/diagram';

type SlideVariant = 'screen' | 'thumbnail' | 'print';

/** Loading, rendered, or failed; exposed as `data-slide-state` for print readiness and tests. */
type SlideState = 'loading' | 'ready' | 'error';

interface SlideContentProps {
  diagram: Diagram;
  variant: SlideVariant;
  /** Called once the slide reaches `ready` or `error` for its current source. */
  onSettled?: () => void;
}

const errorMessage = (error: unknown): string =>
  error instanceof Error && error.message ? error.message : 'Unknown error';

interface SlideErrorProps {
  heading: string;
  message: string;
  source?: string;
  variant: SlideVariant;
}

const SlideError = ({ heading, message, source, variant }: SlideErrorProps) => {
  if (variant === 'thumbnail') {
    return <p className="text-xs font-medium text-red-600 dark:text-red-400">{heading}</p>;
  }

  return (
    <div className="slide-error max-w-3xl w-full rounded-xl border border-red-200 bg-red-50 p-5 text-center text-red-700 dark:border-red-900/70 dark:bg-red-950/50 dark:text-red-300">
      <p className="font-semibold">{heading}</p>
      <p className="mt-1 text-sm break-words">{message}</p>
      {source && (
        <pre className="mt-3 max-h-48 overflow-auto rounded-lg border border-red-200/70 bg-white/80 p-3 text-left text-xs text-slate-800 whitespace-pre-wrap break-words dark:border-red-900/60 dark:bg-slate-950/80 dark:text-slate-200">
          {source}
        </pre>
      )}
    </div>
  );
};

const useSettledCallback = (state: SlideState, onSettled?: () => void) => {
  const callback = useRef(onSettled);
  callback.current = onSettled;

  useEffect(() => {
    if (state !== 'loading') {
      callback.current?.();
    }
  }, [state]);
};

const MermaidSlide = ({ diagram, variant, onSettled }: SlideContentProps) => {
  const [result, setResult] = useState<
    | { state: 'loading' }
    | { state: 'ready'; svg: string }
    | { state: 'error'; message: string }
  >({ state: 'loading' });

  useEffect(() => {
    let current = true;
    setResult({ state: 'loading' });
    // Print pages always render in light mode even when the browser prefers dark mode (ADR-010).
    renderMermaid(diagram.code, variant === 'print' ? { theme: 'light' } : undefined).then(
      (svg) => current && setResult({ state: 'ready', svg }),
      (error: unknown) =>
        current && setResult({ state: 'error', message: errorMessage(error) })
    );
    return () => {
      current = false;
    };
  }, [diagram.code, variant]);

  useSettledCallback(result.state, onSettled);

  return (
    <div
      className="slide-diagram flex h-full w-full items-center justify-center"
      data-slide-state={result.state}
    >
      {result.state === 'loading' && (
        <p className="text-sm text-slate-500 dark:text-slate-400">Rendering diagram...</p>
      )}
      {result.state === 'error' && (
        <SlideError
          heading="Error rendering diagram"
          message={result.message}
          source={diagram.code}
          variant={variant}
        />
      )}
      {result.state === 'ready' && (
        <div
          className="slide-svg h-full w-full"
          // Mermaid-produced SVG is the only markup allowed in a render container.
          dangerouslySetInnerHTML={{ __html: result.svg }}
        />
      )}
    </div>
  );
};

const ImageSlide = ({ diagram, variant, onSettled }: SlideContentProps) => {
  const [state, setState] = useState<SlideState>('loading');
  const image = useRef<HTMLImageElement>(null);

  useEffect(() => {
    // An image already in the memory cache can finish before React attaches its load listener.
    const element = image.current;
    if (element?.complete) {
      setState(element.naturalWidth > 0 ? 'ready' : 'error');
    }
  }, []);

  useSettledCallback(state, onSettled);

  if (state === 'error') {
    return (
      <div
        className="flex h-full w-full items-center justify-center"
        data-slide-state="error"
      >
        <SlideError
          heading="Error loading image"
          message={diagram.src ?? ''}
          variant={variant}
        />
      </div>
    );
  }

  return (
    <div
      className="flex h-full w-full min-h-0 min-w-0 items-center justify-center overflow-hidden"
      data-slide-state={state}
    >
      <img
        ref={image}
        src={diagram.src}
        alt={diagram.alt || 'Slide image'}
        referrerPolicy="no-referrer"
        className="block max-h-full max-w-full object-contain"
        onLoad={() => {
          const element = image.current;
          // Decoding before reporting keeps a print from capturing a blank image box.
          Promise.resolve(element?.decode?.())
            .catch(() => undefined)
            .then(() => setState('ready'));
        }}
        onError={() => setState('error')}
      />
    </div>
  );
};

export const SlideContent = (props: SlideContentProps) =>
  props.diagram.type === 'image' ? (
    // A new source is a new image element, so load state never carries across sources.
    <ImageSlide key={props.diagram.src} {...props} />
  ) : (
    <MermaidSlide {...props} />
  );
