import React from 'react';
import {
  ArrowRight,
  ShieldCheck,
  Cpu,
  Lock,
  Layers,
  Sparkles,
  Eye,
  CheckCircle2,
} from 'lucide-react';
import { SAMPLE_PRESETS } from '../services/api';
import { SamplePreset } from '../types';

interface HomePageProps {
  onNavigateToAnalyze: (preset?: SamplePreset) => void;
  onNavigateToHowItWorks: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  onNavigateToAnalyze,
  onNavigateToHowItWorks,
}) => {
  return (
    <div className="space-y-24 pb-12">
      {/* Section 3: High-Impact SaaS Hero Section */}
      <section className="relative pt-6 sm:pt-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Heading & Value Proposition (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            {/* Small Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/60 border border-cyan-500/30 text-cyan-300 font-mono text-xs tracking-wider">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
              <span>AI IMAGE FORENSICS</span>
            </div>

            <div className="space-y-3">
              <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-slate-100 leading-[1.08] text-balance">
                Is this image real?
              </h1>
              <p className="text-xl sm:text-2xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-300 to-purple-400">
                Detect AI-generated and manipulated images with deep learning.
              </p>
            </div>

            <p className="text-base text-slate-400 leading-relaxed max-w-xl">
              Fake AI Image Detector analyzes visual patterns using a locally trained deep-learning model to identify signs of synthetic or manipulated imagery.
            </p>

            {/* CTAs */}
            <div className="pt-2 flex flex-col sm:flex-row items-center gap-4">
              <button
                onClick={() => onNavigateToAnalyze()}
                className="w-full sm:w-auto px-7 py-3.5 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 active:bg-cyan-500 rounded-xl transition-all shadow-lg shadow-cyan-950/50 flex items-center justify-center gap-2 cursor-pointer font-sans"
              >
                <span>Analyze an Image</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={onNavigateToHowItWorks}
                className="w-full sm:w-auto px-6 py-3.5 text-xs font-medium text-slate-300 hover:text-white bg-slate-900/80 hover:bg-slate-800 border border-slate-800 rounded-xl transition-colors cursor-pointer"
              >
                How It Works
              </button>
            </div>
          </div>

          {/* Right Column: Abstract AI Image-Analysis Visualization (5 cols) */}
          <div className="lg:col-span-5 relative">
            <div className="relative rounded-2xl overflow-hidden border border-slate-800 bg-slate-900 shadow-2xl group">
              <div className="aspect-[4/3] w-full relative">
                <img
                  src="/src/assets/images/hero_forensic_lens_1790396188970.jpg"
                  alt="Forensic lens analysis"
                  className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

                {/* Simulated Real-Time Receptive Field Scanning Grid Overlay */}
                <div className="absolute inset-0 border border-cyan-500/20 m-4 rounded-xl pointer-events-none flex flex-col justify-between p-3">
                  <div className="flex justify-between items-start text-[10px] font-mono text-cyan-300 bg-slate-950/80 px-2 py-0.5 rounded backdrop-blur-sm">
                    <span>CONV_LAYER_4 [380×380]</span>
                    <span className="text-emerald-400">ACTIVE</span>
                  </div>

                  <div className="p-3 bg-slate-950/85 backdrop-blur-md rounded-lg border border-slate-800 text-xs space-y-1">
                    <div className="text-slate-200 font-semibold flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                      Grad-CAM Attention Focus
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono">
                      Poisson sensor noise coherency: 94.2%
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Trust Indicators */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-colors space-y-1.5">
          <div className="w-8 h-8 rounded-lg bg-cyan-950/80 border border-cyan-500/30 flex items-center justify-center text-cyan-400 mb-2">
            <Cpu className="w-4 h-4" />
          </div>
          <div className="text-xs font-bold uppercase tracking-wider text-slate-200">LOCAL AI</div>
          <div className="text-xs text-slate-400 leading-snug">No external AI inference</div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-colors space-y-1.5">
          <div className="w-8 h-8 rounded-lg bg-blue-950/80 border border-blue-500/30 flex items-center justify-center text-blue-400 mb-2">
            <Layers className="w-4 h-4" />
          </div>
          <div className="text-xs font-bold uppercase tracking-wider text-slate-200">DEEP LEARNING</div>
          <div className="text-xs text-slate-400 leading-snug">CNN-based analysis</div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-colors space-y-1.5">
          <div className="w-8 h-8 rounded-lg bg-purple-950/80 border border-purple-500/30 flex items-center justify-center text-purple-400 mb-2">
            <Eye className="w-4 h-4" />
          </div>
          <div className="text-xs font-bold uppercase tracking-wider text-slate-200">EXPLAINABLE</div>
          <div className="text-xs text-slate-400 leading-snug">Grad-CAM visualization</div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-colors space-y-1.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-950/80 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-2">
            <Lock className="w-4 h-4" />
          </div>
          <div className="text-xs font-bold uppercase tracking-wider text-slate-200">PRIVATE</div>
          <div className="text-xs text-slate-400 leading-snug">Images processed locally</div>
        </div>
      </section>

      {/* 1-Click Interactive Benchmark Samples */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-slate-800 pb-4">
          <div>
            <div className="text-xs font-mono uppercase tracking-wider text-cyan-400">Benchmarking</div>
            <h2 className="text-xl font-bold text-slate-100 mt-1">
              Test with Verified Sample Benchmarks
            </h2>
          </div>
          <p className="text-xs text-slate-400 max-w-md">
            Click any image below to execute the local deep-learning inference pipeline and inspect its Grad-CAM activation map.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {SAMPLE_PRESETS.map((preset) => (
            <div
              key={preset.id}
              onClick={() => onNavigateToAnalyze(preset)}
              className="group bg-slate-900/60 hover:bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl overflow-hidden cursor-pointer transition-all duration-200 flex flex-col justify-between shadow-sm"
            >
              <div className="aspect-[4/3] w-full relative overflow-hidden bg-slate-950">
                <img
                  src={preset.imageSrc}
                  alt={preset.title}
                  className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-300"
                />
                <div className="absolute top-3 left-3 bg-slate-950/85 backdrop-blur-md px-2.5 py-1 rounded-md text-xs font-mono font-medium border border-slate-800">
                  <span
                    className={
                      preset.expected === 'REAL'
                        ? 'text-emerald-400'
                        : preset.expected === 'AI_GENERATED'
                        ? 'text-rose-400'
                        : 'text-amber-400'
                    }
                  >
                    {preset.category}
                  </span>
                </div>
              </div>

              <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-slate-100 group-hover:text-cyan-400 transition-colors">
                    {preset.title}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    {preset.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs font-medium text-cyan-400">
                  <span>Inspect with Model</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 16: Privacy Guarantee Card */}
      <section className="p-8 sm:p-10 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-cyan-950/20 border border-slate-800 space-y-6">
        <div className="max-w-2xl space-y-2">
          <div className="text-xs font-mono uppercase tracking-wider text-cyan-400">Confidentiality Guarantee</div>
          <h3 className="text-2xl font-bold text-slate-100">
            Your Images Stay Private
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            TruthLens is designed to perform inference locally. Images are not sent to Gemini or third-party AI inference services.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800/80 flex items-center gap-3">
            <Lock className="w-5 h-5 text-cyan-400 shrink-0" />
            <div className="text-xs font-semibold text-slate-200">Local Processing</div>
          </div>
          <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800/80 flex items-center gap-3">
            <Cpu className="w-5 h-5 text-emerald-400 shrink-0" />
            <div className="text-xs font-semibold text-slate-200">Local Model</div>
          </div>
          <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800/80 flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-purple-400 shrink-0" />
            <div className="text-xs font-semibold text-slate-200">No External AI API</div>
          </div>
        </div>
      </section>
    </div>
  );
};
