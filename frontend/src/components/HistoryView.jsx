import React, { useState, useEffect } from 'react';
import { getScanHistory } from '../api';
import { History, Search, ShieldCheck, ShieldAlert, CheckCircle, XCircle, FileText, Loader2, ArrowUpRight } from 'lucide-react';

export default function HistoryView() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const data = await getScanHistory();
      setHistory(data.history || []);
    } catch (err) {
      console.error("Failed to load history:", err);
    } finally {
      setLoading(false);
    }
  };

  const filteredHistory = history.filter(item =>
    item.filename.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.doc_type.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.risk_level.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header & Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <History className="w-6 h-6 text-blue-400" />
            Audit Log History
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Complete immutable log of all historical document screening verification sessions.
          </p>
        </div>

        <div className="relative min-w-[280px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by filename, doc type..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-9 pr-4 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
          />
        </div>
      </div>

      {/* History Data Table */}
      <div className="glass-panel overflow-hidden">
        {loading ? (
          <div className="p-12 text-center space-y-3">
            <Loader2 className="w-8 h-8 spin-slow text-blue-400 mx-auto" />
            <p className="text-sm text-slate-400 font-semibold">Loading audit logs...</p>
          </div>
        ) : filteredHistory.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <FileText className="w-10 h-10 text-slate-600 mx-auto" />
            <p className="text-white font-semibold">No audit records found</p>
            <p className="text-xs text-slate-400">Try running a new document scan from the screening tab.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-xs uppercase text-slate-400 bg-slate-900/60">
                  <th className="py-3.5 px-4 font-semibold">Scan ID</th>
                  <th className="py-3.5 px-4 font-semibold">Timestamp</th>
                  <th className="py-3.5 px-4 font-semibold">Document Name</th>
                  <th className="py-3.5 px-4 font-semibold">Document Type</th>
                  <th className="py-3.5 px-4 font-semibold">Checksum Math</th>
                  <th className="py-3.5 px-4 font-semibold text-center">Risk Level</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Risk Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredHistory.map((item) => {
                  const isHigh = item.risk_level === 'HIGH RISK';
                  const isMedium = item.risk_level === 'MEDIUM RISK';

                  return (
                    <tr key={item.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3.5 px-4 font-mono text-xs text-slate-400">#{item.id}</td>
                      <td className="py-3.5 px-4 font-mono text-xs text-slate-300">{item.created_at}</td>
                      <td className="py-3.5 px-4 font-medium text-white flex items-center gap-2">
                        <FileText className="w-4 h-4 text-blue-400 shrink-0" />
                        <span className="truncate max-w-[200px]">{item.filename}</span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-300 font-medium">{item.doc_type}</td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-xs font-semibold ${
                            item.checksum_passed
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : 'bg-red-500/10 text-red-400 border border-red-500/20'
                          }`}
                        >
                          {item.checksum_passed ? (
                            <>
                              <CheckCircle className="w-3 h-3" /> Verhoeff Pass
                            </>
                          ) : (
                            <>
                              <XCircle className="w-3 h-3" /> Checksum Fail
                            </>
                          )}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-extrabold tracking-wider ${
                            isHigh
                              ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                              : isMedium
                              ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                              : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          }`}
                        >
                          {item.risk_level}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-base">
                        <span
                          className={
                            isHigh ? 'text-red-400' : isMedium ? 'text-amber-400' : 'text-emerald-400'
                          }
                        >
                          {item.risk_score}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
