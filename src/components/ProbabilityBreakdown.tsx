import React, { useEffect, useState } from 'react';
import { ProbabilityBreakdown as ProbabilityBreakdownType, ClassificationLabel } from '../types';
import { Camera, Sparkles, Scissors, HelpCircle, Layers, CheckCircle2 } from 'lucide-react';

export interface ProbabilityBreakdownProps {
  probabilities: ProbabilityBreakdownType;
  prediction?: ClassificationLabel;
  winningClass?: ClassificationLabel;
  className?: string;
  showDetails?: boolean;
}

export const ProbabilityBreakdown: React.FC<ProbabilityBreakdownProps> = ({
  probabilities,
  prediction,
  winningClass,
  className = '',
  showDetails = true,
}) => {
  const [mounted, setMounted] = useState<boolean>(false);

  // Trigger smooth horizontal expansion animation on mount & prop changes
  useEffect(() => {
    setMounted(false);
    const timer = setTimeout(() => setMounted(true), 60);
    return () => clearTimeout(timer);
  }, [probabilities]);

  const effectivePrediction = prediction || winningClass;

  const realPct = Math.min(100, Math.max(0, Math.round(probabilities.real * 100)));
  const aiPct = Math.min(100, Math.max(0, Math.round(probabilities.ai_generated * 100)));
  const manipPct = Math.min(100, Math.max(0, Math.round(probabilities.manipulated * 100)));

  // Identify the dominant class based on probabilities
  const maxProb = Math.max(probabilities.real, probabilities.ai_generated, probabilities.manipulated);
  const highestClassId: 'REAL' | 'AI_GENERATED' | 'MANIPULATED' =
    probabilities.real === maxProb
      ? 'REAL'
      : probabilities.ai_generated === maxProb
      ? 'AI_GENERATED'
      : 'MANIPULATED';

  const classData = [
    {
      id: 'REAL' as const,
      label: 'REAL PHOTOGRAPH',
      shortLabel: 'REAL',
      subtitle: 'Camera sensor optics & natural photon distribution',
      percentage: realPct,
      rawProb: probabilities.real,
      icon: Camera,
      badgeLabel: 'Authentic Lens',
      barColor: 'from-emerald-500 via-emerald-400 to-teal-300',
      barBg: 'bg-emerald-500',
      textAccent: 'text-emerald-400',
      borderAccent: 'border-emerald-500/40',
      bgGlow: 'shadow-[0_0_16px_rgba(16,185,129,0.25)]',
      pillBg: 'bg-emerald-950/60 border-emerald-500/30 text-emerald-400',
      cardActiveBg: 'bg-emerald-950/20 border-emerald-500/50',
      cardDefaultBg: 'bg-slate-900/60 border-slate-800/80 hover:border-slate-700/80',
      markers: 'bg-emerald-500/20',
      forensicNote: 'Poisson noise structure, natural optical falloff, and unquantized Bayer sensor patterns.',
    },
    {
      id: 'AI_GENERATED' as const,
      label: 'AI GENERATED',
      shortLabel: 'AI GENERATED',
      subtitle: 'Latent diffusion, GAN or transformer artifact signature',
      percentage: aiPct,
      rawProb: probabilities.ai_generated,
      icon: Sparkles,
      badgeLabel: 'Synthetic Diffusion',
      barColor: 'from-rose-500 via-pink-500 to-violet-400',
      barBg: 'bg-rose-500',
      textAccent: 'text-rose-400',
      borderAccent: 'border-rose-500/40',
      bgGlow: 'shadow-[0_0_16px_rgba(244,63,94,0.25)]',
      pillBg: 'bg-rose-950/60 border-rose-500/30 text-rose-400',
      cardActiveBg: 'bg-rose-950/20 border-rose-500/50',
      cardDefaultBg: 'bg-slate-900/60 border-slate-800/80 hover:border-slate-700/80',
      markers: 'bg-rose-500/20',
      forensicNote: 'Characteristic denoising roll-off, spectral phase anomalies, and generative residual patterns.',
    },
    {
      id: 'MANIPULATED' as const,
      label: 'MANIPULATED / EDITED',
      shortLabel: 'MANIPULATED',
      subtitle: 'Digital tampering, splice seam, or localized retouche',
      percentage: manipPct,
      rawProb: probabilities.manipulated,
      icon: Scissors,
      badgeLabel: 'Digital Tampering',
      barColor: 'from-amber-500 via-amber-400 to-yellow-300',
      barBg: 'bg-amber-500',
      textAccent: 'text-amber-400',
      borderAccent: 'border-amber-500/40',
      bgGlow: 'shadow-[0_0_16px_rgba(245,158,11,0.25)]',
      pillBg: 'bg-amber-950/60 border-amber-500/30 text-amber-400',
      cardActiveBg: 'bg-amber-950/20 border-amber-500/50',
      cardDefaultBg: 'bg-slate-900/60 border-slate-800/80 hover:border-slate-700/80',
      markers: 'bg-amber-500/20',
      forensicNote: 'Resampling gradient discrepancies, boundary splice mismatches, and compression block variance.',
    },
  ];

  return (
    <div
      className={`bg-slate-900/80 border border-slate-800 rounded-2xl p-6 sm:p-7 space-y-6 shadow-xl backdrop-blur-md transition-all ${className}`}
      aria-label="Class Probability Breakdown"
    >
      {/* Header bar with forensic telemetry */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-cyan-500" />
            </span>
            <h3 className="text-sm font-bold tracking-tight text-slate-100 uppercase font-sans">
              Probability Breakdown
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Normalized softmax confidence distribution across local deep-learning classification targets
          </p>
        </div>

        {/* Telemetry pill */}
        <div className="flex items-center gap-2 self-start sm:self-center font-mono text-[11px] text-slate-400 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800 shrink-0">
          <span className="text-slate-300 font-semibold">Σ P(c) = 100%</span>
          <span className="text-slate-600">|</span>
          <span className="text-cyan-400">EfficientNet-B4 Softmax</span>
        </div>
      </div>

      {/* Animated Horizontal Progress Bars List */}
      <div className="space-y-4">
        {classData.map((cls) => {
          const Icon = cls.icon;
          const isHighest = cls.id === highestClassId;
          const isSelected = effectivePrediction === cls.id;
          const isCardHighlighted = isSelected || (effectivePrediction === 'UNCERTAIN' && isHighest);

          return (
            <div
              key={cls.id}
              className={`p-4 sm:p-5 rounded-xl border transition-all duration-300 relative overflow-hidden group ${
                isCardHighlighted
                  ? `${cls.cardActiveBg} ${cls.bgGlow}`
                  : cls.cardDefaultBg
              }`}
            >
              {/* Row Header: Icon + Name + Badge + Value */}
              <div className="flex items-center justify-between gap-4 mb-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border transition-transform duration-300 group-hover:scale-105 ${cls.pillBg}`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs sm:text-sm font-bold tracking-wide text-slate-100 font-sans">
                        {cls.label}
                      </span>
                      {isHighest && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-md bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 uppercase tracking-wider font-semibold">
                          <CheckCircle2 className="w-2.5 h-2.5" />
                          Top Match
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-400 truncate hidden sm:block mt-0.5">
                      {cls.subtitle}
                    </div>
                  </div>
                </div>

                {/* Numerical Readout */}
                <div className="text-right shrink-0">
                  <div className={`text-xl sm:text-2xl font-black font-mono tracking-tight tabular-nums ${cls.textAccent}`}>
                    {cls.percentage}%
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono tracking-tighter">
                    p = {cls.rawProb.toFixed(4)}
                  </div>
                </div>
              </div>

              {/* Progress Bar Track with Tick Marks & Animated Fill */}
              <div
                className="relative h-3.5 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-800/90 p-0.5"
                role="progressbar"
                aria-valuenow={cls.percentage}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`${cls.label} Confidence`}
              >
                {/* 10-Segment Calibration Marks (0%, 10%, ... 100%) */}
                <div className="absolute inset-0 flex justify-between pointer-events-none px-1 opacity-25">
                  {[...Array(9)].map((_, i) => (
                    <div key={i} className="w-[1px] h-full bg-slate-500" />
                  ))}
                </div>

                {/* Animated Horizontal Bar Fill */}
                <div
                  className={`h-full rounded-full bg-gradient-to-r ${cls.barColor} transition-all duration-1000 ease-out relative`}
                  style={{
                    width: mounted ? `${cls.percentage}%` : '0%',
                  }}
                >
                  {/* Leading edge light pulse */}
                  {cls.percentage > 0 && (
                    <div className="absolute right-0 top-0 bottom-0 w-2 bg-white/40 rounded-full blur-[1px]" />
                  )}
                </div>
              </div>

              {/* Mobile Subtitle & Forensic Descriptor */}
              {showDetails && (
                <div className="mt-2.5 pt-2 border-t border-slate-800/60 flex items-start gap-1.5 text-[11px] text-slate-400 leading-relaxed font-sans">
                  <span className="text-slate-500 shrink-0 font-mono">Signatures:</span>
                  <span className="text-slate-400">{cls.forensicNote}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Uncertainty Guardrail Advisory if relevant */}
      {effectivePrediction === 'UNCERTAIN' && (
        <div className="p-3.5 bg-purple-950/20 border border-purple-500/30 rounded-xl flex items-start gap-3 text-xs text-purple-200">
          <HelpCircle className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong className="font-semibold text-purple-300">Uncertainty Flag Active:</strong> None of the classes exceeded the configured threshold or probability margins were close. High-frequency noise or unusual compression may require secondary manual review.
          </p>
        </div>
      )}

      {/* Footnote */}
      <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-slate-400 border-t border-slate-800/60 font-mono">
        <span className="flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-cyan-400" />
          Multi-class Cross-Entropy Loss optimization
        </span>
        <span className="text-slate-400">Zero cloud API calls · 100% on-device inference</span>
      </div>
    </div>
  );
};

export default ProbabilityBreakdown;
