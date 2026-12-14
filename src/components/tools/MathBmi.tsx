import React, { useState } from 'react';
import { Activity, Scale, Ruler } from 'lucide-react';
import { cn } from '../../lib/utils';

export const MathBmi: React.FC = () => {
  const [weight, setWeight] = useState('70');
  const [height, setHeight] = useState('170');
  const [unit, setUnit] = useState<'metric' | 'imperial'>('metric');

  const w = parseFloat(weight) || 0;
  const h = parseFloat(height) || 0;
  
  let bmi = 0;
  if (unit === 'metric') {
    bmi = w / ((h / 100) * (h / 100));
  } else {
    bmi = (w / (h * h)) * 703;
  }

  const getCategory = (val: number) => {
    if (val < 18.5) return { label: 'Underweight', color: 'text-blue-500', bg: 'bg-blue-50' };
    if (val < 25) return { label: 'Normal weight', color: 'text-emerald-500', bg: 'bg-emerald-50' };
    if (val < 30) return { label: 'Overweight', color: 'text-orange-500', bg: 'bg-orange-50' };
    return { label: 'Obese', color: 'text-red-500', bg: 'bg-red-50' };
  };

  const category = getCategory(bmi);

  return (
    <div className="p-8 max-w-2xl mx-auto space-y-8">
      <div className="flex justify-center">
        <div className="bg-zinc-100 p-1 rounded-xl inline-flex">
          <button 
            onClick={() => { setUnit('metric'); setWeight('70'); setHeight('170'); }}
            className={cn("px-4 py-2 rounded-lg text-sm font-bold transition-all", unit === 'metric' ? "bg-white shadow-sm text-emerald-600" : "text-zinc-500")}
          >
            Metric (kg/cm)
          </button>
          <button 
            onClick={() => { setUnit('imperial'); setWeight('154'); setHeight('67'); }}
            className={cn("px-4 py-2 rounded-lg text-sm font-bold transition-all", unit === 'imperial' ? "bg-white shadow-sm text-emerald-600" : "text-zinc-500")}
          >
            Imperial (lb/in)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-zinc-900 flex items-center gap-2">
              <Scale size={16} className="text-emerald-600" />
              Weight ({unit === 'metric' ? 'kg' : 'lbs'})
            </label>
            <input 
              type="number" 
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              className="w-full px-5 py-4 bg-zinc-50 border border-zinc-200 rounded-2xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none text-xl font-bold"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-zinc-900 flex items-center gap-2">
              <Ruler size={16} className="text-emerald-600" />
              Height ({unit === 'metric' ? 'cm' : 'in'})
            </label>
            <input 
              type="number" 
              value={height}
              onChange={(e) => setHeight(e.target.value)}
              className="w-full px-5 py-4 bg-zinc-50 border border-zinc-200 rounded-2xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none text-xl font-bold"
            />
          </div>
        </div>

        <div className="flex flex-col items-center justify-center p-8 bg-zinc-50 rounded-3xl border border-zinc-200 text-center space-y-4">
          <div className={cn("w-16 h-16 rounded-full flex items-center justify-center mb-2", category.bg, category.color)}>
            <Activity size={32} />
          </div>
          <div>
            <p className="text-sm font-medium text-zinc-500 uppercase tracking-widest">Your BMI</p>
            <h4 className="text-5xl font-black text-zinc-900">{bmi > 0 && bmi < 100 ? bmi.toFixed(1) : '--'}</h4>
          </div>
          <div className={cn("px-4 py-1 rounded-full text-sm font-bold border", category.bg, category.color, "border-current opacity-80")}>
            {category.label}
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h5 className="font-bold text-zinc-900">BMI Categories:</h5>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
          {[
            { range: '< 18.5', label: 'Underweight', color: 'bg-blue-500' },
            { range: '18.5 - 25', label: 'Normal', color: 'bg-emerald-500' },
            { range: '25 - 30', label: 'Overweight', color: 'bg-orange-500' },
            { range: '> 30', label: 'Obese', color: 'bg-red-500' },
          ].map((item, idx) => (
            <div key={idx} className="p-3 bg-white border border-zinc-100 rounded-xl flex flex-col items-center text-center">
              <div className={cn("w-2 h-2 rounded-full mb-2", item.color)} />
              <p className="text-xs font-bold text-zinc-900">{item.range}</p>
              <p className="text-[10px] text-zinc-500 uppercase">{item.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
