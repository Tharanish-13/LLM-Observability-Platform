import React, { useState, useEffect, useContext } from 'react';
import Layout from '../components/Layout';
import { motion } from 'framer-motion';
import { User, Mail, ShieldCheck, Calendar, Activity } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

const ProfileBlock = ({ title, value, icon, color="blue" }) => (
    <div className="bg-[#020817] rounded-3xl p-8 border border-white/10 hover:border-white/20 transition-all shadow-xl relative overflow-hidden group">
        <div className={`absolute -right-10 -top-10 w-40 h-40 bg-${color}-500/10 rounded-full blur-[60px] group-hover:bg-${color}-500/20 transition-all pointer-events-none`} />
        
        <div className="flex items-center gap-5 relative z-10">
            <div className={`p-4 rounded-xl bg-white/5 text-${color}-400`}>{icon}</div>
            <div>
                <p className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-1">{title}</p>
                <h3 className="text-2xl font-bold text-white">{value}</h3>
            </div>
        </div>
    </div>
);

const Profile = () => {
    const { token } = useContext(AuthContext);
    const [profile, setProfile] = useState({ username: 'Loading...', email: 'Loading...', created_at: Date.now() });

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const res = await fetch('http://localhost:8000/api/v1/auth/me', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (res.ok) {
                    const data = await res.json();
                    setProfile(data);
                }
            } catch (err) {
                console.error("Failed to fetch profile");
            }
        };
        fetchProfile();
    }, [token]);

    return (
        <Layout>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-4xl mx-auto pt-6">
                <div className="flex items-center gap-8 mb-12 bg-white/5 border border-white/10 p-10 rounded-3xl backdrop-blur-xl relative overflow-hidden">
                    <div className="absolute -left-20 -bottom-20 w-64 h-64 bg-blue-600/20 rounded-full blur-[80px]" />
                    <div className="w-32 h-32 rounded-full border-4 border-white/10 shadow-2xl relative z-10 flex items-center justify-center bg-gradient-to-br from-blue-900 to-indigo-900 overflow-hidden group">
                        <User className="w-16 h-16 text-blue-300 group-hover:scale-110 transition-transform" />
                    </div>
                    <div className="relative z-10">
                        <h1 className="text-5xl font-extrabold text-white tracking-tight mb-2">{profile.username}</h1>
                        <p className="text-blue-400 font-medium text-lg flex items-center gap-2">
                           <ShieldCheck className="w-5 h-5"/> Super Administrator
                        </p>
                    </div>
                </div>

                <h3 className="text-xl font-bold text-white mb-6 px-2">Account Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                    <ProfileBlock title="Email Address" value={profile.email} icon={<Mail className="w-8 h-8"/>} color="indigo" />
                    <ProfileBlock title="Role Permissions" value="Owner / Admin" icon={<ShieldCheck className="w-8 h-8"/>} color="emerald" />
                    <ProfileBlock title="Member Since" value={new Date(profile.created_at).toLocaleDateString()} icon={<Calendar className="w-8 h-8"/>} color="purple" />
                    <ProfileBlock title="API Usage" value="Active" icon={<Activity className="w-8 h-8"/>} color="blue" />
                </div>
                
                <div className="bg-red-500/5 rounded-3xl p-8 border border-red-500/10 flex items-center justify-between">
                    <div>
                        <h4 className="text-xl font-bold text-red-400 mb-2">Danger Zone</h4>
                        <p className="text-sm text-gray-500">Permanently delete your account and all associated observability data. This cannot be undone.</p>
                    </div>
                    <button className="px-6 py-3 bg-red-600/20 hover:bg-red-600/40 text-red-400 border border-red-500/30 font-bold rounded-xl transition-all shadow-lg text-sm tracking-wide">
                        Delete Account
                    </button>
                </div>
            </motion.div>
        </Layout>
    )
}
export default Profile;
