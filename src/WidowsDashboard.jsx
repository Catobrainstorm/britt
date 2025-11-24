import React, { useState, useEffect, useMemo } from 'react';
import { Heart, Activity, Users, TrendingUp, DollarSign, MapPin, BookOpen, Briefcase, AlertCircle, Globe, Share2, Radio, Scan } from 'lucide-react';
import { LineChart, Line, AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';

// --- DATA & CONFIG ---

// Coordinates are percentage based (0-100) for an Equirectangular projection
// Calibrated for global distribution
const locations = [
  // --- AMERICAS ---
  { id: 1, name: "New York, USA", x: 29, y: 28, women: 210, status: "stable", businesses: 150, alerts: 0, growth: 18 },
  { id: 2, name: "Mexico City, Mexico", x: 22, y: 40, women: 145, status: "warning", businesses: 89, alerts: 2, growth: 23 },
  { id: 3, name: "Rio de Janeiro, Brazil", x: 38, y: 65, women: 180, status: "stable", businesses: 120, alerts: 0, growth: 25 },
  
  // --- EUROPE ---
  { id: 4, name: "London, UK", x: 49.5, y: 22, women: 165, status: "stable", businesses: 140, alerts: 0, growth: 12 },
  { id: 5, name: "Paris, France", x: 51, y: 25, women: 130, status: "stable", businesses: 95, alerts: 0, growth: 15 },
  
  // --- AFRICA ---
  { id: 6, name: "Lagos, Nigeria", x: 51, y: 47, women: 245, status: "critical", businesses: 110, alerts: 8, growth: 34 },
  { id: 7, name: "Cairo, Egypt", x: 55, y: 33, women: 156, status: "warning", businesses: 78, alerts: 3, growth: 19 },
  { id: 8, name: "Nairobi, Kenya", x: 58, y: 51, women: 198, status: "stable", businesses: 105, alerts: 1, growth: 28 },
  { id: 9, name: "Johannesburg, SA", x: 55, y: 68, women: 175, status: "warning", businesses: 92, alerts: 4, growth: 21 },
  
  // --- ASIA & OCEANIA ---
  { id: 10, name: "Mumbai, India", x: 70, y: 39, women: 320, status: "critical", businesses: 210, alerts: 15, growth: 42 },
  { id: 11, name: "Jakarta, Indonesia", x: 80, y: 53, women: 190, status: "warning", businesses: 85, alerts: 5, growth: 26 },
  { id: 12, name: "Tokyo, Japan", x: 89, y: 30, women: 140, status: "stable", businesses: 130, alerts: 0, growth: 8 },
  { id: 13, name: "Sydney, Australia", x: 92, y: 68, women: 125, status: "stable", businesses: 100, alerts: 0, growth: 14 },
];

const impactData = [
  { month: 'Jan', value: 320, active: 200 },
  { month: 'Feb', value: 380, active: 240 },
  { month: 'Mar', value: 420, active: 280 },
  { month: 'Apr', value: 510, active: 310 },
  { month: 'May', value: 630, active: 450 },
  { month: 'Jun', value: 729, active: 520 },
];

// --- COMPONENTS ---

// 1. Reusable Glass Card Component - Enhanced for realism
const GlassCard = ({ children, className = "", hoverEffect = true, noPadding = false }) => (
  <div 
    className={`
      relative overflow-hidden
      rounded-2xl transition-all duration-500
      ${noPadding ? '' : 'p-6'}
      ${hoverEffect ? 'hover:shadow-[0_0_30px_rgba(6,182,212,0.2)] hover:border-cyan-500/40' : ''}
      ${className}
    `}
    style={{
      background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.6) 0%, rgba(15, 23, 42, 0.3) 100%)',
      backdropFilter: 'blur(12px)',
      WebkitBackdropFilter: 'blur(12px)',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      boxShadow: 'inset 0 0 0 1px rgba(255, 255, 255, 0.05), 0 8px 32px rgba(0, 0, 0, 0.4)',
    }}
  >
    {/* Subtle noise texture for realism */}
    <div className="absolute inset-0 opacity-[0.03] mix-blend-overlay pointer-events-none"
      style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 400 400\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noiseFilter\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.8\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noiseFilter)\'/%3E%3C/svg%3E")' }}
    />
    {/* Decorative corner accents - More integrated */}
    <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-cyan-500/30 rounded-tl-md" />
    <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-cyan-500/30 rounded-tr-md" />
    <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-cyan-500/30 rounded-bl-md" />
    <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-cyan-500/30 rounded-br-md" />
    
    {children}
  </div>
);

