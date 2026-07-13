import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { 
  FileText, 
  Image as ImageIcon, 
  Video as VideoIcon, 
  CheckCircle2, 
  AlertTriangle, 
  Cpu, 
  Search, 
  Filter, 
  Eye, 
  Calendar, 
  Layers, 
  Play,
  Maximize2,
  ExternalLink,
  Tag,
  Clock,
  Fingerprint
} from "lucide-react";
import { imageUrl } from "../lib/api";
import { motion, AnimatePresence } from "framer-motion";

export function EvidenceDashboard({ cases, onRetry }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState("all"); // all, image, video, statement
  const [selectedStatus, setSelectedStatus] = useState("all"); // all, complete, analyzing, failed
  const [activePreview, setActivePreview] = useState(null); // { type, url, title, caseId, metadata }

  // Flatten cases into individual pieces of evidence (Primary media, Secondary media, and Statements)
  const evidenceItems = useMemo(() => {
    const items = [];
    cases.forEach((c) => {
      // 1. Primary Evidence
      const isPrimaryVideo = c.image_mime?.startsWith("video/") || 
                             [".mp4", ".webm", ".mov", ".avi", ".mkv"].some(ext => c.image_ext?.endsWith(ext));
      items.push({
        id: `${c.case_id}-primary`,
        caseId: c.case_id,
        caseTitle: c.title,
        evidenceType: isPrimaryVideo ? "video" : "image",
        role: "Primary Base Scan",
        mimeType: c.image_mime,
        url: imageUrl(c.case_id),
        status: c.status,
        createdAt: c.created_at,
        fileName: `base_scan${c.image_ext || ".jpg"}`,
        analysis: c.analysis
      });

      // 2. Secondary Evidence (Optional)
      if (c.secondary_image_ext) {
        const isSecondaryVideo = c.secondary_image_mime?.startsWith("video/") || 
                                 [".mp4", ".webm", ".mov", ".avi", ".mkv"].some(ext => c.secondary_image_ext?.endsWith(ext));
        items.push({
          id: `${c.case_id}-secondary`,
          caseId: c.case_id,
          caseTitle: c.title,
          evidenceType: isSecondaryVideo ? "video" : "image",
          role: "Secondary Feed Scan",
          mimeType: c.secondary_image_mime,
          url: `/api/cases/${c.case_id}/secondary-image`,
          status: c.status,
          createdAt: c.created_at,
          fileName: `secondary_feed${c.secondary_image_ext}`,
          analysis: c.analysis
        });
      }

      // 3. Witness Statement (Optional)
      if (c.statement && c.statement.trim()) {
        items.push({
          id: `${c.case_id}-statement`,
          caseId: c.case_id,
          caseTitle: c.title,
          evidenceType: "statement",
          role: "Investigator / Witness Testimony",
          content: c.statement,
          status: c.status,
          createdAt: c.created_at,
          fileName: `investigator_testimony.txt`,
          analysis: c.analysis
        });
      }
    });

    // Sort items chronologically (latest first)
    return items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [cases]);

  // Filters & Search
  const filteredItems = useMemo(() => {
    return evidenceItems.filter((item) => {
      const matchesSearch = 
        item.caseTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.caseId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.content && item.content.toLowerCase().includes(searchQuery.toLowerCase())) ||
        item.role.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesType = 
        selectedType === "all" || 
        item.evidenceType === selectedType;

      const matchesStatus = 
        selectedStatus === "all" || 
        item.status === selectedStatus;

      return matchesSearch && matchesType && matchesStatus;
    });
  }, [evidenceItems, searchQuery, selectedType, selectedStatus]);

  // Statistics
  const stats = useMemo(() => {
    const total = evidenceItems.length;
    const images = evidenceItems.filter(i => i.evidenceType === "image").length;
    const videos = evidenceItems.filter(i => i.evidenceType === "video").length;
    const statements = evidenceItems.filter(i => i.evidenceType === "statement").length;
    
    const analyzing = cases.filter(c => c.status === "analyzing").length;
    const complete = cases.filter(c => c.status === "complete").length;
    const failed = cases.filter(c => c.status === "failed").length;

    return { total, images, videos, statements, analyzing, complete, failed };
  }, [evidenceItems, cases]);

  return (
    <div className="space-y-6">
      {/* Evidence Stats Dashboard Header */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-card border border-border/80 p-3.5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="font-mono-data text-[9px] uppercase tracking-wider">Total Evidence Units</span>
            <Layers className="w-3.5 h-3.5 text-primary" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="font-heading font-black text-xl">{stats.total}</span>
            <span className="font-mono-data text-[9px] text-muted-foreground">files</span>
          </div>
        </div>

        <div className="bg-card border border-border/80 p-3.5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="font-mono-data text-[9px] uppercase tracking-wider">Images / Scans</span>
            <ImageIcon className="w-3.5 h-3.5 text-blue-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="font-heading font-black text-xl">{stats.images}</span>
            <span className="font-mono-data text-[9px] text-muted-foreground">photos</span>
          </div>
        </div>

        <div className="bg-card border border-border/80 p-3.5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="font-mono-data text-[9px] uppercase tracking-wider">Video Footage Clips</span>
            <VideoIcon className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="font-heading font-black text-xl">{stats.videos}</span>
            <span className="font-mono-data text-[9px] text-muted-foreground">clips</span>
          </div>
        </div>

        <div className="bg-card border border-border/80 p-3.5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="font-mono-data text-[9px] uppercase tracking-wider">Written Statements</span>
            <FileText className="w-3.5 h-3.5 text-violet-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="font-heading font-black text-xl">{stats.statements}</span>
            <span className="font-mono-data text-[9px] text-muted-foreground">records</span>
          </div>
        </div>
      </div>

      {/* Filter and Control Bar */}
      <div className="bg-card border border-border p-4 space-y-4 md:space-y-0 md:flex md:items-center md:justify-between gap-4">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/70" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search files, statement text, cases..."
            className="w-full bg-secondary/30 border border-border pl-9 pr-4 py-2.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary placeholder:text-muted-foreground/60 font-mono-data"
          />
        </div>

        {/* Filter Selection Grid */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Evidence Type Filter */}
          <div className="flex items-center gap-1 bg-background border border-border p-0.5">
            {[
              { id: "all", label: "ALL" },
              { id: "image", label: "IMAGES" },
              { id: "video", label: "VIDEOS" },
              { id: "statement", label: "TEXTS" }
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setSelectedType(t.id)}
                className={`font-mono-data text-[9px] px-2.5 py-1.5 font-bold uppercase transition-colors ${
                  selectedType === t.id
                    ? "bg-primary text-white"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Analysis Status Filter */}
          <div className="flex items-center gap-1 bg-background border border-border p-0.5">
            {[
              { id: "all", label: "ALL STATUS" },
              { id: "complete", label: "COMPLETE" },
              { id: "analyzing", label: "ANALYZING" },
              { id: "failed", label: "FAILED" }
            ].map((s) => (
              <button
                key={s.id}
                onClick={() => setSelectedStatus(s.id)}
                className={`font-mono-data text-[9px] px-2.5 py-1.5 font-bold uppercase transition-colors ${
                  selectedStatus === s.id
                    ? "bg-secondary text-primary border-b-2 border-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Evidence Interactive Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <AnimatePresence mode="popLayout">
          {filteredItems.map((item) => {
            const isAnalyzing = item.status === "analyzing";
            const isFailed = item.status === "failed";
            const isComplete = item.status === "complete";

            return (
              <motion.div
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                key={item.id}
                className="bg-card border border-border/80 group hover:border-primary/50 transition-all flex flex-col justify-between relative overflow-hidden"
              >
                {/* Visual Preview / Representation Header */}
                <div className="relative aspect-video w-full bg-black/60 overflow-hidden border-b border-border/50">
                  {/* Status Overlay Badge */}
                  <div className="absolute top-2.5 right-2.5 z-10">
                    {isAnalyzing && (
                      <span className="font-mono-data text-[8px] bg-amber-500/25 border border-amber-500/50 text-amber-400 font-bold px-2 py-0.5 flex items-center gap-1 rounded-sm animate-pulse">
                        <Cpu className="w-2.5 h-2.5 animate-spin" /> ANALYZING
                      </span>
                    )}
                    {isFailed && (
                      <span className="font-mono-data text-[8px] bg-red-500/25 border border-red-500/50 text-red-400 font-bold px-2 py-0.5 flex items-center gap-1 rounded-sm">
                        <AlertTriangle className="w-2.5 h-2.5" /> FAILED
                      </span>
                    )}
                    {isComplete && (
                      <span className="font-mono-data text-[8px] bg-emerald-500/25 border border-emerald-500/50 text-emerald-400 font-bold px-2 py-0.5 flex items-center gap-1 rounded-sm">
                        <CheckCircle2 className="w-2.5 h-2.5" /> READY
                      </span>
                    )}
                  </div>

                  {/* Evidence Type Emblem Badge (top left) */}
                  <div className="absolute top-2.5 left-2.5 z-10 font-mono-data text-[8px] bg-background/80 border border-border text-foreground px-2 py-0.5 rounded-sm flex items-center gap-1 capitalize">
                    {item.evidenceType === "image" && <ImageIcon className="w-2.5 h-2.5 text-blue-400" />}
                    {item.evidenceType === "video" && <VideoIcon className="w-2.5 h-2.5 text-amber-400" />}
                    {item.evidenceType === "statement" && <FileText className="w-2.5 h-2.5 text-violet-400" />}
                    <span>{item.evidenceType}</span>
                  </div>

                  {/* actual media rendering */}
                  {item.evidenceType === "image" && (
                    <img
                      src={item.url}
                      alt={item.role}
                      className="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-102 transition-all duration-300"
                    />
                  )}

                  {item.evidenceType === "video" && (
                    <div className="relative w-full h-full">
                      <video
                        src={item.url}
                        className="w-full h-full object-cover opacity-60 group-hover:opacity-85 transition-opacity"
                        muted
                        playsInline
                      />
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <div className="w-9 h-9 rounded-full bg-black/80 border border-amber-500/50 flex items-center justify-center text-amber-400 shadow-lg group-hover:scale-110 transition-transform">
                          <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                        </div>
                      </div>
                    </div>
                  )}

                  {item.evidenceType === "statement" && (
                    <div className="w-full h-full p-4 flex flex-col justify-between bg-secondary/15 select-none font-mono-data">
                      <div className="space-y-1.5">
                        <span className="text-[8px] text-primary/70 uppercase tracking-widest block">TESTIMONY RECORD</span>
                        <p className="text-[10px] text-muted-foreground leading-relaxed line-clamp-3 italic">
                          "{item.content}"
                        </p>
                      </div>
                      <span className="text-[8px] text-muted-foreground/60 self-end">investigator_entry.log</span>
                    </div>
                  )}

                  {/* Quick-view hover layer */}
                  <div className="absolute inset-0 bg-background/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button
                      onClick={() => setActivePreview(item)}
                      className="p-2 bg-background border border-border text-foreground hover:text-primary hover:border-primary transition-all rounded shadow-md"
                      title="Inspect Evidence Frame"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <Link
                      to={`/cases/${item.caseId}`}
                      className="p-2 bg-background border border-border text-foreground hover:text-primary hover:border-primary transition-all rounded shadow-md"
                      title="Open Deep Reconstruction Case File"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </Link>
                  </div>
                </div>

                {/* Info Footer Block */}
                <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-[9px] font-mono-data text-muted-foreground">
                      <span className="bg-secondary px-1.5 py-0.5 border border-border/50 text-foreground font-bold">
                        {item.role.toUpperCase()}
                      </span>
                    </div>
                    <h4 className="font-heading font-black text-xs uppercase tracking-tight line-clamp-1 mt-1.5">
                      {item.caseTitle}
                    </h4>
                    <span className="font-mono-data text-[9px] text-muted-foreground tracking-widest block">
                      CASE_ID: {item.caseId.toUpperCase()}
                    </span>
                  </div>

                  <div className="flex items-center justify-between border-t border-border/40 pt-3 text-[9px] font-mono-data text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {new Date(item.createdAt).toLocaleDateString()}
                    </span>
                    
                    {isFailed ? (
                      <button
                        onClick={() => onRetry?.(item.caseId)}
                        className="text-amber-400 font-bold hover:underline uppercase"
                      >
                        RETRY PIPELINE
                      </button>
                    ) : (
                      <Link
                        to={`/cases/${item.caseId}`}
                        className="text-primary font-bold hover:underline uppercase flex items-center gap-0.5"
                      >
                        RECONSTRUCT <ExternalLink className="w-2.5 h-2.5" />
                      </Link>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {filteredItems.length === 0 && (
          <div className="col-span-full border border-dashed border-border p-12 text-center bg-card">
            <Fingerprint className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
            <p className="font-mono-data text-[10px] text-muted-foreground uppercase tracking-widest">
              No matching evidence blocks found matching your query
            </p>
          </div>
        )}
      </div>

      {/* Lightbox / Preview Interactive Panel */}
      <AnimatePresence>
        {activePreview && (
          <div className="fixed inset-0 bg-background/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-card border border-border w-full max-w-4xl max-h-[85vh] overflow-y-auto flex flex-col shadow-2xl"
            >
              <div className="p-4 border-b border-border flex items-center justify-between bg-secondary/20">
                <div className="flex items-center gap-2">
                  <Fingerprint className="w-4 h-4 text-primary" />
                  <div>
                    <h3 className="font-heading font-black text-sm uppercase">{activePreview.caseTitle}</h3>
                    <p className="font-mono-data text-[9px] text-muted-foreground uppercase tracking-wider">
                      Evidence Scan Frame: {activePreview.fileName}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setActivePreview(null)}
                  className="p-1.5 border border-border hover:bg-secondary/40 transition-colors font-mono-data text-[10px]"
                >
                  [CLOSE X]
                </button>
              </div>

              {/* Lightbox Main Preview */}
              <div className="bg-black/85 flex-1 p-6 flex flex-col items-center justify-center min-h-[350px] max-h-[550px] overflow-hidden">
                {activePreview.evidenceType === "image" && (
                  <img
                    src={activePreview.url}
                    alt={activePreview.role}
                    className="max-h-[480px] object-contain border border-border"
                  />
                )}
                {activePreview.evidenceType === "video" && (
                  <video
                    src={activePreview.url}
                    controls
                    autoPlay
                    playsInline
                    className="max-h-[480px] object-contain border border-border"
                  />
                )}
                {activePreview.evidenceType === "statement" && (
                  <div className="w-full max-w-2xl bg-secondary/10 border border-border/60 p-6 font-mono-data text-xs leading-relaxed overflow-y-auto max-h-[400px] whitespace-pre-wrap text-foreground/90">
                    <p className="text-primary text-[10px] tracking-widest uppercase mb-4 font-bold">Recorded Witness Clues / Facts:</p>
                    "{activePreview.content}"
                  </div>
                )}
              </div>

              {/* Lightbox Context & Actions Bar */}
              <div className="p-4 border-t border-border bg-secondary/10 flex flex-wrap items-center justify-between gap-4 text-xs font-mono-data text-muted-foreground">
                <div className="flex flex-wrap gap-4">
                  <div>
                    <span className="block text-[8px] uppercase">TRACK ROLE</span>
                    <span className="font-bold text-foreground">{activePreview.role}</span>
                  </div>
                  <div>
                    <span className="block text-[8px] uppercase">ANALYSIS STATUS</span>
                    <span className={`font-bold capitalize ${activePreview.status === 'complete' ? 'text-emerald-400' : 'text-amber-400'}`}>
                      {activePreview.status}
                    </span>
                  </div>
                  {activePreview.analysis && (
                    <div>
                      <span className="block text-[8px] uppercase">KEY FINDINGS</span>
                      <span className="font-bold text-foreground">
                        {activePreview.analysis.key_evidence?.length || 0} Evidence Points Identified
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <Link
                    to={`/cases/${activePreview.caseId}`}
                    onClick={() => setActivePreview(null)}
                    className="px-4 py-2 bg-primary text-white hover:bg-primary-dark transition-colors font-bold text-xs uppercase flex items-center gap-1.5"
                  >
                    Open Case File <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
