import React, { useState } from 'react';
import { Trash2, Eraser, RefreshCw, Copy } from 'lucide-react';

export const TextClean: React.FC = () => {
  const [text, setText] = useState('');

  const clean = (type: 'spaces' | 'lines' | 'all') => {
    let result = text;
    if (type === 'spaces' || type === 'all') {
      result = result.replace(/[ \t]+/g, ' ').trim();
    }
    if (type === 'lines' || type === 'all') {
      result = result.replace(/\n\s*\n/g, '\n').trim();
    }
    setText(result);
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6">
      <div className="relative">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste messy text here to clean it up..."
          className="w-full h-80 p-6 bg-zinc-50 border border-zinc-200 rounded-3xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none resize-none font-mono text-sm leading-relaxed"
        />
        <div className="absolute top-4 right-4 flex gap-2">
          <button 
            onClick={() => navigator.clipboard.writeText(text)}
            className="p-2 bg-white border border-zinc-200 rounded-xl text-zinc-500 hover:text-emerald-600 transition-all shadow-sm"
          >
            <Copy size={18} />
          </button>
          <button 
            onClick={() => setText('')}
            className="p-2 bg-white border border-zinc-200 rounded-xl text-zinc-500 hover:text-red-600 transition-all shadow-sm"
          >
            <Trash2 size={18} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          onClick={() => clean('spaces')}
          className="flex items-center justify-center gap-2 px-6 py-4 bg-white border border-zinc-200 rounded-2xl hover:border-emerald-500 hover:bg-emerald-50 hover:text-emerald-600 transition-all font-bold"
        >
          <Eraser size={20} />
          Remove Extra Spaces
        </button>
        <button
          onClick={() => clean('lines')}
          className="flex items-center justify-center gap-2 px-6 py-4 bg-white border border-zinc-200 rounded-2xl hover:border-emerald-500 hover:bg-emerald-50 hover:text-emerald-600 transition-all font-bold"
        >
          <RefreshCw size={20} />
          Remove Empty Lines
        </button>
        <button
          onClick={() => clean('all')}
          className="flex items-center justify-center gap-2 px-6 py-4 bg-emerald-600 text-white rounded-2xl hover:bg-emerald-700 transition-all font-bold shadow-lg shadow-emerald-600/20"
        >
          <Eraser size={20} />
          Clean Everything
        </button>
      </div>
    </div>
  );
};
