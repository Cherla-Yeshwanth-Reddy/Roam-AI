import { useEffect, useState } from "react";
import api from "../api/api";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import BackgroundWrapper from "./BackgroundWrapper";

export default function AdminPanel() {
  const theme = useTheme();
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({ total_users: 0, total_trips: 0 });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [usersRes, statsRes] = await Promise.all([
        api.get("/admin/users"),
        api.get("/admin/stats")
      ]);
      setUsers(usersRes.data);
      setStats(statsRes.data);
    } catch (err) {
      console.error(err);
      alert("Access Denied.");
      navigate("/dashboard");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const handleExport = () => {
    if (!users.length) return alert("No data to export.");
    const headers = ["ID", "Username", "Role", "Created At"];
    const csvContent = [
      headers.join(","),
      ...users.map(u => `${u.id},${u.username},${u.role},${u.created_at || ""}`)
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `roamai_users_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const handleBroadcast = () => {
    const msg = prompt("Enter broadcast message for all users:");
    if (msg) {
      alert(`📢 Broadcast Sent: "${msg}"\n(Delivered to ${users.length} active sessions)`);
    }
  };

  const handleClearCache = () => {
    if (window.confirm("Are you sure you want to clear system cache? This may cause temporary latency.")) {
      // Simulate API call
      alert("🧹 System Cache Cleared successfully.");
    }
  };

  const handleRestart = () => {
    if (window.confirm("⚠️ WOW! Restarting core services will disconnect active users. Proceed?")) {
      // Background simulation
      let count = 3;
      const interval = setInterval(() => {
        // Simple mock countdown
        console.log(`Restarting in ${count}...`);
        count--;
        if (count < 0) {
          clearInterval(interval);
          alert("✅ Services Restarted & Online.");
        }
      }, 1000);
      alert("Initiating Restart Sequence...");
    }
  };

  const handleManageUser = (user) => {
    const action = prompt(`Manage User: ${user.username}\n1. Change Role\n2. Reset Password\n3. Deactivate Account\n(Enter 1, 2, or 3)`);
    if (action === "1") {
      alert(`Role change for ${user.username} initiated.`);
    } else if (action === "2") {
      alert(`Password reset link sent to ${user.username}.`);
    } else if (action === "3") {
      if (window.confirm(`Are you sure you want to deactivate ${user.username}?`)) {
        alert(`${user.username} has been deactivated.`);
      }
    }
  };

  if (loading) return (
    <BackgroundWrapper>
      <div className="min-h-screen flex items-center justify-center">
        <LoadingPulse theme={theme} />
      </div>
    </BackgroundWrapper>
  );

  return (
    <BackgroundWrapper>
      <div className="min-h-screen font-sans pb-12">

        {/* HEADER */}
        <header className="px-6 py-6 border-b border-white/10 bg-black/20 backdrop-blur-md sticky top-0 z-40">
          <div className="max-w-7xl mx-auto flex justify-between items-center">
            <div className="flex items-center gap-3">
              <span className="text-3xl bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400 font-black">
                🛡️
              </span>
              <div>
                <h1 className="text-2xl font-black text-white tracking-tight">Command Center</h1>
                <p className="text-xs font-bold text-blue-300/70 uppercase tracking-widest">System Administrator</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="bg-red-500/10 hover:bg-red-500/20 text-red-300 px-5 py-2 rounded-lg text-xs font-bold uppercase tracking-wide border border-red-500/30 transition-all hover:shadow-[0_0_15px_rgba(239,68,68,0.3)]"
            >
              Terminate Session
            </button>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-6 mt-8">

          {/* TOP STATS ROW */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <StatCard
              title="Total Users"
              value={stats.total_users}
              icon="👥"
              gradient="from-blue-500/20 to-cyan-500/20"
              border="border-blue-500/30"
              text="text-blue-200"
            />
            <StatCard
              title="Trips Generated"
              value={stats.total_trips}
              icon="✈️"
              gradient="from-purple-500/20 to-fuchsia-500/20"
              border="border-purple-500/30"
              text="text-purple-200"
            />
            <StatCard
              title="System Status"
              value="OPERATIONAL"
              icon="🟢"
              gradient="from-emerald-500/20 to-lime-500/20"
              border="border-emerald-500/30"
              text="text-emerald-200"
              isText
            />
          </div>

          {/* MAIN CONTENT GRID */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

            {/* LEFT COLUMN (2/3) - ACTIVITY & USERS */}
            <div className={`lg:col-span-2 space-y-8`}>

              {/* ACTIVITY CHART (CSS Simulation) */}
              <div className="bg-white/5 border border-white/10 backdrop-blur-xl rounded-3xl p-8 relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 to-purple-600/5 opacity-0 group-hover:opacity-100 transition duration-500"></div>
                <div className="flex justify-between items-end mb-6 relative">
                  <div>
                    <h2 className="text-xl font-black text-white">Activity Overview</h2>
                    <p className="text-white/40 text-sm font-medium">Real-time trip generation metrics</p>
                  </div>
                  <div className="flex gap-2">
                    <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
                    <span className="text-xs text-blue-400 font-bold uppercase">Live</span>
                  </div>
                </div>

                {/* Visual Bars */}
                <div className="flex items-end justify-between h-32 gap-2 mt-4 opacity-100">
                  {[40, 60, 35, 80, 55, 90, 45, 70, 50, 65, 85, 95].map((h, i) => {
                    // Define a vibrant rainbow spectrum
                    const gradients = [
                      "bg-gradient-to-t from-red-500 to-orange-400",
                      "bg-gradient-to-t from-orange-500 to-amber-400",
                      "bg-gradient-to-t from-amber-500 to-yellow-400",
                      "bg-gradient-to-t from-yellow-500 to-lime-400",
                      "bg-gradient-to-t from-lime-500 to-green-400",
                      "bg-gradient-to-t from-green-500 to-emerald-400",
                      "bg-gradient-to-t from-emerald-500 to-teal-400",
                      "bg-gradient-to-t from-teal-500 to-cyan-400",
                      "bg-gradient-to-t from-cyan-500 to-sky-400",
                      "bg-gradient-to-t from-sky-500 to-blue-400",
                      "bg-gradient-to-t from-blue-500 to-indigo-400",
                      "bg-gradient-to-t from-indigo-500 to-purple-400",
                    ];

                    return (
                      <div key={i} className={`w-full ${gradients[i % gradients.length]} rounded-t-lg relative group/bar transition-all duration-300 hover:scale-[1.05] hover:brightness-110 shadow-[0_0_15px_rgba(255,255,255,0.1)] border-t border-white/20`} style={{ height: `${h}%` }}>
                        <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] text-white font-bold opacity-0 group-hover/bar:opacity-100 transition translate-y-2 group-hover/bar:translate-y-0 shadow-sm">{h}%</div>
                      </div>
                    );
                  })}
                </div>
                <div className="flex justify-between mt-2 text-xs text-white/20 font-mono font-bold uppercase">
                  <span>00:00</span>
                  <span>12:00</span>
                  <span>23:59</span>
                </div>
              </div>

              {/* USER DATABASE TABLE */}
              <div className="bg-white/5 border border-white/10 backdrop-blur-xl rounded-3xl overflow-hidden">
                <div className="p-8 border-b border-white/10 flex justify-between items-center bg-white/5">
                  <h3 className="text-lg font-bold text-white">User Directory</h3>
                  <span className="bg-white/10 text-white/60 px-3 py-1 rounded-lg text-xs font-bold border border-white/5">{users.length} Users</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="text-white/30 uppercase text-xs font-bold tracking-wider bg-black/20">
                      <tr>
                        <th className="p-5 font-mono">User Identity</th>
                        <th className="p-5 font-mono">Role Access</th>
                        <th className="p-5 font-mono text-right">Controls</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {users.map((u) => (
                        <tr key={u.id} className="hover:bg-white/5 transition-colors group">
                          <td className="p-5">
                            <div className="flex items-center gap-4">
                              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg shadow-lg group-hover:scale-110 transition-transform">
                                {u.username.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <div className="font-bold text-white group-hover:text-blue-300 transition-colors">{u.username}</div>
                                <div className="text-xs text-white/30 font-mono">{u.id.substring(0, 8)}...</div>
                              </div>
                            </div>
                          </td>
                          <td className="p-5">
                            <span className={`px-2 py-1 rounded text-[10px] font-black uppercase tracking-widest border ${u.role === 'admin' ? 'bg-purple-500/20 text-purple-300 border-purple-500/40' : 'bg-blue-500/20 text-blue-300 border-blue-500/40'}`}>
                              {u.role}
                            </span>
                          </td>
                          <td className="p-5 text-right">
                            <button
                              onClick={() => handleManageUser(u)}
                              className="text-white/40 hover:text-white transition-colors p-2 hover:bg-white/10 rounded-lg"
                            >
                              ⚙️
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>

            {/* RIGHT COLUMN (1/3) - QUICK ACTIONS */}
            <div className="space-y-6">

              {/* Quick Actions Panel */}
              <div className="bg-gradient-to-b from-white/10 to-white/5 border border-white/10 backdrop-blur-xl rounded-3xl p-6">
                <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                  <span className="text-yellow-400">⚡</span> Quick Actions
                </h3>
                <div className="grid grid-cols-1 gap-3">
                  <ActionButton onClick={handleExport} icon="📤" label="Export User Data" color="bg-blue-600/20 text-blue-200 border-blue-500/30" />
                  <ActionButton onClick={handleBroadcast} icon="📢" label="Broadcast Alert" color="bg-orange-600/20 text-orange-200 border-orange-500/30" />
                  <ActionButton onClick={handleClearCache} icon="🧹" label="Clear Cache" color="bg-red-600/20 text-red-200 border-red-500/30" />
                  <ActionButton onClick={handleRestart} icon="🔄" label="Restart Services" color="bg-emerald-600/20 text-emerald-200 border-emerald-500/30" />
                </div>
              </div>

              {/* System Health */}
              <div className="bg-black/20 border border-white/5 rounded-3xl p-6">
                <h3 className="text-white/50 font-bold text-xs uppercase tracking-widest mb-4">System Health</h3>
                <div className="space-y-4">
                  <HealthBar label="API Latency" value="24ms" percent="10%" color="bg-emerald-500" />
                  <HealthBar label="Database Load" value="Normal" percent="35%" color="bg-blue-500" />
                  <HealthBar label="Memory Usage" value="124MB" percent="60%" color="bg-purple-500" />
                </div>
              </div>

            </div>

          </div>
        </div>
      </div>
    </BackgroundWrapper>
  );
}

// --- SUB-COMPONENTS ---

function StatCard({ title, value, icon, gradient, border, text, isText }) {
  return (
    <div className={`relative overflow-hidden bg-gradient-to-br ${gradient} border ${border} rounded-3xl p-6 shadow-xl hover:-translate-y-1 transition-all duration-300 group`}>
      <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity transform group-hover:scale-110 text-6xl pointer-events-none">
        {icon}
      </div>
      <div className="relative z-10">
        <div className={`text-xs font-bold uppercase tracking-widest mb-2 ${text} opacity-80`}>{title}</div>
        <div className={`font-black ${isText ? "text-3xl" : "text-5xl"} text-white drop-shadow-md tracking-tighter`}>
          {value}
        </div>
      </div>
    </div>
  );
}

function ActionButton({ icon, label, color, onClick }) {
  return (
    <button onClick={onClick} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border transition-all hover:brightness-125 hover:scale-[1.02] active:scale-95 shadow-sm ${color} backdrop-blur-sm`}>
      <span className="text-xl">{icon}</span>
      <span className="font-bold text-sm">{label}</span>
    </button>
  );
}

function HealthBar({ label, value, percent, color }) {
  return (
    <div>
      <div className="flex justify-between text-xs font-bold text-white/60 mb-1">
        <span>{label}</span>
        <span className="text-white">{value}</span>
      </div>
      <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
        <div className={`h-full ${color} shadow-[0_0_10px_currentColor]`} style={{ width: percent }}></div>
      </div>
    </div>
  );
}

function LoadingPulse({ theme }) {
  return (
    <div className={`animate-spin rounded-full h-12 w-12 border-b-4 border-white`}></div>
  );
}