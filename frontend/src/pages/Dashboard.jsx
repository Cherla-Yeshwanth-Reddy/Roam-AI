import { useState, useEffect } from "react";

import api from "../api/api";

import { useNavigate } from "react-router-dom";

import { useTheme } from "../context/ThemeContext"; // 👈 Hook Import
import BackgroundWrapper from "../components/BackgroundWrapper";



export default function Dashboard() {

  const theme = useTheme(); // 👈 Initialize Theme

  const [source, setSource] = useState("");

  const [destination, setDestination] = useState("");

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [days, setDays] = useState("");



  // Error State Object

  const [errors, setErrors] = useState({});



  const [selectedInterests, setSelectedInterests] = useState([]);

  const [loading, setLoading] = useState(false);

  const [isAdmin, setIsAdmin] = useState(false);

  const navigate = useNavigate();



  // Get Today's Date in YYYY-MM-DD (Local Time)

  const today = new Date().toLocaleDateString('en-CA');



  const interestsList = [

    { id: "food", label: "🍜 Food & Dining" },

    { id: "shopping", label: "🛍️ Shopping" },

    { id: "history", label: "🏛️ History" },

    { id: "nature", label: "🌲 Nature" },

    { id: "adventure", label: "🪂 Adventure" },

    { id: "nightlife", label: "🎉 Nightlife" },

    { id: "art", label: "🎨 Art & Museums" },

    { id: "relaxation", label: "💆 Relaxation" },

  ];



  // Add this to debug in the console

  useEffect(() => {

    console.log("Current Theme Background:", theme.colors.page_background);

  }, [theme]);



  const toggleInterest = (label) => {

    if (selectedInterests.includes(label)) {

      setSelectedInterests(selectedInterests.filter((i) => i !== label));

    } else {

      setSelectedInterests([...selectedInterests, label]);

    }

  };



  // --- REAL-TIME VALIDATION FUNCTIONS ---



  const validateField = (name, value) => {

    let newError = "";



    // 1. Check Empty

    if (!value) {

      newError = "⚠️ Please fill this field";

    }

    // 2. Specific Checks

    else if (name === "startDate") {

      if (value < today) {

        newError = "❌ Date cannot be in the past";

      }

    }

    else if (name === "endDate") {
      if (startDate && value < startDate) {
        newError = "❌ Return date cannot be before departure";
      }
    }

    else if (name === "days") {

      const num = parseInt(value, 10);

      if (num < 1 || num > 30) {

        newError = "❌ Enter 1 to 30 days only";

      }

    }



    // Update Errors State

    setErrors(prev => ({ ...prev, [name]: newError }));

    return newError === ""; // Returns true if valid

  };



  // Wrapper handlers to update state AND validate on change

  const handleSourceChange = (e) => {

    setSource(e.target.value);

    if (errors.source) validateField("source", e.target.value);

  };

  const handleDestChange = (e) => {

    setDestination(e.target.value);

    if (errors.destination) validateField("destination", e.target.value);

  };

  const handleDateChange = (e) => {

    setStartDate(e.target.value);

    validateField("startDate", e.target.value);

    if (endDate && e.target.value) {
      calculateDays(e.target.value, endDate);
    }
  };

  const handleEndDateChange = (e) => {
    setEndDate(e.target.value);
    validateField("endDate", e.target.value);

    if (startDate && e.target.value) {
      calculateDays(startDate, e.target.value);
    }
  };

  const calculateDays = (start, end) => {
    const s = new Date(start);
    const e = new Date(end);
    if (e >= s) {
      const diffTime = Math.abs(e - s);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
      setDays(diffDays.toString());
      setErrors(prev => ({ ...prev, days: "" }));
    } else {
      setDays("");
    }
  };



  const generateTrip = async () => {

    // 1. Run validation on ALL fields before submitting

    const isSourceValid = validateField("source", source);

    const isDestValid = validateField("destination", destination);

    const isDateValid = validateField("startDate", startDate);
    const isEndDateValid = validateField("endDate", endDate);
    const isDaysValid = validateField("days", days);



    if (!isSourceValid || !isDestValid || !isDateValid || !isEndDateValid || !isDaysValid) {

      alert("Please fix the errors highlighted in red.");

      return;

    }



    setLoading(true);

    try {

      const res = await api.post("/trips/generate", {

        source,
        destination,
        startDate,
        endDate,
        days: parseInt(days, 10),
        interests: selectedInterests
      });



      const responseData = res.data;



      // ✅ EXTRACT DATA 

      let itineraryData = responseData.itinerary || responseData.trip_plan || [];

      let packingList = responseData.packing_list || {};

      let budgetBreakdown = responseData.budget_breakdown || null;

      let localTips = responseData.local_tips || null;

      let localFood = responseData.local_food || [];



      if (Array.isArray(responseData)) itineraryData = responseData;



      if (!itineraryData || itineraryData.length === 0) {

        throw new Error("AI returned empty or invalid trip data.");

      }



      // ✅ PASS DATA TO RESULT PAGE

      navigate("/trip-result", {

        state: {

          itinerary: itineraryData,

          destination,

          packing_list: packingList,

          budget_breakdown: budgetBreakdown,

          local_tips: localTips,

          local_food: localFood

        }

      });



    } catch (error) {

      console.error("Error:", error);

      alert("Failed to generate trip. Please try again.");

    } finally {

      setLoading(false);

    }

  };



  if (loading) return <LoadingScreen />;



  return (
    <BackgroundWrapper>
      <div className="min-h-screen font-sans pb-12 relative overflow-x-hidden">


        {/* NAVBAR */}

        <nav className="p-6 flex justify-between items-center relative z-20">

          <div className="flex items-center gap-6">

            <div className="flex items-center gap-2 cursor-pointer" onClick={() => window.location.reload()}>

              <span className="text-3xl">✈️</span>

              <h1 className={`text-3xl font-black ${theme.colors.text_primary} tracking-tight`}>RoamAI</h1>

            </div>

            <button onClick={() => navigate("/my-trips")} className={`${theme.colors.secondary_btn} backdrop-blur-md border border-white/30 hover:bg-white/20 px-5 py-2 ${theme.radius_sm} transition text-sm font-bold shadow-lg flex items-center gap-2`}>

              🌍 My Trips

            </button>

          </div>

          <div className="flex items-center gap-3">
            <button onClick={theme.toggleTheme} className="text-xl p-2 hover:scale-110 transition-transform" title="Toggle Theme">
              {theme.isDark ? "☀️" : "🌙"}
            </button>

            {isAdmin && <button onClick={() => navigate("/admin")} className={`${theme.colors.utility_btn} px-4 py-2 rounded-xl text-sm`}>Admin 🛡️</button>}

            <button onClick={() => { localStorage.clear(); navigate("/login"); }} className={`${theme.colors.secondary_btn} px-5 py-2 rounded-xl shadow-lg border-red-400/30 hover:bg-red-500/10 hover:border-red-500 hover:text-white`}>Logout</button>

          </div>

        </nav>



        {/* HERO SECTION */}

        <div className="text-center pt-8 pb-12 px-6 relative z-10">

          <h2 className={`text-4xl md:text-5xl font-black ${theme.colors.text_primary} mb-4 drop-shadow-md leading-tight`}>

            Design your perfect getaway <br className="hidden md:block" /> in seconds

          </h2>

        </div>



        {/* INPUT FORM CARD */}

        <div className="max-w-5xl mx-auto px-6 relative z-10">

          <div className={`${theme.colors.card_bg} ${theme.radius} shadow-2xl p-8 md:p-10 mb-16`}>



            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">

              <InputGroup

                label="Current Region (From)"

                placeholder="e.g. New York, USA"

                value={source}

                onChange={handleSourceChange}

                onBlur={() => validateField("source", source)}

                error={errors.source}

                icon="🛫"

                radius={theme.radius_sm}

              />

              <InputGroup

                label="Destination (To)"

                placeholder="e.g. Tokyo, Japan"

                value={destination}

                onChange={handleDestChange}

                onBlur={() => validateField("destination", destination)}

                error={errors.destination}

                icon="📍"

                radius={theme.radius_sm}

              />

            </div>



            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
              <InputGroup
                label="Departure Date"
                type="date"
                min={today}
                value={startDate}
                onChange={handleDateChange}
                onBlur={() => validateField("startDate", startDate)}
                error={errors.startDate}
                icon="📅"
                radius={theme.radius_sm}
              />

              <InputGroup
                label="Return Date"
                type="date"
                min={startDate || today}
                value={endDate}
                onChange={handleEndDateChange}
                onBlur={() => validateField("endDate", endDate)}
                error={errors.endDate}
                icon="📅"
                radius={theme.radius_sm}
              />

              <InputGroup
                label="Duration (Days)"
                placeholder="Auto-calculated"
                type="number"
                readOnly
                value={days}
                error={errors.days}
                icon="🌙"
                radius={theme.radius_sm}
                className="bg-slate-50/50 cursor-not-allowed"
              />
            </div>



            <div className="mb-10">

              <label className="block text-xs font-bold text-slate-500 uppercase mb-3 ml-1 tracking-wide">

                Travel Preferences

              </label>

              <div className="flex flex-wrap gap-3">

                {interestsList.map((item) => (

                  <button

                    key={item.id}

                    onClick={() => toggleInterest(item.label)}

                    className={`px-4 py-2 rounded-full text-sm font-bold border transition-all ${selectedInterests.includes(item.label)

                      ? `${theme.colors.action_btn} text-white border-blue-600 shadow-md`

                      : "bg-slate-50 text-slate-600 border-slate-200"

                      }`}

                  >

                    {item.label}

                  </button>

                ))}

              </div>

            </div>



            <button

              onClick={generateTrip}

              disabled={loading}

              className={`w-full py-5 ${theme.radius} font-black text-xl shadow-xl transition-all ${loading

                ? theme.colors.primary_btn_disabled + " cursor-not-allowed"
                : `${theme.colors.primary_btn} shadow-purple-500/30 hover:shadow-purple-500/60`
                }`}

            >

              {loading ? "Designing Your Perfect Trip..." : "Generate My Dream Trip ✨"}

            </button>

          </div>

        </div>



        {/* --- 🌟 FEATURES SHOWCASE SECTION (NEW) --- */}

        <div className="max-w-6xl mx-auto px-6 pb-20 relative z-10">

          <div className="text-center mb-10">

            <h3 className="text-2xl font-bold text-white/80 uppercase tracking-widest mb-2">Everything You Need</h3>

            <h2 className="text-4xl font-black text-white">Your Ultimate Travel Toolkit</h2>

          </div>



          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

            <FeatureCard

              icon="📅"

              title="Day-by-Day Itinerary"

              desc="Get detailed morning, afternoon, and evening plans tailored to your interests."

              radius={theme.radius}

            />

            <FeatureCard

              icon="💸"

              title="Budget Estimator"

              desc="Know your daily costs for Budget, Standard, or Luxury travel styles."

              radius={theme.radius}

            />

            <FeatureCard

              icon="🎒"

              title="Smart Packing"

              desc="AI-generated packing lists based on weather and destination culture."

              radius={theme.radius}

            />

            <FeatureCard

              icon="🆘"

              title="Survival Guide"

              desc="Instant access to local emergency numbers and essential phrases."

              radius={theme.radius}

            />

            <FeatureCard

              icon="🤖"

              title="AI Tour Assistant"

              desc="Chat with your guide and use the real-time voice translator."

              radius={theme.radius}

            />

            <FeatureCard

              icon="📄"

              title="Save & Export"

              desc="Save your trips to your profile or download a clean PDF instantly."

              radius={theme.radius}

            />

          </div>

        </div>



      </div>
    </BackgroundWrapper >
  );
}



