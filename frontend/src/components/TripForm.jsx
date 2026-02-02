import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";
import { useTheme } from "../context/ThemeContext";

export default function TripForm() {
  const navigate = useNavigate();
  const theme = useTheme();

  const [source, setSource] = useState("");
  const [destination, setDestination] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [days, setDays] = useState(3);
  const [budget, setBudget] = useState("Medium");
  const [interests, setInterests] = useState("");
  const [language, setLanguage] = useState("en-US"); // Default English

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      console.log("🚀 Sending request...");
      const response = await api.post("/trips/generate", {
        source,
        destination,
        startDate,
        endDate,
        days,
        budget,
        interests,
      });

      console.log("✅ Response received:", response.data); // Look at this in Browser Console (F12)

      const tripData = response.data;

      // CHECK IF DATA IS VALID BEFORE NAVIGATING
      if (!tripData.itinerary || tripData.itinerary.length === 0) {
        setError("AI returned empty data. Check Backend Terminal for details.");
        return;
      }

      navigate("/trip-results", {
        state: {
          source: source,
          destination: destination,
          startDate: startDate,
          endDate: endDate,
          itinerary: tripData.itinerary,
          packing_list: tripData.packing_list,
          speechCode: language
        }
      });

    } catch (err) {
      console.error("Trip Generation Error:", err);
      setError("Failed to generate trip. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const inputClasses = `w-full bg-slate-900/50 border border-slate-700/50 ${theme.colors.card_text} font-bold text-lg rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition placeholder:text-slate-600`;
  const labelClasses = `block ${theme.colors.card_subtext} font-bold text-xs uppercase tracking-wider mb-2`;

  return (
    <div className={`w-full max-w-lg mx-auto ${theme.colors.card_bg} backdrop-blur-md p-8 ${theme.radius} shadow-xl border border-white/10`}>
      <h2 className={`text-3xl font-black ${theme.colors.highlight_text} mb-6 text-center`}>
        Plan Your Journey ✈️
      </h2>

      {error && (
        <div className="bg-red-500/20 border border-red-500/30 text-red-200 p-3 rounded-xl mb-4 text-sm font-bold text-center">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">

        {/* Origin & Destination */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClasses}>
              From Where? (Source)
            </label>
            <input
              type="text"
              placeholder="e.g. London"
              value={source}
              onChange={(e) => setSource(e.target.value)}
              className={inputClasses}
              required
            />
          </div>
          <div>
            <label className={labelClasses}>
              Where to? (Destination)
            </label>
            <input
              type="text"
              placeholder="e.g. Paris"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className={inputClasses}
              required
            />
          </div>
        </div>

        {/* Start & End Dates */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClasses}>
              Departure Date
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                if (endDate && e.target.value) {
                  const start = new Date(e.target.value);
                  const end = new Date(endDate);
                  const diffTime = Math.abs(end - start);
                  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
                  setDays(diffDays);
                }
              }}
              className={inputClasses}
              required
            />
          </div>
          <div>
            <label className={labelClasses}>
              Return Date
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                if (startDate && e.target.value) {
                  const start = new Date(startDate);
                  const end = new Date(e.target.value);
                  const diffTime = Math.abs(end - start);
                  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
                  setDays(diffDays);
                }
              }}
              className={inputClasses}
              required
            />
          </div>
        </div>

        {/* Days & Budget Row */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClasses}>
              Calculated Days
            </label>
            <input
              type="number"
              readOnly
              value={days}
              className={`${inputClasses} bg-slate-800/50 cursor-not-allowed`}
            />
          </div>
          <div>
            <label className={labelClasses}>
              Budget
            </label>
            <select
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className={`${inputClasses} appearance-none`}
            >
              <option value="Low">Economy 💰</option>
              <option value="Medium">Standard 💵</option>
              <option value="High">Luxury 💎</option>
            </select>
          </div>
        </div>

        {/* Interests */}
        <div>
          <label className={labelClasses}>
            Interests (Optional)
          </label>
          <input
            type="text"
            placeholder="e.g. History, Food, Hiking"
            value={interests}
            onChange={(e) => setInterests(e.target.value)}
            className={inputClasses}
          />
        </div>

        {/* Language Selection */}
        <div>
          <label className={labelClasses}>
            Translator Language
          </label>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className={`${inputClasses} appearance-none`}
          >
            <option value="en-US">🇺🇸 English</option>
            <option value="es-ES">🇪🇸 Spanish</option>
            <option value="fr-FR">🇫🇷 French</option>
            <option value="de-DE">🇩🇪 German</option>
            <option value="it-IT">🇮🇹 Italian</option>
            <option value="ja-JP">🇯🇵 Japanese</option>
            <option value="hi-IN">🇮🇳 Hindi</option>
            <option value="te-IN">🇮🇳 Telugu</option>
            <option value="ta-IN">🇮🇳 Tamil</option>
          </select>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className={`w-full py-4 rounded-xl font-black text-white text-lg shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 ${loading ? "bg-slate-600 cursor-not-allowed" : theme.colors.primary_btn
            }`}
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              Generating Itinerary...
              <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            </span>
          ) : (
            "✨ Generate Trip Plan"
          )}
        </button>

      </form>
    </div>
  );
}