import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../api/api';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
    // 1. Initialize Mode (Default to Dark)
    const [isDark, setIsDark] = useState(() => {
        if (typeof window !== 'undefined') {
            return localStorage.getItem("theme_mode") !== "light";
        }
        return true;
    });

    // 2. Default Fallback Colors (Dark Mode)
    const defaultColors = {
        page_background: "bg-slate-950 relative",
        page_background_image: "url(/travel-bg.png)",
        page_background_overlay: "bg-gradient-to-br from-slate-950/70 via-blue-950/70 to-slate-900/70",
        primary_btn: "bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500 text-white font-black tracking-wide shadow-lg shadow-blue-500/50 hover:shadow-blue-500/80 transition-all duration-300 hover:scale-105 uppercase text-sm py-3 px-6",
        primary_btn_disabled: "bg-slate-700 text-slate-400 cursor-not-allowed shadow-none",
        action_btn: "bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500 text-white font-bold shadow-md shadow-blue-500/30 hover:shadow-blue-500/60 transition-all duration-300 hover:scale-110",
        secondary_btn: "bg-white/10 backdrop-blur-md border border-white/20 text-white font-extrabold tracking-wide shadow-lg hover:bg-white/20 hover:border-white/50 hover:text-cyan-200 transition-all duration-300 hover:scale-105 uppercase text-xs",
        utility_btn: "bg-cyan-500/10 border border-cyan-400/50 text-cyan-300 font-bold tracking-wide shadow-sm hover:border-cyan-400 hover:bg-cyan-400/20 hover:text-cyan-100 transition-all duration-300 hover:scale-105 uppercase text-xs",
        card_bg: "bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl border border-white/20 shadow-2xl hover:border-white/30 transition-all duration-300",
        card_text: "text-white font-medium",
        card_subtext: "text-slate-300",
        highlight_text: "text-cyan-400 font-bold",
        text_primary: "text-white",
        text_secondary: "text-slate-300",
        text_muted: "text-slate-400",
        gradient_text: "bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent",
        input_field: "bg-white/5 backdrop-blur-xl border border-white/20 text-white placeholder-slate-400 focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/20 transition-all duration-300",
        nav_bg: "backdrop-blur-md bg-white/5 border-b border-white/10"
    };

    // 3. Store Full Config from API
    const [config, setConfig] = useState(null);

    useEffect(() => {
        console.log("🔄 Fetching theme configuration...");
        api.get('/ui/theme')
            .then(res => {
                console.log("✅ Theme Config Loaded:", res.data);
                setConfig(res.data);
            })
            .catch(err => console.error("❌ Theme fetch failed, using fallback.", err));
    }, []);

    // 4. Compute Active Theme
    const activeColors = config
        ? (isDark ? config.dark : config.light)
        : defaultColors;

    const activeCommon = config
        ? config.common
        : { radius: "rounded-3xl", radius_sm: "rounded-2xl", radius_xs: "rounded-xl" };

    const toggleTheme = () => {
        const nextMode = !isDark;
        setIsDark(nextMode);
        localStorage.setItem("theme_mode", nextMode ? "dark" : "light");
    };

    const themeValue = {
        colors: activeColors,
        ...activeCommon,
        isDark,
        toggleTheme
    };

    return (
        <ThemeContext.Provider value={themeValue}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => useContext(ThemeContext);