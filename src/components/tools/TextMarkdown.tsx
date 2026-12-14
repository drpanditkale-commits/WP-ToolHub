import React, { useState } from 'react';
import Markdown from 'react-markdown';
import { FileCode, Eye, Edit3 } from 'lucide-react';
import { cn } from '../../lib/utils';

export const TextMarkdown: React.FC = () => {
  const [text, setText] = useState('# Markdown Preview\n\nTry writing some **markdown** here!\n\n- List item 1\n- List item 2\n\n```javascript\nconsole.log("Hello World");\n```');
  const [view, setView] = useState<'edit' | 'preview' | 'split'>('split');

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6">
      <div className="flex justify-center">
        <div className="bg-zinc-100 p-1 rounded-xl inline-flex">
          <button 
            onClick={() => setView('edit')}
            className={cn("px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2", view === 'edit' ? "bg-white shadow-sm text-emerald-600" : "text-zinc-500")}
          >
            <Edit3 size={16} /> Edit
          </button>
          <button 
            onClick={() => setView('split')}
            className={cn("px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2", view === 'split' ? "bg-white shadow-sm text-emerald-600" : "text-zinc-500")}
          >
            <FileCode size={16} /> Split
          </button>
          <button 
            onClick={() => setView('preview')}
            className={cn("px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2", view === 'preview' ? "bg-white shadow-sm text-emerald-600" : "text-zinc-500")}
          >
            <Eye size={16} /> Preview
          </button>
        </div>
      </div>

      <div className={cn(
        "grid gap-6 h-[600px]",
        view === 'split' ? "grid-cols-1 lg:grid-cols-2" : "grid-cols-1"
      )}>
        {(view === 'edit' || view === 'split') && (
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="w-full h-full p-6 bg-zinc-50 border border-zinc-200 rounded-3xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none resize-none font-mono text-sm leading-relaxed"
            placeholder="Write markdown here..."
          />
        )}
        {(view === 'preview' || view === 'split') && (
          <div className="w-full h-full p-8 bg-white border border-zinc-200 rounded-3xl overflow-y-auto prose prose-emerald max-w-none">
            <Markdown>{text}</Markdown>
          </div>
        )}
      </div>
    </div>
  );
};
