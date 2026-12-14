import React, { useState } from 'react';
import { Binary, Globe, Copy, RefreshCw } from 'lucide-react';

interface TextCodecProps {
  mode: 'base64' | 'url';
}

export const TextCodec: React.FC<TextCodecProps> = ({ mode }) => {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState<string | null>(null);

  const process = (action: 'encode' | 'decode') => {
    try {
      let result = '';
      if (mode === 'base64') {
        result = action === 'encode' ? btoa(input) : atob(input);
      } else {
        result = action === 'encode' ? encodeURIComponent(input) : decodeURIComponent(input);
      }
      setOutput(result);
      setError(null);
    } catch (err: any) {
      setError(`Failed to ${action}: ${err.message}`);
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="text-sm font-bold text-zinc-900 ml-1">Input</label>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Enter text to process..."
            className="w-full h-64 p-5 bg-zinc-50 border border-zinc-200 rounded-2xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none resize-none font-mono text-sm"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-bold text-zinc-900 ml-1">Output</label>
          <div className="relative">
            <textarea
              value={output}
              readOnly
              placeholder="Result will appear here..."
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

      {error && (
        <div className="p-4 bg-red-50 text-red-600 rounded-xl text-sm border border-red-100">
          {error}
        </div>
      )}

      <div className="flex gap-4 justify-center">
        <button
          onClick={() => process('encode')}
          className="px-8 py-3 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-all font-bold shadow-lg shadow-emerald-600/20"
        >
          Encode {mode === 'base64' ? 'Base64' : 'URL'}
        </button>
        <button
          onClick={() => process('decode')}
          className="px-8 py-3 bg-zinc-900 text-white rounded-xl hover:bg-zinc-800 transition-all font-bold"
        >
          Decode {mode === 'base64' ? 'Base64' : 'URL'}
        </button>
      </div>
    </div>
  );
};