// 2. Animated Background Grid - Enhanced with volumetric light and globe
const GridBackground = () => (
  <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden bg-slate-950">
    {/* Rotating Globe Wireframe */}
    <div className="absolute inset-0 flex items-center justify-center opacity-20">
      <Globe size={800} className="text-cyan-900/30 animate-[spin_60s_linear_infinite]" strokeWidth={0.5} />
    </div>

    {/* Moving Grid */}
    <div 
      className="absolute inset-0 opacity-30"
      style={{
        backgroundImage: `linear-gradient(to right, #1e293b 1px, transparent 1px), linear-gradient(to bottom, #1e293b 1px, transparent 1px)`,
        backgroundSize: '50px 50px',
        transform: 'perspective(1000px) rotateX(60deg) scale(2)',
        transformOrigin: 'top center',
        animation: 'gridMove 20s linear infinite',
        maskImage: 'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 80%)'
      }}
    />
    
    {/* Volumetric Light Sources - Multiple colors for depth */}
    <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-cyan-500/20 blur-[150px] rounded-full mix-blend-screen animate-pulse-slow" />
    <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-500/20 blur-[180px] rounded-full mix-blend-screen" />
    <div className="absolute top-[40%] left-[60%] w-[30%] h-[30%] bg-blue-500/10 blur-[120px] rounded-full mix-blend-screen animate-pulse-slower" />

    {/* Noise for realism */}
    <div className="absolute inset-0 opacity-[0.05] mix-blend-overlay pointer-events-none"
      style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 400 400\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noiseFilter\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.8\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noiseFilter)\'/%3E%3C/svg%3E")' }}
    />
    
    <style jsx>{`
      @keyframes gridMove {
        0% { background-position: 0 0; }
        100% { background-position: 0 50px; }
      }
      .animate-pulse-slow { animation: pulse 8s cubic-bezier(0.4, 0, 0.6, 1) infinite; }
      .animate-pulse-slower { animation: pulse 12s cubic-bezier(0.4, 0, 0.6, 1) infinite; }
    `}</style>
  </div>
);

