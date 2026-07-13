import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { AlertTriangle, MapPin, RefreshCw, Trash2, HelpCircle } from "lucide-react";
import { Header } from "../components/Header";
import { ScenarioCard, ScenarioDetail } from "../components/ScenarioCard";
import { Reconstruction2D } from "../components/Reconstruction2D";
import { CrimeTimeline } from "../components/CrimeTimeline";
import { ForensicScenarioTimeline } from "../components/ForensicScenarioTimeline";
import { api, imageUrl } from "../lib/api";
import { toast } from "sonner";

const ANALYZING_LINES = [
  "> INGESTING SCENE PHOTOGRAPH...",
  "> IDENTIFYING FORENSIC MARKERS...",
  "> MAPPING SPATIAL RELATIONSHIPS...",
  "> GENERATING PREDICTIVE HYPOTHESES...",
  "> RANKING SCENARIOS BY PROBABILITY...",
  "> RECONSTRUCTING EVENT TIMELINE...",
];

const AnalyzingState = ({ caseId }) => {
  const [lineIdx, setLineIdx] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setLineIdx((i) => Math.min(i + 1, ANALYZING_LINES.length - 1)), 6000);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="max-w-3xl mx-auto" data-testid="analyzing-state">
      <div className="relative border border-border overflow-hidden bg-black">
        <img src={imageUrl(caseId)} alt="scene" className="w-full max-h-[420px] object-contain opacity-50" />
        <div className="absolute inset-x-0 h-px bg-primary shadow-[0_0_12px_2px_rgba(59,130,246,0.8)] scanline" />
      </div>
      <div className="border border-t-0 border-border bg-card p-5 font-mono-data text-xs space-y-2">
        {ANALYZING_LINES.slice(0, lineIdx + 1).map((l) => (
          <p key={l} className="text-emerald-400">{l}</p>
        ))}
        <p className="text-muted-foreground">DEEP FORENSIC REASONING IN PROGRESS — TYPICALLY 1-2 MIN<span className="cursor-blink">_</span></p>
      </div>
    </div>
  );
};

