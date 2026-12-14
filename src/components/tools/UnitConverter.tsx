import React, { useState, useEffect } from 'react';
import { ArrowRightLeft, Ruler, Weight, Thermometer, LayoutGrid, Layers, Clock } from 'lucide-react';

interface UnitConverterProps {
  toolId: string;
}

const UNIT_DATA: Record<string, { units: string[], factors: Record<string, number>, icon: any }> = {
  'unit-length': {
    units: ['Meters', 'Kilometers', 'Centimeters', 'Millimeters', 'Miles', 'Yards', 'Feet', 'Inches'],
    factors: {
      'Meters': 1,
      'Kilometers': 1000,
      'Centimeters': 0.01,
      'Millimeters': 0.001,
      'Miles': 1609.34,
      'Yards': 0.9144,
      'Feet': 0.3048,
      'Inches': 0.0254
    },
    icon: Ruler
  },
  'unit-weight': {
    units: ['Kilograms', 'Grams', 'Milligrams', 'Pounds', 'Ounces', 'Metric Tons'],
    factors: {
      'Kilograms': 1,
      'Grams': 0.001,
      'Milligrams': 0.000001,
      'Pounds': 0.453592,
      'Ounces': 0.0283495,
      'Metric Tons': 1000
    },
    icon: Weight
  },
  'math-time': {
    units: ['Seconds', 'Minutes', 'Hours', 'Days', 'Weeks', 'Months', 'Years'],
    factors: {
      'Seconds': 1,
      'Minutes': 60,
      'Hours': 3600,
      'Days': 86400,
      'Weeks': 604800,
      'Months': 2629746,
      'Years': 31556952
    },
    icon: Clock
  }
};

export const UnitConverter: React.FC<UnitConverterProps> = ({ toolId }) => {
  const data = UNIT_DATA[toolId] || UNIT_DATA['unit-length'];
  const [value, setValue] = useState<string>('1');
  const [fromUnit, setFromUnit] = useState(data.units[0]);
  const [toUnit, setToUnit] = useState(data.units[1]);
  const [result, setResult] = useState<number>(0);

  useEffect(() => {
    const val = parseFloat(value) || 0;
    const fromFactor = data.factors[fromUnit];
    const toFactor = data.factors[toUnit];
    
    // Convert to base unit then to target unit
    const baseValue = val * fromFactor;
    setResult(baseValue / toFactor);
  }, [value, fromUnit, toUnit, data]);

  return (
    <div className="p-8 max-w-2xl mx-auto space-y-8">
      <div className="bg-emerald-50 p-6 rounded-3xl border border-emerald-100 flex items-center gap-4">
        <div className="w-12 h-12 bg-emerald-600 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-600/20">
          <data.icon size={24} />
        </div>
        <div>
          <h3 className="text-xl font-bold text-zinc-900 capitalize">{toolId.split('-')[1]} Converter</h3>
          <p className="text-sm text-zinc-500">Fast and accurate unit conversion</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[1fr,auto,1fr] items-center gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-zinc-500 ml-1">From</label>
          <div className="space-y-3">
            <input
              type="number"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="w-full px-5 py-4 bg-zinc-50 border border-zinc-200 rounded-2xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none text-xl font-bold"
            />
            <select
              value={fromUnit}
              onChange={(e) => setFromUnit(e.target.value)}
              className="w-full px-4 py-3 bg-white border border-zinc-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20"
            >
              {data.units.map(u => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>
        </div>

        <div className="flex justify-center md:pt-8">
          <div className="w-10 h-10 bg-zinc-100 rounded-full flex items-center justify-center text-zinc-400">
            <ArrowRightLeft size={20} />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-zinc-500 ml-1">To</label>
          <div className="space-y-3">
            <div className="w-full px-5 py-4 bg-emerald-50/50 border border-emerald-100 rounded-2xl text-xl font-bold text-emerald-700">
              {result.toLocaleString(undefined, { maximumFractionDigits: 6 })}
            </div>
            <select
              value={toUnit}
              onChange={(e) => setToUnit(e.target.value)}
              className="w-full px-4 py-3 bg-white border border-zinc-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20"
            >
              {data.units.map(u => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div className="bg-zinc-50 p-4 rounded-2xl border border-zinc-200 text-center">
        <p className="text-sm text-zinc-500">
          Formula: <span className="font-mono font-bold text-zinc-700">1 {fromUnit} = {(data.factors[fromUnit] / data.factors[toUnit]).toFixed(6)} {toUnit}</span>
        </p>
      </div>
    </div>
  );
};
