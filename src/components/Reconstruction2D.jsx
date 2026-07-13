import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Pause, ChevronLeft, ChevronRight, RotateCcw, ShieldAlert, Navigation } from "lucide-react";
import { imageUrl } from "../lib/api";

export const Reconstruction2D = ({ caseId, scenario, caseData }) => {
  const sequence = scenario?.sequence || [];
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeFeed, setActiveFeed] = useState("primary");
  const playTimerRef = useRef(null);

  // Reset step index when scenario changes
  useEffect(() => {
    setCurrentStepIdx(0);
    setIsPlaying(false);
  }, [scenario?.id]);

  // Handle Autoplay Loop
  useEffect(() => {
    if (isPlaying) {
      playTimerRef.current = setInterval(() => {
        setCurrentStepIdx((prev) => {
          if (prev >= sequence.length - 1) {
            return 0; // Loop back
          }
          return prev + 1;
        });
      }, 4000);
    } else {
      if (playTimerRef.current) {
        clearInterval(playTimerRef.current);
      }
    }
    return () => {
      if (playTimerRef.current) {
        clearInterval(playTimerRef.current);
      }
    };
  }, [isPlaying, sequence.length]);

  const activeStep = sequence[currentStepIdx] || null;

  const handlePrev = () => {
    setIsPlaying(false);
    setCurrentStepIdx((p) => Math.max(0, p - 1));
  };

  const handleNext = () => {
    setIsPlaying(false);
    setCurrentStepIdx((p) => Math.min(sequence.length - 1, p + 1));
  };

  const handleReset = () => {
    setIsPlaying(false);
    setCurrentStepIdx(0);
  };

  const getActorColor = (type) => {
    switch (type) {
      case "suspect":
        return "#F59E0B"; // amber-500
      case "victim":
        return "#06B6D4"; // cyan-500
      default:
        return "#10B981"; // emerald-500
    }
  };

  const isVideo = activeFeed === "primary"
    ? (caseData?.image_mime?.startsWith("video/") || [".mp4", ".webm", ".mov", ".avi", ".mkv"].some(ext => caseData?.image_ext?.endsWith(ext)))
    : (caseData?.secondary_image_mime?.startsWith("video/") || [".mp4", ".webm", ".mov", ".avi", ".mkv"].some(ext => caseData?.secondary_image_ext?.endsWith(ext)));

  const feedUrl = activeFeed === "primary"
    ? imageUrl(caseId)
    : `/api/cases/${caseId}/secondary-image`;

  return (
    <div className="border border-border bg-card" data-testid="reconstruction-2d">
      <div className="p-4 border-b border-border flex flex-wrap items-center justify-between gap-4 bg-secondary/20">
        <div>
          <p className="font-mono-data text-[9px] text-primary tracking-widest uppercase">SPATIAL SEQUENCE OVERLAY</p>
          <h4 className="font-heading font-black text-sm uppercase mt-0.5">2D Event Path Projection</h4>
        </div>
        
        <div className="flex items-center gap-4">
          {caseData?.secondary_image_ext && (
            <div className="flex items-center gap-1 p-0.5 bg-background border border-border">
              <button
                onClick={() => setActiveFeed("primary")}
                className={`font-mono-data text-[9px] px-2.5 py-1 uppercase tracking-wider font-bold transition-colors ${
                  activeFeed === "primary"
                    ? "bg-primary text-white"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Primary Feed
              </button>
              <button
                onClick={() => setActiveFeed("secondary")}
                className={`font-mono-data text-[9px] px-2.5 py-1 uppercase tracking-wider font-bold transition-colors ${
                  activeFeed === "secondary"
                    ? "bg-primary text-white"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Secondary Feed
              </button>
            </div>
          )}

          {activeStep && (
            <span className="font-mono-data text-[10px] px-2 py-1 bg-secondary border border-border text-primary font-bold">
              STEP {currentStepIdx + 1} OF {sequence.length}
            </span>
          )}
        </div>
      </div>

      {/* Layered Viewport */}
      <div className="relative aspect-video w-full bg-black overflow-hidden border-b border-border select-none">
        {/* Underlay Gridlines */}
        <div className="absolute inset-0 pointer-events-none opacity-10" style={{
          backgroundImage: "linear-gradient(to right, #222 1px, transparent 1px), linear-gradient(to bottom, #222 1px, transparent 1px)",
          backgroundSize: "40px 40px"
        }} />

        {/* Base Photo / Video Underlay */}
        {isVideo ? (
          <video
            src={feedUrl}
            className="w-full h-full object-cover opacity-60"
            autoPlay
            loop
            muted
            playsInline
            key={feedUrl}
          />
        ) : (
          <img
            src={feedUrl}
            alt="Forensic Base Scan"
            className="w-full h-full object-cover opacity-60"
            key={feedUrl}
          />
        )}

        {/* SVG Motion Vectors Overlay */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none">
          <defs>
            <marker
              id="arrow-suspect"
              viewBox="0 0 10 10"
              refX="6"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#F59E0B" />
            </marker>
            <marker
              id="arrow-victim"
              viewBox="0 0 10 10"
              refX="6"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#06B6D4" />
            </marker>
            <marker
              id="arrow-generic"
              viewBox="0 0 10 10"
              refX="6"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#10B981" />
            </marker>
          </defs>

          {/* Draw movement vectors of actors for active step */}
          {activeStep?.actors?.map((actor, idx) => {
            const color = getActorColor(actor.type);
            const markerId = actor.type === "suspect" ? "arrow-suspect" : actor.type === "victim" ? "arrow-victim" : "arrow-generic";
            
            // Map percentages to SVG coordinate system
            const x1 = `${actor.from.x}%`;
            const y1 = `${actor.from.y}%`;
            const x2 = `${actor.to.x}%`;
            const y2 = `${actor.to.y}%`;

            return (
              <g key={`${actor.id}-${idx}`}>
                {/* Glowing underpath */}
                <motion.line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={color}
                  strokeWidth="6"
                  strokeOpacity="0.2"
                  className="blur-xs"
                />
                {/* Primary movement path */}
                <motion.line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={color}
                  strokeWidth="2"
                  strokeDasharray="4,4"
                  markerEnd={`url(#${markerId})`}
                  initial={{ strokeDashoffset: 100 }}
                  animate={{ strokeDashoffset: 0 }}
                  transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
                />
              </g>
            );
          })}
        </svg>

        {/* Interactive Actor Node overlays */}
        {activeStep?.actors?.map((actor, idx) => {
          const color = getActorColor(actor.type);
          
          return (
            <div key={`${actor.id}-${idx}`}>
              {/* Start node */}
              <div
                className="absolute w-2.5 h-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/50"
                style={{
                  left: `${actor.from.x}%`,
                  top: `${actor.from.y}%`,
                  backgroundColor: color,
                  boxShadow: `0 0 8px ${color}`
                }}
              />

              {/* End/Active node with label */}
              <motion.div
                className="absolute flex flex-col items-center -translate-x-1/2 -translate-y-1/2 z-10"
                style={{ left: `${actor.to.x}%`, top: `${actor.to.y}%` }}
                initial={{ left: `${actor.from.x}%`, top: `${actor.from.y}%` }}
                animate={{ left: `${actor.to.x}%`, top: `${actor.to.y}%` }}
                transition={{ duration: isPlaying ? 4 : 0.8, ease: "easeInOut" }}
              >
                {/* Glowing active center */}
                <span
                  className="w-5 h-5 rounded-full flex items-center justify-center border border-white/70"
                  style={{
                    backgroundColor: color,
                    boxShadow: `0 0 15px ${color}`
                  }}
                >
                  <Navigation className="w-2.5 h-2.5 text-black transform rotate-45" />
                </span>

                {/* Actor Info Flag */}
                <div className="mt-1 bg-black/90 border border-border px-2 py-0.5 rounded-none pointer-events-none">
                  <p className="font-mono-data text-[8px] text-white font-bold tracking-wider uppercase leading-none whitespace-nowrap">
                    {actor.label}
                  </p>
                </div>
              </motion.div>
            </div>
          );
        })}

        {/* Narrative Banner over scene photo */}
        {activeStep && (
          <div className="absolute bottom-4 inset-x-4 bg-black/80 border border-border p-4backdrop-blur-sm flex gap-3 items-start justify-between">
            <div className="space-y-1">
              <span className="font-mono-data text-[8px] px-1.5 py-0.5 bg-primary text-primary-foreground font-black tracking-widest uppercase">
                {activeStep.label || "EVENT"}
              </span>
              <p className="text-xs text-foreground/95 leading-relaxed font-medium mt-1">
                {activeStep.description}
              </p>
            </div>
            <div className="shrink-0 text-right">
              <p className="font-mono-data text-[9px] text-muted-foreground">DURATION</p>
              <p className="font-mono-data text-xs text-amber-400 font-bold mt-0.5">{activeStep.duration_hint || "N/A"}</p>
            </div>
          </div>
        )}
      </div>

      {/* Control Strip */}
      <div className="p-4 flex flex-col sm:flex-row items-center gap-4 justify-between bg-secondary/10">
        
        {/* Playback Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleReset}
            disabled={sequence.length === 0}
            className="p-2 border border-border hover:border-muted text-muted-foreground hover:text-foreground transition-colors disabled:opacity-30"
            title="Reset"
            data-testid="playback-reset"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          
          <button
            onClick={handlePrev}
            disabled={currentStepIdx === 0}
            className="p-2 border border-border hover:border-muted text-muted-foreground hover:text-foreground transition-colors disabled:opacity-30"
            data-testid="playback-prev"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            onClick={() => setIsPlaying(!isPlaying)}
            disabled={sequence.length === 0}
            className="px-4 py-2 border border-primary bg-primary/10 text-primary hover:bg-primary/20 transition-colors flex items-center gap-1.5 text-xs font-mono-data font-bold"
            data-testid="playback-play-toggle"
          >
            {isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5" /> PAUSE LOOP
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" /> START LOOP
              </>
            )}
          </button>

          <button
            onClick={handleNext}
            disabled={currentStepIdx === sequence.length - 1}
            className="p-2 border border-border hover:border-muted text-muted-foreground hover:text-foreground transition-colors disabled:opacity-30"
            data-testid="playback-next"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Step dots selector */}
        <div className="flex items-center gap-1.5">
          {sequence.map((_, idx) => (
            <button
              key={idx}
              onClick={() => {
                setIsPlaying(false);
                setCurrentStepIdx(idx);
              }}
              className={`h-2 transition-all ${
                idx === currentStepIdx
                  ? "w-8 bg-primary"
                  : "w-2 bg-secondary border border-border hover:bg-muted"
              }`}
              title={`Step ${idx + 1}`}
              data-testid={`playback-step-${idx}`}
            />
          ))}
        </div>

      </div>
    </div>
  );
};
