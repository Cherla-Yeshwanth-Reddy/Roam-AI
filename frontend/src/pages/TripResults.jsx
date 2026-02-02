import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { toPng } from "html-to-image";
import jsPDF from "jspdf";
import api from "../api/api";
import TourAssistant from "../components/TourAssistant";
import { useTheme } from "../context/ThemeContext";
import BackgroundWrapper from "../components/BackgroundWrapper";

export default function TripResults() {
    const theme = useTheme();
    const location = useLocation();
    const navigate = useNavigate();

    const { itinerary, destination, source, startDate, endDate, packing_list, budget_breakdown, local_tips, local_food, transportation_summary, accommodation_summary } = location.state || {};

    const [activeTab, setActiveTab] = useState("itinerary");
    const [isSaving, setIsSaving] = useState(false);
    const [isPdfLoading, setIsPdfLoading] = useState(false);
    const [checkedItems, setCheckedItems] = useState({});
    const [showConverter, setShowConverter] = useState(false);

    // --- REACTIVE BOT STATE ---
    const [botState, setBotState] = useState("idle");
    const [lastActivity, setLastActivity] = useState(Date.now());

    const tabs = [
        { id: "itinerary", label: "📅 Itinerary" },
        { id: "transport", label: "🚀 Transport", hasLiveBadge: true },
        { id: "accommodation", label: "🏨 Stay" },
        { id: "expenses", label: "💰 Expenses" },
        { id: "packing", label: "🎒 Packing" },
        { id: "food", label: "🍜 Local Food" },
    ];

    const activeTabIndex = tabs.findIndex(tab => tab.id === activeTab);

    useEffect(() => {
        if (!itinerary) {
            navigate("/dashboard");
        }
    }, [itinerary, navigate]);

    // --- TAB REACTION LOGIC ---
    useEffect(() => {
        setLastActivity(Date.now());
        if (activeTab === "expenses") setBotState("thinking");
        else if (activeTab === "itinerary") setBotState("idle");
        else if (activeTab === "transport" || activeTab === "accommodation") setBotState("excited");
        else if (activeTab === "packing" || activeTab === "food") setBotState("excited");
        else setBotState("idle");
    }, [activeTab]);

    // --- INACTIVITY MONITOR ---
    useEffect(() => {
        const activityInterval = setInterval(() => {
            if (Date.now() - lastActivity > 20000) {
                setBotState("stting");
            }
        }, 5000);
        return () => clearInterval(activityInterval);
    }, [lastActivity]);

    if (!itinerary) return null;

    const handleSaveTrip = async () => {
        setIsSaving(true);
        setBotState("thinking");
        try {
            await api.post("/trips/save", {
                source, destination, startDate, endDate, itinerary, packing_list, budget_breakdown, local_tips, local_food,
                transportation: transportation_summary,
                accommodation: accommodation_summary
            });
            alert("✅ Trip saved successfully!");
            setBotState("excited");
        } catch (error) {
            console.error(error);
            alert("Failed to save trip. Please try again.");
            setBotState("idle");
        } finally {
            setIsSaving(false);
        }
    };

    const toggleItem = (category, item) => {
        const key = `${category}-${item}`;
        setCheckedItems(prev => ({
            ...prev,
            [key]: !prev[key]
        }));
        setBotState("excited");
        setLastActivity(Date.now());
    };

    const handleDownloadPDF = async () => {
        setIsPdfLoading(true);
        setBotState("thinking");
        try {
            const pdf = new jsPDF("p", "mm", "a4");
            const pageWidth = pdf.internal.pageSize.getWidth();
            const pageHeight = pdf.internal.pageSize.getHeight();
            const margin = 10;
            const contentWidth = pageWidth - (margin * 2);
            let currentY = margin;

            pdf.setFontSize(24);
            pdf.setTextColor(40, 40, 40);
            pdf.text(destination.toUpperCase(), pageWidth / 2, currentY + 10, { align: "center" });
            currentY += 30;

            const cards = document.querySelectorAll(".itinerary-card");
            if (cards.length === 0) {
                alert("Please switch to the tab you want to print first!");
                setIsPdfLoading(false);
                return;
            }

            for (let i = 0; i < cards.length; i++) {
                const card = cards[i];
                const imgData = await toPng(card, { cacheBust: true, pixelRatio: 2, backgroundColor: "#ffffff" });
                const imgProps = pdf.getImageProperties(imgData);
                const cardHeight = (imgProps.height * contentWidth) / imgProps.width;

                if (currentY + cardHeight > pageHeight - margin) {
                    pdf.addPage();
                    currentY = margin;
                }
                pdf.addImage(imgData, "PNG", margin, currentY, contentWidth, cardHeight);
                currentY += cardHeight + 5;
            }
            pdf.save(`${destination}_Trip.pdf`);
            setBotState("excited");
        } catch (err) {
            console.error(err);
            alert("Could not generate PDF.");
            setBotState("idle");
        } finally {
            setIsPdfLoading(false);
        }
    };

    return (
        <BackgroundWrapper>
            <div
                className="min-h-screen font-sans pb-20 relative transition-all duration-700"
                onMouseMove={() => {
                    setLastActivity(Date.now());
                    if (botState === "stting") setBotState("idle");
                }}
            >

                {/* 🌟 HEADER BAR */}
                <nav className={`p-6 flex flex-wrap justify-between items-center gap-4 sticky top-0 z-40 ${theme.colors.nav_bg}`}>
                    <button
                        onClick={() => navigate("/dashboard")}
                        className={`${theme.colors.secondary_btn} px-6 py-2.5 ${theme.radius_sm} font-bold transition flex items-center gap-2`}
                    >
                        ← Plan Another
                    </button>

                    <div className="flex gap-3">
                        <button onClick={() => setShowConverter(true)} className={`${theme.colors.utility_btn} px-4 py-2.5 ${theme.radius_sm} font-bold transition flex items-center gap-2`}>
                            💱 Converter
                        </button>

                        <button onClick={handleSaveTrip} disabled={isSaving} className={`px-4 py-2.5 ${theme.radius_sm} font-bold shadow-lg transition flex items-center gap-2 ${isSaving ? theme.colors.primary_btn_disabled : theme.colors.primary_btn}`}>
                            {isSaving ? "Saving..." : "💾 Save Trip"}
                        </button>

                        <button onClick={handleDownloadPDF} disabled={isPdfLoading} className={`${theme.colors.card_bg} ${theme.colors.highlight_text} px-4 py-2.5 ${theme.radius_sm} font-bold shadow-lg hover:bg-blue-50 transition flex items-center gap-2`}>
                            {isPdfLoading ? "..." : "📄 PDF"}
                        </button>
                    </div>
                </nav>

                {/* 🌟 HERO SECTION */}
                <div className="max-w-4xl mx-auto px-6 pt-12 text-center mb-16">
                    <div className={`inline-block border px-6 py-2 rounded-full text-xs font-bold uppercase tracking-[0.3em] mb-6 ${theme.isDark ? "bg-white/20 text-white border-white/30" : "bg-white/60 text-slate-900 border-white/60"}`}>
                        Your Personal Guide
                    </div>
                    <h1 className={`text-7xl md:text-9xl font-black ${theme.colors.text_primary} mb-10 drop-shadow-2xl tracking-tighter`}>
                        {destination}
                    </h1>

                    {/* 🌟 TAB SWITCHER */}
                    <div className={`relative flex w-full max-w-2xl mx-auto backdrop-blur-xl p-1.5 ${theme.radius} shadow-2xl overflow-hidden ${theme.colors.input_field}`}>
                        <div
                            className="absolute top-1.5 bottom-1.5 bg-white rounded-[1.7rem] shadow-xl transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
                            style={{
                                width: `calc((100% - 1rem) / ${tabs.length})`,
                                left: `calc(0.5rem + ${activeTabIndex} * ((100% - 1rem) / ${tabs.length}))`
                            }}
                        />
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`relative z-10 flex-1 py-4 text-xs md:text-sm font-black transition-colors duration-300
                    ${activeTab === tab.id ? "text-indigo-600" : "text-white/90"}`}
                            >
                                <span className="flex items-center justify-center gap-2">
                                    {tab.label}
                                    {tab.hasLiveBadge && (
                                        <span className="relative flex h-2 w-2">
                                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                                            <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                                        </span>
                                    )}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* 🌟 CONTENT AREA */}
                <div className="max-w-4xl mx-auto px-6 space-y-10">

                    {/* VIEW 1: ITINERARY */}
                    {activeTab === "itinerary" && itinerary.map((day, index) => (
                        <div
                            key={index}
                            className={`itinerary-card ${theme.colors.card_bg} ${theme.radius} shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-500`}
                            onMouseEnter={() => setBotState("excited")}
                            onMouseLeave={() => setBotState("idle")}
                        >
                            <div className={`p-8 border-b border-white/10 flex items-center justify-between ${theme.isDark ? "bg-black/20" : "bg-white/40"}`}>
                                <div className="flex items-center gap-6">
                                    <div className={`h-16 w-16 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center ${theme.colors.highlight_text} font-black text-3xl shadow-xl shrink-0`}>
                                        {day.day}
                                    </div>
                                    <div>
                                        <h3 className={`${theme.colors.card_subtext} font-bold text-xs uppercase tracking-widest`}>Chapter {day.day}</h3>
                                        <p className={`${theme.colors.card_text} font-black text-3xl leading-tight`}>{day.theme}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="p-10 space-y-12 relative">
                                {/* Connector Line */}
                                <div className="absolute left-[66px] top-12 bottom-12 w-1 bg-gradient-to-b from-blue-400 to-indigo-500 rounded-full opacity-20"></div>

                                <TimelineItem icon="🌅" time="09:00" label="Morning" data={day.morning} theme={theme} destination={destination} />
                                <TimelineItem icon="☀️" time="14:00" label="Afternoon" data={day.afternoon} theme={theme} destination={destination} />
                                <TimelineItem icon="🌙" time="19:00" label="Evening" data={day.evening} theme={theme} destination={destination} />
                            </div>
                        </div>
                    ))}

                    {/* VIEW 2: TRANSPORT */}
                    {activeTab === "transport" && (
                        <div className="space-y-8 animate-in slide-in-from-bottom-6">
                            {/* Summary Card */}
                            <div className={`itinerary-card ${theme.colors.card_bg} p-8 ${theme.radius} shadow-2xl`}>
                                <h2 className={`text-2xl font-black mb-6 ${theme.colors.card_text}`}>Journey Summary</h2>
                                <p className={`${theme.colors.card_subtext} text-lg mb-4`}>{transportation_summary?.major_travel}</p>
                                <div className="flex flex-wrap gap-3 mt-4">
                                    {transportation_summary?.local_modes?.map((mode, i) => (
                                        <span key={i} className="bg-blue-500/10 text-blue-400 border border-blue-500/20 px-3 py-1 rounded-full text-xs font-bold">{mode}</span>
                                    ))}
                                </div>
                            </div>

                            {/* Sectioned Daily Transport */}
                            {itinerary.map((day, idx) => (
                                <div key={idx} className={`itinerary-card ${theme.colors.card_bg} p-8 ${theme.radius} shadow-2xl border border-white/5`}>
                                    <div className="flex justify-between items-center mb-6">
                                        <h3 className={`text-xl font-black ${theme.colors.card_text}`}>Day {day.day} Transport</h3>
                                        <span className={`${theme.colors.highlight_text} font-bold`}>{day.transport?.mode}</span>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-4">
                                            <p className={`${theme.colors.card_subtext} font-medium`}>{day.transport?.details}</p>
                                            <p className={`${theme.colors.card_text} text-sm opacity-80`}>{day.transport?.route}</p>
                                        </div>
                                        <div className="flex flex-wrap gap-3 items-center justify-end">
                                            {day.transport?.search_url && (
                                                <a href={day.transport.search_url} target="_blank" rel="noreferrer" className={`${day.transport.search_url.includes('skyscanner') ? 'bg-[#0090e3] hover:bg-[#0077bd]' : day.transport.search_url.includes('rome2rio') ? 'bg-[#fb2c60] hover:bg-[#d41c4b]' : 'bg-indigo-600 hover:bg-indigo-700'} text-white px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2`}>
                                                    {day.transport.search_url.includes('skyscanner') ? '✈️ Skyscanner' :
                                                        day.transport.search_url.includes('rome2rio') ? '🗺️ Rome2Rio' :
                                                            '🎟️ Book Tickets'}
                                                </a>
                                            )}
                                            {day.transport?.tracking_url && (
                                                <a href={day.transport.tracking_url} target="_blank" rel="noreferrer" className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2">
                                                    🛰️ Track Live
                                                </a>
                                            )}
                                            {day.transport?.cab_search && (
                                                <a href={day.transport.cab_search} target="_blank" rel="noreferrer" className={`${day.transport.cab_search.includes('uber') ? 'bg-black hover:bg-gray-800' : 'bg-amber-600 hover:bg-amber-700'} text-white px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2`}>
                                                    {day.transport.cab_search.includes('uber') ? '🚕 Uber' : '🚕 Find Cab'}
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* VIEW 3: ACCOMMODATION */}
                    {activeTab === "accommodation" && (
                        <div className="space-y-8 animate-in zoom-in-95">
                            <div className={`itinerary-card ${theme.colors.card_bg} p-8 ${theme.radius} shadow-2xl`}>
                                <h2 className={`text-2xl font-black mb-4 ${theme.colors.card_text}`}>Recommended Stay</h2>
                                <p className={`${theme.colors.card_subtext} text-lg`}>{accommodation_summary?.base_camp}</p>
                            </div>

                            {itinerary.map((day, idx) => (
                                <div key={idx} className={`itinerary-card ${theme.colors.card_bg} p-8 ${theme.radius} shadow-2xl border border-white/5`}>
                                    <div className="flex justify-between items-center mb-6">
                                        <h3 className={`text-xl font-black ${theme.colors.card_text}`}>Day {day.day} Stay</h3>
                                        <span className="text-emerald-400 font-bold">🏨 {day.accommodation?.hotel}</span>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <p className={`${theme.colors.highlight_text} text-xs font-bold uppercase`}>{day.accommodation?.location}</p>
                                            <p className={`${theme.colors.card_subtext} text-sm`}>{day.accommodation?.desc}</p>
                                        </div>
                                        <div className="flex items-center justify-end">
                                            {day.accommodation?.booking_url && (
                                                <a href={day.accommodation.booking_url} target="_blank" rel="noreferrer" className={`${day.accommodation.booking_url.includes('booking.com') ? 'bg-[#003580] hover:bg-[#00224f]' : 'bg-blue-600 hover:bg-blue-700'} text-white px-6 py-3 rounded-2xl font-bold transition flex items-center gap-2 shadow-lg`}>
                                                    {day.accommodation.booking_url.includes('booking.com') ? 'Op. Booking.com' : 'Check Available Rooms'} →
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* VIEW 3: PACKING */}
                    {activeTab === "packing" && (
                        <div className={`itinerary-card ${theme.colors.card_bg} p-10 ${theme.radius} shadow-2xl`}>
                            <h2 className={`text-3xl font-black mb-8 flex items-center gap-4 ${theme.colors.card_text}`}>
                                <span className="text-4xl">🎒</span> Essentials List
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                {Object.entries(packing_list || {}).map(([category, items]) => (
                                    <div key={category}>
                                        <h3 className={`font-black ${theme.colors.highlight_text} mb-5 uppercase text-sm tracking-tighter border-b-2 border-white/10 pb-2`}>{category}</h3>
                                        <ul className="space-y-3">
                                            {items.map((item, idx) => {
                                                const isChecked = checkedItems[`${category}-${item}`];
                                                return (
                                                    <li key={idx} onClick={() => toggleItem(category, item)} className={`flex items-center gap-4 cursor-pointer transition p-3 ${theme.radius_sm} hover:bg-white/5 ${isChecked ? "opacity-40" : ""}`}>
                                                        <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${isChecked ? "bg-indigo-500 border-indigo-500" : "border-slate-500 bg-transparent"}`}>
                                                            {isChecked && <span className="text-white text-sm font-bold">✓</span>}
                                                        </div>
                                                        <span className={`font-bold ${isChecked ? "line-through text-slate-500" : theme.colors.card_subtext}`}>{item}</span>
                                                    </li>
                                                );
                                            })}
                                        </ul>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* VIEW 4: LOCAL FOOD */}
                    {activeTab === "food" && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in zoom-in-95">
                            {local_food?.map((item, idx) => (
                                <div
                                    key={idx}
                                    className={`${theme.colors.card_bg} p-6 ${theme.radius} shadow-xl hover:scale-[1.03] transition-all border border-white/50`}
                                    onMouseEnter={() => setBotState("excited")}
                                    onMouseLeave={() => setBotState("idle")}
                                >
                                    <div className="flex justify-between items-center mb-3">
                                        <h3 className={`font-black text-xl ${theme.colors.card_text}`}>{item.dish}</h3>
                                        <span className="bg-emerald-500/20 text-emerald-400 text-xs font-bold px-3 py-1 rounded-full">{item.price}</span>
                                    </div>
                                    <p className={`${theme.colors.card_subtext} font-medium text-sm leading-relaxed`}>{item.desc}</p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <TourAssistant itinerary={itinerary} destination={destination} botState={botState} />
                {showConverter && <CurrencyConverter onClose={() => setShowConverter(false)} theme={theme} />}
            </div>
        </BackgroundWrapper>
    );
}

// --- SUB-COMPONENTS ---

// 👇 UPDATED TIMELINE ITEM (Real Images + Map)
function TimelineItem({ icon, time, label, data, theme, destination }) {
    // Extract data safely
    const description = typeof data === 'object' && data !== null ? data.desc : data;
    const placeName = typeof data === 'object' && data !== null ? data.place : "";

    // 1. 📍 Google Maps Search Link (Standardized)
    const mapLink = placeName
        ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(placeName)}`
        : null;

    return (
        <div className="flex gap-6 md:gap-10 relative group">
            {/* --- ICON COLUMN --- */}
            <div className="flex flex-col items-center w-14 shrink-0">
                <div className={`w-14 h-14 ${theme.radius} flex items-center justify-center text-3xl shadow-lg border border-white/20 z-10 relative ${theme.colors.card_bg} backdrop-blur-xl`}>
                    {icon}
                    {/* Animated Ping Dot if location exists */}
                    {mapLink && (
                        <span className="absolute -top-1 -right-1 flex h-3 w-3">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-3 w-3 bg-cyan-500"></span>
                        </span>
                    )}
                </div>
                {/* Connector Line */}
                <div className="w-0.5 h-full bg-white/10 my-2 group-last:hidden"></div>
            </div>

            {/* --- CONTENT COLUMN --- */}
            <div className="pt-1 flex-grow pb-8">
                <div className="flex flex-wrap justify-between items-start gap-4">
                    <div>
                        {/* 🕒 TIME: Bright Neon Highlight */}
                        <span className={`font-black text-sm tracking-widest uppercase ${theme.colors.highlight_text}`}>
                            {time}
                        </span>

                        {/* 🏛️ PLACE NAME: Pure White Title */}
                        <h4 className={`font-black text-3xl mt-2 leading-tight drop-shadow-md ${theme.colors.card_text}`}>
                            {placeName || label}
                        </h4>
                    </div>

                    {/* 🔘 ACTION BUTTONS ROW */}
                    {placeName && (
                        <div className="flex gap-3">
                            {/* 📍 MAP BUTTON (Cyan Theme) */}
                            <a
                                href={mapLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`flex items-center gap-2 bg-cyan-500/10 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 px-3 py-2 ${theme.radius_xs} font-bold text-xs transition-all hover:scale-105 shadow-[0_0_15px_rgba(6,182,212,0.2)]`}
                                title="View on Google Maps"
                            >
                                <span>📍</span>
                                <span className="hidden sm:inline">Map</span>
                            </a>
                        </div>
                    )}
                </div>

                {/* 🖼️ REAL PLACE IMAGE (Replaces Photos Button) */}
                {placeName && (
                    <div className="mt-4">
                        <PlaceImage place={placeName} query={`${placeName} ${destination || ""}`} theme={theme} />
                    </div>
                )}

                {/* 📄 DESCRIPTION */}
                <p className={`font-medium text-lg leading-relaxed mt-4 border-l-2 border-white/10 pl-4 ${theme.colors.card_subtext}`}>
                    {description}
                </p>
            </div>
        </div>
    );
}

// 🖼️ IMAGE COMPONENT (With Skeleton Loading)
function PlaceImage({ place, query, theme }) {
    const [image, setImage] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let isMounted = true;
        api.get(`/images/search?query=${encodeURIComponent(query)}`)
            .then(res => {
                if (isMounted) {
                    setImage(res.data.image_url);
                    setLoading(false);
                }
            })
            .catch(() => {
                if (isMounted) setLoading(false);
            });
        return () => { isMounted = false; };
    }, [query]);

    if (loading) return (
        <div className={`h-48 w-full ${theme.radius_sm} animate-pulse bg-white/10 flex items-center justify-center`}>
            <span className="text-white/20 font-bold text-2xl">📸</span>
        </div>
    );

    if (!image) return (
        <div className={`w-full h-64 ${theme.radius_sm} bg-gradient-to-br from-indigo-900/30 to-purple-900/30 flex flex-col items-center justify-center border border-white/10`}>
            <span className="text-4xl mb-3 opacity-30">📸</span>
            <span className="text-xs text-white/40 uppercase tracking-widest font-bold mb-4">No Preview Available</span>

            <a
                href={`https://www.google.com/search?tbm=isch&q=${encodeURIComponent(place)}`}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-4 py-2 ${theme.radius_xs} backdrop-blur-md transition-all border border-white/10 font-bold text-sm`}
            >
                View on Google ↗
            </a>
        </div>
    );

    return (
        <img
            src={image}
            alt={place}
            className={`w-full h-64 object-cover ${theme.radius_sm} shadow-xl border border-white/10 transition-transform duration-500 hover:scale-[1.02]`}
            onError={() => setImage(null)}
        />
    );
}

function BudgetCard({ label, amount, color, bg }) {
    return (
        <div className={`flex justify-between items-center p-5 ${theme.radius_sm} ${bg} border border-white/10`}>
            <span className="font-black text-white/80">{label}</span>
            <span className={`text-xl font-black ${color}`}>{amount || "N/A"}</span>
        </div>
    );
}

function CurrencyConverter({ onClose, theme }) {
    const [amount, setAmount] = useState(1);
    const [from, setFrom] = useState("USD");
    const [to, setTo] = useState("EUR");
    const [result, setResult] = useState(0);
    const [rates, setRates] = useState({ USD: 1, EUR: 0.92, GBP: 0.79, JPY: 150, INR: 83 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchRates = async () => {
            try {
                const res = await fetch("https://api.exchangerate-api.com/v4/latest/USD");
                const data = await res.json();
                setRates(data.rates);
                setLoading(false);
            } catch (error) {
                setLoading(false);
            }
        };
        fetchRates();
    }, []);

    useEffect(() => {
        if (rates[from] && rates[to]) {
            setResult((amount * (rates[to] / rates[from])).toFixed(2));
        }
    }, [amount, from, to, rates]);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-300">
            <div className={`bg-slate-900 border border-white/20 ${theme.radius} shadow-[0_0_50px_rgba(0,0,0,0.5)] p-10 w-full max-w-sm relative`}>
                <button onClick={onClose} className="absolute top-6 right-6 text-slate-400 hover:text-white font-bold text-2xl">✕</button>
                <div className="text-center mb-8">
                    <span className="text-5xl mb-4 block">💱</span>
                    <h3 className="text-3xl font-black text-white">Converter</h3>
                </div>

                <div className="space-y-5">
                    <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} className="w-full bg-slate-800 border-2 border-slate-700 text-white rounded-2xl p-4 font-black text-2xl outline-none focus:border-indigo-500" />
                    <div className="grid grid-cols-2 gap-4">
                        <select value={from} onChange={(e) => setFrom(e.target.value)} className="w-full bg-slate-800 border-2 border-slate-700 text-white rounded-2xl p-4 font-bold outline-none">{Object.keys(rates).map(c => <option key={c} value={c}>{c}</option>)}</select>
                        <select value={to} onChange={(e) => setTo(e.target.value)} className="w-full bg-slate-800 border-2 border-slate-700 text-white rounded-2xl p-4 font-bold outline-none">{Object.keys(rates).map(c => <option key={c} value={c}>{c}</option>)}</select>
                    </div>
                    <div className="bg-indigo-600 p-6 rounded-[2rem] text-center text-white shadow-2xl shadow-indigo-500/40 border border-white/10">
                        <p className="text-xs font-bold opacity-70 uppercase tracking-widest mb-1">Result</p>
                        <p className="text-4xl font-black">{result} {to}</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
