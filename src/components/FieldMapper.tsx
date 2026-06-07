'use client';

import { useState, useEffect, useCallback } from 'react';
import { Template } from '@/types';

interface Props {
  template: Template;
  data: Record<string, string>;
  onChange: (data: Record<string, string>) => void;
  onGenerate: () => void;
  loading: boolean;
}

export default function FieldMapper({ template, data, onChange, onGenerate, loading }: Props) {
  const [localData, setLocalData] = useState<Record<string, string>>(data);

  useEffect(() => {
    onChange(localData);
  }, [localData, onChange]);

  const handleChange = useCallback((key: string, value: string) => {
    setLocalData(prev => ({ ...prev, [key]: value }));
  }, []);

  const filledCount = template.fields.filter(f => localData[f.key]?.trim()).length;
  const allFilled = filledCount === template.fields.length;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Map Fields</h2>
          <p className="text-slate-500 text-sm mt-1">
            Fill in the values for each field in <span className="font-medium">{template.name}</span>
          </p>
        </div>
        <div className="text-sm text-slate-500">
          <span className="font-semibold text-teal-600">{filledCount}</span> / {template.fields.length} filled
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        {template.fields.map((field) => (
          <div key={field.key}>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              {field.label}
              {field.required && <span className="text-red-400 ml-0.5">*</span>}
              <span className="text-slate-400 font-normal ml-2 text-xs font-mono">
                {`{{${field.key}}}`}
              </span>
            </label>
            <input
              type="text"
              value={localData[field.key] || ''}
              onChange={(e) => handleChange(field.key, e.target.value)}
              placeholder={`Enter ${field.label.toLowerCase()}`}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-shadow"
            />
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-slate-100">
        <button
          onClick={() => window.location.reload()}
          className="px-4 py-2 text-sm text-slate-500 hover:text-slate-700 transition-colors"
        >
          ← Upload different template
        </button>

        <button
          onClick={onGenerate}
          disabled={!allFilled || loading}
          className={`px-6 py-2.5 rounded-lg text-sm font-semibold transition-all ${
            allFilled && !loading
              ? 'bg-teal-600 text-white hover:bg-teal-700 shadow-sm'
              : 'bg-slate-100 text-slate-400 cursor-not-allowed'
          }`}
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Generating...
            </span>
          ) : (
            'Generate PDF →'
          )}
        </button>
      </div>
    </div>
  );
}
