import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { Activity, Search, ShieldAlert, DollarSign, Settings, LayoutDashboard, User } from 'lucide-react';
import { motion } from 'framer-motion';
import { AuthContext } from '../context/AuthContext';

const Sidebar = () => {
  const { logout } = useContext(AuthContext);
  
  const links = [
    { to: "/", icon: <LayoutDashboard className="w-5 h-5" />, label: "Dashboard" },
    { to: "/live", icon: <Activity className="w-5 h-5" />, label: "Live Traffic" },
    { to: "/explorer", icon: <Search className="w-5 h-5" />, label: "Prompt Explorer" },
    { to: "/analysis", icon: <ShieldAlert className="w-5 h-5" />, label: "Analysis Responses" },
    { to: "/cost", icon: <DollarSign className="w-5 h-5" />, label: "Cost & Analytics" },
    { to: "/profile", icon: <User className="w-5 h-5" />, label: "Profile" },
    { to: "/settings", icon: <Settings className="w-5 h-5" />, label: "Settings" }
  ];

  return (
    <div className="w-80 h-screen bg-[#020817] text-gray-300 border-r border-white/10 flex flex-col items-center py-8 relative shadow-2xl z-20">
      <div className="text-2xl font-extrabold bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent mb-10 px-4 w-full text-center">
        LLM Observe
      </div>
      <nav className="flex flex-col w-full px-6 gap-4 flex-grow overflow-y-auto pb-4">
        {links.map(link => (
          <NavLink 
            key={link.to} 
            to={link.to}
            className={({ isActive }) => `flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-300 relative border overflow-hidden group shadow-xl ${isActive ? 'text-white border-blue-500/30 bg-blue-900/10' : 'text-gray-400 border-white/5 bg-[#020817] hover:border-white/10 hover:bg-white/[0.04]'}`}
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.div 
                    layoutId="active-nav"
                    className="absolute inset-0 bg-blue-500/10 -z-10"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.2 }}
                  />
                )}
                
                {/* Dashboard-like glow block effect */}
                <div className={`absolute -right-6 -top-6 w-24 h-24 rounded-full blur-[40px] transition-all -z-10 ${isActive ? 'bg-blue-500/30 opacity-100' : 'bg-blue-500/20 opacity-0 group-hover:opacity-100'}`} />
                
                {/* Dashboard-like Icon Box */}
                <div className={`p-3 rounded-xl transition-all ${isActive ? 'bg-blue-500/20 text-blue-400' : 'bg-white/5 text-gray-500 group-hover:text-gray-300 group-hover:bg-white/10'}`}>
                    {link.icon}
                </div>
                
                <span className="font-bold tracking-wide">{link.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
      
      <div className="mb-2 w-full px-6 mt-4">
        <button onClick={logout} className="w-full px-6 py-4 bg-red-500/10 text-red-400 font-bold rounded-2xl border border-red-500/20 hover:bg-red-500/20 shadow-lg transition-all flex items-center justify-center gap-2">
          Log Out
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
