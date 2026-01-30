
import React, { useEffect, useRef } from 'react';
import { AgentLog } from '../types';

interface AgentTerminalProps {
  logs: AgentLog[];
}

export const AgentTerminal: React.FC<AgentTerminalProps> = ({ logs }) => {
  const terminalEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const getTypeStyles = (type: string) => {
    switch (type) {
      case 'success': return 'text-emerald-400';
      case 'warning': return 'text-amber-400';
      case 'error': return 'text-rose-400';
      default: return 'text-sky-400';
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-lg flex flex-col h-full overflow-hidden">
      <div className="bg-slate-800 px-4 py-2 flex items-center justify-between border-b border-slate-700">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-rose-500"></div>
          <div className="w-3 h-3 rounded-full bg-amber-500"></div>
          <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
          <span className="ml-2 text-xs font-medium text-slate-400 uppercase tracking-widest">uAgents Communication Protocol</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <i className="fas fa-network-wired"></i>
          <span>ASI:ONE Almanac Live</span>
        </div>
      </div>
      <div className="flex-1 p-4 overflow-y-auto font-mono text-sm space-y-2">
        {logs.map((log) => (
          <div key={log.id} className="animate-in fade-in duration-300">
            <span className="text-slate-500">[{log.timestamp}]</span>{' '}
            <span className="font-bold text-slate-300">{log.agent}:</span>{' '}
            <span className={getTypeStyles(log.type)}>{log.message}</span>
          </div>
        ))}
        {logs.length === 0 && (
          <div className="text-slate-600 italic">Listening for agent broadcast messages...</div>
        )}
        <div ref={terminalEndRef} />
      </div>
    </div>
  );
};
