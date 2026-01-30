
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { DashboardHeader } from './components/DashboardHeader';
import { AgentTerminal } from './components/AgentTerminal';
import { 
  Venue, 
  Speaker, 
  Attendee, 
  Event, 
  AgentLog, 
  MatchResult,
  UserRole,
  AgentStatus
} from './types';
import { orchestratorAI } from './services/geminiService';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar
} from 'recharts';

export default function App() {
  // ROLE STATE
  const [role, setRole] = useState<UserRole>('organizer');
  const [activeTab, setActiveTab] = useState<'discover' | 'admin' | 'database' | 'agents' | 'analytics'>('discover');

  // DATABASE STATE (Managed by Organizers)
  const [venues, setVenues] = useState<Venue[]>([
    { id: 'v1', name: 'Namma Tech Hub', address: 'Koramangala 5th Block', capacity: 100, cost: 5000, amenities: ['Fast WiFi', 'Projector'], rating: 4.8, image: 'https://picsum.photos/400/300?1', contactEmail: 'info@nammanet.com' },
    { id: 'v2', name: 'OpenSpace Indiranagar', address: 'Indiranagar 12th Main', capacity: 60, cost: 3500, amenities: ['Outdoor Area'], rating: 4.5, image: 'https://picsum.photos/400/300?2', contactEmail: 'host@openspace.in' },
  ]);

  const [speakers, setSpeakers] = useState<Speaker[]>([
    { id: 's1', name: 'Dr. Anita Roy', expertise: ['uAgents', 'AI Ethics'], bio: 'Leading researcher in multi-agent systems.', rating: 5.0, avatar: 'https://picsum.photos/100/100?1', email: 'anita@univ.edu', socials: '@anitaroy' },
    { id: 's2', name: 'Rahul Sharma', expertise: ['FastAPI', 'Blockchain'], bio: 'Ex-Google SDE.', rating: 4.7, avatar: 'https://picsum.photos/100/100?2', email: 'rahul@dev.com', socials: 'github.com/rahul' },
  ]);

  const [attendees, setAttendees] = useState<Attendee[]>([
    { id: 'a1', name: 'Arjun Das', email: 'arjun@tech.com', role: 'Fullstack Dev', skills: ['React'], interests: ['Web3'], experienceLevel: 'Mid', status: 'Registered' },
    { id: 'a2', name: 'Sita Ram', email: 'sita@dev.io', role: 'AI Engineer', skills: ['Python'], interests: ['LLMs'], experienceLevel: 'Senior', status: 'Registered' },
  ]);

  // EVENT STATE
  const [currentEvent, setCurrentEvent] = useState<Event>({
    id: 'e1',
    name: 'Bangalore ASI:ONE Community Meetup',
    description: 'Exploring Fetch.ai uAgents and Gemini flash models.',
    date: '2025-02-24',
    targetCapacity: 50,
    status: 'Planning',
    speakerIds: [],
    attendeeIds: ['a1', 'a2']
  });

  // AGENT STATE
  const [logs, setLogs] = useState<AgentLog[]>([]);
  const [matches, setMatches] = useState<MatchResult[]>([]);
  const [venueRecommendations, setVenueRecommendations] = useState<any[]>([]);
  const [speakerSuggestions, setSpeakerSuggestions] = useState<any[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [agentStatuses, setAgentStatuses] = useState<AgentStatus[]>([
    { id: 'va', name: 'VenueAgent', isRunning: true, metrics: { actions: 12, successRate: 98 } },
    { id: 'sa', name: 'SpeakerAgent', isRunning: true, metrics: { actions: 8, successRate: 95 } },
    { id: 'ma', name: 'MatchingAgent', isRunning: true, metrics: { actions: 24, successRate: 100 } },
  ]);

  const addLog = useCallback((agent: string, message: string, type: 'info' | 'success' | 'warning' | 'error' = 'info') => {
    const newLog: AgentLog = {
      id: Math.random().toString(36).substr(2, 9),
      agent, message, timestamp: new Date().toLocaleTimeString(), type
    };
    setLogs(prev => [...prev.slice(-49), newLog]);
  }, []);

  // SIMULATED REAL-TIME UPDATES
  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.random() > 0.85) {
        const names = ['Vikram', 'Anjali', 'Deepak', 'Sophia'];
        const name = names[Math.floor(Math.random() * names.length)];
        addLog('AttendeeAgent', `New RSVP: ${name} just joined the event!`, 'success');
      }
    }, 10000);
    return () => clearInterval(interval);
  }, [addLog]);

  // ORCHESTRATION WORKFLOW (Assist Mode)
  const runAssistOrchestration = async () => {
    setIsProcessing(true);
    addLog('Coordinator', 'Starting organizer-assist sequence...', 'info');

    // 1. Venue Recommendations
    addLog('VenueAgent', 'Querying organizer database for venue analysis...', 'info');
    const ranks = await orchestratorAI.rankVenues(venues, currentEvent);
    setVenueRecommendations(ranks);
    addLog('VenueAgent', 'Top venue recommendation generated based on capacity/budget.', 'success');

    // 2. Speaker Suggestions
    addLog('SpeakerAgent', 'Matching speaker expertise to event topic...', 'info');
    const suggestions = await orchestratorAI.matchSpeakers(speakers, currentEvent);
    setSpeakerSuggestions(suggestions);
    addLog('SpeakerAgent', '5 potential speakers identified from database.', 'success');

    // 3. Matching
    addLog('MatchingAgent', 'Generating networking pairings for attendees...', 'info');
    const matches = await orchestratorAI.generateNetworkingMatches(attendees);
    setMatches(matches);
    addLog('MatchingAgent', 'Optimal attendee networking graph updated.', 'success');

    setIsProcessing(false);
  };

  const handleVenueSelect = (vid: string) => {
    setCurrentEvent(prev => ({ ...prev, venueId: vid }));
    addLog('Organizer', `Venue "${venues.find(v => v.id === vid)?.name}" selected and confirmed.`, 'info');
    addLog('CommunicationAgent', `Email sent to venue manager at ${venues.find(v => v.id === vid)?.contactEmail}`, 'success');
  };

  const handleSpeakerInvite = (sid: string) => {
    setCurrentEvent(prev => ({ 
      ...prev, 
      speakerIds: prev.speakerIds.includes(sid) ? prev.speakerIds : [...prev.speakerIds, sid] 
    }));
    addLog('Organizer', `Invitation sent to ${speakers.find(s => s.id === sid)?.name}.`, 'info');
  };

  const toggleAgent = (id: string) => {
    setAgentStatuses(prev => prev.map(a => a.id === id ? { ...a, isRunning: !a.isRunning } : a));
    addLog('System', `Agent status changed for ${agentStatuses.find(a => a.id === id)?.name}`, 'warning');
  };

  return (
    <div className="flex h-screen flex-col bg-slate-950 text-slate-100 overflow-hidden font-sans">
      <DashboardHeader role={role} onRoleSwitch={setRole} />
      
      <div className="flex flex-1 overflow-hidden">
        {/* Unified Navigation */}
        <aside className="w-16 lg:w-64 border-r border-slate-800 bg-slate-900/40 flex flex-col">
          <nav className="flex-1 p-4 space-y-2">
            <NavItem active={activeTab === 'discover'} onClick={() => setActiveTab('discover')} icon="fa-search" label="Discover Events" />
            
            {role === 'organizer' && (
              <>
                <div className="pt-4 pb-2 px-2 text-[10px] font-bold text-slate-600 uppercase tracking-widest">Admin Controls</div>
                <NavItem active={activeTab === 'admin'} onClick={() => setActiveTab('admin')} icon="fa-wand-magic-sparkles" label="Orchestrate" />
                <NavItem active={activeTab === 'database'} onClick={() => setActiveTab('database')} icon="fa-database" label="Resource Manager" />
                <NavItem active={activeTab === 'agents'} onClick={() => setActiveTab('agents')} icon="fa-microchip" label="Agent Control" />
                <NavItem active={activeTab === 'analytics'} onClick={() => setActiveTab('analytics')} icon="fa-chart-column" label="Global Insights" />
              </>
            )}
          </nav>

          <div className="p-4 border-t border-slate-800 bg-slate-950/50 hidden lg:block">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[10px] font-bold text-slate-500 uppercase">Fetch Pulse</span>
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            </div>
            <p className="text-[10px] text-slate-400">Sync: almanac-bgl-01 (4ms latency)</p>
          </div>
        </aside>

        {/* Dynamic Viewport */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-8">
          
          {/* DISCOVER VIEW (Attendee) */}
          {activeTab === 'discover' && (
            <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-2">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-3xl font-bold">Bangalore ASI Hub</h2>
                  <p className="text-slate-400">Upcoming meetups and tech workshops.</p>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden group hover:border-indigo-500/50 transition-all shadow-2xl">
                <div className="h-48 bg-gradient-to-br from-indigo-900 to-slate-900 p-8 flex items-end">
                   <div className="flex items-center gap-4">
                      <div className="bg-white/10 backdrop-blur p-4 rounded-2xl text-center min-w-[70px]">
                        <p className="text-xs uppercase font-bold text-indigo-300">FEB</p>
                        <p className="text-2xl font-black">24</p>
                      </div>
                      <div>
                        <h3 className="text-2xl font-bold">{currentEvent.name}</h3>
                        <p className="text-slate-300 text-sm flex items-center gap-2">
                           <i className="fas fa-map-marker-alt text-indigo-400"></i>
                           {venues.find(v => v.id === currentEvent.venueId)?.name || 'Venue TBA'}
                        </p>
                      </div>
                   </div>
                </div>
                <div className="p-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div>
                    <h4 className="font-bold text-slate-400 uppercase text-xs tracking-widest mb-4">The Experience</h4>
                    <p className="text-slate-300 leading-relaxed">{currentEvent.description}</p>
                    <div className="flex gap-4 mt-6">
                      <button className="bg-indigo-600 px-6 py-3 rounded-xl font-bold shadow-lg shadow-indigo-500/20">RSVP Now</button>
                      <button className="bg-slate-800 px-6 py-3 rounded-xl font-bold">Add to Calendar</button>
                    </div>
                  </div>
                  <div className="bg-slate-950/50 rounded-2xl p-6 border border-slate-800">
                    <h4 className="font-bold text-slate-400 uppercase text-xs tracking-widest mb-4">Attendee Networking</h4>
                    <div className="space-y-3">
                      {matches.length > 0 ? matches.slice(0, 2).map((m, i) => (
                        <div key={i} className="flex items-center gap-3 bg-indigo-500/5 p-3 rounded-xl border border-indigo-500/10">
                           <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-xs">M</div>
                           <div>
                             <p className="text-xs font-bold text-indigo-400">Match Found: {Math.round(m.score)}%</p>
                             <p className="text-[10px] text-slate-500">{m.reasoning}</p>
                           </div>
                        </div>
                      )) : (
                        <p className="text-xs text-slate-500 italic">Sign up to unlock personalized networking matches generated by our MatchingAgent.</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ADMIN ORCHESTRATOR VIEW */}
          {activeTab === 'admin' && (
            <div className="max-w-6xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-2">
              <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold">Event Orchestrator</h2>
                <button 
                  disabled={isProcessing}
                  onClick={runAssistOrchestration}
                  className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-all shadow-xl shadow-indigo-500/10"
                >
                  {isProcessing ? <i className="fas fa-spinner fa-spin"></i> : <i className="fas fa-microchip"></i>}
                  Run AI Assistant Ranks
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-8 space-y-6">
                  {/* Venue Recommendation Panel */}
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                    <h3 className="font-bold mb-4 flex items-center gap-2">
                      <i className="fas fa-map-marked-alt text-indigo-400"></i> Venue Selection Assist
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {venueRecommendations.length > 0 ? venueRecommendations.map(rec => {
                        const venue = venues.find(v => v.id === rec.id);
                        const isSelected = currentEvent.venueId === rec.id;
                        return (
                          <div key={rec.id} className={`p-4 rounded-xl border transition-all ${isSelected ? 'border-indigo-500 bg-indigo-500/5' : 'border-slate-800 hover:border-slate-700 bg-slate-950'}`}>
                            <div className="flex justify-between items-start mb-2">
                              <span className="text-xs font-black text-emerald-400 uppercase tracking-tighter">{rec.score}% AI Score</span>
                              {isSelected && <i className="fas fa-check-circle text-indigo-500"></i>}
                            </div>
                            <h4 className="font-bold">{venue?.name}</h4>
                            <p className="text-xs text-slate-500 mt-1 mb-3">Capacity: {venue?.capacity}</p>
                            <div className="text-[10px] space-y-1 mb-4">
                              <p className="text-emerald-400/80"><span className="font-bold">PRO:</span> {rec.pros}</p>
                              <p className="text-rose-400/80"><span className="font-bold">CON:</span> {rec.cons}</p>
                            </div>
                            <button 
                              onClick={() => handleVenueSelect(rec.id)}
                              className={`w-full py-2 rounded-lg text-xs font-bold ${isSelected ? 'bg-indigo-600' : 'bg-slate-800 hover:bg-slate-700'}`}
                            >
                              {isSelected ? 'Confirmed' : 'Select Venue'}
                            </button>
                          </div>
                        )
                      }) : (
                        <div className="col-span-2 py-12 text-center text-slate-500 border-2 border-dashed border-slate-800 rounded-xl">
                           <p>Run AI Assistant to analyze your venue database.</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Speaker Invite Panel */}
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                    <h3 className="font-bold mb-4 flex items-center gap-2">
                      <i className="fas fa-microphone text-indigo-400"></i> Speaker Match Assist
                    </h3>
                    <div className="space-y-4">
                      {speakerSuggestions.length > 0 ? speakerSuggestions.map(sug => {
                        const speaker = speakers.find(s => s.id === sug.id);
                        const isInvited = currentEvent.speakerIds.includes(sug.id);
                        return (
                          <div key={sug.id} className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-col md:flex-row gap-4 items-center">
                            <img src={speaker?.avatar} className="w-16 h-16 rounded-full border-2 border-slate-800" />
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <h4 className="font-bold">{speaker?.name}</h4>
                                <span className="text-[10px] bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded-full font-bold">{sug.matchScore}% Relevance</span>
                              </div>
                              <p className="text-xs text-slate-400 italic mt-1 line-clamp-2">"{sug.reason}"</p>
                            </div>
                            <button 
                              onClick={() => handleSpeakerInvite(sug.id)}
                              className={`px-6 py-2 rounded-lg text-xs font-bold transition-all ${isInvited ? 'bg-emerald-600 cursor-default' : 'bg-indigo-600 hover:bg-indigo-500'}`}
                            >
                              {isInvited ? 'Invite Sent' : 'Approve Invite'}
                            </button>
                          </div>
                        )
                      }) : (
                         <div className="py-12 text-center text-slate-500 border-2 border-dashed border-slate-800 rounded-xl">
                            <p>Querying SpeakerAgent for top-tier candidates...</p>
                         </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-4">
                  <AgentTerminal logs={logs} />
                </div>
              </div>
            </div>
          )}

          {/* AGENT CONTROL CENTER */}
          {activeTab === 'agents' && (
            <div className="max-w-6xl mx-auto space-y-6">
               <h2 className="text-3xl font-bold">Agent Control Panel</h2>
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                 {agentStatuses.map(agent => (
                   <div key={agent.id} className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
                     <div className="flex justify-between items-start mb-6">
                       <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${agent.isRunning ? 'bg-indigo-600' : 'bg-slate-800'}`}>
                         <i className="fas fa-robot text-xl"></i>
                       </div>
                       <div className="flex items-center gap-2">
                         <span className={`h-2 w-2 rounded-full ${agent.isRunning ? 'bg-emerald-500' : 'bg-slate-600'}`}></span>
                         <span className="text-[10px] font-black uppercase text-slate-500">{agent.isRunning ? 'Running' : 'Offline'}</span>
                       </div>
                     </div>
                     <h3 className="font-bold text-xl">{agent.name}</h3>
                     <div className="mt-4 grid grid-cols-2 gap-2 text-[10px] font-bold uppercase text-slate-500">
                       <div className="bg-slate-950 p-2 rounded">Actions: {agent.metrics.actions}</div>
                       <div className="bg-slate-950 p-2 rounded">Success: {agent.metrics.successRate}%</div>
                     </div>
                     <button 
                        onClick={() => toggleAgent(agent.id)}
                        className={`w-full mt-6 py-3 rounded-xl font-bold text-xs transition-all ${agent.isRunning ? 'bg-rose-600/10 text-rose-500 border border-rose-500/20 hover:bg-rose-600/20' : 'bg-indigo-600 text-white'}`}
                      >
                       {agent.isRunning ? 'Terminate Instance' : 'Deploy to Mainnet'}
                     </button>
                   </div>
                 ))}
               </div>
            </div>
          )}

          {/* RESOURCE MANAGER (Database) */}
          {activeTab === 'database' && (
             <div className="max-w-6xl mx-auto space-y-12">
                <section>
                   <div className="flex items-center justify-between mb-6">
                     <h3 className="text-2xl font-bold">Venue Database</h3>
                     <button className="bg-indigo-600 px-4 py-2 rounded-lg text-sm font-bold shadow-lg shadow-indigo-500/20">Add New Venue</button>
                   </div>
                   <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {venues.map(v => (
                        <div key={v.id} className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                           <img src={v.image} className="w-full h-32 object-cover" />
                           <div className="p-4">
                             <h4 className="font-bold">{v.name}</h4>
                             <p className="text-xs text-slate-500 mb-2">{v.address}</p>
                             <div className="flex flex-wrap gap-1">
                               {v.amenities.map(a => <span key={a} className="text-[9px] bg-slate-800 px-2 py-0.5 rounded">{a}</span>)}
                             </div>
                           </div>
                        </div>
                      ))}
                   </div>
                </section>

                <section>
                   <div className="flex items-center justify-between mb-6">
                     <h3 className="text-2xl font-bold">Speaker Database</h3>
                     <button className="bg-indigo-600 px-4 py-2 rounded-lg text-sm font-bold shadow-lg shadow-indigo-500/20">Onboard Speaker</button>
                   </div>
                   <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                      {speakers.map(s => (
                        <div key={s.id} className="bg-slate-900 border border-slate-800 p-4 rounded-2xl text-center">
                           <img src={s.avatar} className="w-16 h-16 rounded-full mx-auto mb-3 border-2 border-slate-800" />
                           <h4 className="font-bold text-sm">{s.name}</h4>
                           <p className="text-[10px] text-indigo-400 font-bold mb-3">{s.expertise[0]}</p>
                           <button className="text-[10px] font-bold text-slate-500 hover:text-white transition-colors">View Profile & History</button>
                        </div>
                      ))}
                   </div>
                </section>
             </div>
          )}

          {/* ANALYTICS VIEW */}
          {activeTab === 'analytics' && (
             <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-300">
               <h2 className="text-3xl font-bold">Performance Analytics</h2>
               <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl h-[400px]">
                 <ResponsiveContainer width="100%" height="100%">
                   <LineChart data={[
                     { name: 'Jan', count: 40 }, { name: 'Feb', count: 85 }, { name: 'Mar', count: 120 }, { name: 'Apr', count: 180 }
                   ]}>
                     <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                     <XAxis dataKey="name" stroke="#64748b" />
                     <YAxis stroke="#64748b" />
                     <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '12px' }} />
                     <Line type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={4} dot={{ r: 6, fill: '#6366f1' }} />
                   </LineChart>
                 </ResponsiveContainer>
               </div>
               <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                 <StatCard label="Total Community Reach" val="2,410" trend="+18%" />
                 <StatCard label="Avg Match Quality" val="92%" trend="+4%" />
                 <StatCard label="Agent Automation ROI" val="14h/wk" trend="Saved" />
               </div>
             </div>
          )}
        </main>
      </div>
    </div>
  );
}

function NavItem({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: string, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${active ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20 font-bold' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
    >
      <i className={`fas ${icon} w-5`}></i>
      <span className="hidden lg:block text-sm">{label}</span>
    </button>
  );
}

function StatCard({ label, val, trend }: any) {
  return (
    <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">{label}</p>
      <div className="flex items-baseline justify-between">
        <span className="text-3xl font-bold">{val}</span>
        <span className="text-xs font-bold text-emerald-400">{trend}</span>
      </div>
    </div>
  );
}
