'use client';

import { useState, useRef, useCallback } from 'react';
import type { Template } from '@/types';

interface Props {
  onUploaded: (template: Template) => void;
}

export default function FileUpload({ onUploaded }: Props) {
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(async (file: File) => {
    if (!file.name.endsWith('.docx')) {
      setError('Please upload a .docx file');
      return;
    }

    setUploading(true);
    setError(null);

    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
      const formData = new FormData();
      formData.append('template', file);

      const response = await fetch(`${API_URL}/api/templates`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `Upload failed: ${response.status}`);
      }

      const data = await response.json();
      if (data.success && data.template) {
        onUploaded(data.template);
      } else {
        throw new Error('Invalid response from server');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  }, [onUploaded]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  return (
    <div className="text-center">
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => fileRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-12 cursor-pointer transition-all ${
          dragOver
            ? 'border-teal-500 bg-teal-50'
            : 'border-slate-300 hover:border-teal-400 hover:bg-slate-50'
        }`}
      >
        <input
          ref={fileRef}
          type="file"
          accept=".docx"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
          }}
        />

        {uploading ? (
          <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 border-3 border-teal-600 border-t-transparent rounded-full animate-spin" />
            <p className="text-slate-600 font-medium">Uploading & parsing...</p>
          </div>
        ) : (
          <>
            <div className="w-16 h-16 mx-auto mb-4 bg-slate-100 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            </div>
            <p className="text-lg font-semibold text-slate-700 mb-1">
              Drop your DOCX template here
            </p>
            <p className="text-slate-400 text-sm">
              or click to browse · .docx files only
            </p>
          </>
        )}
      </div>

      {error && (
        <p className="mt-3 text-red-600 text-sm">{error}</p>
      )}

      <div className="mt-6 text-left bg-slate-50 rounded-lg p-4">
        <p className="text-sm font-semibold text-slate-600 mb-2">Template format:</p>
        <p className="text-sm text-slate-500">
          Use <code className="bg-slate-200 px-1.5 py-0.5 rounded text-slate-700 font-mono text-xs">{'{{field_name}}'}</code> placeholders in your DOCX where you want data injected.
          Example: <code className="bg-slate-200 px-1.5 py-0.5 rounded text-slate-700 font-mono text-xs">{'{{client_name}}'}</code>,{' '}
          <code className="bg-slate-200 px-1.5 py-0.5 rounded text-slate-700 font-mono text-xs">{'{{invoice_date}}'}</code>
        </p>
      </div>
    </div>
  );
}