// 3. The Holographic Map (Using 2D Image) - Enhanced filter and effects
const HolographicMap = ({ onSelect, selectedId, hoveredId, setHoveredId }) => {
  return (
    <div className="relative w-full h-full flex items-center justify-center perspective-1000">
      <div className="relative w-full max-w-6xl aspect-[2/1] transform transition-transform duration-700 hover:scale-[1.01]">
        
        {/* Map Container - More glowing border */}
        <div className="absolute inset-0 rounded-xl overflow-hidden border border-cyan-500/30 shadow-[0_0_80px_rgba(6,182,212,0.15)]">
            
            {/* The Image - Enhanced holographic filter */}
            <img 
              src="https://upload.wikimedia.org/wikipedia/commons/8/83/Equirectangular_projection_SW.jpg" 
              alt="Holographic World Map"
              className="w-full h-full object-cover opacity-70 mix-blend-luminosity"
              style={{
                filter: 'grayscale(100%) sepia(100%) hue-rotate(180deg) saturate(2.5) contrast(1.1) brightness(0.8)'
              }}
            />
            {/* Color dodge layer for glowing light */}
             <div className="absolute inset-0 bg-cyan-500/20 mix-blend-color-dodge" />

            {/* Scanline Overlay - More pronounced */}
            <div 
              className="absolute inset-0 pointer-events-none opacity-30"
              style={{
                backgroundImage: 'linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%), linear-gradient(90deg, rgba(255, 0, 0, 0.06), rgba(0, 255, 0, 0.02), rgba(0, 0, 255, 0.06))',
                backgroundSize: '100% 3px, 3px 100%'
              }}
            />

            {/* Radar Sweep Effect - Brighter */}
            <div className="absolute inset-0 pointer-events-none rounded-full bg-gradient-to-r from-transparent via-cyan-400/20 to-transparent w-[5%] h-full animate-[radar_4s_linear_infinite]" />
        </div>

        {/* Location Markers - Absolute positioning over Image */}
        {locations.map((loc) => (
          <div
            key={loc.id}
            className="absolute transform -translate-x-1/2 -translate-y-1/2 group cursor-pointer z-10"
            style={{ left: `${loc.x}%`, top: `${loc.y}%` }}
            onMouseEnter={() => setHoveredId(loc.id)}
            onMouseLeave={() => setHoveredId(null)}
            onClick={() => onSelect(loc)}
          >
            {/* Connection Line (Holographic Beam) */}
            <div className={`
              absolute bottom-full left-1/2 w-[1px] bg-gradient-to-t from-cyan-400 to-transparent
              transition-all duration-300 origin-bottom
              ${hoveredId === loc.id || selectedId === loc.id ? 'h-20 opacity-100' : 'h-0 opacity-0'}
            `} />

            {/* Ripple Effect - Brighter */}
            <div className={`
              absolute inset-0 -m-6 rounded-full border-2 border-cyan-500/40
              ${loc.status === 'critical' ? 'animate-ping border-red-500/40' : 'animate-ping'}
            `} />
            
            {/* The Dot - Glowing and with flare */}
            <div className={`
              relative w-3 h-3 rounded-full transition-all duration-300
              ${loc.status === 'critical' ? 'bg-red-500 shadow-[0_0_15px_#ef4444]' : 
                loc.status === 'warning' ? 'bg-amber-400 shadow-[0_0_15px_#f59e0b]' : 'bg-cyan-400 shadow-[0_0_15px_#06b6d4]'}
              ${hoveredId === loc.id || selectedId === loc.id ? 'scale-150' : 'scale-100'}
            `}>
               {/* Lens flare */}
               <div className="absolute inset-0 -m-1 bg-white/30 blur-sm rounded-full animate-pulse-slow" />
            </div>

            {/* Hover Tooltip (Mini HUD) */}
            {hoveredId === loc.id && selectedId !== loc.id && (
              <div className="absolute bottom-full mb-8 left-1/2 -translate-x-1/2 min-w-[150px] z-50">
                <GlassCard className="!p-3 !bg-slate-950/80 text-center !rounded-lg before:!hidden after:!hidden">
                  <div className="text-cyan-400 text-[10px] tracking-widest uppercase mb-1 font-bold">Target Acquired</div>
                  <div className="font-bold text-white whitespace-nowrap text-sm">{loc.name}</div>
                  <div className="flex justify-center gap-3 mt-2 text-[10px] text-slate-300 font-mono">
                    <span>POP: {loc.women}</span>
                    <span className="text-emerald-400">↑ {loc.growth}%</span>
                  </div>
                </GlassCard>
              </div>
            )}
          </div>
        ))}
      </div>
       <style jsx>{`
        @keyframes radar {
          0% { left: -10%; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { left: 110%; opacity: 0; }
        }
      `}</style>
    </div>
  );
};

// --- MAIN DASHBOARD ---

