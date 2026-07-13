import { useEffect, useRef, useState } from "react";
import { Film, Play, Pause, User, Eye, Clock, Sparkles, Cpu, Layers, Download, Video, AlertTriangle, ChevronRight, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { api, videoSrc } from "../lib/api";
import { motion, AnimatePresence } from "framer-motion";

const RECON_MODES = [
  {
    id: "vector",
    name: "Vector HUD Track",
    description: "Futuristic glowing wireframe paths and spatial collision vectors overlaid on original scene photography.",
    icon: Cpu,
    color: "text-emerald-400 border-emerald-500/30",
    badge: "PRECISION SPATIAL"
  },
  {
    id: "photorealistic",
    name: "Photorealistic AI Feed",
    description: "Grainy CCTV-style re-enactment generating high-fidelity cinematic keyframes with real human actors.",
    icon: Sparkles,
    color: "text-amber-400 border-amber-500/30",
    badge: "CINEMATIC HUMAN"
  }
];

export const ForensicScenarioTimeline = ({ caseId, scenario, onUpdate }) => {
  const sequence = scenario?.sequence || [];
  const video = scenario?.video;
  const videoRef = useRef(null);
  
  const [activeStep, setActiveStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [selectedMode, setSelectedMode] = useState(video?.mode || "photorealistic");
  const [generating, setGenerating] = useState(false);

  // Synchronize active mode with video state when available
  useEffect(() => {
    if (video?.mode) {
      setSelectedMode(video.mode);
    }
  }, [video?.mode]);

  // Handle tracking the current active step during video playback
  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    const time = videoRef.current.currentTime;
    setCurrentTime(time);

    const isPhoto = video?.mode === "photorealistic";
    if (isPhoto) {
      // Photorealistic: each step is exactly 4 seconds
      const stepIdx = Math.min(Math.floor(time / 4), sequence.length - 1);
      if (stepIdx >= 0 && stepIdx !== activeStep) {
        setActiveStep(stepIdx);
      }
    } else {
      // Vector HUD: Staging (0-1s), Complete (5-6s), Animation (1-5s) split across sequence
      if (time < 1) {
        setActiveStep(0);
      } else if (time >= 5) {
        setActiveStep(sequence.length - 1);
      } else {
        const animTime = time - 1; // 4s total animation phase
        const stepIdx = Math.min(Math.floor(animTime / (4 / sequence.length)), sequence.length - 1);
        if (stepIdx >= 0 && stepIdx !== activeStep) {
          setActiveStep(stepIdx);
        }
      }
    }
  };

  // Seek video player to a specific scenario step
  const seekToStep = (index) => {
    if (!videoRef.current || video?.status !== "complete") return;
    
    const isPhoto = video?.mode === "photorealistic";
    let targetTime = 0;
    
    if (isPhoto) {
      targetTime = index * 4 + 0.1;
    } else {
      targetTime = 1 + index * (4 / sequence.length) + 0.1;
    }

    videoRef.current.currentTime = targetTime;
    setCurrentTime(targetTime);
    setActiveStep(index);
    
    if (!isPlaying) {
      videoRef.current.play().catch(() => {});
      setIsPlaying(true);
    }
  };

  const handlePlayPause = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play().catch(() => {});
      setIsPlaying(true);
    }
  };

  const startGeneration = async (mode) => {
    try {
      setGenerating(true);
      await api.post(`/cases/${caseId}/scenarios/${scenario.id}/video`, { mode });
      toast.success(`Successfully queued ${mode === "photorealistic" ? "Photorealistic AI Feed" : "Vector HUD Track"} reconstruction!`);
      onUpdate?.();
    } catch (e) {
      toast.error(e.response?.data?.detail || "Failed to trigger video generation");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="border border-border bg-card overflow-hidden" data-testid="forensic-timeline-recon">
      <div className="px-6 py-5 border-b border-border flex flex-col md:flex-row md:items-center justify-between gap-4 bg-muted/20">
        <div>
          <div className="flex items-center gap-2">
            <Video className="w-4 h-4 text-primary animate-pulse" />
            <p className="font-mono-data text-[10px] text-primary tracking-widest uppercase">DYNAMIC INCIDENT WORKBENCH</p>
          </div>
          <h3 className="font-heading font-bold text-lg mt-1">Forensic Reconstruction & Event Timeline</h3>
          <p className="text-xs text-muted-foreground mt-0.5">Chronologically map suspect behaviors, victim struggle vectors, and critical scene locations.</p>
        </div>
        
        {/* Render Mode Switcher when complete */}
        {video?.status === "complete" && (
          <div className="flex gap-2">
            {RECON_MODES.map((m) => {
              const active = video.mode === m.id;
              return (
                <button
                  key={m.id}
                  onClick={() => {
                    if (video.mode !== m.id) {
                      startGeneration(m.id);
                    }
                  }}
                  disabled={video.status === "processing"}
                  className={`px-3 py-1.5 text-xs font-mono-data border transition-all flex items-center gap-1.5 ${
                    active 
                      ? "border-primary text-primary bg-primary/10 font-bold" 
                      : "border-border text-muted-foreground hover:text-foreground hover:border-muted"
                  }`}
                >
                  <m.icon className="w-3.5 h-3.5" />
                  {m.id === "photorealistic" ? "PHOTOREAL FEED" : "VECTOR HUD"}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-border">
        
        {/* Left Side: Video Player Screen */}
        <div className="lg:col-span-7 p-6 flex flex-col justify-between bg-black/40">
          <div>
            <p className="font-mono-data text-[9px] text-muted-foreground tracking-widest uppercase mb-3">RECONSTRUCTION VIEWPORT</p>
            
            <div className="relative aspect-video border border-border/80 bg-black overflow-hidden group">
              
              {/* CCTV Corner Markings */}
              <div className="absolute top-4 left-4 w-3.5 h-3.5 border-t border-l border-red-500/80 z-10" />
              <div className="absolute top-4 right-4 w-3.5 h-3.5 border-t border-r border-red-500/80 z-10" />
              <div className="absolute bottom-4 left-4 w-3.5 h-3.5 border-b border-l border-red-500/80 z-10" />
              <div className="absolute bottom-4 right-4 w-3.5 h-3.5 border-b border-r border-red-500/80 z-10" />

              {video?.status === "complete" && video.url ? (
                <>
                  <video
                    ref={videoRef}
                    src={videoSrc(video.url)}
                    onTimeUpdate={handleTimeUpdate}
                    onEnded={() => setIsPlaying(false)}
                    className="w-full h-full object-cover"
                    playsInline
                  />
                  
                  {/* CCTV Telemetry Overlay */}
                  <div className="absolute top-4 inset-x-6 flex justify-between font-mono-data text-[10px] text-red-500/90 pointer-events-none drop-shadow-md">
                    <div className="flex items-center gap-1.5">
                      <span className={`w-2 h-2 rounded-full bg-red-500 ${isPlaying ? 'animate-pulse' : 'opacity-40'}`} />
                      <span>REC [AI RE-ENACTMENT]</span>
                    </div>
                    <div>MODE: {video.mode?.toUpperCase() || "VECTOR"}</div>
                  </div>

                  <div className="absolute bottom-4 inset-x-6 flex justify-between font-mono-data text-[10px] text-white/80 pointer-events-none drop-shadow-md bg-black/30 p-2 rounded">
                    <div>EVENT: Step {activeStep + 1}/{sequence.length} - {sequence[activeStep]?.label?.toUpperCase()}</div>
                    <div>{currentTime.toFixed(2)}s</div>
                  </div>

                  {/* Playback Controls on Hover */}
                  <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                    <button 
                      onClick={handlePlayPause}
                      className="pointer-events-auto w-12 h-12 rounded-full bg-black/70 border border-white/20 text-white flex items-center justify-center hover:bg-black/90 hover:scale-105 transition-transform"
                    >
                      {isPlaying ? <Pause className="w-5 h-5 ml-0" /> : <Play className="w-5 h-5 ml-0.5" />}
                    </button>
                  </div>
                </>
              ) : video?.status === "processing" ? (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center space-y-4">
                  <Cpu className="w-10 h-10 text-primary animate-spin" />
                  <div>
                    <h4 className="font-heading font-bold text-sm text-foreground">Rendering Forensic Stream...</h4>
                    <p className="text-xs text-muted-foreground max-w-sm mt-1">Staging actors and running lighting simulation. ETA 1-2 minutes.</p>
                  </div>
                  {video.progress && (
                    <div className="w-full max-w-xs space-y-1">
                      <div className="h-1 bg-border rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-primary transition-all duration-500" 
                          style={{ width: `${(video.progress.current_step / video.progress.total_steps) * 100}%` }}
                        />
                      </div>
                      <p className="font-mono-data text-[9px] text-amber-400 uppercase tracking-wider">{video.progress.label}</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-muted/10">
                  <Film className="w-10 h-10 text-muted-foreground/50 mb-3" />
                  <h4 className="font-heading font-bold text-sm text-foreground">No Video Reconstruction Rendered</h4>
                  <p className="text-xs text-muted-foreground max-w-xs mt-1 mb-5">Predict and render the full sequence leading to the crime scene as a high-fidelity continuous feed.</p>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-md">
                    {RECON_MODES.map((mode) => (
                      <button
                        key={mode.id}
                        onClick={() => startGeneration(mode.id)}
                        disabled={generating}
                        className={`p-3.5 border text-left hover:border-primary hover:bg-primary/5 transition-all flex flex-col ${selectedMode === mode.id ? 'border-primary bg-primary/5' : 'border-border'}`}
                      >
                        <div className="flex items-center gap-1.5">
                          <mode.icon className="w-4 h-4 text-primary" />
                          <span className="font-heading font-bold text-xs">{mode.name}</span>
                        </div>
                        <p className="text-[10px] text-muted-foreground mt-1.5 leading-relaxed flex-1">{mode.description}</p>
                        <span className="inline-block self-start font-mono-data text-[8px] bg-muted text-muted-foreground px-1.5 py-0.5 mt-2 rounded">
                          {mode.badge}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {video?.status === "complete" && (
            <div className="flex items-center justify-between mt-4">
              <button
                onClick={handlePlayPause}
                className="inline-flex items-center gap-1.5 text-xs font-mono-data border border-border px-3 py-1.5 hover:text-primary hover:border-primary transition-colors"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {isPlaying ? "PAUSE FEED" : "PLAY RECONSTRUCTION"}
              </button>

              <a
                href={videoSrc(video.url)}
                download={`forensic_reconstruction_${scenario.id}.mp4`}
                className="inline-flex items-center gap-1.5 text-xs font-mono-data hover:text-primary transition-colors"
              >
                <Download className="w-3.5 h-3.5" /> DOWNLOAD MP4
              </a>
            </div>
          )}
        </div>

        {/* Right Side: Chronological Narrative Timeline */}
        <div className="lg:col-span-5 p-6 flex flex-col justify-between bg-muted/5">
          <div>
            <p className="font-mono-data text-[9px] text-muted-foreground tracking-widest uppercase mb-4">CHRONOLOGICAL EVENT NARRATIVE</p>
            
            <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
              {sequence.map((step, idx) => {
                const active = activeStep === idx;
                return (
                  <div
                    key={step.step || idx}
                    onClick={() => seekToStep(idx)}
                    className={`p-4 border transition-all cursor-pointer relative group ${
                      active 
                        ? "border-primary/80 bg-primary/10 shadow-[0_0_12px_rgba(59,130,246,0.15)]" 
                        : "border-border bg-card/60 hover:border-primary/30 hover:bg-card"
                    }`}
                  >
                    {/* Active Side Highlighter */}
                    {active && (
                      <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary" />
                    )}

                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className={`font-mono-data text-[10px] px-1.5 py-0.5 font-bold rounded ${active ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
                          STEP 0{idx + 1}
                        </span>
                        <h4 className={`font-heading font-black text-sm ${active ? 'text-primary' : 'text-foreground'}`}>
                          {step.label}
                        </h4>
                      </div>
                      <span className="font-mono-data text-[9px] text-muted-foreground shrink-0 uppercase">
                        {step.duration_hint || "T+0s"}
                      </span>
                    </div>

                    <p className={`text-xs mt-2 leading-relaxed ${active ? 'text-foreground/95 font-medium' : 'text-muted-foreground'}`}>
                      {step.description}
                    </p>

                    {/* Actors Involved */}
                    {step.actors?.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-3 pt-2.5 border-t border-border/40">
                        {step.actors.map((act) => {
                          const col = act.type === "suspect" ? "text-amber-400 bg-amber-400/10 border-amber-400/20" : "text-cyan-400 bg-cyan-400/10 border-cyan-400/20";
                          return (
                            <span 
                              key={act.id} 
                              className={`inline-flex items-center gap-1 font-mono-data text-[8.5px] px-1.5 py-0.5 border rounded ${col}`}
                            >
                              <User className="w-2.5 h-2.5" />
                              {act.label}
                            </span>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="border-t border-border mt-4 pt-4 flex items-center gap-2 text-muted-foreground">
            <Clock className="w-4 h-4 text-primary shrink-0" />
            <p className="text-[11px] leading-snug">
              Click any event card above to synch the viewport. Highly responsive predictive narrative is fully compiled based on CCTV shadows and spatial analysis.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};
