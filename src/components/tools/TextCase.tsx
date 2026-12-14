import React, { useState } from 'react';
import { Copy, Trash2, CaseSensitive, Type } from 'lucide-react';

export const TextCase: React.FC = () => {
  const [text, setText] = useState('');

  const transform = (type: 'upper' | 'lower' | 'sentence' | 'title' | 'camel' | 'snake') => {
    let result = text;
    switch (type) {
      case 'upper': result = text.toUpperCase(); break;
      case 'lower': result = text.toLowerCase(); break;
      case 'sentence': 
        result = text.toLowerCase().replace(/(^\s*\w|[\.\!\?]\s*\w)/g, c => c.toUpperCase());
        break;
      case 'title':
        result = text.toLowerCase().split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
        break;
      case 'camel':
        result = text.toLowerCase().replace(/[^a-zA-Z0-9]+(.)/g, (m, chr) => chr.toUpperCase());
        break;
      case 'snake':
        result = text.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');
        break;
    }
    setText(result);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6">
      <div className="relative">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste your text here..."
          className="w-full h-64 p-6 bg-zinc-50 border border-zinc-200 rounded-3xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none resize-none font-mono text-sm leading-relaxed"
        />
        <div className="absolute top-4 right-4 flex gap-2">
          <button 
            onClick={copyToClipboard}
            className="p-2 bg-white border border-zinc-200 rounded-xl text-zinc-500 hover:text-emerald-600 hover:border-emerald-200 transition-all shadow-sm"
            title="Copy"
          >
            <Copy size={18} />
          </button>
          <button 
            onClick={() => setText('')}
            className="p-2 bg-white border border-zinc-200 rounded-xl text-zinc-500 hover:text-red-600 hover:border-red-200 transition-all shadow-sm"
            title="Clear"
          >
            <Trash2 size={18} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {[
          { id: 'upper', label: 'UPPERCASE', icon: Type },
          { id: 'lower', label: 'lowercase', icon: Type },
          { id: 'sentence', label: 'Sentence case', icon: CaseSensitive },
          { id: 'title', label: 'Title Case', icon: CaseSensitive },
          { id: 'camel', label: 'camelCase', icon: Type },
          { id: 'snake', label: 'snake_case', icon: Type },
        ].map((btn) => (
          <button
            key={btn.id}
            onClick={() => transform(btn.id as any)}
            className="flex items-center justify-center gap-2 px-4 py-3 bg-white border border-zinc-200 rounded-2xl hover:border-emerald-500 hover:bg-emerald-50 hover:text-emerald-600 transition-all font-medium text-sm"
          >
            <btn.icon size={16} />
            {btn.label}
          </button>
        ))}
      </div>
    </div>
  );
};
