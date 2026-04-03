import React, { useState, useEffect, useContext } from 'react';
import Layout from '../components/Layout';
import { motion } from 'framer-motion';
import { Activity, Zap, Server } from 'lucide-react';

const StatCard = ({ title, value, subValue, icon, color }) => (
    <div className="bg-[#020817] rounded-3xl p-6 border border-white/10 hover:border-white/20 transition-all shadow-xl relative overflow-hidden group">
      <div className={`absolute -right-10 -top-10 w-32 h-32 bg-${color}-500/20 rounded-full blur-[50px] group-hover:bg-${color}-500/30 transition-all`} />
      <div className="flex justify-between items-start mb-4">
        <div className={`p-3 rounded-xl bg-white/5 text-${color}-400`}>{icon}</div>
      </div>
      <div>
        <h3 className="text-gray-400 font-medium text-sm mb-1">{title}</h3>
        <div className="text-4xl font-extrabold text-white tracking-tight">{value}</div>
        {subValue && <p className={`text-sm mt-2 text-${color}-400 font-medium`}>{subValue}</p>}
      </div>
    </div>
);

const LiveTraffic = () => {
  const [metrics, setMetrics] = useState({ total_requests: 0, total_tokens: 0, latest_latency_ms: 0 });
  const [connectionStatus, setConnectionStatus] = useState("Connecting...");
  const [isSimulating, setIsSimulating] = useState(false);

  useEffect(() => {
    const ws = new WebSocket("ws://localhost:8000/api/v1/ws/live-traffic");
    ws.onopen = () => setConnectionStatus("Live");
    ws.onclose = () => setConnectionStatus("Disconnected");
    ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if(!data.error) setMetrics(data);
    };
    return () => ws.close();
  }, []);

  useEffect(() => {
    let interval;
    if (isSimulating) {
        interval = setInterval(async () => {
            await fetch('http://localhost:8000/api/v1/log/request', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ prompt: "Simulation traffic...", metadata: { user_id: '123', session_id: '456', model_version: 'gpt-4o' } })
            }).catch(()=>{});

            await fetch('http://localhost:8000/api/v1/log/response', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ request_id: "sim-" + Math.random(), response_text: "Simulation data", tokens_used: Math.floor(Math.random() * 500) + 10, latency_ms: Math.floor(Math.random() * 1200) + 100 })
            }).catch(()=>{});
        }, 1000);
    }
    return () => clearInterval(interval);
  }, [isSimulating]);

  return (
    <Layout>
      <div className="max-w-6xl mx-auto pt-6">
        <div className="flex justify-between items-end mb-10">
            <div>
                <h1 className="text-4xl font-extrabold text-white tracking-tight mb-2 flex items-center gap-4">
                    Live Traffic Dashboard
                    <span className={`px-4 py-1.5 rounded-full text-sm font-bold flex items-center gap-2 ${connectionStatus === 'Live' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.2)]' : 'bg-red-500/10 text-red-500 border border-red-500/30'}`}>
                        <span className={`w-2.5 h-2.5 rounded-full ${connectionStatus === 'Live' ? 'bg-emerald-400 animate-pulse' : 'bg-red-500'}`}></span>
                        {connectionStatus}
                    </span>
                </h1>
                <p className="text-gray-400">A direct WebSocket pipe reading aggressively from Redis Cache layers.</p>
            </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            <StatCard title="Realtime Interceptions" value={metrics.total_requests.toLocaleString()} icon={<Server/>} color="blue" subValue="Requests streaming" />
            <StatCard title="Tokens Consumed" value={metrics.total_tokens.toLocaleString()} icon={<Activity/>} color="purple" subValue="Aggregated via API" />
            <StatCard title="Latest API Latency" value={`${metrics.latest_latency_ms} ms`} icon={<Zap/>} color="yellow" subValue="Network overhead" />
        </div>

        <div className="bg-[#020817] border border-white/10 rounded-3xl p-8 h-96 flex items-center justify-center relative overflow-hidden shadow-2xl group">
             <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:32px_32px]"></div>
             <div className="absolute left-0 right-0 top-0 bottom-0 m-auto h-[400px] w-[400px] rounded-full bg-blue-600/10 blur-[120px] pointer-events-none transition-all group-hover:bg-blue-600/20"></div>
             
             <div className="text-center relative z-10 w-full max-w-lg">
                 <h3 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400 mb-4">WebSocket Stream Active</h3>
                 <p className="text-gray-400 text-lg mb-10">Send API requests to the local intercepter manually, or click below to simulate background traffic instantly.</p>
                 
                 <button 
                    onClick={() => setIsSimulating(!isSimulating)}
                    className={`px-8 py-4 rounded-xl font-bold flex items-center justify-center gap-3 mx-auto transition-all ${isSimulating ? 'bg-red-500/10 text-red-400 border border-red-500/30 hover:bg-red-500/20 shadow-[0_0_30px_rgba(239,68,68,0.2)]' : 'bg-[#020817] text-emerald-400 border border-emerald-500/40 hover:bg-emerald-500/10 shadow-[0_0_30px_rgba(16,185,129,0.15)]'}`}
                 >
                    <Activity className={`w-5 h-5 ${isSimulating ? 'animate-pulse' : ''}`} />
                    {isSimulating ? 'Stop Simulation' : 'Start Live Simulation'}
                 </button>
             </div>
        </div>
      </div>
    </Layout>
  );
};
export default LiveTraffic;
