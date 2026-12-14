import React, { useState } from 'react';
import { ArrowRightLeft, Search, Copy, Trash2, RefreshCw } from 'lucide-react';

export const TextTransform: React.FC<{ mode: 'reverse' | 'replace' }> = ({ mode }) => {
  const [text, setText] = useState('');
  const [find, setFind] = useState('');
  const [replace, setReplace] = useState('');

  const process = () => {
    if (mode === 'reverse') {
      setText(text.split('').reverse().join(''));
    } else {
      setText(text.replaceAll(find, replace));
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6">
      {mode === 'replace' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-zinc-50 p-4 rounded-2xl border border-zinc-200">
          <div className="space-y-1">
            <label className="text-xs font-bold text-zinc-500 uppercase ml-1">Find</label>
            <input 
              type="text" 
              value={find}
              onChange={(e) => setFind(e.target.value)}
              placeholder="Text to find..."
              className="w-full px-4 py-2 bg-white border border-zinc-200 rounded-xl outline-none focus:border-emerald-500"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-zinc-500 uppercase ml-1">Replace With</label>
            <input 
              type="text" 
              value={replace}
              onChange={(e) => setReplace(e.target.value)}
              placeholder="Replacement text..."
              className="w-full px-4 py-2 bg-white border border-zinc-200 rounded-xl outline-none focus:border-emerald-500"
            />
          </div>
        </div>
      )}

      <div className="relative">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste your text here..."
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

      <button
        onClick={process}
        className="w-full py-4 bg-emerald-600 text-white rounded-2xl hover:bg-emerald-700 transition-all font-bold flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20"
      >
        {mode === 'reverse' ? <ArrowRightLeft size={20} /> : <Search size={20} />}
        {mode === 'reverse' ? 'Reverse Text' : 'Replace All'}
      </button>
    </div>
  );
};
