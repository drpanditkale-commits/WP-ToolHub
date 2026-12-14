import React, { useState } from 'react';
import { Hash, Copy, RefreshCw } from 'lucide-react';

export const DevUuid: React.FC = () => {
  const [uuids, setUuuids] = useState<string[]>([]);
  const [count, setCount] = useState(5);

  const generate = () => {
    const newUuids = Array(count).fill(0).map(() => crypto.randomUUID());
    setUuuids(newUuids);
  };

  React.useEffect(() => {
    generate();
  }, []);

  return (
    <div className="p-8 max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between bg-zinc-50 p-4 rounded-2xl border border-zinc-200">
        <div className="flex items-center gap-3">
          <label className="text-sm font-bold text-zinc-700">Quantity:</label>
          <input 
            type="number" 
            min="1" 
            max="50"
            value={count}
            onChange={(e) => setCount(parseInt(e.target.value) || 1)}
            className="w-20 px-3 py-1.5 bg-white border border-zinc-200 rounded-lg outline-none"
          />
        </div>
        <button 
          onClick={generate}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors text-sm font-bold"
        >
          <RefreshCw size={16} />
          Generate
        </button>
      </div>

      <div className="space-y-3">
        {uuids.map((uuid, idx) => (
          <div key={idx} className="group flex items-center justify-between p-4 bg-white border border-zinc-200 rounded-2xl hover:border-emerald-500 transition-all">
            <code className="text-sm font-mono font-bold text-zinc-900">{uuid}</code>
            <button 
              onClick={() => navigator.clipboard.writeText(uuid)}
              className="p-2 text-zinc-400 hover:text-emerald-600 transition-colors"
            >
              <Copy size={18} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
