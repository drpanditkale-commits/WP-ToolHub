import React, { useState } from 'react';
import { diff_match_patch } from 'diff-match-patch';
import { List, ArrowRightLeft, Copy } from 'lucide-react';
import { cn } from '../../lib/utils';

export const TextDiff: React.FC = () => {
  const [text1, setText1] = useState('');
  const [text2, setText2] = useState('');
  const [diff, setDiff] = useState<any[]>([]);

  const compare = () => {
    const dmp = new diff_match_patch();
    const d = dmp.diff_main(text1, text2);
    dmp.diff_cleanupSemantic(d);
    setDiff(d);
  };

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="text-sm font-bold text-zinc-900 ml-1">Original Text</label>
          <textarea
            value={text1}
            onChange={(e) => setText1(e.target.value)}
            placeholder="Paste original text here..."
            className="w-full h-64 p-5 bg-zinc-50 border border-zinc-200 rounded-2xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none resize-none font-mono text-sm"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-bold text-zinc-900 ml-1">Changed Text</label>
          <textarea
            value={text2}
            onChange={(e) => setText2(e.target.value)}
            placeholder="Paste changed text here..."
            className="w-full h-64 p-5 bg-zinc-50 border border-zinc-200 rounded-2xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none resize-none font-mono text-sm"
          />
        </div>
      </div>

      <button
        onClick={compare}
        className="w-full py-4 bg-emerald-600 text-white rounded-2xl hover:bg-emerald-700 transition-all font-bold flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20"
      >
        <ArrowRightLeft size={20} />
        Compare Text
      </button>

      {diff.length > 0 && (
        <div className="bg-white border border-zinc-200 rounded-3xl p-8 space-y-4">
          <h4 className="font-bold text-zinc-900">Difference Result:</h4>
          <div className="p-6 bg-zinc-50 rounded-2xl font-mono text-sm leading-relaxed whitespace-pre-wrap">
            {diff.map(([type, text], idx) => (
              <span 
                key={idx}
                className={cn(
                  type === 1 ? "bg-emerald-100 text-emerald-800" : 
                  type === -1 ? "bg-red-100 text-red-800 line-through" : ""
                )}
              >
                {text}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
