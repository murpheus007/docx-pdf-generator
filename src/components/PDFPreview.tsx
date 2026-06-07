'use client';

import { useCallback } from 'react';

interface Props {
  pdfBlob: Blob;
  onReset: () => void;
}

export default function PDFPreview({ pdfBlob, onReset }: Props) {
  const pdfUrl = URL.createObjectURL(pdfBlob);

  const handleDownload = useCallback(() => {
    const a = document.createElement('a');
    a.href = pdfUrl;
    a.download = 'generated-document.pdf';
    a.click();
  }, [pdfUrl]);

  return (
    <div>
      <div className="text-center mb-6">
        <div className="w-16 h-16 mx-auto mb-4 bg-green-100 rounded-full flex items-center justify-center">
          <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="text-xl font-bold text-slate-800">PDF Generated!</h2>
        <p className="text-slate-500 text-sm mt-1">
          {(pdfBlob.size / 1024).toFixed(1)} KB · Preview below
        </p>
      </div>

      {/* PDF Preview */}
      <div className="border border-slate-200 rounded-lg overflow-hidden mb-6 bg-slate-50">
        <iframe
          src={pdfUrl}
          className="w-full h-[500px]"
          title="PDF Preview"
        />
      </div>

      {/* Actions */}
      <div className="flex items-center justify-center gap-4">
        <button
          onClick={onReset}
          className="px-5 py-2.5 text-sm text-slate-600 hover:text-slate-800 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
        >
          ← Start Over
        </button>
        <button
          onClick={handleDownload}
          className="px-6 py-2.5 text-sm font-semibold bg-teal-600 text-white rounded-lg hover:bg-teal-700 shadow-sm transition-colors"
        >
          Download PDF
        </button>
      </div>
    </div>
  );
}
