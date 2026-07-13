import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ShieldCheck, UserPlus, Compass, Eye, Cpu, Terminal, ChevronLeft } from "lucide-react";

export default function Landing() {
  const { bypassLogin, user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && user) {
      navigate("/dashboard");
    }
  }, [user, loading, navigate]);

  return (
    <div className="min-h-screen bg-background text-foreground relative flex flex-col justify-between noise-overlay select-none">
      
      {/* Background Stark Hero Image with heavy overlay */}
      <div 
        className="absolute inset-0 bg-cover bg-center mix-blend-luminosity opacity-20 pointer-events-none"
        style={{
          backgroundImage: `url("https://images.unsplash.com/photo-1600877326636-c434f8f3e872?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1OTN8MHwxfHNlYXJjaHwyfHxkZXRlY3RpdmUlMjBlbXB0eSUyMHJvb20lMjBzaGFkb3dzfGVufDB8fHx8MTc4Mzc5MzY3Nnww&ixlib=rb-4.1.0&q=85")`
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-background/90 pointer-events-none" />

      {/* Header */}
      <header className="relative z-10 px-8 py-6 border-b border-border/40 flex items-center justify-between bg-card/45 backdrop-blur-xs">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1.5 text-xs font-mono-data text-muted-foreground hover:text-primary transition-colors border border-border hover:border-primary/30 px-3 py-1.5"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          GO BACK
        </button>
        <div className="font-mono-data text-[10px] text-muted-foreground tracking-widest uppercase hidden sm:block">
          SECURE SECTOR ACCESS // V2.6
        </div>
      </header>

      {/* Main Content Hero */}
      <main className="relative z-10 max-w-4xl mx-auto px-6 py-20 text-center flex-1 flex flex-col justify-center items-center">
        
        {/* Warning Badge */}
        <div className="inline-flex items-center gap-1.5 border border-amber-500/30 text-amber-400 bg-amber-500/5 px-3 py-1 text-[9px] font-mono-data font-bold uppercase tracking-widest mb-8">
          <ShieldCheck className="w-3.5 h-3.5" /> AUTHORIZED PERSONNEL ONLY
        </div>

        {/* Headings */}
        <h1 className="font-heading font-black text-4xl sm:text-6xl tracking-tight leading-none uppercase max-w-3xl">
          Predictive Crime Scene <span className="text-primary block sm:inline">Intelligence</span>
        </h1>
        
        <p className="mt-6 text-sm sm:text-base text-muted-foreground max-w-2xl leading-relaxed uppercase font-mono-data">
          Advanced forensic vision model. Reconstruct assailant pathways, map struggle vectors, and compile dynamic scenario animations directly from scene photography.
        </p>

        {/* Action Buttons - Pill shaped with custom glow */}
        <div className="mt-12 flex flex-col sm:flex-row items-center gap-4 justify-center">
          <button
            onClick={() => navigate("/login")}
            className="px-8 py-4 rounded-full bg-primary text-white font-mono-data font-bold text-xs uppercase tracking-widest hover:bg-primary/90 transition-all border border-primary/50 shadow-[0_0_20px_rgba(59,130,246,0.3)] hover:shadow-[0_0_30px_rgba(59,130,246,0.55)] transform hover:scale-102 flex items-center gap-3 active:scale-98"
            data-testid="login-credentials-btn"
          >
            <ShieldCheck className="w-4 h-4 text-white" />
            LOGIN
          </button>

          <button
            onClick={() => navigate("/login", { state: { isSignUp: true } })}
            className="px-8 py-4 rounded-full bg-card/60 text-muted-foreground font-mono-data font-bold text-xs uppercase tracking-widest hover:bg-card/90 hover:text-foreground transition-all border border-border/60 hover:border-amber-500/50 shadow-sm hover:shadow-[0_0_15px_rgba(245,158,11,0.15)] transform hover:scale-102 flex items-center gap-3 active:scale-98"
            data-testid="signup-btn"
          >
            <UserPlus className="w-4 h-4 text-primary" />
            SIGN UP
          </button>
        </div>

        {/* Minimal Feature highlights */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-3xl mt-24 border-t border-border/40 pt-12 text-left">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Cpu className="w-4 h-4 text-primary" />
              <h4 className="font-heading font-bold text-xs uppercase tracking-wider">Vision Reasoner</h4>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Analyzes CCTV lines, shadows, and impact debris to plot crime scenarios chronologically.
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Compass className="w-4 h-4 text-primary" />
              <h4 className="font-heading font-bold text-xs uppercase tracking-wider">2D Path Projections</h4>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Interactive overlays map multi-actor movement coordinates onto original photographs.
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4 text-primary" />
              <h4 className="font-heading font-bold text-xs uppercase tracking-wider">CCTV Render Feed</h4>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Generates photorealistic continuously rendered CCTV reenactments with real people.
            </p>
          </div>
        </div>

      </main>

      {/* Footer */}
      <footer className="relative z-10 px-8 py-6 border-t border-border/40 flex flex-col sm:flex-row items-center justify-between bg-card/10 backdrop-blur-xs gap-4 text-center sm:text-left">
        <p className="font-mono-data text-[9px] text-muted-foreground uppercase leading-none">
          SYSTEM CLASSIFICATION: CONSOLE LAYER DEEP-DIAGNOSTIC
        </p>
        <p className="font-mono-data text-[9px] text-muted-foreground uppercase leading-none">
          © {new Date().getFullYear()} VANTAGE INTEL SYSTEMS INC.
        </p>
      </footer>

    </div>
  );
}