// --- SUB-COMPONENTS ---



// 🆕 New Feature Card Component

function FeatureCard({ icon, title, desc, radius }) {

  return (

    <div className={`bg-white/10 backdrop-blur-md border border-white/20 p-6 ${radius} hover:bg-white/20 transition-all hover:-translate-y-2 duration-300 shadow-lg group`}>

      <div className="text-4xl mb-4 bg-white/20 w-16 h-16 rounded-full flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform">

        {icon}

      </div>

      <h3 className="text-xl font-black text-white mb-2">{title}</h3>

      <p className="text-blue-100 font-medium text-sm leading-relaxed opacity-90">

        {desc}

      </p>

    </div>

  );

}



function InputGroup({ label, placeholder, type = "text", value, onChange, onBlur, icon, min, max, error, radius, readOnly, className }) {

  return (

    <div className={className}>

      <label className="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1 tracking-wide">

        {label}

      </label>

      <div className="relative group">

        <span className={`absolute left-4 top-4 transition ${error ? "text-red-500" : "text-slate-400 group-focus-within:text-blue-500"}`}>

          {icon}

        </span>



        <input

          type={type}

          placeholder={placeholder}

          value={value}

          min={min}

          max={max}

          onChange={onChange}

          onBlur={onBlur} // 👈 TRIGGERS VALIDATION WHEN LEAVING FIELD

          readOnly={readOnly}

          // 🔴 DYNAMIC CLASSES: Adds Red Border if Error exists

          className={`w-full bg-slate-50 border text-slate-900 pl-12 pr-4 py-4 ${radius} outline-none transition font-medium text-lg placeholder-slate-400

            ${error

              ? "border-red-500 focus:ring-2 focus:ring-red-200 bg-red-50"

              : "border-slate-200 focus:ring-2 focus:ring-blue-500 focus:bg-white"

            }
            
            ${readOnly ? "cursor-not-allowed opacity-75" : ""}

          `}

          onFocus={(e) => (e.target.type = type)}

          onBlurCapture={(e) => {

            if (!e.target.value && type !== "text") {

              e.target.type = "text";

            }

            if (onBlur) onBlur();

          }}

        />

      </div>



      {/* 🔴 ERROR MESSAGE DISPLAY */}

      {error && (

        <p className="text-red-500 text-xs font-bold mt-2 ml-1 animate-pulse">

          {error}

        </p>

      )}

    </div>

  );

}



