import { useTheme } from '../context/ThemeContext';

export default function BackgroundWrapper({ children, className = "" }) {
    const theme = useTheme();

    return (
        <div className={`min-h-screen ${theme.colors.page_background} text-white overflow-hidden relative ${className}`}>
            {/* Beautiful Travel Background Image */}
            <div
                className="absolute inset-0 bg-cover bg-center bg-no-repeat bg-fixed"
                style={{ backgroundImage: theme.colors.page_background_image || 'url(/travel-bg.png)' }}
            >
                {/* Dark Overlay for readability */}
                <div className={`absolute inset-0 ${theme.colors.page_background_overlay}`}></div>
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

            {/* Content */}
            <div className="relative z-10">
                {children}
            </div>
        </div>
    );
}
