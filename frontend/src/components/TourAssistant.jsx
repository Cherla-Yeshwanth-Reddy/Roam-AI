import React, { useState, useEffect, useRef } from "react";
import api from "../api/api";
import { useTheme } from "../context/ThemeContext";


// --- CONFIG: EXTENSIVE LANGUAGE LIST ---
const LANGUAGES = [
  { name: "hindi", code: "hi-IN", flag: "🇮🇳" },
  { name: "telugu", code: "te-IN", flag: "🇮🇳" },
  { name: "tamil", code: "ta-IN", flag: "🇮🇳" },
  { name: "bengali", code: "bn-IN", flag: "🇮🇳" },
  { name: "marathi", code: "mr-IN", flag: "🇮🇳" },
  { name: "gujarati", code: "gu-IN", flag: "🇮🇳" },
  { name: "kannada", code: "kn-IN", flag: "🇮🇳" },
  { name: "malayalam", code: "ml-IN", flag: "🇮🇳" },
  { name: "punjabi", code: "pa-IN", flag: "🇮🇳" },
  { name: "urdu", code: "ur-IN", flag: "🇮🇳" },
  { name: "english", code: "en-US", flag: "🇺🇸" },
  { name: "spanish", code: "es-ES", flag: "🇪🇸" },
  { name: "french", code: "fr-FR", flag: "🇫🇷" },
  { name: "german", code: "de-DE", flag: "🇩🇪" },
  { name: "japanese", code: "ja-JP", flag: "🇯🇵" },
  { name: "korean", code: "ko-KR", flag: "🇰🇷" },
  { name: "chinese", code: "zh-CN", flag: "🇨🇳" },
  { name: "arabic", code: "ar-SA", flag: "🇦🇪" },
];

