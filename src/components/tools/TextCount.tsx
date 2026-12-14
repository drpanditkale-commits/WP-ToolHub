import React, { useState } from 'react';
import { AlignLeft, Hash, Type, WrapText } from 'lucide-react';

export const TextCount: React.FC = () => {
  const [text, setText] = useState('');

  const stats = {
    words: text.trim() ? text.trim().split(/\s+/).length : 0,
    chars: text.length,
    charsNoSpace: text.replace(/\s/g, '').length,
    lines: text.trim() ? text.split('\n').length : 0,
    sentences: text.trim() ? text.split(/[.!?]+/).filter(Boolean).length : 0,
    readingTime: Math.ceil((text.trim() ? text.trim().split(/\s+/).length : 0) / 200)
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          { label: 'Words', value: stats.words, icon: AlignLeft, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Chars', value: stats.chars, icon: Type, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'Lines', value: stats.lines, icon: WrapText, color: 'text-purple-600', bg: 'bg-purple-50' },
          { label: 'Sentences', value: stats.sentences, icon: Hash, color: 'text-orange-600', bg: 'bg-orange-50' },
          { label: 'No Spaces', value: stats.charsNoSpace, icon: Type, color: 'text-pink-600', bg: 'bg-pink-50' },
          { label: 'Read Time', value: `${stats.readingTime}m`, icon: AlignLeft, color: 'text-zinc-600', bg: 'bg-zinc-50' },
        ].map((stat, idx) => (
          <div key={idx} className="bg-white border border-zinc-200 p-4 rounded-2xl text-center space-y-1">
            <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center mx-auto mb-2", stat.bg, stat.color)}>
              <stat.icon size={18} />
            </div>
            <p className="text-2xl font-bold text-zinc-900">{stat.value}</p>
            <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider">{stat.label}</p>
          </div>
        ))}
      </div>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Type or paste your text here for real-time analysis..."
        className="w-full h-80 p-6 bg-zinc-50 border border-zinc-200 rounded-3xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none resize-none font-mono text-sm leading-relaxed"
      />
    </div>
  );
};

import { cn } from '../../lib/utils';
