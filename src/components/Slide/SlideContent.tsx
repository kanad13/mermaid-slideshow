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
    return <p className="text-xs text-red-600">{heading}</p>;
  }

  return (
    <div className="slide-error max-w-3xl w-full rounded-md border border-red-300 bg-red-50 p-4 text-center text-red-700">
      <p className="font-medium">{heading}</p>
      <p className="mt-1 text-sm break-words">{message}</p>
      {source && (
        <pre className="mt-2 max-h-48 overflow-auto rounded-md bg-gray-100 p-2 text-left text-xs text-gray-800 whitespace-pre-wrap break-words">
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
    renderMermaid(diagram.code).then(
      (svg) => current && setResult({ state: 'ready', svg }),
      (error: unknown) =>
        current && setResult({ state: 'error', message: errorMessage(error) })
    );
    return () => {
      current = false;
    };
  }, [diagram.code]);

  useSettledCallback(result.state, onSettled);

  return (
    <div
      className="slide-diagram flex h-full w-full items-center justify-center"
      data-slide-state={result.state}
    >
      {result.state === 'loading' && (
        <p className="text-gray-500 text-sm">Rendering diagram...</p>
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
      className="flex h-full w-full items-center justify-center"
      data-slide-state={state}
    >
      <img
        ref={image}
        src={diagram.src}
        alt={diagram.alt || 'Slide image'}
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
