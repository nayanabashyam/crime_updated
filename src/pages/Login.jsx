import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ShieldCheck, Terminal, Cpu, Lock, Mail, User, ArrowRight, AlertCircle, Eye, EyeOff, ChevronLeft } from "lucide-react";
import { toast } from "sonner";

export default function Login() {
  const { loginWithCredentials, bypassLogin, user, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [isSignUp, setIsSignUp] = useState(location.state?.isSignUp || false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      navigate("/dashboard");
    }
  }, [user, loading, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAuthError("");
    
    if (!email || !password) {
      setAuthError("Please supply both a valid email and a password.");
      return;
    }

    if (isSignUp && !name) {
      setAuthError("Operational name is required for registration.");
      return;
    }

    try {
      setSubmitting(true);
      const res = await loginWithCredentials(email, password, isSignUp ? name : "");
      if (res && res.success) {
        toast.success(isSignUp ? "Operational account registered!" : "Secure gateway established.");
        navigate("/dashboard");
      } else {
        setAuthError(res?.error || "Invalid operational credentials.");
        toast.error(res?.error || "Authentication failed.");
      }
    } catch (err) {
      setAuthError("Network communication error.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickFill = (type) => {
    if (type === "agent") {
      setEmail("agent.vantage@csi.gov");
      setPassword("vantage-secure-2026");
      setName("Agent Vantage");
      setIsSignUp(false);
    } else if (type === "guest") {
      setEmail("guest.forensics@csi.gov");
      setPassword("guest-pass-99");
      setName("Guest Investigator");
      setIsSignUp(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground relative flex flex-col justify-between noise-overlay select-none">
      {/* Background Stark Hero Image with heavy overlay */}
      <div 
        className="absolute inset-0 bg-cover bg-center mix-blend-luminosity opacity-15 pointer-events-none"
        style={{
          backgroundImage: `url("https://images.unsplash.com/photo-1600877326636-c434f8f3e872?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1OTN8MHwxfHNlYXJjaHwyfHxkZXRlY3RpdmUlMjBlbXB0eSUyMHJvb20lMjBzaGFkb3dzfGVufDB8fHx8MTc4Mzc5MzY3Nnww&ixlib=rb-4.1.0&q=85")`
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/85 to-background/90 pointer-events-none" />

      {/* Header */}
      <header className="relative z-10 px-8 py-6 border-b border-border/40 flex items-center justify-between bg-card/45 backdrop-blur-xs">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1.5 text-xs font-mono-data text-muted-foreground hover:text-primary transition-colors border border-border hover:border-primary/30 px-3 py-1.5"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          GO BACK
        </button>
        <div className="font-mono-data text-[10px] text-muted-foreground tracking-widest uppercase">
          SECURE CREDENTIAL ENTRY
        </div>
      </header>

      {/* Main Content Form */}
      <main className="relative z-10 w-full max-w-md mx-auto px-6 py-12 flex-1 flex flex-col justify-center">
        
        {/* Warning Badge */}
        <div className="flex items-center justify-center mb-6">
          <div className="inline-flex items-center gap-1.5 border border-amber-500/30 text-amber-400 bg-amber-500/5 px-3 py-1 text-[9px] font-mono-data font-bold uppercase tracking-widest">
            <ShieldCheck className="w-3.5 h-3.5" /> SECURE GATEWAY ENCRYPTED
          </div>
        </div>

        {/* Form Container Card */}
        <div className="bg-card/75 border border-border/60 rounded-2xl p-8 backdrop-blur-md shadow-[0_0_30px_rgba(59,130,246,0.1)] hover:shadow-[0_0_40px_rgba(59,130,246,0.15)] transition-all">
          <div className="mb-6 text-center">
            <h2 className="font-heading font-black text-xl uppercase tracking-tight text-foreground">
              {isSignUp ? "Operational Registration" : "Terminal Login"}
            </h2>
            <p className="font-mono-data text-[11px] text-muted-foreground mt-1 uppercase tracking-wider">
              {isSignUp ? "Create a secure workspace identity" : "Verify intelligence clearance level"}
            </p>
          </div>

          {authError && (
            <div className="mb-5 p-3 rounded-lg bg-destructive/10 border border-destructive/30 flex items-start gap-2.5 text-xs text-destructive font-mono-data">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignUp && (
              <div className="space-y-1.5">
                <label className="block text-[10px] font-mono-data font-bold uppercase tracking-wider text-muted-foreground">
                  Investigator Name
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Det. Sarah Connor"
                    className="w-full pl-10 pr-4 py-2.5 bg-background/50 border border-border/60 rounded-xl font-sans text-xs focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-foreground placeholder:text-muted-foreground/50 transition-all"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="block text-[10px] font-mono-data font-bold uppercase tracking-wider text-muted-foreground">
                Operational Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="agent@vantage-csi.gov"
                  className="w-full pl-10 pr-4 py-2.5 bg-background/50 border border-border/60 rounded-xl font-sans text-xs focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-foreground placeholder:text-muted-foreground/50 transition-all"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[10px] font-mono-data font-bold uppercase tracking-wider text-muted-foreground">
                Workspace Passkey
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••••••"
                  className="w-full pl-10 pr-10 py-2.5 bg-background/50 border border-border/60 rounded-xl font-sans text-xs focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-foreground placeholder:text-muted-foreground/50 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-2 py-3 rounded-xl bg-primary text-white font-mono-data font-bold text-xs uppercase tracking-widest hover:bg-primary/90 transition-all border border-primary/50 shadow-[0_0_15px_rgba(59,130,246,0.25)] hover:shadow-[0_0_25px_rgba(59,130,246,0.4)] disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <Cpu className="w-4 h-4 animate-spin" />
                  AUTHENTICATING...
                </>
              ) : (
                <>
                  {isSignUp ? "INITIALIZE IDENTITY" : "DECRYPT INTERFACE"}
                  <ArrowRight className="w-4 h-4 text-white" />
                </>
              )}
            </button>
          </form>

          {/* Form Switcher */}
          <div className="mt-6 pt-5 border-t border-border/30 text-center">
            <button
              type="button"
              onClick={() => {
                setIsSignUp(!isSignUp);
                setAuthError("");
              }}
              className="font-mono-data text-[10px] text-muted-foreground hover:text-primary transition-colors uppercase tracking-wider"
            >
              {isSignUp
                ? "Already registered? Sign in to existing interface"
                : "No operational identity? Register workspace"}
            </button>
          </div>

          {/* Quick Credential Injectors */}
          <div className="mt-5 space-y-2">
            <div className="text-center">
              <span className="font-mono-data text-[9px] text-muted-foreground/60 uppercase tracking-widest">
                PRE-CONFIGURED ACCESS KEY CODES
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleQuickFill("agent")}
                className="py-2 px-3 bg-background/40 hover:bg-background border border-border/40 hover:border-primary/50 rounded-lg text-left transition-all group"
              >
                <div className="font-mono-data text-[9px] text-primary font-bold tracking-wider group-hover:text-primary-foreground">
                  PRIMARY AGENT
                </div>
                <div className="font-sans text-[10px] text-muted-foreground/80 overflow-hidden text-ellipsis whitespace-nowrap">
                  agent.vantage@csi.gov
                </div>
              </button>
              <button
                type="button"
                onClick={() => handleQuickFill("guest")}
                className="py-2 px-3 bg-background/40 hover:bg-background border border-border/40 hover:border-amber-500/50 rounded-lg text-left transition-all group"
              >
                <div className="font-mono-data text-[9px] text-amber-500 font-bold tracking-wider group-hover:text-amber-400">
                  GUEST ANALYST
                </div>
                <div className="font-sans text-[10px] text-muted-foreground/80 overflow-hidden text-ellipsis whitespace-nowrap">
                  guest.forensics@csi.gov
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Demo Warning / Disclaimer */}
        <div className="mt-6 text-center">
          <button
            onClick={bypassLogin}
            className="font-mono-data text-[9px] text-muted-foreground/75 hover:text-amber-500 transition-colors uppercase tracking-widest underline decoration-dotted underline-offset-4"
          >
            Direct Sandbox Override (Bypass Credentials Entry)
          </button>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 px-8 py-6 border-t border-border/40 flex flex-col sm:flex-row items-center justify-between text-[10px] font-mono-data text-muted-foreground tracking-wider uppercase gap-4 bg-card/10 backdrop-blur-xs">
        <div>FEDERAL DEPT OF FORENSIC VISION AND LOGISTICS</div>
        <div>AUTHORIZED AGENT ACCESS CHANNEL ONLY</div>
      </footer>
    </div>
  );
}
