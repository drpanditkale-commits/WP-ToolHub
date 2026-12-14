import React, { useState } from 'react';
import { format } from 'sql-formatter';
import { Terminal, Copy, Trash2, CheckCircle2, AlertCircle } from 'lucide-react';

export const DevSql: React.FC = () => {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleFormat = () => {
    try {
      const formatted = format(input, {
        language: 'sql',
        keywordCase: 'upper',
        tabWidth: 2
      });
      setOutput(formatted);
      setError(null);
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Terminal className="text-emerald-600" size={24} />
          <h3 className="font-bold text-zinc-900">SQL Formatter</h3>
        </div>
        <button 
          onClick={handleFormat}
          className="px-6 py-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-all font-bold shadow-lg shadow-emerald-600/20"
        >
          Format SQL
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="relative">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste your SQL query here..."
            className="w-full h-96 p-6 bg-zinc-50 border border-zinc-200 rounded-3xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none resize-none font-mono text-sm leading-relaxed"
          />
          <button 
            onClick={() => setInput('')}
            className="absolute top-4 right-4 p-2 bg-white border border-zinc-200 rounded-xl text-zinc-400 hover:text-red-500 transition-all"
          >
            <Trash2 size={18} />
          </button>
        </div>
        <div className="relative">
          <textarea
            value={output}
            readOnly
            placeholder="Formatted SQL will appear here..."
            className="w-full h-96 p-6 bg-emerald-50/30 border border-emerald-100 rounded-3xl outline-none resize-none font-mono text-sm text-emerald-900 leading-relaxed"
          />
          {output && (
            <button 
              onClick={() => navigator.clipboard.writeText(output)}
              className="absolute top-4 right-4 p-2 bg-white border border-emerald-100 rounded-xl text-emerald-600 hover:bg-emerald-50 transition-all shadow-sm"
            >
              <Copy size={18} />
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-100 rounded-2xl flex items-start gap-3 text-red-600 text-sm">
          <AlertCircle size={18} className="shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Format Error</p>
            <p className="opacity-80">{error}</p>
          </div>
        </div>
      )}
    </div>
  );
};
