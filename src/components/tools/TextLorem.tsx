import React, { useState } from 'react';
import { Type, Copy, RefreshCw } from 'lucide-react';

export const TextLorem: React.FC = () => {
  const [paragraphs, setParagraphs] = useState(3);
  const [type, setType] = useState<'paragraphs' | 'sentences' | 'words'>('paragraphs');
  const [text, setText] = useState('');

  const LOREM = "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.";

  const generate = () => {
    let result = '';
    if (type === 'paragraphs') {
      result = Array(paragraphs).fill(LOREM).join('\n\n');
    } else if (type === 'sentences') {
      const sentences = LOREM.split('. ');
      result = Array(paragraphs).fill(0).map(() => sentences[Math.floor(Math.random() * sentences.length)]).join('. ') + '.';
    } else {
      const words = LOREM.split(' ');
      result = Array(paragraphs).fill(0).map(() => words[Math.floor(Math.random() * words.length)]).join(' ');
    }
    setText(result);
  };

  React.useEffect(() => {
    generate();
  }, [paragraphs, type]);

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center gap-4 bg-zinc-50 p-4 rounded-2xl border border-zinc-200">
        <div className="flex items-center gap-2">
          <label className="text-sm font-bold text-zinc-700">Count:</label>
          <input 
            type="number" 
            min="1" 
            max="50"
            value={paragraphs}
            onChange={(e) => setParagraphs(parseInt(e.target.value) || 1)}
            className="w-20 px-3 py-1.5 bg-white border border-zinc-200 rounded-lg outline-none"
          />
        </div>
        <div className="flex bg-white p-1 rounded-lg border border-zinc-200">
          {(['paragraphs', 'sentences', 'words'] as const).map(t => (
            <button
              key={t}
              onClick={() => setType(t)}
              className={cn(
                "px-3 py-1 rounded text-xs font-bold capitalize transition-all",
                type === t ? "bg-emerald-600 text-white" : "text-zinc-500 hover:bg-zinc-50"
              )}
            >
              {t}
            </button>
          ))}
        </div>
        <button 
          onClick={generate}
          className="ml-auto flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-600 rounded-xl hover:bg-emerald-100 transition-colors text-sm font-bold"
        >
          <RefreshCw size={16} />
          Regenerate
        </button>
      </div>

      <div className="relative">
        <div className="w-full h-96 p-8 bg-white border border-zinc-200 rounded-3xl overflow-y-auto text-zinc-700 leading-relaxed whitespace-pre-wrap">
          {text}
        </div>
        <button 
          onClick={() => navigator.clipboard.writeText(text)}
          className="absolute top-4 right-4 p-2 bg-white border border-zinc-200 rounded-xl text-zinc-500 hover:text-emerald-600 transition-all shadow-sm"
        >
          <Copy size={18} />
        </button>
      </div>
    </div>
  );
};

import { cn } from '../../lib/utils';
