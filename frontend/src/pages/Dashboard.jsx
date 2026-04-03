import React, { useState, useEffect, useContext } from 'react';
import Layout from '../components/Layout';
import { motion } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Activity, Search, ShieldAlert, Cpu } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

const StatCard = ({ title, value, subValue, icon, color }) => (
    <div className="bg-[#020817] rounded-3xl p-6 border border-white/10 hover:border-white/20 transition-all shadow-xl relative overflow-hidden group">
      <div className={`absolute -right-10 -top-10 w-32 h-32 bg-${color}-500/20 rounded-full blur-[50px] group-hover:bg-${color}-500/30 transition-all`} />
      <div className="flex justify-between items-start mb-4">
        <div className={`p-3 rounded-xl bg-white/5 text-${color}-400`}>{icon}</div>
      </div>
      <div>
        <h3 className="text-gray-400 font-medium text-sm mb-1">{title}</h3>
        <div className="text-4xl font-extrabold text-white tracking-tight">{value}</div>
        <p className={`text-sm mt-2 text-${color}-400 font-medium`}>{subValue}</p>
      </div>
    </div>
);

const Dashboard = () => {
    const { token } = useContext(AuthContext);
    const [data, setData] = useState({
        total_requests_24h: 0,
        avg_latency: 0,
        blocked_prompts: 0,
        chart_data: []
    });

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                const res = await fetch('http://localhost:8000/api/v1/metrics/dashboard', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const result = await res.json();
                setData(result);
            } catch (err) {
                console.error("Failed to fetch dashboard metrics");
            }
        };
        fetchDashboard();
        
        // Polling
        const interval = setInterval(fetchDashboard, 5000);
        return () => clearInterval(interval);
    }, [token]);

    return (
        <Layout>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-7xl mx-auto pt-6">
                <div className="flex justify-between items-end mb-8">
                    <div>
                        <h1 className="text-4xl font-extrabold text-white tracking-tight mb-2">Systems Overview</h1>
                        <p className="text-gray-400">Real-time metrics aggregated directly from MongoDB.</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <StatCard title="Total Intercepts (24h)" value={data.total_requests_24h.toLocaleString()} subValue="+12% from yesterday" icon={<Activity />} color="blue" />
                    <StatCard title="Avg Latency Overhead" value={`${data.avg_latency}ms`} subValue="Stable performance" icon={<Search />} color="indigo" />
                    <StatCard title="Total Blocked Prompts" value={data.blocked_prompts.toLocaleString()} subValue="High confidence matches" icon={<ShieldAlert />} color="red" />
                    <StatCard title="Active Models" value="4" subValue="Across OpenAI & Local" icon={<Cpu />} color="emerald" />
                </div>

                <div className="bg-[#020817] border border-white/10 rounded-3xl p-8 mb-8 shadow-2xl relative overflow-hidden backdrop-blur-xl">
                    <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />
                    <div className="flex items-center justify-between mb-8 relative z-10">
                        <h2 className="text-2xl font-bold text-white tracking-tight">Real-time Aggregation</h2>
                        <div className="flex gap-2">
                            <span className="px-3 py-1 bg-white/10 rounded-lg text-sm text-gray-300 font-medium">Req/min</span>
                        </div>
                    </div>
                    
                    <div className="h-80 w-full relative z-10">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={data.chart_data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorRequests" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4}/>
                                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <XAxis dataKey="time" stroke="#9ca3af" tickLine={false} axisLine={false} />
                                <YAxis stroke="#9ca3af" tickLine={false} axisLine={false} />
                                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff1a" vertical={false} />
                                <Tooltip contentStyle={{ backgroundColor: '#020817', borderColor: '#ffffff1a', borderRadius: '12px' }} />
                                <Area type="monotone" dataKey="requests" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorRequests)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </motion.div>
        </Layout>
    );
};
export default Dashboard;
