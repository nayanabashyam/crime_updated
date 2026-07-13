import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";
import { ShieldCheck, Cpu, AlertTriangle } from "lucide-react";

export default function AuthCallback() {
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const [status, setStatus] = useState("exchanging"); // exchanging, error
  const [errorMsg, setErrorMsg] = useState("");
  const processedRef = useRef(false);

  useEffect(() => {
    if (processedRef.current) return;
    processedRef.current = true;

    const exchangeToken = async () => {
      try {
        const params = new URLSearchParams(window.location.search);
        let sessionId = params.get("session_id");

        if (!sessionId && window.location.hash) {
          const hashParams = new URLSearchParams(window.location.hash.substring(1));
          sessionId = hashParams.get("session_id");
        }

        if (!sessionId) {
          throw new Error("No secure session token returned from identity provider.");
        }

        const res = await api.post("/auth/session", { session_id: sessionId });
        setUser(res.data);
        navigate("/dashboard", { replace: true });
      } catch (err) {
        console.error("Session exchange error", err);
        setStatus("error");
        setErrorMsg(err.response?.data?.error || err.message || "Authentication failed.");
      }
    };

    exchangeToken();
  }, [navigate, setUser]);

  return (
    <div className="min-h-screen bg-background noise-overlay flex items-center justify-center p-6">
      <div className="w-full max-w-md border border-border bg-card p-8 text-center space-y-6">
        {status === "exchanging" ? (
          <>
            <Cpu className="w-12 h-12 text-primary animate-spin mx-auto" />
            <div className="space-y-2">
              <h2 className="font-heading font-black text-xl tracking-tight">EXCHANGING SECURE KEY...</h2>
              <p className="font-mono-data text-xs text-muted-foreground leading-relaxed uppercase">
                Verifying digital identity with Emergent Security Grid. Do not close this tab.
              </p>
            </div>
            <div className="h-1.5 w-32 bg-secondary overflow-hidden mx-auto">
              <div className="h-full bg-primary animate-pulse w-1/2 rounded" />
            </div>
          </>
        ) : (
          <>
            <AlertTriangle className="w-12 h-12 text-destructive mx-auto animate-bounce" />
            <div className="space-y-2">
              <h2 className="font-heading font-black text-xl tracking-tight text-destructive">GRID HANDSHAKE FAILED</h2>
              <p className="font-mono-data text-xs text-muted-foreground uppercase">
                {errorMsg}
              </p>
            </div>
            <button
              onClick={() => navigate("/", { replace: true })}
              className="px-6 py-2 border border-border hover:border-primary text-xs font-mono-data hover:text-primary transition-colors w-full"
            >
              RETURN TO ENTRYPOINT
            </button>
          </>
        )}
      </div>
    </div>
  );
}