export default function CaseView() {
  const { caseId } = useParams();
  const navigate = useNavigate();
  const [caseData, setCaseData] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const pollRef = useRef(null);

  const fetchCase = useCallback(async () => {
    try {
      const res = await api.get(`/cases/${caseId}`);
      setCaseData(res.data);
      return res.data;
    } catch {
      return null;
    }
  }, [caseId]);

  const handleRetry = async () => {
    try {
      toast.info("Re-triggering scene intelligence pipeline...");
      const res = await api.post(`/cases/${caseId}/retry`);
      toast.success("AI vision reasoner restarted.");
      setCaseData(res.data);
    } catch {
      toast.error("Failed to restart analysis.");
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("CONFIRMATION REQUIRED: Are you sure you want to delete this case and all associated models/scenarios permanently?")) {
      return;
    }
    try {
      await api.delete(`/cases/${caseId}`);
      toast.success("Case folder purged successfully.");
      navigate("/dashboard");
    } catch {
      toast.error("Failed to purge case file.");
    }
  };

  useEffect(() => {
    fetchCase();
  }, [fetchCase]);

  const needsPolling =
    caseData?.status === "analyzing" ||
    caseData?.analysis?.scenarios?.some((s) => s.video?.status === "processing");

  useEffect(() => {
    if (!needsPolling) return;
    pollRef.current = setInterval(fetchCase, 5000);
    return () => clearInterval(pollRef.current);
  }, [needsPolling, fetchCase]);

  const analysis = caseData?.analysis;
  const scenarios = useMemo(() => analysis?.scenarios || [], [analysis]);
  const selected = scenarios.find((s) => s.id === selectedId) || scenarios[0];

  return (
    <div className="min-h-screen bg-background noise-overlay">
      <Header backTo="/dashboard" />
      <main className="max-w-7xl mx-auto px-6 lg:px-10 py-10">
        {!caseData ? (
          <p className="font-mono-data text-sm text-muted-foreground text-center py-20">LOADING CASE FILE...</p>
        ) : (
          <>
            <div className="mb-10">
              <p className="font-mono-data text-xs text-primary tracking-widest mb-2">
                CASE FILE · {caseData.case_id.toUpperCase()} · {new Date(caseData.created_at).toLocaleString()}
              </p>
              <h1 className="font-heading font-black text-3xl sm:text-4xl tracking-tight" data-testid="case-title">{caseData.title}</h1>
              {analysis?.scene_type && (
                <p className="font-mono-data text-xs text-amber-400 mt-2">{analysis.scene_type.toUpperCase()}</p>
              )}
            </div>

            {caseData.status === "analyzing" && <AnalyzingState caseId={caseId} />}

            {caseData.status === "failed" && (
              <div className="space-y-6 max-w-2xl animate-fade-in" data-testid="case-failed-state">
                <div className="border border-red-500/40 bg-card p-8">
                  <div className="flex items-start gap-4">
                    <AlertTriangle className="w-6 h-6 text-red-400 shrink-0 mt-0.5" />
                    <div className="space-y-4">
                      <h3 className="font-heading font-black text-sm uppercase tracking-wide text-red-400">
                        Analysis Pipeline Interrupted
                      </h3>
                      
                      <p className="text-muted-foreground text-xs leading-relaxed uppercase font-mono-data">
                        Error Code / Reason: <span className="text-red-400 font-bold">{caseData.error || "Unknown error"}</span>
                      </p>
                      
                      <div className="border-t border-border/40 pt-4 space-y-2">
                        <h4 className="font-heading font-bold text-xs text-foreground uppercase flex items-center gap-1.5">
                          <HelpCircle className="w-3.5 h-3.5 text-primary" /> Why did this happen?
                        </h4>
                        <p className="text-muted-foreground text-xs leading-relaxed uppercase font-mono-data">
                          This code indicates a transient service limit or capacity spike on the Google Gemini model servers. It is temporary and usually clears up quickly. You do not need to re-upload your photograph; click retry to re-submit the existing scan.
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-4 pt-2">
                        <button
                          onClick={handleRetry}
                          className="px-5 py-2.5 bg-primary hover:bg-primary/90 text-white font-mono-data font-bold text-[10px] uppercase tracking-widest rounded-full flex items-center gap-2 transition-all shadow-[0_0_15px_rgba(59,130,246,0.2)]"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          Retry Analysis
                        </button>
                        <button
                          onClick={handleDelete}
                          className="px-5 py-2.5 bg-card hover:bg-red-500/10 text-muted-foreground hover:text-red-400 border border-border hover:border-red-500/30 font-mono-data font-bold text-[10px] uppercase tracking-widest rounded-full flex items-center gap-2 transition-all"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Purge Case File
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {caseData.status === "complete" && analysis && (
              <div className="space-y-12">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Scene Assessment */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className={`${caseData.statement ? "lg:col-span-2" : "lg:col-span-3"} border border-border bg-card p-6`}
                    data-testid="scene-summary"
                  >
                    <p className="font-mono-data text-[10px] text-primary tracking-widest mb-3">SCENE ASSESSMENT</p>
                    <p className="text-base leading-relaxed text-foreground/90 max-w-4xl">{analysis.scene_summary}</p>
                    {analysis.key_evidence?.length > 0 && (
                      <div className="flex flex-wrap gap-3 mt-5">
                        {analysis.key_evidence.map((e) => (
                          <span key={e.id} title={e.significance} className="inline-flex items-center gap-1.5 font-mono-data text-[11px] px-2.5 py-1 border border-border text-muted-foreground hover:border-primary hover:text-primary transition-colors cursor-default">
                            <MapPin className="w-3 h-3" /> {e.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </motion.div>

                  {/* Investigator Statement */}
                  {caseData.statement && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="border border-border bg-secondary/15 p-6 flex flex-col justify-between"
                    >
                      <div className="space-y-4">
                        <div>
                          <p className="font-mono-data text-[10px] text-primary tracking-widest uppercase">INVESTIGATOR CLUES & STATEMENT</p>
                          <h4 className="font-heading font-black text-xs uppercase mt-0.5">Written Witness / Scene Facts</h4>
                        </div>
                        <p className="text-xs leading-relaxed text-muted-foreground font-mono-data whitespace-pre-wrap bg-background/50 p-4 border border-border/40 max-h-[220px] overflow-y-auto">
                          {caseData.statement}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </div>

                <section>
                  <div className="mb-6">
                    <p className="font-mono-data text-[10px] text-primary tracking-widest mb-2">PREDICTIVE SCENARIOS</p>
                    <h2 className="font-heading font-bold text-lg">How it likely happened — {scenarios.length} hypotheses</h2>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {scenarios.map((s, i) => (
                      <ScenarioCard key={s.id} scenario={s} index={i} selected={selected?.id === s.id} onSelect={() => setSelectedId(s.id)} />
                    ))}
                  </div>
                </section>

                {selected && (
                  <div className="space-y-8">
                    <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                      <div className="lg:col-span-2">
                        <Reconstruction2D caseId={caseId} scenario={selected} caseData={caseData} />
                      </div>
                      <div className="space-y-6">
                        <ScenarioDetail scenario={selected} />
                      </div>
                    </section>

                    <section>
                      <ForensicScenarioTimeline caseId={caseId} scenario={selected} onUpdate={fetchCase} />
                    </section>
                  </div>
                )}

                <CrimeTimeline timeline={analysis.timeline} estimatedTimeframe={analysis.estimated_timeframe} />
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