export default function TourAssistant({ itinerary, destination, botState = "idle" }) {
  const theme = useTheme();
  // --- GLOBAL MODES ---
  const [mode, setMode] = useState("hidden");


  // 🗣️ ANIMATION STATE: Tracks if robot is talking
  const [isSpeaking, setIsSpeaking] = useState(false);

  // --- ROBOT IMAGE MAP ---
  const botImages = {
    idle: "/robot-idle.png",
    thinking: "/robot-thinking.png",
    speaking: "/robot-speaking.png",
    excited: "/robot-excited.png",
    stting: "/robot-stting.png"
  };

  // --- SHARED REFS ---
  const recognitionRef = useRef(null);
  const synthesisRef = useRef(window.speechSynthesis);

  // Stop everything when component unmounts or mode changes
  useEffect(() => {
    return () => {
      stopListening();
      stopSpeaking();
    };
  }, [mode]);

  // --- SHARED HELPER: SPEAK (TTS) ---
  const speak = (text, lang = "en-US", onEndCallback = null) => {
    stopSpeaking(); // Stop previous speech
    if (!text) return;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = 1.0;

    // 👇 TRIGGERS ANIMATION START/STOP
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => {
      setIsSpeaking(false);
      if (onEndCallback) onEndCallback();
    };
    utterance.onerror = () => setIsSpeaking(false);

    synthesisRef.current.speak(utterance);
  };

  const stopSpeaking = () => {
    if (synthesisRef.current.speaking) {
      synthesisRef.current.cancel();
    }
    setIsSpeaking(false); // Reset animation
  };

  // --- SHARED HELPER: LISTEN (STT) ---
  const startListening = (langCode, onResult) => {
    if (!("webkitSpeechRecognition" in window)) {
      alert("Browser not supported. Try Chrome.");
      return;
    }
    stopListening();

    const recognition = new window.webkitSpeechRecognition();
    recognition.lang = langCode;
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      onResult(transcript);
    };

    recognition.onerror = (event) => {
      console.error("Speech Error:", event.error);
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const stopListening = () => {
    if (recognitionRef.current) recognitionRef.current.abort();
  };

  // ==========================================
  // 🤖 CHAT GUIDE STATE & LOGIC
  // ==========================================
  const [chatHistory, setChatHistory] = useState([
    { sender: "ai", text: `Hi! I'm your guide for ${destination || "your trip"}. Ask me anything!` }
  ]);
  const [chatMessage, setChatMessage] = useState("");
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [isGuideListening, setIsGuideListening] = useState(false); // New State
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory, mode]);

  const handleSendChat = async (messageOverride = null) => {
    const textToSend = messageOverride || chatMessage;
    if (!textToSend.trim()) return;

    // 1. Show User Message
    setChatMessage("");
    setChatHistory((prev) => [...prev, { sender: "user", text: textToSend }]);
    setIsChatLoading(true);
    stopSpeaking(); // Stop any previous AI speech

    try {
      // 2. Call API
      const res = await api.post("/assistant/guide", {
        question: textToSend,
        itinerary: itinerary,
      });

      const reply = res.data.reply;

      // 3. Show AI Message
      setChatHistory((prev) => [...prev, { sender: "ai", text: reply }]);

      // 4. 🗣️ AI SPEAKS THE REPLY
      speak(reply);

    } catch (error) {
      setChatHistory((prev) => [...prev, { sender: "ai", text: "Sorry, I lost connection." }]);
    } finally {
      setIsChatLoading(false);
    }
  };

  // 🎤 Guide Voice Input Handler (Manual Send)
  const toggleGuideVoice = () => {
    if (isGuideListening) {
      stopListening();
      setIsGuideListening(false);
    } else {
      setIsGuideListening(true);
      startListening("en-US", (transcript) => {
        setIsGuideListening(false);
        setChatMessage(transcript);
        // User must manually hit send
      });
    }
  };

  // ==========================================
  // 🎤 TRANSLATOR STATE & LOGIC
  // ==========================================
  const [transStep, setTransStep] = useState("IDLE");
  const [sourceLang, setSourceLang] = useState(null);
  const [targetLang, setTargetLang] = useState(null);
  const [spokenText, setSpokenText] = useState("");
  const [translatedText, setTranslatedText] = useState("");
  const [feedbackMessage, setFeedbackMessage] = useState("");

  // (Translator logic uses the shared helpers now)

  const startTranslatorFlow = () => {
    setTransStep("ASK_SOURCE");
    setFeedbackMessage("Which language are you speaking?");

    speak("Which language are you speaking?", "en-US", () => {
      startListening("en-US", (transcript) => {
        const foundLang = findLanguage(transcript);
        if (foundLang) {
          setSourceLang(foundLang);
          askTargetLanguage(foundLang);
        } else {
          resetTranslator(`I didn't catch "${transcript}".`);
        }
      });
    });
  };

  const askTargetLanguage = (confirmedSource) => {
    setTransStep("ASK_TARGET");
    setFeedbackMessage(`Translate ${confirmedSource.name} to...?`);

    speak(`And translate to?`, "en-US", () => {
      startListening("en-US", (transcript) => {
        const foundLang = findLanguage(transcript);
        if (foundLang) {
          setTargetLang(foundLang);
          startListeningForContent(confirmedSource, foundLang);
        } else {
          resetTranslator(`I didn't catch "${transcript}".`);
        }
      });
    });
  };

  const startListeningForContent = (sLang, tLang) => {
    setTransStep("LISTEN_CONTENT");
    setFeedbackMessage(`Listening in ${sLang.name}...`);

    speak(`Okay, speak now.`, "en-US", () => {
      startListening(sLang.code, (transcript) => {
        setSpokenText(transcript);
        handleTranslate(transcript, sLang, tLang);
      });
    });
  };

  const handleTranslate = async (text, sLang, tLang) => {
    setTransStep("PROCESSING");
    setFeedbackMessage("Translating...");

    try {
      const res = await api.post("/assistant/translate", {
        text: text,
        target_lang: tLang.code
      });

      const result = res.data.translated_text || "";
      setTranslatedText(result);
      setTransStep("SHOW_RESULT");
      setFeedbackMessage("");
      speak(result, tLang.code);

    } catch (error) {
      console.error("Translation failed", error);
      resetTranslator("Translation failed.");
    }
  };

  const findLanguage = (text) => {
    const lower = text.toLowerCase();
    return LANGUAGES.find(l => lower.includes(l.name));
  };

  const resetTranslator = (msg) => {
    setTransStep("IDLE");
    setFeedbackMessage(msg);
    speak("Sorry, click to try again.", "en-US");
  };

  // --- RENDER ---
  return (
    <div className="fixed bottom-10 right-10 z-50 flex flex-col items-end font-sans">

      {/* 🌟 CSS ANIMATIONS */}
      <style>{`
        /* IDLE: Gentle rocking wave */
        @keyframes wave-hand {
          0% { transform: rotate(0deg); }
          25% { transform: rotate(10deg); }
          50% { transform: rotate(0deg); }
          75% { transform: rotate(-10deg); }
          100% { transform: rotate(0deg); }
        }
        
        /* TALKING: Energetic bobbing */
        @keyframes talk-bob {
           0%, 100% { transform: scale(1); }
           50% { transform: scale(1.1); }
        }
        
        .animate-wave { animation: wave-hand 3s ease-in-out infinite; transform-origin: bottom center; }
        .animate-talk { animation: talk-bob 0.3s infinite ease-in-out; }
        .listening-pose { transform: scale(1.2) rotate(-5deg); filter: drop-shadow(0 0 15px rgba(255, 99, 71, 0.6)); transition: all 0.3s; }
      `}</style>

      {/* WINDOW CONTAINER */}
      {mode !== "hidden" && (
        <div className={`mb-4 w-80 md:w-96 ${theme.colors.card_bg} backdrop-blur-md ${theme.radius} shadow-2xl overflow-hidden border border-white/20 animate-in slide-in-from-bottom-5`}>

          {/* HEADER */}
          <div className={`${theme.colors.primary_btn} p-4 text-white font-bold flex justify-between items-center`}>
            <div className="flex items-center gap-2">
              {mode !== "menu" && (
                <button onClick={() => { setMode("menu"); stopSpeaking(); }} className="hover:bg-white/20 p-1 rounded text-lg">⬅</button>
              )}
              <span>{mode === "menu" ? "AI Assistant" : mode === "chat" ? "Trip Guide" : "Translator"}</span>
            </div>
            <button onClick={() => { setMode("hidden"); stopSpeaking(); }} className="hover:bg-white/20 p-1 rounded text-lg">✕</button>
          </div>

          {/* MENU */}
          {mode === "menu" && (
            <div className="p-6 space-y-4">
              <p className={`${theme.colors.card_subtext} text-center mb-2`}>How can I help you?</p>
              <button onClick={() => setMode("chat")} className={`w-full bg-blue-500/10 p-4 ${theme.radius_sm} flex items-center gap-4 hover:bg-blue-500/20 transition border border-blue-500/30 group`}>
                <span className="text-3xl group-hover:scale-110 transition">🤖</span>
                <div className="text-left"><h4 className={`font-bold ${theme.colors.card_text}`}>Ask Guide</h4><p className={`text-xs ${theme.colors.card_subtext}`}>Questions about your plan</p></div>
              </button>

              <button onClick={() => { setMode("translator"); setTransStep("IDLE"); }} className={`w-full bg-purple-500/10 p-4 ${theme.radius_sm} flex items-center gap-4 hover:bg-purple-500/20 transition border border-purple-500/30 group`}>
                <span className="text-3xl group-hover:scale-110 transition">🌐</span>
                <div className="text-left"><h4 className={`font-bold ${theme.colors.card_text}`}>Voice Translator</h4><p className={`text-xs ${theme.colors.card_subtext}`}>Speak in local language</p></div>
              </button>
            </div>
          )}

          {/* CHAT GUIDE */}
          {mode === "chat" && (
            <>
              {/* ⚡ QUICK ASK CHIPS */}
              <div className="flex gap-2 p-2 overflow-x-auto bg-black/5 border-b border-white/5 no-scrollbar">
                {[
                  { label: "🍽️ Local Food", text: "What are the famous local dishes here?" },
                  { label: "🚕 Transport", text: "What is the best way to get around?" },
                  { label: "👮 Safety", text: "Is it safe for tourists here?" },
                  { label: "🎁 Souvenirs", text: "What should I buy as a souvenir?" }
                ].map((chip, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendChat(chip.text)}
                    className="whitespace-nowrap px-3 py-1 bg-white/5 border border-white/10 rounded-full text-xs font-semibold text-slate-300 hover:bg-cyan-500/20 hover:border-cyan-400 hover:text-cyan-400 transition-colors shadow-sm flex-shrink-0"
                  >
                    {chip.label}
                  </button>
                ))}
              </div>

              <div className="h-80 overflow-y-auto p-4 space-y-3">
                {chatHistory.map((msg, idx) => (
                  <div key={idx} className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[80%] p-3 ${theme.radius_sm} text-sm ${msg.sender === "user" ? "bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-br-none shadow-lg" : `${theme.isDark ? "bg-white/10 text-slate-200 border-white/10" : "bg-white text-slate-800 border-slate-200"} border rounded-bl-none shadow-sm`}`}>
                      {msg.text}
                    </div>
                  </div>
                ))}
                {isChatLoading && <div className="text-slate-400 text-xs italic ml-2">Guide is typing...</div>}
                <div ref={chatEndRef} />
              </div>

              {/* CHAT INPUT BAR */}
              <div className="p-3 border-t border-white/10 flex gap-2 items-center">
                {/* 🎙️ MICROPHONE BUTTON */}
                <button
                  onClick={toggleGuideVoice}
                  className={`p-2 rounded-full transition-all ${isGuideListening ? "bg-red-500 text-white animate-pulse" : "bg-white/10 text-slate-400 hover:bg-white/20"}`}
                  title={isGuideListening ? "Stop Listening" : "Speak"}
                >
                  {isGuideListening ? "🛑" : "🎙️"}
                </button>

                <input
                  className={`flex-grow ${theme.colors.input_field} ${theme.radius_sm} px-3 py-2 text-sm outline-none shadow-inner`}
                  placeholder={isGuideListening ? "Listening..." : "Ask about your trip..."}
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSendChat()}
                />

                {/* ➤ SEND BUTTON */}
                <button onClick={() => handleSendChat()} className={`bg-gradient-to-r from-cyan-500 to-blue-500 text-white p-2 ${theme.radius_xs} hover:shadow-lg transition`}>➤</button>
              </div>
            </>
          )}

          {/* TRANSLATOR */}
          {mode === "translator" && (
            <div className="p-6 flex flex-col items-center justify-center min-h-[300px] text-center relative">
              {feedbackMessage && transStep !== "SHOW_RESULT" && (
                <div className="mb-4 bg-purple-500/20 text-purple-200 px-3 py-1 rounded-full text-xs font-bold animate-pulse">
                  {feedbackMessage}
                </div>
              )}
              {transStep === "IDLE" && (
                <div onClick={startTranslatorFlow} className="cursor-pointer group">
                  <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center shadow-lg group-hover:scale-110 transition">
                    <span className="text-4xl">🎙️</span>
                  </div>
                  <p className={`mt-4 ${theme.colors.card_subtext} font-bold`}>Tap to Start</p>
                </div>
              )}
              {transStep !== "IDLE" && transStep !== "SHOW_RESULT" && (
                <div className={`w-24 h-24 rounded-full flex items-center justify-center transition-all ${transStep.includes("LISTEN") ? "bg-red-500/20 animate-pulse border-4 border-red-500/50" : "bg-blue-500/20 border-4 border-blue-500/50"}`}>
                  <span className="text-5xl">{transStep.includes("LISTEN") ? "👂" : "🗣️"}</span>
                </div>
              )}
              {transStep === "SHOW_RESULT" && (
                <div className="w-full text-left bg-white/5 p-4 rounded-xl border border-white/10 relative">
                  <button onClick={() => setTransStep("IDLE")} className="absolute top-2 right-3 text-slate-500 hover:text-white font-bold">×</button>
                  <p className="text-[10px] font-bold text-slate-400 uppercase">You said:</p>
                  <p className="text-slate-200 mb-3 italic">"{spokenText}"</p>
                  <div className="h-px bg-white/10 mb-3"></div>
                  <p className="text-[10px] font-bold text-purple-400 uppercase">Translation:</p>
                  <p className="text-purple-300 font-black text-xl leading-tight">{translatedText}</p>
                  <button onClick={startTranslatorFlow} className="mt-4 w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-2 rounded-lg font-bold text-sm hover:opacity-90">Translate Another</button>
                </div>
              )}
            </div>
          )}

        </div>
      )}

      {/* 👇 SPEECH BUBBLE HINT */}
      {mode === "hidden" && (
        <div className={`mb-3 mr-4 ${theme.colors.card_bg} backdrop-blur-md ${theme.colors.card_text} text-xs font-bold px-4 py-2 rounded-xl shadow-xl border border-white/20 animate-bounce cursor-pointer`} onClick={() => setMode("menu")}>
          I'm your Tour Assistant & Translator.<br />Click me for assistance! 💬
          <div className={`absolute -bottom-1.5 right-8 w-3 h-3 ${theme.colors.card_bg} transform rotate-45 border-r border-b border-white/20`}></div>
        </div>
      )}

      {/* FLOATING BUTTON */}
      <button
        onClick={() => setMode((prev) => (prev === "hidden" ? "menu" : "hidden"))}
        className={`relative transition-all duration-500 outline-none ${mode !== "hidden" ? "z-50" : "z-40 hover:scale-105"}`}
      >
        <img
          src={isSpeaking ? botImages.speaking : botImages[botState] || botImages.idle}
          alt="AI Assistant"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = botImages.idle;
          }}
          className={`
            w-60 h-60 md:w-40 md:h-40 lg:w-48 lg:h-48
            object-contain drop-shadow-2xl transition-all duration-500 ease-in-out
            ${isGuideListening || transStep.includes("LISTEN")
              ? "listening-pose"
              : isSpeaking
                ? "animate-talk"
                : botState === "idle" ? "animate-wave" : ""}
            ${botState === "stting" ? "opacity-70" : "opacity-100"}
          `}
        />
      </button>



    </div>
  );
}