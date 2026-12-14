import React, { useState } from 'react';
import { CreditCard, Calculator, Calendar, DollarSign, Percent } from 'lucide-react';

export const MathLoan: React.FC = () => {
  const [amount, setAmount] = useState('250000');
  const [interest, setInterest] = useState('5.5');
  const [years, setYears] = useState('30');

  const p = parseFloat(amount) || 0;
  const r = (parseFloat(interest) || 0) / 100 / 12;
  const n = (parseFloat(years) || 0) * 12;

  const emi = p * r * (Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1));
  const totalPayment = emi * n;
  const totalInterest = totalPayment - p;

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-zinc-900 flex items-center gap-2">
              <DollarSign size={16} className="text-emerald-600" />
              Loan Amount
            </label>
            <input 
              type="number" 
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-5 py-4 bg-zinc-50 border border-zinc-200 rounded-2xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none text-xl font-bold"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-zinc-900 flex items-center gap-2">
              <Percent size={16} className="text-emerald-600" />
              Interest Rate (%)
            </label>
            <input 
              type="number" 
              step="0.1"
              value={interest}
              onChange={(e) => setInterest(e.target.value)}
              className="w-full px-5 py-4 bg-zinc-50 border border-zinc-200 rounded-2xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none text-xl font-bold"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-zinc-900 flex items-center gap-2">
              <Calendar size={16} className="text-emerald-600" />
              Loan Term (Years)
            </label>
            <input 
              type="number" 
              value={years}
              onChange={(e) => setYears(e.target.value)}
              className="w-full px-5 py-4 bg-zinc-50 border border-zinc-200 rounded-2xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none text-xl font-bold"
            />
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-emerald-600 p-8 rounded-3xl text-white shadow-xl shadow-emerald-600/20 space-y-2">
            <p className="text-emerald-100 text-sm font-medium uppercase tracking-widest">Monthly EMI</p>
            <h4 className="text-5xl font-black">${isNaN(emi) ? '0.00' : emi.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h4>
          </div>
          
          <div className="grid grid-cols-1 gap-4">
            <div className="bg-white border border-zinc-200 p-6 rounded-2xl">
              <p className="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-1">Total Interest</p>
              <p className="text-2xl font-bold text-zinc-900">${isNaN(totalInterest) ? '0.00' : totalInterest.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
            </div>
            <div className="bg-white border border-zinc-200 p-6 rounded-2xl">
              <p className="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-1">Total Payment</p>
              <p className="text-2xl font-bold text-zinc-900">${isNaN(totalPayment) ? '0.00' : totalPayment.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
