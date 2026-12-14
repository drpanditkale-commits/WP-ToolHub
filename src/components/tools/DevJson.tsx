import React, { useState } from 'react';
import { FileJson, Copy, Trash2, CheckCircle2, AlertCircle } from 'lucide-react';

export const DevJson: React.FC = () => {
  const [input, setInput] = useState('');
  const [error, setError] = useState<string | null>(null);

  const format = (type: 'pretty' | 'minify') => {
    try {
      const parsed = JSON.parse(input);
      const result = type === 'pretty' ? JSON.stringify(parsed, null, 2) : JSON.stringify(parsed);
      setInput(result);
      setError(null);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const validate = () => {
    try {
      JSON.parse(input);
      setError(null);
      alert('Valid JSON!');
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileJson className="text-emerald-600" size={24} />
          <h3 className="font-bold text-zinc-900">JSON Formatter & Validator</h3>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => format('pretty')}
            className="px-4 py-2 bg-emerald-50 text-emerald-600 rounded-xl hover:bg-emerald-100 transition-colors text-sm font-medium"
          >
            Beautify
          </button>
          <button 
            onClick={() => format('minify')}
            className="px-4 py-2 bg-zinc-100 text-zinc-600 rounded-xl hover:bg-zinc-200 transition-colors text-sm font-medium"
          >
            Minify
          </button>
          <button 
            onClick={validate}
            className="px-4 py-2 bg-zinc-900 text-white rounded-xl hover:bg-zinc-800 transition-colors text-sm font-medium"
          >
            Validate
          </button>
        </div>
      </div>

      <div className="relative">
        <textarea
          value={input}
          onChange={(e) => { setInput(e.target.value); setError(null); }}
          placeholder="Paste your JSON here..."
          className={cn(
            "w-full h-96 p-6 bg-zinc-50 border rounded-3xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none resize-none font-mono text-sm leading-relaxed transition-all",
            error ? "border-red-300 bg-red-50/30" : "border-zinc-200"
          )}
        />
        <div className="absolute top-4 right-4 flex gap-2">
          <button 
            onClick={() => navigator.clipboard.writeText(input)}
            className="p-2 bg-white border border-zinc-200 rounded-xl text-zinc-500 hover:text-emerald-600 transition-all shadow-sm"
          >
            <Copy size={18} />
          </button>
          <button 
            onClick={() => setInput('')}
            className="p-2 bg-white border border-zinc-200 rounded-xl text-zinc-500 hover:text-red-600 transition-all shadow-sm"
          >
            <Trash2 size={18} />
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-100 rounded-2xl flex items-start gap-3 text-red-600 text-sm">
          <AlertCircle size={18} className="shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Invalid JSON</p>
            <p className="opacity-80">{error}</p>
          </div>
        </div>
      )}
    </div>
  );
};

import { cn } from '../../lib/utils';
