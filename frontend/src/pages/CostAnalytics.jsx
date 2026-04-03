import React, { useState, useEffect, useContext } from 'react';
import Layout from '../components/Layout';
import { motion } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { DollarSign, Cpu, TrendingUp } from 'lucide-react';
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
        {subValue && <p className={`text-sm mt-2 text-${color}-400 font-medium`}>{subValue}</p>}
      </div>
    </div>
);

const CostAnalytics = () => {
    const { token } = useContext(AuthContext);
    const [data, setData] = useState({ models: [], spend_trend: [] });

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await fetch('http://localhost:8000/api/v1/metrics/cost', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const result = await res.json();
                setData(result);
            } catch (err) {
                console.error("Failed to fetch cost metrics");
            }
        };
        fetchData();
        const interval = setInterval(fetchData, 5000);
        return () => clearInterval(interval);
    }, [token]);

    return (
        <Layout>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-7xl mx-auto pt-6">
                <div className="mb-8">
                    <h1 className="text-4xl font-extrabold text-white tracking-tight mb-2">Cost & Analytics</h1>
                    <p className="text-gray-400">Track token expenditure across different LLM providers (Realtime).</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <StatCard title="Total Spend" value="$285.40" icon={<DollarSign/>} color="green" subValue="Aggregated across keys" />
                    <StatCard title="Avg Cost / 1k Tokens" value="$0.012" icon={<TrendingUp/>} color="blue" subValue="Based on usage profile" />
                    <StatCard title="Most Used Model" value="GPT-4o" icon={<Cpu/>} color="purple" subValue="Accounting for 68% traffic" />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 bg-[#020817] border border-white/10 rounded-3xl p-8 shadow-2xl relative overflow-hidden group hover:border-white/20 transition-all">
                        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-indigo-600/10 rounded-full blur-[100px] pointer-events-none group-hover:bg-indigo-600/20 transition-all" />
                        <h3 className="text-2xl font-bold text-white mb-8 relative z-10">Aggregate Spend Trend</h3>
                        <div className="h-80 relative z-10 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={data.spend_trend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="colorGpt4" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4}/>
                                            <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                                        </linearGradient>
                                        <linearGradient id="colorClaude" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                                            <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff1a" vertical={false} />
                                    <XAxis dataKey="date" stroke="#9ca3af" tickLine={false} axisLine={false} />
                                    <YAxis stroke="#9ca3af" tickLine={false} axisLine={false} tickFormatter={(val) => `$${val}`} />
                                    <Tooltip contentStyle={{ backgroundColor: '#020817', borderColor: '#ffffff1a', borderRadius: '12px' }} />
                                    <Area type="monotone" dataKey="gpt4" stackId="1" stroke="#8b5cf6" fill="url(#colorGpt4)" strokeWidth={3} name="GPT-4" />
                                    <Area type="monotone" dataKey="claude" stackId="1" stroke="#10b981" fill="url(#colorClaude)" strokeWidth={3} name="Claude-3" />
                                    <Area type="monotone" dataKey="gpt3" stackId="1" stroke="#3b82f6" fill="transparent" strokeWidth={3} name="GPT-3.5" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className="bg-[#020817] border border-white/10 rounded-3xl p-8 shadow-2xl relative overflow-hidden flex flex-col group hover:border-white/20 transition-all">
                        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-blue-600/10 rounded-full blur-[100px] pointer-events-none group-hover:bg-blue-600/20 transition-all" />
                        <h3 className="text-2xl font-bold text-white mb-8 relative z-10">Traffic by Model</h3>
                        <div className="flex-1 relative z-10 w-full min-h-[300px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={data.models} layout="vertical" margin={{ top: 0, right: 20, left: -20, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff1a" horizontal={true} vertical={false} />
                                    <XAxis type="number" hide />
                                    <YAxis dataKey="name" type="category" stroke="#9ca3af" tickLine={false} axisLine={false} width={100} />
                                    <Tooltip cursor={{fill: 'rgba(255, 255, 255, 0.05)'}} contentStyle={{ backgroundColor: '#020817', borderColor: '#ffffff1a', borderRadius: '12px' }} />
                                    <Bar dataKey="requests" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={24} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            </motion.div>
        </Layout>
    )
}
export default CostAnalytics;
