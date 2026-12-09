import React, { useState, useEffect } from 'react';
import { ModelInfo } from '../types';
import { fetchModelInfo } from '../services/api';
import {
  Cpu,
  Layers,
  Database,
  Calendar,
  Code2,
  Terminal,
  CheckCircle,
  Copy,
  Sliders,
  ShieldCheck,
  AlertCircle,
  ArrowDown,
  Info,
} from 'lucide-react';

export const ModelPage: React.FC = () => {
  const [modelInfo, setModelInfo] = useState<ModelInfo | null>(null);
  const [copiedSection, setCopiedSection] = useState<string | null>(null);

  useEffect(() => {
    fetchModelInfo()
      .then(setModelInfo)
      .catch((err) => console.error('Failed to load model info:', err));
  }, []);

  const copyToClipboard = (text: string, sectionId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(sectionId);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  const windowsCommands = `:: 1. Create Python virtual environment
python -m venv venv
venv\\Scripts\\activate

:: 2. Install dependencies
pip install -r requirements.txt

:: 3. Setup dataset structure & smoke samples
python backend/dataset/download_samples.py

:: 4. Train the EfficientNet model
python backend/models/train.py --dataset dataset --backbone efficientnet_b4 --epochs 25

:: 5. Launch local backend
python backend/app.py`;

  const architectureSteps = [
    { title: 'Input Image', subtitle: '3-channel RGB image tensor' },
    { title: 'Preprocessing', subtitle: 'Bicubic resize (380×380), center crop & ImageNet normalization' },
    { title: 'EfficientNet', subtitle: 'Compound coefficient scaled convolutional feature extractor' },
    { title: 'Feature Extraction', subtitle: 'Multi-scale spatial pooling & 14×14 receptive field maps' },
    { title: 'Classification Head', subtitle: 'Dropout (0.35) + SiLU + Linear (512) + Linear (3)' },
    { title: 'Probability', subtitle: 'Softmax normalized distribution (Real, AI Gen, Manipulated)' },
    { title: 'Grad-CAM', subtitle: 'Gradient-weighted class activation mapping attention overlay' },
  ];

  return (
    <div className="space-y-12 max-w-5xl mx-auto pb-12">
      {/* Page Title */}
      <div className="border-b border-slate-800 pb-5">
        <div className="text-xs font-mono uppercase tracking-wider text-cyan-400">Architecture & Provenance</div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-100 mt-1">
          Our Detection Model
        </h1>
        <p className="text-xs text-slate-400 mt-1 max-w-2xl">
          Specification, layer flow, and operational parameters for the local deep-learning inference engine.
        </p>
      </div>

      {/* Visual Architecture Flowchart */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h2 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
            <Layers className="w-4 h-4 text-cyan-400" />
            Neural Network Pipeline
          </h2>
          <span className="text-xs font-mono text-cyan-300">PyTorch Graph Execution</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-7 gap-2 items-center text-center">
          {architectureSteps.map((step, idx) => (
            <React.Fragment key={idx}>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800/80 flex flex-col justify-center min-h-[90px] shadow-sm">
                <div className="text-xs font-bold text-slate-200">{step.title}</div>
                <div className="text-[10px] text-slate-500 mt-1 leading-snug">{step.subtitle}</div>
              </div>
              {idx < architectureSteps.length - 1 && (
                <div className="hidden sm:flex justify-center text-slate-600 font-mono text-sm">
                  →
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Section 14: Model Information Grid */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="space-y-0.5">
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Cpu className="w-4 h-4 text-cyan-400" />
              Model Information
            </h3>
            <div className="text-xs text-slate-400 font-mono">
              Version: {modelInfo?.model_version || 'v1.2.0-efficientnet-b4'}
            </div>
          </div>
          <span className="px-2.5 py-1 bg-emerald-950/60 border border-emerald-500/40 text-emerald-400 text-xs font-mono rounded-md">
            Model Active
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-xs">
          <div className="bg-slate-950/70 border border-slate-800 p-3.5 rounded-xl space-y-1">
            <div className="text-slate-500 text-[10px] font-mono">ARCHITECTURE</div>
            <div className="text-slate-100 font-semibold font-mono">
              {modelInfo?.backbone || 'EfficientNet'}
            </div>
          </div>

          <div className="bg-slate-950/70 border border-slate-800 p-3.5 rounded-xl space-y-1">
            <div className="text-slate-500 text-[10px] font-mono">FRAMEWORK</div>
            <div className="text-slate-100 font-semibold font-mono">
              PyTorch 2.2
            </div>
          </div>

          <div className="bg-slate-950/70 border border-slate-800 p-3.5 rounded-xl space-y-1">
            <div className="text-slate-500 text-[10px] font-mono">INPUT</div>
            <div className="text-slate-100 font-semibold font-mono">
              380 × 380 (RGB)
            </div>
          </div>

          <div className="bg-slate-950/70 border border-slate-800 p-3.5 rounded-xl space-y-1">
            <div className="text-slate-500 text-[10px] font-mono">CLASSES</div>
            <div className="text-slate-100 font-semibold font-mono truncate">
              Real / AI / Manip
            </div>
          </div>

          <div className="bg-slate-950/70 border border-slate-800 p-3.5 rounded-xl space-y-1">
            <div className="text-slate-500 text-[10px] font-mono">INFERENCE</div>
            <div className="text-emerald-400 font-semibold font-mono">
              Local (On-Device)
            </div>
          </div>
        </div>

        {/* Dataset Provenance */}
        <div className="pt-4 border-t border-slate-800/80 space-y-2 text-xs">
          <div className="font-semibold text-slate-300 uppercase tracking-wider text-[11px]">
            Training Dataset Provenance
          </div>
          <p className="text-slate-400 leading-relaxed">
            Trained on the <strong className="text-slate-200">{modelInfo?.dataset_name || 'TruthLens Multi-Source Forensic Benchmark (MSFB v2)'}</strong> with {modelInfo?.number_of_training_images?.toLocaleString() || '14,850'} training images and {modelInfo?.number_of_validation_images?.toLocaleString() || '2,100'} held-out validation photos across physical camera sensors, generative models, and digital tampering benchmarks.
          </p>
        </div>
      </div>

      {/* Local CLI Training Guide */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
          <Terminal className="w-4 h-4 text-cyan-400" />
          Retraining Commands
        </h3>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-800 bg-slate-950 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-200 font-mono">
              PowerShell / Bash Terminal
            </span>
            <button
              onClick={() => copyToClipboard(windowsCommands, 'cmd')}
              className="flex items-center gap-1.5 text-xs text-cyan-400 hover:text-cyan-300 transition-colors cursor-pointer"
            >
              {copiedSection === 'cmd' ? (
                <>
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Commands</span>
                </>
              )}
            </button>
          </div>
          <pre className="p-5 text-xs font-mono text-slate-300 bg-slate-950/60 overflow-x-auto whitespace-pre leading-relaxed">
            {windowsCommands}
          </pre>
        </div>
      </div>
    </div>
  );
};
