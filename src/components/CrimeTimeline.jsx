import { Clock, ShieldAlert, Diamond } from "lucide-react";

export const CrimeTimeline = ({ timeline = [], estimatedTimeframe }) => {
  const getConfidenceColor = (conf) => {
    switch (conf?.toLowerCase()) {
      case "high":
        return "text-emerald-400 border-emerald-500/30 bg-emerald-500/10";
      case "medium":
        return "text-amber-400 border-amber-500/30 bg-amber-500/10";
      default:
        return "text-red-400 border-red-500/30 bg-red-500/10";
    }
  };

  const sortedTimeline = [...timeline].sort((a, b) => {
    const phases = { before: 1, during: 2, after: 3 };
    return (phases[a.phase] || 4) - (phases[b.phase] || 4);
  });

  return (
    <div className="border border-border bg-card p-6" data-testid="crime-timeline">
      
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/60 pb-5 mb-8">
        <div>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-primary" />
            <p className="font-mono-data text-[9px] text-primary tracking-widest uppercase">CHRONO-COGNITIVE TIMELINE</p>
          </div>
          <h3 className="font-heading font-black text-lg uppercase mt-1">Incident Event Sequence</h3>
        </div>
        
        {estimatedTimeframe && (
          <div className="bg-secondary/40 border border-border p-3 flex items-start gap-2 max-w-sm">
            <ShieldAlert className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <div>
              <p className="font-mono-data text-[8px] text-muted-foreground uppercase leading-none">ESTIMATED EVENT HORIZON</p>
              <p className="text-xs text-foreground mt-1 leading-snug">{estimatedTimeframe}</p>
            </div>
          </div>
        )}
      </div>

      {/* Connected Line Event list */}
      <div className="relative pl-6 sm:pl-8 border-l border-border/80 ml-3 space-y-8">
        {sortedTimeline.map((item, idx) => {
          const confColor = getConfidenceColor(item.confidence);
          
          return (
            <div key={item.id || idx} className="relative">
              {/* Connected Diamond Milestone Node */}
              <div className="absolute -left-[35px] sm:-left-[43px] top-1.5 flex items-center justify-center bg-background p-1">
                <Diamond className={`w-4 h-4 fill-current ${
                  item.confidence === "high" 
                    ? "text-emerald-500" 
                    : item.confidence === "medium" 
                    ? "text-amber-500" 
                    : "text-red-500"
                }`} />
              </div>

              {/* Event Content card */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start bg-secondary/15 border border-border/40 p-5 hover:border-border transition-colors">
                
                {/* Time & Phase Flag */}
                <div className="md:col-span-3">
                  <span className="font-mono-data text-xs font-bold text-foreground bg-secondary px-2.5 py-1 border border-border block w-max">
                    {item.time_label}
                  </span>
                  <span className={`inline-block font-mono-data text-[8px] px-1.5 py-0.5 mt-2.5 uppercase font-bold border ${
                    item.phase === "before"
                      ? "border-cyan-500/30 text-cyan-400 bg-cyan-500/5"
                      : item.phase === "during"
                      ? "border-red-500/30 text-red-400 bg-red-500/5"
                      : "border-muted-foreground/30 text-muted-foreground bg-muted/5"
                  }`}>
                    PHASE: {item.phase}
                  </span>
                </div>

                {/* Event Narrative description */}
                <div className="md:col-span-6">
                  <p className="text-xs leading-relaxed text-foreground/90 font-medium">
                    {item.event}
                  </p>
                </div>

                {/* Confidence Metrics Badging */}
                <div className="md:col-span-3 flex justify-start md:justify-end">
                  <div className={`px-2.5 py-1 border text-[9px] font-mono-data font-bold uppercase ${confColor}`}>
                    {item.confidence} CONFIDENCE
                  </div>
                </div>

              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
};