// --- Loading Screen ---

// --- Loading Screen ---
function LoadingScreen() {
  return (
    <BackgroundWrapper>
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center text-center">

        {/* ROBOT ANIMATION CONTAINER */}
        <div className="w-64 md:w-96 relative mb-8">
          {/* Robot running on top */}
          <div className="absolute -top-20 w-16 h-16 z-10" style={{ animation: "robotRun 2s infinite ease-in-out alternate" }}>
            <img src="/robot-speaking.png" alt="Loading..." className="w-full h-full object-contain drop-shadow-[0_0_20px_rgba(255,255,255,0.6)]" />
          </div>

          {/* Glowing Track */}
          <div className="h-3 bg-white/10 rounded-full overflow-hidden border border-white/20 backdrop-blur-sm shadow-inner relative">
            {/* Moving Bar */}
            <div className="absolute top-0 bottom-0 bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 shadow-[0_0_20px_rgba(56,189,248,0.8)] rounded-full"
              style={{ width: "30%", animation: "barMove 2s infinite ease-in-out alternate" }}>
            </div>
          </div>
        </div>

        <h2 className="text-5xl font-black text-white mb-2 animate-pulse drop-shadow-[0_0_10px_rgba(255,255,255,0.5)] tracking-tight">
          Planning Your Trip...
        </h2>
        <p className="text-white/70 font-bold text-lg tracking-wide uppercase">Curating the perfect experience 🌍</p>

        <style>{`
          @keyframes barMove {
            0% { left: 0%; }
            100% { left: 70%; } /* 100% - width(30%) */
          }
          @keyframes robotRun {
            0% { left: 0%; transform: translateY(0) rotate(-10deg) scaleX(1); }
            50% { transform: translateY(-15px) rotate(0deg) scaleX(1); } /* Jump mid-way */
            100% { left: 85%; transform: translateY(0) rotate(10deg) scaleX(1); }
          }
        `}</style>
      </div>
    </BackgroundWrapper>
  );
}

