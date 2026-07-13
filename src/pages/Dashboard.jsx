import { useCallback, useEffect, useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Header } from "../components/Header";
import { api, imageUrl } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { EvidenceDashboard } from "../components/EvidenceDashboard";
import { DatasetLibrary } from "../components/DatasetLibrary";
import { 
  FolderPlus, 
  Trash2, 
  Cpu, 
  CheckCircle, 
  FileText, 
  Clock, 
  Upload, 
  Plus, 
  X,
  FileSpreadsheet,
  Grid,
  TrendingUp,
  Fingerprint,
  RefreshCw
} from "lucide-react";

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Upload Case Form State
  const [title, setTitle] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [isDragActive, setIsDragActive] = useState(false);
  const fileInputRef = useRef(null);
  const pollIntervalRef = useRef(null);

  // Secondary Media & Investigator Statement Form State
  const [secondaryFile, setSecondaryFile] = useState(null);
  const [secondaryPreviewUrl, setSecondaryPreviewUrl] = useState("");
  const [statement, setStatement] = useState("");
  const secondaryFileInputRef = useRef(null);
  
  // Tab/View selector: "evidence" or "directories"
  const [activeTab, setActiveTab] = useState("evidence");

  const fetchCases = useCallback(async (quiet = false) => {
    if (!quiet) setLoading(true);
    try {
      const res = await api.get("/cases");
      setCases(res.data);
    } catch (err) {
      toast.error("Failed to load case files from server.");
    } finally {
      if (!quiet) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCases();
    return () => {
      if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
    };
  }, [fetchCases]);

  // Polling if there are any analyzing cases
  const hasAnalyzingCases = cases.some((c) => c.status === "analyzing");
  useEffect(() => {
    if (hasAnalyzingCases) {
      if (!pollIntervalRef.current) {
        pollIntervalRef.current = setInterval(() => fetchCases(true), 4000);
      }
    } else {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
        pollIntervalRef.current = null;
      }
    }
    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
        pollIntervalRef.current = null;
      }
    };
  }, [hasAnalyzingCases, fetchCases, cases]);

  // Handle uploader files
  const handleFileChange = (file) => {
    if (!file) return;
    const isImage = file.type.startsWith("image/");
    const isVideo = file.type.startsWith("video/");
    if (!isImage && !isVideo) {
      toast.error("Only image files (JPEG, PNG, WEBP) or video files (MP4, WEBM, MOV, etc.) are supported.");
      return;
    }
    setSelectedFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSecondaryFileChange = (file) => {
    if (!file) return;
    const isImage = file.type.startsWith("image/");
    const isVideo = file.type.startsWith("video/");
    if (!isImage && !isVideo) {
      toast.error("Only image files (JPEG, PNG, WEBP) or video files (MP4, WEBM, MOV, etc.) are supported.");
      return;
    }
    setSecondaryFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setSecondaryPreviewUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  // Drag-and-drop handlers
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const handleCreateCase = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error("Please enter a case file title.");
      return;
    }
    if (!selectedFile) {
      toast.error("Please provide a crime scene photograph or video.");
      return;
    }

    setSubmitting(true);
    const formData = new FormData();
    formData.append("title", title);
    formData.append("image", selectedFile);
    if (secondaryFile) {
      formData.append("secondary_image", secondaryFile);
    }
    if (statement.trim()) {
      formData.append("statement", statement);
    }

    try {
      const res = await api.post("/cases", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("Case folder registered. Starting deep intelligence analysis...");
      setTitle("");
      setSelectedFile(null);
      setPreviewUrl("");
      setSecondaryFile(null);
      setSecondaryPreviewUrl("");
      setStatement("");
      fetchCases(true);
      
      // Navigate to newly created case to let them watch the analyze terminal!
      if (res.data && res.data.case_id) {
        navigate(`/cases/${res.data.case_id}`);
      }
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to register case file.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteCase = async (caseId, e) => {
    e.preventDefault(); // Stop click-through navigating to case details
    e.stopPropagation();

    if (!window.confirm("CONFIRMATION REQUIRED: Are you sure you want to delete this case and all associated models/scenarios permanently?")) {
      return;
    }

    try {
      await api.delete(`/cases/${caseId}`);
      toast.success("Case folder purged successfully.");
      setCases((prev) => prev.filter((c) => c.case_id !== caseId));
    } catch (err) {
      toast.error("Failed to purge case file.");
    }
  };

  const handleRetryCase = async (caseId, e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    try {
      toast.info("Re-triggering scene intelligence pipeline...");
      await api.post(`/cases/${caseId}/retry`);
      toast.success("AI vision reasoner restarted.");
      fetchCases(true);
    } catch (err) {
      toast.error("Failed to restart analysis.");
    }
  };

  return (
    <div className="min-h-screen bg-background noise-overlay">
      <Header />
      
      <main className="max-w-7xl mx-auto px-6 lg:px-10 py-10">
        
        {/* Statistics Grid HUD */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10 border border-border/85 bg-secondary/10 p-5 divide-y sm:divide-y-0 sm:divide-x divide-border/60">
          <div className="p-4">
            <p className="font-mono-data text-[9px] text-muted-foreground uppercase leading-none">AGENT SESSION IDENTITY</p>
            <p className="font-heading font-black text-sm mt-1.5 uppercase text-primary tracking-wider">{user?.name || "LOGGED IN AGENT"}</p>
          </div>
          <div className="p-4">
            <p className="font-mono-data text-[9px] text-muted-foreground uppercase leading-none">TOTAL MANAGED CASES</p>
            <p className="font-heading font-black text-2xl mt-1">{cases.length}</p>
          </div>
          <div className="p-4">
            <p className="font-mono-data text-[9px] text-muted-foreground uppercase leading-none">ACTIVE SIMULATION FEEDS</p>
            <p className="font-heading font-black text-2xl mt-1 text-emerald-400">
              {cases.filter(c => c.analysis?.scenarios?.some(s => s.video?.status === "complete")).length}
            </p>
          </div>
          <div className="p-4">
            <p className="font-mono-data text-[9px] text-muted-foreground uppercase leading-none">PENDING AI PIPELINE</p>
            <p className="font-heading font-black text-2xl mt-1 text-amber-400">
              {cases.filter(c => c.status === "analyzing").length}
            </p>
          </div>
        </div>

        {/* High Density Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Side: Register Case Form - col-span-4 */}
          <div className="lg:col-span-4 border border-border bg-card p-6" data-testid="case-upload-form">
            <div className="flex items-center gap-2 mb-6 pb-4 border-b border-border/60">
              <FolderPlus className="w-4 h-4 text-primary" />
              <h2 className="font-heading font-bold text-sm uppercase tracking-wider">Register New Case Folder</h2>
            </div>

            <form onSubmit={handleCreateCase} className="space-y-6">
              {/* Case Title */}
              <div className="space-y-2">
                <label className="font-mono-data text-[10px] text-muted-foreground uppercase tracking-widest block">
                  CASE DIRECTORY NAME
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Sector 4 Office Intruder"
                  disabled={submitting}
                  className="w-full px-4 py-3 bg-secondary/30 border border-border text-xs focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary placeholder:text-muted-foreground"
                  data-testid="input-case-title"
                />
              </div>

              {/* Media Upload Area (supports drag & drop or click) */}
              <div className="space-y-2">
                <label className="font-mono-data text-[10px] text-muted-foreground uppercase tracking-widest block">
                  SCENE PHOTOGRAPH OR VIDEO (BASE SCAN)
                </label>
                
                <div
                  onDragEnter={handleDrag}
                  onDragOver={handleDrag}
                  onDragLeave={handleDrag}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border border-dashed transition-all p-6 text-center cursor-pointer relative group ${
                    isDragActive 
                      ? "border-primary bg-primary/5" 
                      : previewUrl 
                      ? "border-border bg-secondary/15" 
                      : "border-border hover:border-muted bg-secondary/5"
                  }`}
                  data-testid="drag-drop-zone"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime,video/x-matroska,video/avi"
                    onChange={(e) => handleFileChange(e.target.files?.[0])}
                    disabled={submitting}
                    className="hidden"
                  />

                  {previewUrl ? (
                    <div className="space-y-3">
                      {selectedFile?.type?.startsWith("video/") ? (
                        <video
                          src={previewUrl}
                          className="max-h-36 mx-auto object-contain border border-border"
                          controls
                          muted
                          playsInline
                        />
                      ) : (
                        <img 
                          src={previewUrl} 
                          alt="Preview Scan" 
                          className="max-h-36 mx-auto object-contain border border-border"
                        />
                      )}
                      <div className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground group-hover:text-primary transition-colors">
                        <Upload className="w-3.5 h-3.5" />
                        <span>REPLACE MEDIA FILE</span>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3 py-4">
                      <Upload className="w-8 h-8 text-muted-foreground/60 mx-auto group-hover:text-primary transition-colors" />
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-foreground">DRAG & DROP PHOTOGRAPH OR VIDEO</p>
                        <p className="font-mono-data text-[9px] text-muted-foreground">OR CLICK TO BROWSE SECURE DRIVE</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Optional Secondary Media Upload */}
              <div className="space-y-2">
                <label className="font-mono-data text-[10px] text-muted-foreground uppercase tracking-widest block">
                  SECONDARY MEDIA FEED (OPTIONAL IMAGE/VIDEO)
                </label>
                
                <div
                  onClick={() => secondaryFileInputRef.current?.click()}
                  className={`border border-dashed transition-all p-4 text-center cursor-pointer relative group ${
                    secondaryPreviewUrl 
                      ? "border-border bg-secondary/15" 
                      : "border-border hover:border-muted bg-secondary/5"
                  }`}
                >
                  <input
                    ref={secondaryFileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime,video/x-matroska,video/avi"
                    onChange={(e) => handleSecondaryFileChange(e.target.files?.[0])}
                    disabled={submitting}
                    className="hidden"
                  />

                  {secondaryPreviewUrl ? (
                    <div className="space-y-2">
                      {secondaryFile?.type?.startsWith("video/") ? (
                        <video
                          src={secondaryPreviewUrl}
                          className="max-h-24 mx-auto object-contain border border-border"
                          controls
                          muted
                          playsInline
                        />
                      ) : (
                        <img 
                          src={secondaryPreviewUrl} 
                          alt="Secondary Preview Scan" 
                          className="max-h-24 mx-auto object-contain border border-border"
                        />
                      )}
                      <div className="flex items-center justify-center gap-1 text-[11px] text-muted-foreground group-hover:text-primary transition-colors">
                        <Upload className="w-3 h-3" />
                        <span>REPLACE SECONDARY MEDIA</span>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2 py-2">
                      <Upload className="w-6 h-6 text-muted-foreground/60 mx-auto group-hover:text-primary transition-colors" />
                      <div className="space-y-0.5">
                        <p className="text-[11px] font-bold text-foreground">ADD SECONDARY PHOTOGRAPH OR VIDEO</p>
                        <p className="font-mono-data text-[8px] text-muted-foreground">CLICK TO SELECT OPTIONAL COMPLEMENTARY FEED</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Investigator Written Statement */}
              <div className="space-y-2">
                <label className="font-mono-data text-[10px] text-muted-foreground uppercase tracking-widest block">
                  INVESTIGATOR / WITNESS STATEMENT (OPTIONAL)
                </label>
                <textarea
                  value={statement}
                  onChange={(e) => setStatement(e.target.value)}
                  placeholder="e.g. Victim claims intruder had a crowbar and entered through the north window at approx 21:10. Witness heard glass shattering."
                  disabled={submitting}
                  rows={4}
                  className="w-full px-3 py-2 bg-secondary/30 border border-border text-xs focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary placeholder:text-muted-foreground resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 border border-primary bg-primary/10 text-primary hover:bg-primary/20 transition-colors font-mono-data font-bold text-xs uppercase tracking-widest disabled:opacity-50 flex items-center justify-center gap-2"
                data-testid="submit-case-btn"
              >
                {submitting ? (
                  <>
                    <Cpu className="w-3.5 h-3.5 animate-spin" /> REGISTERING...
                  </>
                ) : (
                  <>
                    <Plus className="w-3.5 h-3.5" /> RUN CRIME INTELLIGENCE
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Right Side: Tabbed Evidence Dashboard & Case Index Grid - col-span-8 */}
          <div className="lg:col-span-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-border/60 gap-4">
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 p-0.5 bg-secondary/10 border border-border">
                  <button
                    onClick={() => setActiveTab("evidence")}
                    className={`font-mono-data text-[10px] px-3.5 py-1.5 font-bold uppercase transition-colors tracking-wider ${
                      activeTab === "evidence"
                        ? "bg-primary text-white"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    Evidence Hub
                  </button>
                  <button
                    onClick={() => setActiveTab("directories")}
                    className={`font-mono-data text-[10px] px-3.5 py-1.5 font-bold uppercase transition-colors tracking-wider ${
                      activeTab === "directories"
                        ? "bg-primary text-white"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    Case Folders ({cases.length})
                  </button>
                  <button
                    onClick={() => setActiveTab("datasets")}
                    className={`font-mono-data text-[10px] px-3.5 py-1.5 font-bold uppercase transition-colors tracking-wider ${
                      activeTab === "datasets"
                        ? "bg-primary text-white"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    Dataset Library
                  </button>
                </div>
              </div>
              <span className="font-mono-data text-[10px] text-muted-foreground tracking-widest uppercase">
                {activeTab === "evidence" ? "FORENSIC MEDIA REPOSITORY" : activeTab === "datasets" ? "BENCHMARK FORENSIC DATASET" : "ACTIVE INVESTIGATIONS DIRECTORY"}
              </span>
            </div>

            {loading ? (
              <p className="font-mono-data text-xs text-muted-foreground text-center py-20 uppercase tracking-widest">
                STREAMING CASES DIRECTORY FROM SECURE SECTOR...
              </p>
            ) : activeTab === "datasets" ? (
              <DatasetLibrary onImportSuccess={() => fetchCases(true)} />
            ) : cases.length === 0 ? (
              <div className="border border-border p-12 text-center bg-card">
                <FileText className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
                <h3 className="font-heading font-bold text-sm uppercase text-foreground">No Crime Scenes Registered</h3>
                <p className="text-xs text-muted-foreground max-w-sm mx-auto mt-1 mb-6">
                  Use the directory panel on the left to upload a photograph and initiate forensic predictive reconstruction, or select from the **Dataset Library** to instantly populate a preloaded case.
                </p>
              </div>
            ) : activeTab === "evidence" ? (
              <EvidenceDashboard 
                cases={cases} 
                onRetry={(caseId) => handleRetryCase(caseId)} 
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5" data-testid="cases-grid">
                {cases.map((item) => {
                  const isAnalyzing = item.status === "analyzing";
                  const isFailed = item.status === "failed";
                  
                  return (
                    <Link
                      key={item.case_id}
                      to={`/cases/${item.case_id}`}
                      className={`border bg-card p-4 flex flex-col justify-between group transition-all relative ${
                        isAnalyzing
                          ? "border-amber-500/30 hover:border-amber-500/50"
                          : "border-border hover:border-primary/55"
                      }`}
                      data-testid={`case-item-${item.case_id}`}
                    >
                      <div>
                        {/* Image/Video Preview Underlay */}
                        <div className="relative aspect-video w-full bg-black overflow-hidden border border-border/60 mb-4">
                          {item.image_mime?.startsWith("video/") || 
                           item.image_ext === ".mp4" || 
                           item.image_ext === ".webm" || 
                           item.image_ext === ".mov" ? (
                            <video
                              src={imageUrl(item.case_id)}
                              className={`w-full h-full object-cover group-hover:scale-102 transition-transform ${isAnalyzing ? 'opacity-30 blur-xs' : 'opacity-70'}`}
                              muted
                              playsInline
                            />
                          ) : (
                            <img
                              src={imageUrl(item.case_id)}
                              alt={item.title}
                              className={`w-full h-full object-cover group-hover:scale-102 transition-transform ${isAnalyzing ? 'opacity-30 blur-xs' : 'opacity-70'}`}
                            />
                          )}
                          {isAnalyzing && (
                            <div className="absolute inset-0 flex flex-col items-center justify-center p-4">
                              <Cpu className="w-6 h-6 text-amber-500 animate-spin mb-2" />
                              <span className="font-mono-data text-[9px] text-amber-400 uppercase tracking-widest">DEEP REASONING IN PROGRESS</span>
                            </div>
                          )}
                        </div>

                        {/* Case Details */}
                        <p className="font-mono-data text-[9px] text-muted-foreground tracking-widest uppercase">
                          FOLDER: {item.case_id.toUpperCase()}
                        </p>
                        <h3 className="font-heading font-black text-sm tracking-tight mt-1 mb-2 group-hover:text-primary transition-colors">
                          {item.title}
                        </h3>
                      </div>

                      <div className="flex items-center justify-between border-t border-border/40 pt-3 mt-4 font-mono-data text-[9px]">
                        <span className="text-muted-foreground flex items-center gap-1 uppercase">
                          <Clock className="w-3 h-3" /> {new Date(item.created_at).toLocaleDateString()}
                        </span>

                        <div className="flex items-center gap-2.5">
                          {isFailed ? (
                            <div className="flex items-center gap-1.5">
                              <span className="text-red-400 font-bold uppercase">FAILED</span>
                              <button
                                onClick={(e) => handleRetryCase(item.case_id, e)}
                                className="p-1 px-1.5 text-amber-400 hover:text-amber-300 hover:bg-amber-500/10 border border-amber-500/30 rounded transition-all flex items-center gap-1"
                                title="Retry forensic analysis"
                                data-testid={`retry-case-${item.case_id}`}
                              >
                                <RefreshCw className="w-2.5 h-2.5" />
                                <span className="text-[8px] font-mono-data font-bold">RETRY</span>
                              </button>
                            </div>
                          ) : isAnalyzing ? (
                            <span className="text-amber-400 font-bold uppercase animate-pulse">ANALYZING...</span>
                          ) : (
                            <span className="text-emerald-400 font-bold uppercase">COMPLETE</span>
                          )}

                          <button
                            onClick={(e) => handleDeleteCase(item.case_id, e)}
                            className="p-1 text-muted-foreground hover:text-destructive border border-border/60 hover:border-destructive/30 transition-colors"
                            title="Delete case file"
                            data-testid={`delete-case-${item.case_id}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Active side indicator */}
                      <div className="absolute top-0 right-0 bottom-0 w-[2px] bg-transparent group-hover:bg-primary transition-colors" />
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

        </div>

      </main>
    </div>
  );
}
