import React, { useState } from 'react';
import { Code, Braces, Terminal, Copy, Trash2 } from 'lucide-react';

export const DevMinify: React.FC = () => {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');

  const minify = () => {
    // Simple regex-based minification for demo purposes
    // In a real app, you'd use a library like terser or cssnano
    let result = input
      .replace(/\/\*[\s\S]*?\*\/|([^\\:]|^)\/\/.*$/gm, '$1') // remove comments
      .replace(/\s+/g, ' ') // collapse whitespace
      .replace(/\s*([{};,:])\s*/g, '$1') // remove spaces around symbols
      .trim();
    setOutput(result);
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="text-sm font-bold text-zinc-900 ml-1">Source Code</label>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste HTML, CSS, or JS here..."
            className="w-full h-64 p-5 bg-zinc-50 border border-zinc-200 rounded-2xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none resize-none font-mono text-sm"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-bold text-zinc-900 ml-1">Minified Output</label>
          <div className="relative">
            <textarea
              value={output}
              readOnly
              placeholder="Minified code will appear here..."
              className="w-full h-64 p-5 bg-emerald-50/30 border border-emerald-100 rounded-2xl outline-none resize-none font-mono text-sm text-emerald-900"
            />
            {output && (
              <button 
                onClick={() => navigator.clipboard.writeText(output)}
                className="absolute top-3 right-3 p-2 bg-white border border-emerald-100 rounded-xl text-emerald-600 hover:bg-emerald-50 transition-all shadow-sm"
              >
                <Copy size={16} />
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="flex gap-4 justify-center">
        <button
          onClick={minify}
          className="px-8 py-3 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-all font-bold shadow-lg shadow-emerald-600/20"
        >
          Minify Code
        </button>
        <button
          onClick={() => { setInput(''); setOutput(''); }}
          className="px-8 py-3 bg-zinc-100 text-zinc-600 rounded-xl hover:bg-zinc-200 transition-all font-bold"
        >
          Clear
        </button>
      </div>
    </div>
  );
};
