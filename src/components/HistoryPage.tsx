import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  AlertTriangle, 
  Mic, 
  CheckCircle, 
  Clock, 
  Trash2, 
  Sparkles,
  CalendarDays
} from 'lucide-react';
import { HistoryLog } from '../types';

interface HistoryPageProps {
  logs: HistoryLog[];
  onClearHistory: () => Promise<void>;
  onSeedDemoHistory: () => Promise<void>;
}

export default function HistoryPage({ logs, onClearHistory, onSeedDemoHistory }: HistoryPageProps) {
  const [filter, setFilter] = useState<'All' | 'SOS' | 'Voice' | 'Safety Check'>('All');

  const filteredLogs = logs.filter(log => {
    if (filter === 'All') return true;
    return log.type === filter;
  });

  const getLogIcon = (type: string) => {
    switch (type) {
      case 'SOS':
        return (
          <div className="bg-red-500/10 border border-red-500/25 p-2.5 rounded-xl text-red-500 shadow-sm shrink-0 flex items-center justify-center w-10 h-10 glow-red-sm">
            <AlertTriangle className="w-5 h-5 fill-red-500/10" />
          </div>
        );
      case 'Voice':
        return (
          <div className="bg-cyan-500/10 border border-cyan-500/25 p-2.5 rounded-xl text-cyan-400 shadow-sm shrink-0 flex items-center justify-center w-10 h-10 glow-cyan-sm">
            <Mic className="w-5 h-5" />
          </div>
        );
      case 'Safety Check':
        return (
          <div className="bg-emerald-500/10 border border-emerald-500/25 p-2.5 rounded-xl text-emerald-450 shadow-sm shrink-0 flex items-center justify-center w-10 h-10">
            <CheckCircle className="w-5 h-5 fill-emerald-500/10" />
          </div>
        );
      default:
        return (
          <div className="bg-white/[0.02] border border-white/[0.05] p-2.5 rounded-xl text-slate-500 shadow-sm shrink-0 flex items-center justify-center w-10 h-10">
            <Clock className="w-5 h-5" />
          </div>
        );
    }
  };

  const getLogSeverityColor = (severity: string) => {
    switch (severity) {
      case 'High':
        return 'text-red-400 bg-red-500/10 border-red-500/30 glow-red-sm';
      case 'Medium':
        return 'text-amber-400 bg-amber-500/10 border-amber-500/30';
      case 'Low':
        return 'text-blue-400 bg-blue-500/10 border-blue-500/30';
      default:
        return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
    }
  };

  const formatLogTime = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '09:00 AM';
    }
  };

  const formatLogDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);

      if (d.toDateString() === today.toDateString()) {
        return 'Today';
      } else if (d.toDateString() === yesterday.toDateString()) {
        return 'Yesterday';
      } else {
        return d.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
      }
    } catch {
      return 'Recent';
    }
  };

  const groupedLogs: { [key: string]: HistoryLog[] } = {};
  filteredLogs.forEach(log => {
    const groupKey = formatLogDate(log.timestamp);
    if (!groupedLogs[groupKey]) {
      groupedLogs[groupKey] = [];
    }
    groupedLogs[groupKey].push(log);
  });

  return (
    <div className="flex flex-col min-h-screen bg-[#07090e] text-slate-100 pb-28 font-sans cyber-grid scanline-effect">
      {/* Header */}
      <header className="flex items-center justify-between p-6 border-b border-white/[0.05] bg-[#07090e]/80 sticky top-0 z-10">
        <div>
          <h1 className="text-sm font-black tracking-wider uppercase font-mono-telemetry text-white">Incident Logs</h1>
          <p className="text-[9px] text-slate-455 uppercase font-mono-telemetry tracking-widest mt-0.5">Historical telemetry feeds</p>
        </div>
        {logs.length > 0 && (
          <button 
            onClick={onClearHistory}
            className="p-2.5 text-slate-500 hover:text-red-400 bg-white/[0.01] hover:bg-red-950/20 border border-white/[0.08] hover:border-red-500/25 rounded-xl transition-all cursor-pointer shadow-sm glow-red-sm"
            title="Purge Telemetry History"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        )}
      </header>

      {/* Main Container */}
      <main className="p-6 max-w-lg mx-auto w-full space-y-6">

        {/* Tab Filters */}
        <div className="flex bg-[#0f121d] border border-white/[0.05] p-1 rounded-2xl gap-1 overflow-x-auto font-mono-telemetry scrollbar-none">
          {(['All', 'SOS', 'Voice', 'Safety Check'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`flex-1 text-center py-2.5 px-2 rounded-xl text-[10px] uppercase font-bold tracking-wider whitespace-nowrap cursor-pointer transition-all ${
                filter === tab 
                  ? 'bg-red-650 text-white shadow-md glow-red-sm' 
                  : 'text-slate-500 hover:text-slate-350'
              }`}
            >
              {tab === 'Safety Check' ? 'Safe Check' : tab}
            </button>
          ))}
        </div>

        {/* Empty State */}
        {logs.length === 0 && (
          <div className="glass-card border border-white/[0.05] rounded-3xl p-8 text-center text-slate-400 flex flex-col items-center justify-center space-y-4 shadow-xl font-mono-telemetry">
            <CalendarDays className="w-12 h-12 text-slate-600 animate-pulse" />
            <div className="space-y-1">
              <h4 className="font-extrabold text-sm text-white uppercase tracking-wider">Empty Log Stream</h4>
              <p className="text-[10px] max-w-xs mx-auto text-slate-450 normal-case leading-relaxed font-sans mt-1">Telemetry will be written automatically when emergency beacons, voice prompts, or safety check-ins trigger.</p>
            </div>
            <button
              onClick={onSeedDemoHistory}
              className="bg-white/[0.01] border border-white/[0.08] hover:bg-white/[0.05] text-slate-350 hover:text-white font-bold px-4 py-2.5 rounded-xl text-[10px] uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
            >
              <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" /> Seed Telemetry Logs
            </button>
          </div>
        )}

        {/* Incidents Timeline */}
        <div className="space-y-6">
          {Object.keys(groupedLogs).map((dateGroup) => (
            <div key={dateGroup} className="space-y-3.5">
              <h3 className="text-[10px] font-black text-slate-455 uppercase tracking-widest flex items-center gap-2 font-mono-telemetry">
                <span className="w-1.5 h-1.5 bg-red-500 rounded-full inline-block animate-pulse glow-red-sm" /> {dateGroup}
              </h3>
              
              <div className="space-y-2.5">
                {groupedLogs[dateGroup].map((log) => (
                  <div 
                    key={log.id}
                    className="bg-white/[0.02] border border-white/[0.05] rounded-3xl p-4 flex items-center justify-between shadow-sm hover:border-white/[0.08] transition-all"
                  >
                    <div className="flex items-center gap-3">
                      {getLogIcon(log.type)}

                      <div>
                        <h4 className="font-extrabold text-xs text-white leading-snug">
                          {log.description}
                        </h4>
                        <div className="flex items-center gap-2 mt-1.5 font-mono-telemetry">
                          <span className={`text-[8px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${getLogSeverityColor(log.severity)}`}>
                            {log.severity === 'None' ? "Safe Check" : `${log.severity} Risk`}
                          </span>
                          {log.confidence && (
                            <span className="text-[9px] text-slate-450 font-bold uppercase tracking-wider">
                              Conf: {log.confidence}%
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="text-right text-[10px] text-slate-450 font-bold font-mono-telemetry shrink-0 pl-2">
                      {formatLogTime(log.timestamp)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

      </main>
    </div>
  );
}
