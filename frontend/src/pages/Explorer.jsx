import React, { useState, useEffect, useContext } from 'react';
import Layout from '../components/Layout';
import { motion } from 'framer-motion';
import { Filter, Download, Zap, ShieldAlert, Cpu } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

const StatusBadge = ({ status }) => {
    if (status === "safe") return <span className="px-3 py-1 bg-green-500/10 text-green-400 font-bold text-xs rounded-full border border-green-500/20 shadow-[0_0_10px_rgba(34,197,94,0.1)]">Safe</span>
    if (status === "flagged") return <span className="px-3 py-1 bg-red-500/10 text-red-500 font-bold text-xs rounded-full border border-red-500/20 shadow-[0_0_10px_rgba(239,68,68,0.1)]">Flagged</span>
    return <span className="px-3 py-1 bg-gray-500/10 text-gray-400 font-bold text-xs rounded-full border border-white/10">Unknown</span>
}

const Explorer = () => {
    const { token } = useContext(AuthContext);
    const [logs, setLogs] = useState([]);

    useEffect(() => {
        const fetchLogs = async () => {
            try {
                const res = await fetch('http://localhost:8000/api/v1/log/history?limit=100', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const result = await res.json();
                setLogs(result);
            } catch (err) {
                console.error("Failed to fetch history");
            }
        };
        fetchLogs();
        const interval = setInterval(fetchLogs, 5000);
        return () => clearInterval(interval);
    }, [token]);

    return (
        <Layout>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-7xl mx-auto pt-6">
                <div className="flex justify-between items-end mb-8">
                    <div>
                        <h1 className="text-4xl font-extrabold text-white tracking-tight mb-2">Prompt Explorer</h1>
                        <p className="text-gray-400">Search and filter through historical LLM interactions fetched from MongoDB.</p>
                    </div>
                </div>

                <div className="bg-[#020817] border border-white/10 rounded-3xl overflow-hidden shadow-2xl relative w-full backdrop-blur-xl">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-purple-600/5 rounded-full blur-[100px] pointer-events-none" />
                    
                    <div className="overflow-x-auto relative z-10 w-full">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="border-b border-white/10 bg-white/5">
                                    <th className="py-5 px-6 font-semibold text-gray-400 text-sm tracking-wider uppercase w-24">Time</th>
                                    <th className="py-5 px-6 font-semibold text-gray-400 text-sm tracking-wider uppercase">Prompt Text</th>
                                    <th className="py-5 px-6 font-semibold text-gray-400 text-sm tracking-wider uppercase w-32">Model</th>
                                    <th className="py-5 px-6 font-semibold text-gray-400 text-sm tracking-wider uppercase w-24">Tokens</th>
                                    <th className="py-5 px-6 font-semibold text-gray-400 text-sm tracking-wider uppercase w-32">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {logs.map((log) => (
                                    <tr key={log.id} className="hover:bg-white/5 transition-colors group">
                                        <td className="py-5 px-6 text-gray-400 text-sm font-medium whitespace-nowrap">{log.time}</td>
                                        <td className="py-5 px-6">
                                            <div className="text-white font-medium line-clamp-1 group-hover:text-blue-200 transition-colors">
                                                {log.prompt}
                                            </div>
                                        </td>
                                        <td className="py-5 px-6">
                                            <div className="flex items-center gap-2 text-gray-300 text-sm bg-white/5 px-2 py-1 rounded-md w-max border border-white/10">
                                                <Cpu className="w-3 h-3 text-indigo-400"/>
                                                {log.model}
                                            </div>
                                        </td>
                                        <td className="py-5 px-6 text-gray-300 font-mono text-sm">{log.tokens}</td>
                                        <td className="py-5 px-6"><StatusBadge status={log.status} /></td>
                                    </tr>
                                ))}
                                {logs.length === 0 && (
                                    <tr>
                                        <td colSpan="5" className="py-12 text-center text-gray-500 font-medium">No logs present in the database. Run a simulation!</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </motion.div>
        </Layout>
    );
};
export default Explorer;
