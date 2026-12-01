import React from 'react';
import { ShieldAlert, ShieldCheck, History, FileSearch, Server, Activity } from 'lucide-react';

export default function Header({ activeTab, setActiveTab, apiStatus }) {
  const isOnline = apiStatus.status === 'ok';

  return (
    <header className="glass-panel sticky top-4 z-50 mb-8 px-6 py-4 mx-auto max-w-7xl flex flex-wrap items-center justify-between gap-4 border-slate-800">
      {/* Brand & Logo */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-blue-500/20">
          <ShieldCheck className="w-6 h-6 text-white" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-white">VeriDoc</h1>
            <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20">
              SIH26188
            </span>
          </div>
          <p className="text-xs text-slate-400 font-medium">Fake Identity & Document Screening System</p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 bg-slate-900/60 p-1.5 rounded-xl border border-slate-800">
        <button
          onClick={() => setActiveTab('analyze')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
            activeTab === 'analyze'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
          }`}
        >
          <FileSearch className="w-4 h-4" />
          Document Screening
        </button>

        <button
          onClick={() => setActiveTab('history')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
            activeTab === 'history'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
          }`}
        >
          <History className="w-4 h-4" />
          Audit Log History
        </button>
      </div>

      {/* Backend API Health Pill */}
      <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/80 border border-slate-800 text-xs">
        <span className={`w-2 h-2 rounded-full ${isOnline ? 'bg-emerald-400 pulse-glow' : 'bg-red-500'}`} />
        <span className="text-slate-300 font-mono">Backend :8000</span>
        <span className={`font-semibold ${isOnline ? 'text-emerald-400' : 'text-red-400'}`}>
          {isOnline ? 'ONLINE' : 'OFFLINE'}
        </span>
      </div>
    </header>
  );
}
