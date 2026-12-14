import React, { useState } from 'react';
import { Percent, Calculator } from 'lucide-react';

export const MathPercent: React.FC = () => {
  const [a, setA] = useState('10');
  const [b, setB] = useState('100');
  
  const res1 = (parseFloat(a) / 100) * parseFloat(b);
  const res2 = (parseFloat(a) / parseFloat(b)) * 100;

  return (
    <div className="p-8 max-w-2xl mx-auto space-y-12">
      <div className="space-y-4">
        <h4 className="text-sm font-bold text-zinc-500 uppercase tracking-widest">What is X% of Y?</h4>
        <div className="flex flex-wrap items-center gap-4 text-xl font-bold text-zinc-900">
          <span>What is</span>
          <input 
            type="number" 
            value={a} 
            onChange={(e) => setA(e.target.value)}
            className="w-24 px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-xl outline-none focus:border-emerald-500"
          />
          <span>% of</span>
          <input 
            type="number" 
            value={b} 
            onChange={(e) => setB(e.target.value)}
            className="w-32 px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-xl outline-none focus:border-emerald-500"
          />
          <span>?</span>
          <div className="ml-auto px-6 py-2 bg-emerald-50 text-emerald-600 rounded-xl border border-emerald-100">
            {isNaN(res1) ? '0' : res1.toFixed(2)}
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h4 className="text-sm font-bold text-zinc-500 uppercase tracking-widest">X is what % of Y?</h4>
        <div className="flex flex-wrap items-center gap-4 text-xl font-bold text-zinc-900">
          <input 
            type="number" 
            defaultValue="20"
            onChange={(e) => setA(e.target.value)}
            className="w-24 px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-xl outline-none focus:border-emerald-500"
          />
          <span>is what % of</span>
          <input 
            type="number" 
            defaultValue="200"
            onChange={(e) => setB(e.target.value)}
            className="w-32 px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-xl outline-none focus:border-emerald-500"
          />
          <span>?</span>
          <div className="ml-auto px-6 py-2 bg-emerald-50 text-emerald-600 rounded-xl border border-emerald-100">
            {isNaN(res2) ? '0' : res2.toFixed(2)}%
          </div>
        </div>
      </div>
    </div>
  );
};
