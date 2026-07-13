import { AlertTriangle, CheckCircle, ShieldCheck, Eye, Sparkles } from "lucide-react";

export const ScenarioCard = ({ scenario, index, selected, onSelect }) => {
  return (
    <div
      onClick={onSelect}
      className={`p-6 border transition-all cursor-pointer relative flex flex-col justify-between h-full group select-none ${
        selected
          ? "border-primary bg-primary/5 shadow-[0_0_15px_rgba(59,130,246,0.1)]"
          : "border-border bg-card hover:border-muted hover:bg-secondary/40"
      }`}
      data-testid={`scenario-card-${scenario.id}`}
    >
      <div>
        <div className="flex items-center justify-between mb-4">
          <span className="font-mono-data text-[10px] text-muted-foreground tracking-widest uppercase">
            HYPOTHESIS 0{index + 1}
          </span>
          <span
            className={`font-mono-data text-xs font-bold px-2 py-0.5 border ${
              scenario.probability >= 55
                ? "border-emerald-500/30 text-emerald-400 bg-emerald-500/5"
                : scenario.probability >= 35
                ? "border-amber-500/30 text-amber-400 bg-amber-500/5"
                : "border-red-500/30 text-red-400 bg-red-500/5"
            }`}
          >
            {scenario.probability}% PROBABILITY
          </span>
        </div>

        <h3 className={`font-heading font-black text-base tracking-tight mb-3 transition-colors ${selected ? "text-primary" : "text-foreground group-hover:text-primary/90"}`}>
          {scenario.title}
        </h3>
        
        <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3">
          {scenario.narrative}
        </p>
      </div>

      <div className="mt-5 pt-4 border-t border-border/40 flex items-center justify-between font-mono-data text-[10px]">
        <span className="text-muted-foreground uppercase flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-primary" /> {scenario.sequence?.length || 0} SECTOR STEPS
        </span>
        <span className={`transition-colors ${selected ? "text-primary font-bold" : "text-muted-foreground group-hover:text-foreground"}`}>
          SELECT MODEL →
        </span>
      </div>

      {selected && (
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-primary" />
      )}
    </div>
  );
};

export const ScenarioDetail = ({ scenario }) => {
  return (
    <div className="border border-border bg-card p-6 h-full flex flex-col justify-between" data-testid="scenario-detail">
      <div>
        <div className="flex items-center gap-2 mb-4">
          <span className="w-1.5 h-1.5 bg-primary rounded-none" />
          <h3 className="font-heading font-black text-sm uppercase tracking-wider">HYPOTHESIS ASSESSMENT</h3>
        </div>

        <p className="text-xs leading-relaxed text-foreground/90 bg-secondary/30 p-4 border border-border/60 mb-6">
          {scenario.narrative}
        </p>

        <div className="space-y-5">
          {/* Supporting Evidence */}
          <div>
            <p className="font-mono-data text-[9px] text-emerald-400 tracking-widest uppercase mb-2">
              SUPPORTING EVIDENCE
            </p>
            {scenario.supporting_evidence?.length > 0 ? (
              <ul className="space-y-2">
                {scenario.supporting_evidence.map((item, idx) => (
                  <li key={idx} className="text-xs flex items-start gap-2 text-foreground/80">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="font-mono-data text-[10px] text-muted-foreground italic">No direct positive vectors identified.</p>
            )}
          </div>

          {/* Contradicting Factors */}
          <div>
            <p className="font-mono-data text-[9px] text-red-400 tracking-widest uppercase mb-2">
              CONTRADICTING FACTORS / LIMITATIONS
            </p>
            {scenario.contradicting_factors?.length > 0 ? (
              <ul className="space-y-2">
                {scenario.contradicting_factors.map((item, idx) => (
                  <li key={idx} className="text-xs flex items-start gap-2 text-foreground/80">
                    <AlertTriangle className="w-3.5 h-3.5 text-red-400 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="font-mono-data text-[10px] text-muted-foreground italic">No weakening vectors identified.</p>
            )}
          </div>
        </div>
      </div>

      <div className="border-t border-border mt-6 pt-4 text-center font-mono-data text-[9px] text-muted-foreground">
        CONFIDENCE METRIC EVALUATED BY VANTAGE MODULE
      </div>
    </div>
  );
};
