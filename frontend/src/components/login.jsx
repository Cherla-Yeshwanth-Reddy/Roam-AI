import { useState } from "react";
import api from "../api/api";
import { useNavigate, Link } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import BackgroundWrapper from "./BackgroundWrapper";

export default function Login() {
  const theme = useTheme();
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isPeeking, setIsPeeking] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setLoading(true);
    try {
      const res = await api.post("/auth/login", { username, password });
      localStorage.setItem("token", res.data.access_token);
      localStorage.setItem("role", res.data.role);
      navigate(res.data.role === "admin" ? "/admin" : "/dashboard");
    } catch {
      alert("Invalid credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <BackgroundWrapper>
      <div className="min-h-screen flex flex-col items-center justify-center p-6">
        {/* 🤖 THE ROBOT */}
        <div className="relative z-0 mb-[-120px] w-72 h-72 flex items-center justify-center transition-all duration-500 transform">
          <img
            src={isPeeking ? "/robot-peek.png" : "/robot-idle.png"}
            alt="Robot Assistant"
            className={`w-full h-full object-contain transition-transform duration-500 ${isPeeking ? 'scale-110' : 'scale-125'
              }`}
          />
        </div>

        {/* 🌟 GLASS CARD */}
        <div className={`relative z-10 w-full max-w-lg ${theme.colors.card_bg} ${theme.radius} p-12 shadow-2xl`}>

          {/* Subtle Shine Overlay */}
          <div className="absolute inset-0 bg-gradient-to-tr from-white/5 to-transparent pointer-events-none rounded-[inherit]"></div>

          <div className="text-center mb-10 relative z-20">
            <h1 className="text-5xl font-black text-white tracking-tight drop-shadow-md">
              Welcome Back
            </h1>
            <p className={`${theme.colors.text_muted} font-bold text-xs tracking-[0.4em] uppercase mt-3`}>
              Continue Your Journey
            </p>
          </div>

          <div className="space-y-8 relative z-20">
            <div className="group">
              <label className="block text-[10px] font-black text-white/50 uppercase tracking-widest mb-2 ml-1">Username</label>
              <input
                className={`w-full ${theme.colors.input_field} p-5 ${theme.radius_sm} outline-none font-medium text-lg`}
                placeholder="Your Username"
                autoComplete="off"
                onChange={(e) => setUsername(e.target.value)}
                onFocus={() => setIsPeeking(false)}
              />
            </div>

            <div className="group">
              <label className="block text-[10px] font-black text-white/50 uppercase tracking-widest mb-2 ml-1">Password</label>
              <input
                type="password"
                className={`w-full ${theme.colors.input_field} p-5 ${theme.radius_sm} outline-none font-medium text-lg`}
                placeholder="••••••••"
                onChange={(e) => setPassword(e.target.value)}
                onFocus={() => setIsPeeking(true)}
                onBlur={() => setIsPeeking(false)}
                onKeyDown={(e) => e.key === 'Enter' && submit()}
              />
            </div>

            <button
              onClick={submit}
              disabled={loading}
              className={`w-full ${theme.colors.primary_btn} font-black text-2xl py-6 ${theme.radius_sm}`}
            >
              {loading ? "Syncing..." : "Start Journey 🚀"}
            </button>
          </div>

          <div className="mt-12 pt-8 border-t border-white/10 text-center relative z-20">
            <p className={`${theme.colors.text_muted} text-sm font-bold`}>
              NEW EXPLORER? <Link to="/register" className={`${theme.colors.highlight_text} hover:text-cyan-300 transition-colors underline-offset-8 underline decoration-white/20`}>JOIN THE EXPEDITION</Link>
            </p>
          </div>
        </div>
      </div>
    </BackgroundWrapper>
  );
}