def get_theme_config():
    """
    'Travel Adventure' Theme - Supports Dark & Light Modes
    Style: Tropical beach background with glassmorphic cards and travel-focused gradients
    """
    
    common = {
        "radius": "rounded-[2rem]", # More significant rounding
        "radius_sm": "rounded-[1.5rem]",
        "radius_xs": "rounded-xl",
    }

    # --- DARK MODE (Original) ---
    dark_colors = {
        "page_background": "bg-slate-950 relative",
        "page_background_image": "url(/travel-bg.png)",
        "page_background_overlay": "bg-gradient-to-br from-slate-950/70 via-blue-950/70 to-slate-900/70",
        
        "primary_btn": (
            "bg-gradient-to-r from-cyan-500 via-blue-600 to-purple-600 "
            "text-white font-black tracking-wide shadow-xl shadow-blue-500/40 "
            "hover:shadow-blue-500/80 transition-all duration-300 hover:scale-[1.02] "
            "uppercase text-sm py-4 px-8" # Larger padding
        ),
        "primary_btn_disabled": "bg-slate-700 text-slate-400 cursor-not-allowed shadow-none",
        
        "action_btn": (
            "bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500 "
            "text-white font-bold shadow-md shadow-blue-500/30 "
            "hover:shadow-blue-500/60 transition-all duration-300 hover:scale-110"
        ),
        
        "secondary_btn": (
            "bg-white/10 backdrop-blur-md border border-white/20 "
            "text-white font-extrabold tracking-wide shadow-lg "
            "hover:bg-white/20 hover:border-white/50 hover:text-cyan-200 "
            "transition-all duration-300 hover:scale-105 uppercase text-xs"
        ),
        
        "utility_btn": (
            "bg-cyan-500/10 border border-cyan-400/50 "
            "text-cyan-300 font-bold tracking-wide shadow-sm "
            "hover:border-cyan-400 hover:bg-cyan-400/20 hover:text-cyan-100 "
            "transition-all duration-300 hover:scale-105 uppercase text-xs"
        ),
        
        "card_bg": (
            "bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl "
            "border border-white/20 shadow-2xl "
            "hover:border-white/30 transition-all duration-300"
        ),
        
        "highlight_text": "text-cyan-400 font-bold",
        "card_text": "text-white font-medium",
        "card_subtext": "text-slate-300",
        "text_primary": "text-white",
        "text_secondary": "text-slate-300",
        "text_muted": "text-slate-400",
        "gradient_text": "bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent",
        
        "input_field": (
            "bg-white/5 backdrop-blur-xl border border-white/20 "
            "text-white placeholder-slate-400 "
            "focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/20 "
            "transition-all duration-300"
        ),
        
        "nav_bg": "backdrop-blur-md bg-white/5 border-b border-white/10",
    }

    # --- LIGHT MODE (New) ---
    light_colors = {
        "page_background": "bg-slate-50 relative",
        "page_background_image": "url(/travel-bg.png)", # Use same image
        "page_background_overlay": "bg-gradient-to-br from-white/40 via-sky-100/30 to-white/40", # Balanced opacity
        
        "primary_btn": (
            "bg-slate-900 border border-slate-700 " # Dark button in Light mode (High Contrast)
            "text-white font-black tracking-wide shadow-xl "
            "hover:bg-black hover:scale-[1.02] transition-all duration-300 "
            "uppercase text-sm py-4 px-8"
        ),
        "primary_btn_disabled": "bg-slate-200 text-slate-400 cursor-not-allowed shadow-none",
        
        "action_btn": dark_colors["action_btn"],
        
        "secondary_btn": (
            "bg-white/80 backdrop-blur-md border border-slate-200 "
            "text-slate-950 font-black tracking-wide shadow-lg " # Darkest text
            "hover:bg-white hover:border-slate-400 hover:text-blue-700 "
            "transition-all duration-300 hover:scale-105 uppercase text-xs"
        ),
        
        "utility_btn": (
            "bg-cyan-50/80 backdrop-blur-md border border-cyan-300 "
            "text-cyan-900 font-black tracking-wide shadow-sm "
            "hover:border-cyan-500 hover:bg-cyan-100 "
            "transition-all duration-300 hover:scale-105 uppercase text-xs"
        ),
        
        "card_bg": (
            "bg-white/60 backdrop-blur-xl "
            "border border-white/50 shadow-2xl "
            "hover:bg-white/70 transition-all duration-300"
        ),
        
        "highlight_text": "text-blue-800 font-extrabold drop-shadow-sm",
        "card_text": "text-slate-950 font-bold",
        "card_subtext": "text-slate-700 font-semibold",
        "text_primary": "text-slate-950 drop-shadow-sm", 
        "text_secondary": "text-slate-800",
        "text_muted": "text-slate-600",
        
        "gradient_text": "bg-gradient-to-r from-blue-800 via-indigo-700 to-purple-800 bg-clip-text text-transparent",
        
        "input_field": (
            "bg-white/80 backdrop-blur-md border border-slate-300/60 "
            "text-slate-900 placeholder-slate-500 font-bold "
            "focus:bg-white focus:border-slate-900 focus:ring-0 "
            "transition-all duration-300 shadow-inner"
        ),
        
        "nav_bg": "backdrop-blur-md bg-white/50 border-b border-white/20",
    }

    return {
        "dark": dark_colors,
        "light": light_colors,
        "colors": dark_colors, # Default fallback
        **common
    }