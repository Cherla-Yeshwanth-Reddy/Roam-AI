import { useNavigate } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";

export default function Home() {
  const navigate = useNavigate();
  const theme = useTheme();

  const features = [
    {
      icon: "🤖",
      title: "AI-Powered Itineraries",
      desc: "Let Google Gemini craft your perfect journey",
      gradient: "from-cyan-500 via-blue-500 to-indigo-600"
    },
    {
      icon: "🗺️",
      title: "Day-by-Day Planning",
      desc: "Morning, afternoon & evening activities mapped out",
      gradient: "from-purple-500 via-pink-500 to-rose-500"
    },
    {
      icon: "💰",
      title: "Smart Budgeting",
      desc: "Budget, standard & luxury travel estimates",
      gradient: "from-emerald-500 via-green-500 to-teal-500"
    },
    {
      icon: "🎒",
      title: "Packing Assistant",
      desc: "Never forget essentials with AI packing lists",
      gradient: "from-orange-500 via-amber-500 to-yellow-500"
    },
    {
      icon: "🗣️",
      title: "Voice Translator",
      desc: "Speak 18+ languages including Hindi, Tamil & more",
      gradient: "from-indigo-500 via-violet-500 to-purple-500"
    },
    {
      icon: "📄",
      title: "PDF Export",
      desc: "Download beautiful trip plans for offline use",
      gradient: "from-pink-500 via-rose-500 to-red-500"
    },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-white overflow-hidden relative">
      {/* Beautiful Travel Background Image */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: 'url(/travel-bg.png)' }}
      >
        {/* 70% Dark Overlay for better background visibility */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-950/70 via-blue-950/70 to-slate-900/70"></div>
      </div>

      {/* Animated Travel-Themed Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Glowing Orbs */}
        <div className="absolute top-0 left-0 w-[600px] h-[600px] bg-blue-500/20 rounded-full blur-[120px] animate-pulse"></div>
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-purple-500/20 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-cyan-500/10 rounded-full blur-[80px] animate-pulse" style={{ animationDelay: '0.5s' }}></div>

        {/* Floating Travel Icons */}
        <div className="absolute top-20 left-[10%] text-6xl opacity-10 animate-bounce" style={{ animationDuration: '3s' }}>✈️</div>
        <div className="absolute top-40 right-[15%] text-5xl opacity-10 animate-bounce" style={{ animationDuration: '4s', animationDelay: '0.5s' }}>🌍</div>
        <div className="absolute bottom-32 left-[20%] text-5xl opacity-10 animate-bounce" style={{ animationDuration: '3.5s', animationDelay: '1s' }}>🏖️</div>
        <div className="absolute bottom-20 right-[25%] text-6xl opacity-10 animate-bounce" style={{ animationDuration: '4.5s', animationDelay: '0.3s' }}>🗺️</div>
      </div>

      {/* Navigation Bar */}
      <nav className="relative z-10 backdrop-blur-md bg-white/5 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3 group cursor-pointer">
            <div className="text-4xl group-hover:rotate-12 transition-transform duration-300">✈️</div>
            <div>
              <h1 className="text-2xl font-black tracking-tight bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                RoamAI
              </h1>
              <p className="text-[10px] text-cyan-400/80 font-semibold tracking-widest uppercase">Travel Smarter</p>
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => navigate("/login")}
              className={`${theme.colors.utility_btn} ${theme.radius_sm} px-6 py-2.5`}
            >
              Login
            </button>
            <button
              onClick={() => navigate("/register")}
              className={`${theme.colors.primary_btn} ${theme.radius_sm} px-6 py-2.5`}
            >
              Get Started Free
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 pt-16 pb-24 text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 bg-gradient-to-r from-cyan-500/10 via-blue-500/10 to-purple-500/10 backdrop-blur-xl border border-cyan-400/30 px-5 py-2.5 rounded-full mb-8 animate-pulse">
          <span className="text-xl">🌟</span>
          <span className="text-xs font-bold uppercase tracking-[0.2em] bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
            AI-Powered Travel Planning
          </span>
        </div>

        {/* Main Heading */}
        <h2 className="text-6xl md:text-8xl font-black mb-6 leading-[1.1] tracking-tight">
          <span className="block text-white">Explore the World</span>
          <span className="block bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-500 bg-clip-text text-transparent">
            Your Way
          </span>
        </h2>

        {/* Subheading */}
        <p className="text-xl md:text-2xl text-slate-300 mb-10 max-w-3xl mx-auto leading-relaxed">
          From <span className="text-cyan-400 font-bold">dream destinations</span> to
          <span className="text-blue-400 font-bold"> detailed itineraries</span>—RoamAI plans
          <span className="text-purple-400 font-bold"> everything</span> so you can just pack and go ✨
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16">
          <button
            onClick={() => navigate("/register")}
            className="group px-10 py-5 bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500 rounded-[2rem] font-black text-lg shadow-2xl shadow-blue-500/40 hover:shadow-blue-500/60 transition-all duration-300 hover:scale-105 relative overflow-hidden"
          >
            <span className="relative z-10 flex items-center gap-2">
              Start Your Journey
              <span className="text-xl group-hover:translate-x-1 transition-transform">→</span>
            </span>
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          </button>
          <button
            onClick={() => navigate("/login")}
            className="px-10 py-5 bg-white/5 backdrop-blur-xl border-2 border-white/20 rounded-[2rem] font-bold text-lg hover:bg-white/10 hover:border-white/40 transition-all duration-300 hover:scale-105"
          >
            Sign In
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          <div className="group bg-gradient-to-br from-cyan-500/10 to-blue-500/10 backdrop-blur-xl border border-cyan-400/20 rounded-[2rem] p-6 hover:border-cyan-400/50 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-cyan-500/20">
            <div className="text-5xl font-black bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent mb-2">18+</div>
            <div className="text-sm text-slate-300 font-bold">Languages Supported</div>
            <div className="text-xs text-slate-400 mt-1">Including Indian languages</div>
          </div>
          <div className="group bg-gradient-to-br from-blue-500/10 to-purple-500/10 backdrop-blur-xl border border-blue-400/20 rounded-[2rem] p-6 hover:border-blue-400/50 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-blue-500/20">
            <div className="text-5xl font-black bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent mb-2">AI</div>
            <div className="text-sm text-slate-300 font-bold">Powered Planning</div>
            <div className="text-xs text-slate-400 mt-1">Google Gemini intelligence</div>
          </div>
          <div className="group bg-gradient-to-br from-purple-500/10 to-pink-500/10 backdrop-blur-xl border border-purple-400/20 rounded-[2rem] p-6 hover:border-purple-400/50 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-purple-500/20">
            <div className="text-5xl font-black bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent mb-2">1-30</div>
            <div className="text-sm text-slate-300 font-bold">Days Trips</div>
            <div className="text-xs text-slate-400 mt-1">Flexible duration planning</div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 pb-24">
        <div className="text-center mb-16">
          <h3 className="text-5xl md:text-6xl font-black mb-4 bg-gradient-to-r from-white via-cyan-100 to-white bg-clip-text text-transparent">
            Everything You Need
          </h3>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            Your complete travel companion powered by cutting-edge AI
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, idx) => (
            <div
              key={idx}
              className="group bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-xl border border-white/10 rounded-[2rem] p-8 hover:border-white/30 transition-all duration-500 hover:scale-105 hover:shadow-2xl relative overflow-hidden"
            >
              {/* Gradient Glow on Hover */}
              <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-500 rounded-3xl`}></div>

              <div className="relative z-10">
                {/* Icon */}
                <div className="text-6xl mb-5 group-hover:scale-110 transition-transform duration-500">
                  {feature.icon}
                </div>

                {/* Title */}
                <h4 className={`text-2xl font-black mb-3 bg-gradient-to-r ${feature.gradient} bg-clip-text text-transparent`}>
                  {feature.title}
                </h4>

                {/* Description */}
                <p className="text-slate-400 leading-relaxed group-hover:text-slate-300 transition-colors">
                  {feature.desc}
                </p>
              </div>

              {/* Corner Accent */}
              <div className={`absolute top-0 right-0 w-20 h-20 bg-gradient-to-br ${feature.gradient} opacity-10 blur-2xl group-hover:opacity-20 transition-opacity duration-500`}></div>
            </div>
          ))}
        </div>
      </div>

      {/* Call to Action Section */}
      <div className="relative z-10 max-w-5xl mx-auto px-6 pb-24">
        <div className="bg-gradient-to-r from-cyan-500/10 via-blue-500/10 to-purple-500/10 backdrop-blur-xl border border-cyan-400/30 rounded-[2rem] p-12 text-center relative overflow-hidden">
          {/* Background Glow */}
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 via-blue-500/5 to-purple-500/5 blur-3xl"></div>

          <div className="relative z-10">
            <div className="text-6xl mb-6">🌍✈️🗺️</div>
            <h3 className="text-4xl md:text-5xl font-black mb-4 bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
              Ready for Your Next Adventure?
            </h3>
            <p className="text-slate-300 text-lg mb-8 max-w-2xl mx-auto">
              Join thousands of travelers who plan smarter with RoamAI
            </p>
            <button
              onClick={() => navigate("/register")}
              className="px-12 py-5 bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500 rounded-[2rem] font-black text-xl shadow-2xl shadow-blue-500/50 hover:shadow-blue-500/80 transition-all duration-300 hover:scale-110"
            >
              Get Started Now - It's Free! 🚀
            </button>
          </div>
        </div>
      </div>

    </div>
  );
}