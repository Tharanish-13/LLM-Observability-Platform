import React, { useState, useEffect, useContext } from 'react';
import Layout from '../components/Layout';
import { motion } from 'framer-motion';
import { Key, Users, Settings2, Database, Shield } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

const SettingsCard = ({ title, description, icon, children, color="blue" }) => (
    <div className="bg-[#020817] rounded-3xl p-8 border border-white/10 hover:border-white/20 transition-all shadow-xl relative overflow-hidden group mb-6">
        <div className={`absolute -right-10 -top-10 w-40 h-40 bg-${color}-500/10 rounded-full blur-[60px] group-hover:bg-${color}-500/20 transition-all pointer-events-none`} />
        
        <div className="flex items-start gap-5 relative z-10">
            <div className={`p-4 rounded-xl bg-white/5 text-${color}-400`}>{icon}</div>
            <div className="flex-1">
                <h3 className="text-2xl font-bold text-white mb-2">{title}</h3>
                <p className="text-gray-400 text-sm mb-6">{description}</p>
                {children}
            </div>
        </div>
    </div>
);

const Settings = () => {
    const { token } = useContext(AuthContext);
    const [keys, setKeys] = useState({ openai_key: '', hf_key: '' });
    const [statusText, setStatusText] = useState('');

    useEffect(() => {
        const fetchKeys = async () => {
            try {
                const res = await fetch('http://localhost:8000/api/v1/settings/keys', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const data = await res.json();
                setKeys(data);
            } catch (err) {}
        };
        fetchKeys();
    }, [token]);

    const handleSave = async () => {
        setStatusText("Saving...");
        try {
            const res = await fetch('http://localhost:8000/api/v1/settings/keys', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(keys)
            });
            if(res.ok) setStatusText("Configuration Saved Securely!");
            else setStatusText("Error saving configuration.");
        } catch (err) {
            setStatusText("Network Error");
        }
        setTimeout(() => setStatusText(''), 3000);
    };

    return (
        <Layout>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-4xl mx-auto pt-6">
                <div className="mb-8">
                    <h1 className="text-4xl font-extrabold text-white tracking-tight mb-2">Platform Settings</h1>
                    <p className="text-gray-400">Manage API keys, team roles, and observability parameters safely.</p>
                </div>

                <SettingsCard title="API Integrations" description="Provide your provider API keys to utilize advanced LLM-as-a-judge features and Proxy routing." icon={<Key className="w-7 h-7"/>} color="indigo">
                    <div className="space-y-4">
                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">OpenAI Routing Key</label>
                            <input 
                                type="text"
                                value={keys.openai_key}
                                onChange={(e) => setKeys({...keys, openai_key: e.target.value})}
                                placeholder="sk-..." 
                                className="w-full bg-[#020817] border border-white/10 text-white font-mono rounded-xl px-4 py-3 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" 
                            />
                            <p className="text-xs text-gray-500 mt-2">This key will be utilized by the Platform's Pass-Through proxy to execute completions.</p>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">HuggingFace Metrics Token</label>
                            <input 
                                type="text" 
                                value={keys.hf_key}
                                onChange={(e) => setKeys({...keys, hf_key: e.target.value})}
                                placeholder="hf_..." 
                                className="w-full bg-[#020817] border border-white/10 text-white font-mono rounded-xl px-4 py-3 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" 
                            />
                        </div>
                        <div className="flex items-center gap-4">
                            <button onClick={handleSave} className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl transition-all shadow-lg text-sm tracking-wide">
                                Save Configuration
                            </button>
                            {statusText && <span className="text-indigo-400 font-bold text-sm">{statusText}</span>}
                        </div>
                    </div>
                </SettingsCard>

                <SettingsCard title="Security & Access" description="Configure default team permissions and environment constraints." icon={<Shield className="w-7 h-7"/>} color="emerald">
                    <div className="flex items-center justify-between p-5 bg-[#020817] rounded-xl border border-white/10">
                        <div>
                            <p className="text-white font-bold text-lg">Require 2FA</p>
                            <p className="text-sm text-gray-500">Protect the entire workspace</p>
                        </div>
                        <div className="w-14 h-7 bg-emerald-500 rounded-full relative cursor-pointer shadow-[0_0_15px_rgba(16,185,129,0.3)]"><div className="absolute right-1 top-1 w-5 h-5 bg-white rounded-full"></div></div>
                    </div>
                </SettingsCard>
            </motion.div>
        </Layout>
    )
}
export default Settings;
