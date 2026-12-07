/**
 * Explains the editor-to-presentation workflow and the app's guarantees on the start screen. Every
 * claim here must match README.md and docs/DECISIONS.md, because users read this panel instead of
 * the repository documentation.
 */
export const Instructions = () => {
  return (
    <div className="mt-8 space-y-6">
      {/* Quick Start Guide */}
      <div className="p-4 border rounded-lg bg-blue-50 border-blue-200">
        <h3 className="font-medium mb-3 text-blue-900">
          🚀 Quick Start Guide
        </h3>
        <ol className="text-sm space-y-2 text-blue-800">
          <li><strong>1. Load Content:</strong> Choose a file or load sample content</li>
          <li><strong>2. Present:</strong> Click "Start Slideshow" to open the presentation view</li>
          <li><strong>3. Navigate:</strong> Use arrow keys to browse diagrams</li>
          <li><strong>4. Export:</strong> Open "Export" for a PDF or PowerPoint file</li>
          <li><strong>5. Exit:</strong> Press ESC to return to editor</li>
        </ol>
      </div>

      {/* Key Features */}
      <div className="p-4 border rounded-lg bg-purple-50 border-purple-200">
        <h3 className="font-medium mb-3 text-purple-900">
          ✨ Key Features
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-purple-800">
          <div>
            <div>• <strong>Presentation Mode</strong> - Distraction-free slides</div>
            <div>• <strong>File Handling</strong> - Drag & drop, browse, or paste content</div>
            <div>• <strong>Smart Navigation</strong> - Shortcuts, progress bar, grid view</div>
            <div>• <strong>Mixed Content</strong> - Mermaid diagrams + images together</div>
            <div>• <strong>PDF and PowerPoint</strong> - Export the deck in your browser</div>
          </div>
          <div>
            <div>• <strong>Zero Tracking</strong> - No analytics or data collection</div>
            <div>• <strong>Local Processing</strong> - Everything runs in your browser</div>
            <div>• <strong>Desktop First</strong> - Designed for desktop browsers</div>
            <div>• <strong>Offline Package</strong> - Runs without internet from the offline package or Docker</div>
          </div>
        </div>
      </div>

      {/* Help Link */}
      <div className="text-center">
        <p className="text-sm text-gray-600">
          For more help, visit the <a
            href="https://github.com/kanad13/mermaid-slideshow"
            target="_blank"
            rel="noopener noreferrer"
            className="underline text-blue-600 hover:opacity-80"
          >GitHub repository</a>
        </p>
      </div>
    </div>
  );
};
