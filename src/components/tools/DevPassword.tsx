import React, { useState } from 'react';
import { Shield, Copy, RefreshCw, Check } from 'lucide-react';
import { cn } from '../../lib/utils';

export const DevPassword: React.FC = () => {
  const [password, setPassword] = useState('');
  const [length, setLength] = useState(16);
  const [options, setOptions] = useState({
    uppercase: true,
    lowercase: true,
    numbers: true,
    symbols: true,
  });
  const [copied, setCopied] = useState(false);

  const generate = () => {
    const charset = {
      uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
      lowercase: 'abcdefghijklmnopqrstuvwxyz',
      numbers: '0123456789',
      symbols: '!@#$%^&*()_+~`|}{[]:;?><,./-=',
    };

    let characters = '';
    if (options.uppercase) characters += charset.uppercase;
    if (options.lowercase) characters += charset.lowercase;
    if (options.numbers) characters += charset.numbers;
    if (options.symbols) characters += charset.symbols;

    if (!characters) return;

    let result = '';
    for (let i = 0; i < length; i++) {
      result += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    setPassword(result);
    setCopied(false);
  };

  const copy = () => {
    navigator.clipboard.writeText(password);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Initial generate
  React.useEffect(() => {
    generate();
  }, []);

  const strength = () => {
    let score = 0;
    if (length > 12) score++;
    if (length > 16) score++;
    if (options.uppercase) score++;
    if (options.lowercase) score++;
    if (options.numbers) score++;
    if (options.symbols) score++;
    return score;
  };

  return (
    <div className="p-8 max-w-2xl mx-auto space-y-8">
      <div className="relative">
        <div className="w-full px-6 py-8 bg-zinc-900 text-white rounded-3xl text-3xl font-mono font-bold break-all text-center flex items-center justify-center min-h-[120px]">
          {password}
        </div>
        <div className="absolute top-4 right-4 flex gap-2">
          <button 
            onClick={copy}
            className="p-2 bg-white/10 hover:bg-white/20 rounded-xl text-white transition-all backdrop-blur-md"
          >
            {copied ? <Check size={20} className="text-emerald-400" /> : <Copy size={20} />}
          </button>
          <button 
            onClick={generate}
            className="p-2 bg-white/10 hover:bg-white/20 rounded-xl text-white transition-all backdrop-blur-md"
          >
            <RefreshCw size={20} />
          </button>
        </div>
      </div>

      <div className="space-y-6">
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <label className="text-sm font-bold text-zinc-900">Password Length: {length}</label>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className={cn("w-6 h-1.5 rounded-full", i <= strength() ? "bg-emerald-500" : "bg-zinc-200")} />
              ))}
            </div>
          </div>
          <input 
            type="range" 
            min="6" 
            max="64" 
            value={length}
            onChange={(e) => setLength(parseInt(e.target.value))}
            className="w-full h-2 bg-zinc-100 rounded-lg appearance-none cursor-pointer accent-emerald-600"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          {Object.entries(options).map(([key, val]) => (
            <label key={key} className="flex items-center gap-3 p-4 bg-white border border-zinc-200 rounded-2xl cursor-pointer hover:border-emerald-500 transition-all">
              <input 
                type="checkbox" 
                checked={val}
                onChange={() => setOptions(prev => ({ ...prev, [key]: !val }))}
                className="w-5 h-5 rounded border-zinc-300 text-emerald-600 focus:ring-emerald-500"
              />
              <span className="text-sm font-bold text-zinc-900 capitalize">{key}</span>
            </label>
          ))}
        </div>

        <button
          onClick={generate}
          className="w-full py-4 bg-emerald-600 text-white rounded-2xl hover:bg-emerald-700 transition-all font-bold flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20"
        >
          <RefreshCw size={20} />
          Generate New Password
        </button>
      </div>
    </div>
  );
};
