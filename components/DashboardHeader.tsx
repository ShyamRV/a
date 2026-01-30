
import React from 'react';
import { UserRole } from '../types';

interface Props {
  role: UserRole;
  onRoleSwitch: (role: UserRole) => void;
}

export const DashboardHeader: React.FC<Props> = ({ role, onRoleSwitch }) => {
  return (
    <header className="h-16 border-b border-slate-800 bg-slate-950/80 backdrop-blur-md flex items-center justify-between px-6 sticky top-0 z-30">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
          <i className="fas fa-bolt text-white text-xl"></i>
        </div>
        <div>
          <h1 className="font-bold text-lg tracking-tight">ASI:ONE <span className="text-slate-500 font-normal">Orchestrator</span></h1>
          <p className="text-[10px] uppercase tracking-widest text-indigo-400 font-bold">Bangalore Hub</p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex bg-slate-900 rounded-lg p-1 border border-slate-800">
          <button 
            onClick={() => onRoleSwitch('attendee')}
            className={`px-3 py-1 rounded text-xs font-bold transition-all ${role === 'attendee' ? 'bg-indigo-600 text-white shadow' : 'text-slate-500 hover:text-slate-300'}`}
          >
            Attendee
          </button>
          <button 
            onClick={() => onRoleSwitch('organizer')}
            className={`px-3 py-1 rounded text-xs font-bold transition-all ${role === 'organizer' ? 'bg-indigo-600 text-white shadow' : 'text-slate-500 hover:text-slate-300'}`}
          >
            Organizer
          </button>
        </div>

        <div className="h-8 w-px bg-slate-800 mx-2"></div>

        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-semibold">User Profile</p>
            <p className="text-[10px] text-slate-500 uppercase font-bold tracking-tighter">Level: {role === 'organizer' ? 'Super Admin' : 'Basic Member'}</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-indigo-400">
            <i className={`fas ${role === 'organizer' ? 'fa-user-shield' : 'fa-user'}`}></i>
          </div>
        </div>
      </div>
    </header>
  );
};
