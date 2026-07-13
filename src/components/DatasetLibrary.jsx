import { useState } from "react";
import { forensicDataset } from "../data/forensicDataset";
import { 
  FileSpreadsheet, 
  Download, 
  ArrowRight, 
  FileText, 
  Layers, 
  MapPin, 
  Cpu, 
  Database,
  ExternalLink,
  ClipboardList
} from "lucide-react";
import { toast } from "sonner";
import { api } from "../lib/api";
import { useNavigate } from "react-router-dom";

export function DatasetLibrary({ onImportSuccess }) {
  const navigate = useNavigate();
  const [importingId, setImportingId] = useState(null);

  // Helper to handle importing a preset case
  const handleImportPreset = async (preset) => {
    setImportingId(preset.id);
    const toastId = toast.loading(`Importing "${preset.title}" into active case-list...`);
    try {
      const response = await api.post("/cases/import-preset", {
        title: preset.title,
        scene_type: preset.scene_type,
        statement: preset.statement,
        primary_media_url: preset.primary_media_url,
        secondary_media_url: preset.secondary_media_url
      });
      
      toast.success(`Successfully imported case. Directing to AI Intelligence pipeline!`, { id: toastId });
      
      if (onImportSuccess) {
        onImportSuccess();
      }

      // Navigate to the new case so the user can see the real-time Gemini reconstruction
      navigate(`/cases/${response.data.case_id}`);
    } catch (err) {
      console.error(err);
      toast.error(`Failed to import preset: ${err.response?.data?.detail || err.message}`, { id: toastId });
    } finally {
      setImportingId(null);
    }
  };

  // Export full dataset as JSON
  const handleExportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(forensicDataset, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", "vantage_forensic_dataset.json");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    toast.success("Dataset exported successfully as JSON!");
  };

  // Export single item as JSON
  const handleExportSingleJSON = (preset, e) => {
    e.stopPropagation();
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(preset, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `forensic_case_${preset.id}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    toast.success(`Exported "${preset.title}" template as JSON!`);
  };

  // Export full dataset as CSV
  const handleExportCSV = () => {
    // CSV Headers
    const headers = ["id", "title", "scene_type", "description", "primary_media_url", "secondary_media_url", "statement", "key_clues"];
    
    const csvRows = [
      headers.join(","), // header row
      ...forensicDataset.map(item => {
        return [
          `"${item.id}"`,
          `"${item.title.replace(/"/g, '""')}"`,
          `"${item.scene_type.replace(/"/g, '""')}"`,
          `"${item.description.replace(/"/g, '""')}"`,
          `"${item.primary_media_url}"`,
          `"${item.secondary_media_url || ''}"`,
          `"${item.statement.replace(/"/g, '""').replace(/\n/g, ' ')}"`,
          `"${item.key_clues.join('; ').replace(/"/g, '""')}"`
        ].join(",");
      })
    ];

    const csvContent = "data:text/csv;charset=utf-8," + encodeURIComponent(csvRows.join("\n"));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", csvContent);
    downloadAnchor.setAttribute("download", "vantage_forensic_dataset.csv");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    toast.success("Dataset exported successfully as CSV!");
  };

  return (
    <div className="space-y-6">
      {/* Centralized Dataset Header Control Panel */}
      <div className="bg-card border border-border p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-primary">
            <Database className="w-5 h-5" />
            <h3 className="font-heading font-black text-sm uppercase tracking-wider">Forensic Dataset Repository</h3>
          </div>
          <p className="text-xs text-muted-foreground max-w-xl leading-relaxed">
            A standardized dataset of prepackaged, realistic crime scene templates designed to benchmark spatial sequence models. 
            Export the dataset files directly or clone any scenario to evaluate the live Gemini AI CSI engine.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleExportJSON}
            className="flex items-center gap-1.5 px-3 py-2 border border-border hover:border-primary hover:text-primary transition-all font-mono-data text-[10px] font-bold uppercase bg-secondary/20"
          >
            <Download className="w-3.5 h-3.5" /> Export JSON File
          </button>
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-2 border border-border hover:border-primary hover:text-primary transition-all font-mono-data text-[10px] font-bold uppercase bg-secondary/20"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" /> Export CSV Dataset
          </button>
        </div>
      </div>

      {/* Grid List of Dataset Cases */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {forensicDataset.map((preset) => (
          <div 
            key={preset.id}
            className="bg-card border border-border/80 p-5 flex flex-col justify-between hover:border-primary/50 transition-all group relative"
          >
            <div className="space-y-4">
              {/* Header Info */}
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono-data text-[9px] px-1.5 py-0.5 bg-primary/10 border border-primary/20 text-primary font-bold">
                      {preset.scene_type.toUpperCase()}
                    </span>
                    <span className="font-mono-data text-[9px] text-muted-foreground uppercase tracking-widest">
                      ID: {preset.id}
                    </span>
                  </div>
                  <h4 className="font-heading font-black text-sm uppercase mt-1.5 text-foreground group-hover:text-primary transition-colors">
                    {preset.title}
                  </h4>
                </div>
                
                <button
                  onClick={(e) => handleExportSingleJSON(preset, e)}
                  title="Download template JSON"
                  className="p-1.5 border border-border hover:bg-secondary/40 text-muted-foreground hover:text-foreground transition-all"
                >
                  <Download className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Brief Description */}
              <p className="text-xs text-muted-foreground leading-relaxed">
                {preset.description}
              </p>

              {/* Image Previews */}
              <div className="grid grid-cols-2 gap-3.5">
                <div className="relative aspect-video bg-black overflow-hidden border border-border/40">
                  <img 
                    src={preset.primary_media_url} 
                    alt="Primary Feed" 
                    className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" 
                  />
                  <span className="absolute bottom-1 right-1 font-mono-data text-[7px] bg-black/75 px-1 py-0.5 border border-border/30 text-white uppercase">
                    Primary Feed
                  </span>
                </div>
                <div className="relative aspect-video bg-black overflow-hidden border border-border/40">
                  <img 
                    src={preset.secondary_media_url} 
                    alt="Secondary Feed" 
                    className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" 
                  />
                  <span className="absolute bottom-1 right-1 font-mono-data text-[7px] bg-black/75 px-1 py-0.5 border border-border/30 text-white uppercase">
                    Secondary Feed
                  </span>
                </div>
              </div>

              {/* Witness statement teaser */}
              <div className="space-y-1 bg-secondary/10 border border-border/40 p-3.5 font-mono-data">
                <div className="flex items-center gap-1 text-[8px] text-primary font-bold uppercase tracking-widest">
                  <FileText className="w-2.5 h-2.5" /> INVESTIGATOR DOSSIER CLUES
                </div>
                <p className="text-[10px] text-muted-foreground leading-relaxed line-clamp-3 italic">
                  "{preset.statement}"
                </p>
              </div>

              {/* Key Clues bulleted list */}
              <div className="space-y-1.5">
                <span className="font-mono-data text-[8px] text-muted-foreground uppercase tracking-widest block font-bold">
                  Target Evaluation Clues:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {preset.key_clues.map((clue, idx) => (
                    <span 
                      key={idx} 
                      className="font-mono-data text-[8px] px-2 py-0.5 bg-background border border-border text-muted-foreground hover:border-primary/40 hover:text-foreground transition-colors"
                    >
                      • {clue}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Import Button */}
            <div className="pt-4 mt-4 border-t border-border/40">
              <button
                disabled={importingId !== null}
                onClick={() => handleImportPreset(preset)}
                className="w-full py-2.5 border border-primary bg-primary/5 hover:bg-primary/10 text-primary font-mono-data font-bold text-xs uppercase tracking-widest transition-colors flex items-center justify-center gap-2"
              >
                {importingId === preset.id ? (
                  <>
                    <Cpu className="w-3.5 h-3.5 animate-spin" /> IMPORTING SCENE...
                  </>
                ) : (
                  <>
                    CLONE TO ACTIVE CASES <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
