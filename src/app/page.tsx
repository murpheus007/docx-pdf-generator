'use client';

import { useState, useCallback } from 'react';
import { Template } from '@/types';
import FileUpload from '@/components/FileUpload';
import FieldMapper from '@/components/FieldMapper';
import PDFPreview from '@/components/PDFPreview';

export default function Home() {
  const [step, setStep] = useState<'upload' | 'map' | 'generate'>('upload');
  const [template, setTemplate] = useState<Template | null>(null);
  const [fieldData, setFieldData] = useState<Record<string, string>>({});
  const [pdfBlob, setPdfBlob] = useState<Blob | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleTemplateUploaded = useCallback((t: Template) => {
    setTemplate(t);
    setFieldData({});
    setStep('map');
    setError(null);
  }, []);

  const handleFieldsMapped = useCallback((data: Record<string, string>) => {
    setFieldData(data);
  }, []);

  const handleGenerate = useCallback(async () => {
    if (!template) return;
    setLoading(true);
    setError(null);

    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

      const response = await fetch(`${API_URL}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          templateId: template.id,
          data: fieldData,
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `Generation failed: ${response.status}`);
      }

      const blob = await response.blob();
      setPdfBlob(blob);
      setStep('generate');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Generation failed');
    } finally {
      setLoading(false);
    }
  }, [template, fieldData]);

  const handleReset = useCallback(() => {
    setStep('upload');
    setTemplate(null);
    setFieldData({});
    setPdfBlob(null);
    setError(null);
  }, []);

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="max-w-4xl mx-auto px-6 py-12">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-slate-800 mb-3">
            DOCX → PDF Generator
          </h1>
          <p className="text-slate-500 text-lg">
            Upload a DOCX template, map the fields, and generate a high-fidelity PDF
          </p>
        </div>

        {/* Steps indicator */}
        <div className="flex items-center justify-center gap-4 mb-10">
          {['upload', 'map', 'generate'].map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-colors ${
                  step === s
                    ? 'bg-teal-600 text-white'
                    : i < ['upload', 'map', 'generate'].indexOf(step)
                    ? 'bg-teal-100 text-teal-700'
                    : 'bg-slate-200 text-slate-400'
                }`}
              >
                {i + 1}
              </div>
              <span
                className={`text-sm font-medium capitalize ${
                  step === s ? 'text-slate-800' : 'text-slate-400'
                }`}
              >
                {s}
              </span>
              {i < 2 && <div className="w-12 h-px bg-slate-200 mx-1" />}
            </div>
          ))}
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Content */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
          {step === 'upload' && <FileUpload onUploaded={handleTemplateUploaded} />}

          {step === 'map' && template && (
            <FieldMapper
              template={template}
              data={fieldData}
              onChange={handleFieldsMapped}
              onGenerate={handleGenerate}
              loading={loading}
            />
          )}

          {step === 'generate' && pdfBlob && (
            <PDFPreview pdfBlob={pdfBlob} onReset={handleReset} />
          )}
        </div>

        {/* Footer */}
        <div className="text-center mt-8 text-sm text-slate-400">
          Built by Murpheus · Portfolio: murpheus.me
        </div>
      </div>
    </main>
  );
}
