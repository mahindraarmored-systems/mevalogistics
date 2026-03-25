import React, { useState } from 'react';
import { Lock, Mail, AlertCircle, Loader2, ShieldCheck } from 'lucide-react';

export default function ManagerLogin({ onLogin, error, isLoading }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onLogin(email.trim(), password);
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 w-full animate-in slide-in-from-bottom-8 duration-500 fade-in">
      {/* High-end card with soft shadow and precise border radius */}
      <div className="w-full max-w-[420px] bg-white rounded-[24px] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.05)] border border-slate-100 p-8 sm:p-10">
        
        {/* Integrated Header */}
        <div className="text-center mb-8">
          <div className="mx-auto w-14 h-14 bg-brand/5 border border-brand/10 rounded-2xl flex items-center justify-center mb-5 text-brand shadow-sm">
            <ShieldCheck size={28} strokeWidth={1.5} />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight mb-1">
            Secure Access
          </h2>
          <p className="text-sm text-slate-500">
            Sign in with your authorized company email
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Refined Error State */}
          {error && (
            <div className="flex items-start gap-3 bg-red-50 text-red-700 p-4 rounded-xl text-sm border border-red-100 animate-in fade-in zoom-in-95 duration-200">
              <AlertCircle size={18} className="text-red-500 shrink-0 mt-0.5" />
              <span className="font-medium leading-relaxed">{error}</span>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Email Address
            </label>
            <div className="relative group">
              <Mail
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand transition-colors"
                size={18}
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-brand focus:ring-4 focus:ring-brand/10 transition-all outline-none"
                placeholder="name@company.com"
                autoComplete="email"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Password
            </label>
            <div className="relative group">
              <Lock
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand transition-colors"
                size={18}
              />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-brand focus:ring-4 focus:ring-brand/10 transition-all outline-none"
                placeholder="••••••••"
                autoComplete="current-password"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="relative w-full py-3.5 mt-2 bg-slate-950 hover:bg-slate-800 text-white text-sm font-semibold rounded-xl shadow-[0_8px_16px_-6px_rgba(15,23,42,0.3)] transition-all active:scale-[0.98] disabled:opacity-70 disabled:active:scale-100 flex items-center justify-center gap-2 overflow-hidden"
          >
            {isLoading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                <span>Authenticating...</span>
              </>
            ) : (
              'Secure Login'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}