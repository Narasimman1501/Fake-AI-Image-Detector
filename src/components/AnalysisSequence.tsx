import React, { useState, useEffect } from 'react';
import {
  Upload,
  Cpu,
  Layers,
  Sparkles,
  BarChart3,
  Eye,
  CheckCircle,
  FileCheck,
} from 'lucide-react';

interface AnalysisSequenceProps {
  onComplete: () => void;
}

const STAGES = [
  { label: 'Uploading payload', icon: Upload, detail: 'Receiving raw binary buffers and validating MIME integrity' },
  { label: 'Preprocessing & Normalization', icon: Layers, detail: 'Center-cropping, 380×380 bicubic scaling, and ImageNet standardization' },
  { label: 'Extracting Convolutional Features', icon: Sparkles, detail: 'Applying multi-scale receptive field filters across high-level feature maps' },
  { label: 'Running Local CNN Backbone', icon: Cpu, detail: 'Forward pass through EfficientNet-B4 transfer learning architecture' },
  { label: 'Calculating Softmax Probabilities', icon: BarChart3, detail: 'Computing logit distributions and testing against uncertainty threshold' },
  { label: 'Generating Grad-CAM Heatmap', icon: Eye, detail: 'Backpropagating gradients to synthesize spatial attention overlay' },
  { label: 'Analysis Complete', icon: CheckCircle, detail: 'Forensic report synthesized' },
];

export const AnalysisSequence: React.FC<AnalysisSequenceProps> = ({ onComplete }) => {
  const [currentStage, setCurrentStage] = useState<number>(0);

  useEffect(() => {
    // Progress through stages smoothly
    const interval = setInterval(() => {
      setCurrentStage((prev) => {
        if (prev < STAGES.length - 1) {
          return prev + 1;
        } else {
          clearInterval(interval);
          setTimeout(onComplete, 400);
          return prev;
        }
      });
    }, 420);

    return () => clearInterval(interval);
  }, [onComplete]);

  const progressPct = Math.round(((currentStage + 1) / STAGES.length) * 100);

  return (
    <div className="p-8 sm:p-12 rounded-2xl bg-slate-900/80 border border-slate-800 max-w-xl mx-auto space-y-8 backdrop-blur-md shadow-2xl">
      {/* Top Pulse & Title */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/60 border border-cyan-500/40 text-cyan-300 font-mono text-xs">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
          <span>Local Neural Inference Active</span>
        </div>
        <h3 className="text-xl font-bold text-slate-100">Analyzing image...</h3>
        <p className="text-xs text-slate-400 max-w-sm mx-auto">
          Running on-device deep-learning pipeline with Grad-CAM gradient backpropagation.
        </p>
      </div>

      {/* Progress Bar */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-xs font-mono text-slate-400">
          <span>Inference Progress</span>
          <span className="text-cyan-400 font-bold">{progressPct}%</span>
        </div>
        <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-800/80">
          <div
            className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full transition-all duration-300 ease-out"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Stepper Timeline List */}
      <div className="space-y-3">
        {STAGES.map((stage, idx) => {
          const isDone = idx < currentStage;
          const isCurrent = idx === currentStage;
          const isPending = idx > currentStage;
          const Icon = stage.icon;

          return (
            <div
              key={idx}
              className={`flex items-center gap-3.5 p-2.5 rounded-lg transition-all ${
                isCurrent
                  ? 'bg-cyan-950/30 border border-cyan-500/40 text-slate-100'
                  : isDone
                  ? 'text-slate-300 opacity-80'
                  : 'text-slate-600 opacity-40'
              }`}
            >
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-xs font-mono transition-colors ${
                  isCurrent
                    ? 'bg-cyan-500 text-slate-950 font-bold shadow-sm shadow-cyan-400/50'
                    : isDone
                    ? 'bg-slate-800 text-cyan-400'
                    : 'bg-slate-950 border border-slate-800 text-slate-600'
                }`}
              >
                {isDone ? <CheckCircle className="w-4 h-4" /> : <Icon className="w-3.5 h-3.5" />}
              </div>

              <div className="space-y-0.5 overflow-hidden flex-1">
                <div className="text-xs font-medium truncate flex items-center justify-between">
                  <span>{stage.label}</span>
                  {isCurrent && (
                    <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-wider animate-pulse">
                      Processing
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-slate-400 truncate font-mono">
                  {stage.detail}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
