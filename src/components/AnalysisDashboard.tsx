import React, { useState } from 'react';
import { AnalysisResult, ClassificationLabel } from '../types';
import {
  ShieldAlert,
  ShieldCheck,
  Cpu,
  Layers,
  Info,
  Clock,
  FileText,
  Maximize2,
  Sliders,
  Eye,
  Activity,
  AlertTriangle,
  Copy,
  Check,
  CheckCircle2,
  HelpCircle,
} from 'lucide-react';
import { DetailedInspectionCards } from './DetailedInspectionCards';
import { CircularProgress } from './CircularProgress';
import { ProbabilityBreakdown } from './ProbabilityBreakdown';

interface AnalysisDashboardProps {
  result: AnalysisResult;
  originalImage: string;
  onNewScan: () => void;
  uncertaintyThreshold: number;
  onThresholdChange?: (val: number) => void;
}

export const AnalysisDashboard: React.FC<AnalysisDashboardProps> = ({
  result,
  originalImage,
  onNewScan,
  uncertaintyThreshold,
  onThresholdChange,
}) => {
  const [viewMode, setViewMode] = useState<'overlay' | 'heatmap' | 'original' | 'split'>('overlay');
  const [splitPos, setSplitPos] = useState<number>(50);
  const [copiedScanId, setCopiedScanId] = useState<boolean>(false);

  const copyScanId = () => {
    if (result.scan_id) {
      navigator.clipboard.writeText(result.scan_id);
      setCopiedScanId(true);
      setTimeout(() => setCopiedScanId(false), 2000);
    }
  };

  const getBadgeStyle = (label: ClassificationLabel) => {
    switch (label) {
      case 'REAL':
        return {
          textColor: 'text-emerald-400',
          bgColor: 'bg-emerald-950/20',
          borderColor: 'border-emerald-500/40',
          ringColor: '#10b981',
          title: 'LIKELY REAL PHOTOGRAPH',
          description:
            'The deep-learning model identified coherent optical sensor noise (Poisson-Gaussian distribution), organic depth-of-field blur, and authentic gradient transitions consistent with physical camera hardware.',
          confidenceExplanation:
            'The model found visual patterns strongly associated with authentic camera sensor physics and natural lighting.',
        };
      case 'AI_GENERATED':
        return {
          textColor: 'text-rose-400',
          bgColor: 'bg-rose-950/20',
          borderColor: 'border-rose-500/40',
          ringColor: '#f43f5e',
          title: 'AI GENERATED (SYNTHETIC)',
          description:
            'The deep-learning model detected characteristic generative diffusion artifacts, high-frequency latent noise suppression, and unnatural spatial smoothing typical of synthetic generators (Midjourney, DALL-E, Stable Diffusion, Flux).',
          confidenceExplanation:
            'The model found visual patterns strongly associated with AI-generated imagery and diffusion decoders.',
        };
      case 'MANIPULATED':
        return {
          textColor: 'text-amber-400',
          bgColor: 'bg-amber-950/20',
          borderColor: 'border-amber-500/40',
          ringColor: '#f59e0b',
          title: 'DIGITALLY MANIPULATED / EDITED',
          description:
            'The deep-learning model identified localized resampling discontinuities, mismatched JPEG quantization block grids, or composite boundary gradient inconsistencies indicating selective splicing or inpainting.',
          confidenceExplanation:
            'The model identified localized visual tampering, spliced seams, or compression grid mismatches.',
        };
      case 'UNCERTAIN':
      default:
        return {
          textColor: 'text-purple-300',
          bgColor: 'bg-purple-950/20',
          borderColor: 'border-purple-500/40',
          ringColor: '#a855f7',
          title: 'UNCERTAIN CLASSIFICATION',
          description: `Highest model probability (${(result.confidence * 100).toFixed(1)}%) is below the configured threshold (${(uncertaintyThreshold * 100).toFixed(0)}%). The image contains ambiguous or conflicting statistical patterns.`,
          confidenceExplanation:
            'The model does not have enough evidence to make a reliable classification under the current confidence threshold.',
        };
    }
  };

  const badge = getBadgeStyle(result.prediction);
  const realPct = Math.round(result.probabilities.real * 100);
  const aiPct = Math.round(result.probabilities.ai_generated * 100);
  const manipPct = Math.round(result.probabilities.manipulated * 100);
  const confPct = Math.round(result.confidence * 100);

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* SaaS Forensic Telemetry Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-slate-900/60 border border-slate-800 text-xs text-slate-400 font-mono">
        <div className="flex items-center gap-2">
          <span className="text-slate-500">SCAN ID:</span>
          <span className="text-slate-200 font-bold">{result.scan_id || `TL-${result.id}`}</span>
          <button
            onClick={copyScanId}
            className="p-1 text-slate-400 hover:text-cyan-400 rounded transition-colors cursor-pointer"
            title="Copy Scan ID"
          >
            {copiedScanId ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        </div>

        <div className="flex items-center gap-6">
          <div>
            <span className="text-slate-500">MODEL:</span>{' '}
            <span className="text-cyan-300">{result.model_version}</span>
          </div>
          <div>
            <span className="text-slate-500">PROCESSING:</span>{' '}
            <span className="text-slate-200">{(result.processing_time_ms / 1000).toFixed(2)}s</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span className="text-emerald-400">Verified Local</span>
          </div>
        </div>
      </div>

      {/* Hero Detection Banner */}
      <div className={`p-6 sm:p-8 rounded-2xl border ${badge.borderColor} ${badge.bgColor} backdrop-blur-md relative overflow-hidden space-y-6 shadow-xl`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-3 max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-slate-400">
              <span className="text-cyan-400 font-semibold">Detection Result</span>
              <span>·</span>
              <span>Raw: {result.raw_prediction}</span>
              {result.prediction === 'UNCERTAIN' && (
                <>
                  <span>·</span>
                  <span className="text-purple-300 font-semibold">Guardrail Triggered</span>
                </>
              )}
            </div>

            <h2 className={`text-3xl sm:text-4xl font-extrabold tracking-tight ${badge.textColor}`}>
              {badge.title}
            </h2>

            <p className="text-sm text-slate-300 leading-relaxed">
              {badge.description}
            </p>
          </div>

          {/* Right Circular Gauge & Action */}
          <div className="flex items-center gap-6 lg:border-l lg:border-slate-800 lg:pl-8 shrink-0">
            <CircularProgress
              value={confPct}
              size={130}
              strokeWidth={9}
              label={result.prediction === 'AI_GENERATED' ? 'AI Probability' : 'Confidence'}
              color={badge.ringColor}
            />

            <div className="space-y-2">
              <button
                onClick={onNewScan}
                className="w-full px-4 py-2.5 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 active:bg-cyan-500 rounded-lg transition-colors cursor-pointer whitespace-nowrap shadow-sm shadow-cyan-950 font-sans"
              >
                Scan Another Image
              </button>
              <div className="text-[11px] text-slate-400 text-center font-mono">
                Threshold: {(uncertaintyThreshold * 100).toFixed(0)}%
              </div>
            </div>
          </div>
        </div>

        {/* Section 8: Dedicated Animated Probability Breakdown Component */}
        <ProbabilityBreakdown
          probabilities={result.probabilities}
          prediction={result.prediction}
        />

        {/* Section 9: Model Confidence Explanation Card */}
        <div className="p-3.5 bg-slate-950/60 rounded-xl border border-slate-800/80 flex items-start gap-3 text-xs">
          <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <span className="font-semibold text-slate-200">Model Confidence: </span>
            <span className="text-slate-300">{badge.confidenceExplanation}</span>
          </div>
        </div>
      </div>

      {/* Section 10: Grad-CAM Explainable Comparison Panel */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div>
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Layers className="w-4 h-4 text-cyan-400" />
              What influenced the model?
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Grad-CAM gradient activation map extracted from the final convolutional receptive field
            </p>
          </div>

          {/* View Modes */}
          <div className="flex items-center gap-1 bg-slate-950 p-1 border border-slate-800 rounded-lg shrink-0">
            <button
              onClick={() => setViewMode('overlay')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                viewMode === 'overlay'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Blended
            </button>
            <button
              onClick={() => setViewMode('split')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                viewMode === 'split'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Original ↔ AI Analysis
            </button>
            <button
              onClick={() => setViewMode('heatmap')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                viewMode === 'heatmap'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Model Attention
            </button>
            <button
              onClick={() => setViewMode('original')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                viewMode === 'original'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Original
            </button>
          </div>
        </div>

        {/* Viewport Canvas */}
        <div className="relative rounded-xl border border-slate-800 bg-slate-950 overflow-hidden aspect-[16/10] max-h-[560px] flex items-center justify-center select-none">
          {viewMode === 'overlay' && (
            <div className="relative w-full h-full flex items-center justify-center">
              <img
                src={result.gradcam_overlay || originalImage}
                alt="Grad-CAM Activation Overlay"
                className="w-full h-full object-contain"
              />
              <div className="absolute bottom-3 right-3 bg-slate-950/85 backdrop-blur-md border border-slate-800 px-3 py-1.5 rounded-lg text-xs flex items-center gap-2">
                <span className="text-[10px] text-slate-400 uppercase font-mono">Influence</span>
                <div className="w-20 h-2 rounded bg-gradient-to-r from-blue-600 via-cyan-400 via-yellow-400 to-red-600" />
                <span className="text-[10px] text-slate-300 font-mono">High</span>
              </div>
            </div>
          )}

          {viewMode === 'heatmap' && (
            <div className="relative w-full h-full flex items-center justify-center bg-slate-950">
              <img
                src={result.heatmap_only || result.gradcam_overlay}
                alt="Model Attention Heatmap"
                className="w-full h-full object-contain"
              />
              <div className="absolute top-3 left-3 bg-slate-900/80 border border-slate-800 px-2.5 py-1 rounded text-xs text-slate-300 font-mono">
                Model Attention Map
              </div>
            </div>
          )}

          {viewMode === 'original' && (
            <div className="relative w-full h-full flex items-center justify-center">
              <img
                src={originalImage}
                alt="Original Image Input"
                className="w-full h-full object-contain"
              />
              <div className="absolute top-3 left-3 bg-slate-900/80 border border-slate-800 px-2.5 py-1 rounded text-xs text-slate-300 font-mono">
                Original Image
              </div>
            </div>
          )}

          {viewMode === 'split' && (
            <div className="relative w-full h-full overflow-hidden flex items-center justify-center">
              {/* Background: Original Image */}
              <img
                src={originalImage}
                alt="Original"
                className="w-full h-full object-contain pointer-events-none"
              />

              {/* Foreground Clip: Grad-CAM Overlay */}
              <div
                className="absolute inset-0 overflow-hidden"
                style={{ clipPath: `inset(0 ${100 - splitPos}% 0 0)` }}
              >
                <img
                  src={result.gradcam_overlay}
                  alt="AI Analysis"
                  className="w-full h-full object-contain pointer-events-none"
                />
              </div>

              {/* Split Divider Handle */}
              <div
                className="absolute top-0 bottom-0 w-0.5 bg-cyan-400 cursor-ew-resize flex items-center justify-center shadow-lg"
                style={{ left: `${splitPos}%` }}
              >
                <div className="w-5 h-7 rounded-md bg-cyan-400 text-slate-950 flex items-center justify-center shadow-md">
                  <Maximize2 className="w-3 h-3" />
                </div>
              </div>

              {/* Interactive Slider Input */}
              <input
                type="range"
                min="0"
                max="100"
                value={splitPos}
                onChange={(e) => setSplitPos(Number(e.target.value))}
                className="absolute inset-0 opacity-0 cursor-ew-resize w-full h-full"
                aria-label="Split comparison"
              />

              <div className="absolute top-3 left-3 bg-slate-950/80 border border-slate-800 px-2 py-0.5 rounded text-[11px] font-mono text-cyan-300">
                AI Analysis ({splitPos}%)
              </div>
              <div className="absolute top-3 right-3 bg-slate-950/80 border border-slate-800 px-2 py-0.5 rounded text-[11px] font-mono text-slate-400">
                Original Image
              </div>
            </div>
          )}
        </div>

        {/* Grad-CAM Scientific Note */}
        <div className="p-3 bg-slate-950/60 rounded-lg border border-slate-800/80 flex items-start gap-2.5 text-xs text-slate-400">
          <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
          <p>
            Highlighted regions represent areas that influenced the model's prediction. They are not proof of manipulation.
          </p>
        </div>
      </div>

      {/* Section 11: Comprehensive Expandable Analysis Details Cards */}
      {result.inspection_cards && result.inspection_cards.length > 0 && (
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
          <DetailedInspectionCards cards={result.inspection_cards} />
        </div>
      )}

      {/* Technical Forensic File Metadata & Threshold Adjuster */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Technical Specs */}
        <div className="bg-slate-900/60 border border-slate-800 p-5 rounded-2xl space-y-3">
          <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-2">
            <FileText className="w-3.5 h-3.5 text-cyan-400" />
            File & Signal Telemetry
          </h4>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="p-2.5 rounded bg-slate-950 border border-slate-800">
              <div className="text-slate-500 text-[10px]">Dimensions</div>
              <div className="font-mono text-slate-200">{result.image_meta.width} × {result.image_meta.height} px</div>
            </div>
            <div className="p-2.5 rounded bg-slate-950 border border-slate-800">
              <div className="text-slate-500 text-[10px]">Format / Color</div>
              <div className="font-mono text-slate-200">{result.image_meta.format} ({result.image_meta.color_space || 'sRGB'})</div>
            </div>
            <div className="p-2.5 rounded bg-slate-950 border border-slate-800">
              <div className="text-slate-500 text-[10px]">File Size</div>
              <div className="font-mono text-slate-200">{result.image_meta.file_size_kb} KB</div>
            </div>
            <div className="p-2.5 rounded bg-slate-950 border border-slate-800">
              <div className="text-slate-500 text-[10px]">Inference Time</div>
              <div className="font-mono text-slate-200">{result.processing_time_ms} ms</div>
            </div>
          </div>
        </div>

        {/* Dynamic Guardrail Configuration */}
        <div className="bg-slate-900/60 border border-slate-800 p-5 rounded-2xl space-y-3 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                <Sliders className="w-3.5 h-3.5 text-cyan-400" />
                Uncertainty Threshold Guardrail
              </h4>
              <span className="font-mono text-xs text-cyan-400 font-bold">
                {(uncertaintyThreshold * 100).toFixed(0)}%
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
              If model confidence is lower than this value, the classification strictly resolves to <span className="text-purple-300 font-medium">UNCERTAIN</span>.
            </p>
          </div>

          {onThresholdChange && (
            <div className="space-y-1.5 pt-2">
              <input
                type="range"
                min="0.40"
                max="0.85"
                step="0.05"
                value={uncertaintyThreshold}
                onChange={(e) => onThresholdChange(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                <span>Permissive (40%)</span>
                <span>Default (60%)</span>
                <span>Strict (85%)</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
