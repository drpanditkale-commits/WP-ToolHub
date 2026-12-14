import React, { useState } from 'react';
import { Calendar, Clock, User } from 'lucide-react';

export const MathAge: React.FC = () => {
  const [dob, setDob] = useState('');
  const [age, setAge] = useState<{ years: number; months: number; days: number } | null>(null);

  const calculate = () => {
    if (!dob) return;
    const birthDate = new Date(dob);
    const today = new Date();
    
    let years = today.getFullYear() - birthDate.getFullYear();
    let months = today.getMonth() - birthDate.getMonth();
    let days = today.getDate() - birthDate.getDate();

    if (months < 0 || (months === 0 && days < 0)) {
      years--;
      months += 12;
    }
    
    if (days < 0) {
      const lastMonth = new Date(today.getFullYear(), today.getMonth(), 0);
      days += lastMonth.getDate();
      months--;
    }

    setAge({ years, months, days });
  };

  return (
    <div className="p-8 max-w-2xl mx-auto space-y-8">
      <div className="space-y-2">
        <label className="text-sm font-bold text-zinc-900 flex items-center gap-2">
          <Calendar size={16} className="text-emerald-600" />
          Date of Birth
        </label>
        <div className="flex gap-4">
          <input 
            type="date" 
            value={dob}
            onChange={(e) => setDob(e.target.value)}
            className="flex-1 px-5 py-4 bg-zinc-50 border border-zinc-200 rounded-2xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none text-xl font-bold"
          />
          <button
            onClick={calculate}
            className="px-8 py-4 bg-emerald-600 text-white rounded-2xl hover:bg-emerald-700 transition-all font-bold shadow-lg shadow-emerald-600/20"
          >
            Calculate
          </button>
        </div>
      </div>

      {age && (
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Years', value: age.years, icon: User, color: 'text-emerald-600', bg: 'bg-emerald-50' },
            { label: 'Months', value: age.months, icon: Calendar, color: 'text-blue-600', bg: 'bg-blue-50' },
            { label: 'Days', value: age.days, icon: Clock, color: 'text-purple-600', bg: 'bg-purple-50' },
          ].map((item, idx) => (
            <div key={idx} className="bg-white border border-zinc-200 p-6 rounded-3xl text-center space-y-2">
              <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center mx-auto mb-2", item.bg, item.color)}>
                <item.icon size={20} />
              </div>
              <p className="text-4xl font-black text-zinc-900">{item.value}</p>
              <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest">{item.label}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

import { cn } from '../../lib/utils';