const Dashboard = () => {
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [hoveredLocation, setHoveredLocation] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Calculate totals
  const totalStats = useMemo(() => {
    return locations.reduce((acc, curr) => ({
      women: acc.women + curr.women,
      businesses: acc.businesses + curr.businesses,
      alerts: acc.alerts + curr.alerts
    }), { women: 0, businesses: 0, alerts: 0 });
  }, []);

  return (
    // Use Montserrat for headings, Inter for body. Apply global noise & selection style.
    <div className="relative w-full h-screen bg-slate-950 overflow-hidden font-sans text-slate-200 selection:bg-cyan-500/30 selection:text-white" style={{ fontFamily: 'Inter, sans-serif' }}>
      <GridBackground />

      {/* --- HUD HEADER --- */}
      <header className="absolute top-0 left-0 right-0 z-30 p-8 flex justify-between items-start pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-5">
          <div className="relative group">
            <div className="absolute inset-0 bg-pink-600/30 blur-xl group-hover:bg-pink-600/50 transition-all duration-500 rounded-full" />
            <div className="relative w-14 h-14 flex items-center justify-center border border-pink-500/30 bg-slate-900/50 backdrop-blur-md rounded-full shadow-[0_0_20px_rgba(236,72,153,0.2)]">
              <Heart className="text-pink-500 fill-pink-500/10" size={28} />
            </div>
          </div>
          <div>
            <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white via-cyan-100 to-cyan-400 tracking-wider" style={{ fontFamily: 'Montserrat, sans-serif', textShadow: '0 0 20px rgba(6,182,212,0.3)' }}>
              HEART FOR WIDOWS
            </h1>
            <div className="flex items-center gap-2 text-xs text-cyan-400 tracking-[0.3em] uppercase font-bold mt-1">
              <Globe size={12} /> Global Command Network
            </div>
          </div>
        </div>

        <div className="pointer-events-auto text-right">
          <div className="font-mono text-4xl font-light text-white tabular-nums tracking-widest" style={{ textShadow: '0 0 15px rgba(255,255,255,0.4)' }}>
            {currentTime.toLocaleTimeString([], { hour12: false })}
          </div>
          <div className="text-slate-400 text-xs uppercase tracking-[0.2em] mt-1 font-medium">
            {currentTime.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }).toUpperCase()}
          </div>
          <div className="flex items-center justify-end gap-2 mt-3">
             <div className="relative">
                <span className="absolute inset-0 rounded-full bg-emerald-500 animate-ping opacity-50"/>
                <span className="relative block w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_10px_#10b981]" />
             </div>
             <span className="text-[10px] text-emerald-400 uppercase tracking-[0.2em] font-bold">System Online</span>
          </div>
        </div>
      </header>

      {/* --- FLOATING LEFT PANEL (Key Metrics) --- */}
      <div className="absolute left-8 top-40 bottom-8 w-80 z-20 flex flex-col gap-5 pointer-events-none">
        
        {/* Metric 1 */}
        <div className="pointer-events-auto">
          <GlassCard>
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-cyan-400 text-xs uppercase tracking-[0.2em] font-bold">Total Impact</p>
                <h2 className="text-5xl font-light text-white mt-2 tabular-nums font-mono" style={{ textShadow: '0 0 15px rgba(255,255,255,0.3)' }}>{totalStats.women}</h2>
              </div>
              <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/30 shadow-[0_0_15px_rgba(6,182,212,0.15)]">
                <Users className="text-cyan-400" size={24} />
              </div>
            </div>
            <div className="h-1.5 w-full bg-slate-800/50 rounded-full overflow-hidden mb-4 border border-white/5">
              <div className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 w-[75%] shadow-[0_0_10px_#06b6d4]" />
            </div>
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold bg-emerald-500/10 w-fit px-3 py-1.5 rounded-lg border border-emerald-500/20">
              <TrendingUp size={14} />
              <span className="tracking-wider">+12.5% MONTHLY GROWTH</span>
            </div>
          </GlassCard>
        </div>

        {/* Metric 2: Chart */}
        <div className="pointer-events-auto flex-1 min-h-[250px]">
          <GlassCard className="h-full flex flex-col">
            <div className="flex justify-between items-center mb-6">
               <p className="text-purple-400 text-xs uppercase tracking-[0.2em] flex items-center gap-2 font-bold">
                 <Activity size={16}/>
                 Network Velocity
               </p>
            </div>
            <div className="flex-1 w-full -ml-4 relative">
              {/* Subtle grid for chart */}
              <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none ml-4" />
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={impactData}>
                  <defs>
                    <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <Tooltip 
                    cursor={{ stroke: 'rgba(139, 92, 246, 0.5)', strokeWidth: 1 }}
                    contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: 'rgba(139, 92, 246, 0.3)', borderRadius: '12px', backdropFilter: 'blur(8px)', boxShadow: '0 4px 20px rgba(0,0,0,0.3)' }}
                    itemStyle={{ color: '#fff', fontFamily: 'Inter, sans-serif' }}
                    labelStyle={{ color: '#94a3b8', fontWeight: 'bold', letterSpacing: '1px' }}
                  />
                  <Area type="monotone" dataKey="value" stroke="#8b5cf6" strokeWidth={3} fill="url(#chartGradient)" style={{ filter: 'drop-shadow(0 0 8px rgba(139, 92, 246, 0.4))' }} />
                  <Area type="monotone" dataKey="active" stroke="#06b6d4" strokeWidth={2} fill="none" strokeDasharray="4 4" style={{ filter: 'drop-shadow(0 0 5px rgba(6,182,212,0.3))' }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>
        </div>

        {/* Alerts Module */}
        <div className="pointer-events-auto">
          <GlassCard className={`border-l-[6px] ${totalStats.alerts > 0 ? 'border-l-red-500' : 'border-l-emerald-500'}`}>
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-full ${totalStats.alerts > 0 ? 'bg-red-500/20 text-red-400 shadow-[0_0_15px_rgba(239,68,68,0.2)]' : 'bg-emerald-500/20 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.2)]'}`}>
                {totalStats.alerts > 0 ? <AlertCircle size={24} /> : <Scan size={24} />}
              </div>
              <div>
                <div className="text-sm font-bold text-white uppercase tracking-wider" style={{ fontFamily: 'Montserrat, sans-serif' }}>System Status</div>
                <div className={`text-xs font-medium mt-1 ${totalStats.alerts > 0 ? 'text-red-300' : 'text-emerald-300'}`}>
                  {totalStats.alerts > 0 ? `${totalStats.alerts} REGIONS REQUIRE ATTENTION` : 'ALL SYSTEMS NOMINAL'}
                </div>
              </div>
            </div>
          </GlassCard>
        </div>
      </div>

      {/* --- MAIN STAGE (MAP) --- */}
      <main className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none pl-24 pr-8">
         <div className="w-full max-w-5xl pointer-events-auto">
            <HolographicMap 
              onSelect={setSelectedLocation} 
              selectedId={selectedLocation?.id} 
              hoveredId={hoveredLocation}
              setHoveredId={setHoveredLocation}
            />
         </div>
      </main>

      {/* --- FLOATING RIGHT PANEL (Categories) --- */}
      <div className="absolute right-8 top-40 bottom-8 w-80 z-20 flex flex-col gap-4 pointer-events-none">
        
        {['Education', 'Healthcare', 'Economic', 'Community'].map((cat, i) => (
          <div key={cat} className="pointer-events-auto transform transition-all duration-300 hover:-translate-x-2">
            <GlassCard className="flex items-center justify-between group">
              <div className="flex items-center gap-4">
                <div className={`
                  w-12 h-12 rounded-xl flex items-center justify-center
                  bg-gradient-to-br border border-white/10 shadow-lg
                  ${i === 0 ? 'from-orange-500/20 to-amber-600/20 text-orange-400 shadow-orange-500/10' : ''}
                  ${i === 1 ? 'from-emerald-500/20 to-teal-600/20 text-emerald-400 shadow-emerald-500/10' : ''}
                  ${i === 2 ? 'from-blue-500/20 to-cyan-600/20 text-blue-400 shadow-blue-500/10' : ''}
                  ${i === 3 ? 'from-purple-500/20 to-pink-600/20 text-purple-400 shadow-purple-500/10' : ''}
                `}>
                  {i === 0 && <BookOpen size={20} />}
                  {i === 1 && <Activity size={20} />}
                  {i === 2 && <DollarSign size={20} />}
                  {i === 3 && <Share2 size={20} />}
                </div>
                <div>
                  <div className="text-sm font-bold text-white" style={{ fontFamily: 'Montserrat, sans-serif' }}>{cat}</div>
                  <div className="text-[10px] text-slate-400 uppercase tracking-[0.15em] font-medium mt-1">Deploying Resources</div>
                </div>
              </div>
              <div className="text-sm font-mono font-bold text-slate-500 group-hover:text-white transition-colors" style={{ textShadow: '0 0 10px rgba(255,255,255,0.2)' }}>
                {85 + i * 3}%
              </div>
            </GlassCard>
          </div>
        ))}

        {/* Decoration Bottom Right */}
        <div className="mt-auto pointer-events-auto">
            <div className="border border-white/10 p-5 rounded-2xl bg-slate-900/40 backdrop-blur-md shadow-[inset_0_0_20px_rgba(0,0,0,0.2)]">
               <div className="flex justify-between text-[10px] text-slate-400 uppercase tracking-[0.2em] font-bold mb-3">
                  <span>Network Latency</span>
                  <span className="text-emerald-400 font-mono">12ms</span>
               </div>
               <div className="flex gap-1.5 h-1.5">
                 {[...Array(20)].map((_, i) => (
                   <div key={i} className={`flex-1 rounded-full transition-all duration-300 ${i < 16 ? 'bg-emerald-500/80 shadow-[0_0_5px_#10b981]' : 'bg-slate-800/50'}`} style={{ transitionDelay: `${i * 50}ms`}} />
                 ))}
               </div>
            </div>
        </div>
      </div>

      {/* --- POPUP DETAIL VIEW (Center Overlay) --- */}
      {selectedLocation && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-40 animate-in fade-in zoom-in duration-500">
           {/* Decorative Lines connecting map to card - Glowing */}
           <div className="absolute top-1/2 left-1/2 w-[600px] h-[2px] bg-gradient-to-r from-transparent via-cyan-500/70 to-transparent -translate-x-1/2 -translate-y-1/2 blur-[1px]" />
           <div className="absolute top-1/2 left-1/2 w-[2px] h-[400px] bg-gradient-to-b from-transparent via-cyan-500/70 to-transparent -translate-x-1/2 -translate-y-1/2 blur-[1px]" />

          <GlassCard className="w-[500px] !bg-slate-900/80 !border-cyan-500/40 !shadow-[0_0_60px_rgba(6,182,212,0.25)] backdrop-blur-xl">
            <div className="relative p-8">
              <button 
                onClick={(e) => { e.stopPropagation(); setSelectedLocation(null); }}
                className="absolute top-5 right-5 text-slate-400 hover:text-white transition-colors p-2 hover:bg-white/10 rounded-full"
              >
                ✕
              </button>

              <div className="flex items-center gap-4 mb-8">
                <div className="relative w-16 h-16 rounded-full bg-cyan-500/10 border border-cyan-400/40 flex items-center justify-center shadow-[0_0_20px_rgba(6,182,212,0.2)]">
                  <div className="absolute inset-0 rounded-full border-2 border-cyan-400/30 animate-ping-slow"/>
                  <Radio className="text-cyan-400" size={32} />
                </div>
                <div>
                  <div className="text-cyan-400 text-xs tracking-[0.3em] uppercase font-bold mb-1">Node Secured</div>
                  <h3 className="text-3xl font-bold text-white" style={{ fontFamily: 'Montserrat, sans-serif', textShadow: '0 0 15px rgba(255,255,255,0.2)' }}>{selectedLocation.name}</h3>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-5 mb-8">
                <div className="bg-slate-950/50 rounded-xl p-4 border border-white/10 shadow-[inset_0_0_10px_rgba(0,0,0,0.3)]">
                  <div className="text-slate-400 text-[10px] uppercase tracking-wider font-bold">Widows Supported</div>
                  <div className="text-3xl font-mono font-light text-white mt-2" style={{ textShadow: '0 0 10px rgba(255,255,255,0.3)' }}>{selectedLocation.women}</div>
                </div>
                <div className="bg-slate-950/50 rounded-xl p-4 border border-white/10 shadow-[inset_0_0_10px_rgba(0,0,0,0.3)]">
                  <div className="text-slate-400 text-[10px] uppercase tracking-wider font-bold">Micro-Businesses</div>
                  <div className="text-3xl font-mono font-light text-emerald-400 mt-2" style={{ textShadow: '0 0 10px rgba(16,185,129,0.3)' }}>{selectedLocation.businesses}</div>
                </div>
              </div>

              <div className="space-y-5">
                <div>
                  <div className="flex justify-between items-center text-xs font-bold tracking-wider mb-2">
                    <span className="text-slate-300">PROGRAM EFFICIENCY</span>
                    <span className="text-cyan-400 font-mono">94%</span>
                  </div>
                  <div className="h-2 w-full bg-slate-800/50 rounded-full overflow-hidden border border-white/5">
                     <div className="h-full bg-gradient-to-r from-cyan-400 to-cyan-600 w-[94%] shadow-[0_0_15px_#22d3ee]" />
                  </div>
                </div>
                
                <div>
                  <div className="flex justify-between items-center text-xs font-bold tracking-wider mb-2">
                    <span className="text-slate-300">RESOURCE ALLOCATION</span>
                    <span className="text-purple-400 font-mono">87%</span>
                  </div>
                   <div className="h-2 w-full bg-slate-800/50 rounded-full overflow-hidden border border-white/5">
                     <div className="h-full bg-gradient-to-r from-purple-400 to-purple-600 w-[87%] shadow-[0_0_15px_#c084fc]" />
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-white/10 flex justify-between items-center">
                 <button className="px-6 py-3 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 text-xs uppercase tracking-[0.2em] font-bold rounded-lg border border-cyan-500/40 transition-all shadow-[0_0_20px_rgba(6,182,212,0.15)] hover:shadow-[0_0_30px_rgba(6,182,212,0.3)]">
                    View Detailed Report
                 </button>
                 {selectedLocation.alerts > 0 && (
                   <span className="flex items-center gap-3 text-red-400 text-xs font-bold uppercase tracking-wider animate-pulse">
                     <AlertCircle size={18} /> Critical Attention
                   </span>
                 )}
              </div>
            </div>
          </GlassCard>
        </div>
      )}
       <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;700&family=Montserrat:wght@400;700&display=swap');
        .animate-ping-slow {
          animation: ping 3s cubic-bezier(0, 0, 0.2, 1) infinite;
        }
      `}</style>
    </div>
  );
};

export default Dashboard;