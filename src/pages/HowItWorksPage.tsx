import React from 'react';
import {
  Upload,
  Cpu,
  Layers,
  Sparkles,
  BarChart3,
  Eye,
  CheckCircle,
  FileCheck,
  Shield,
  ArrowRight,
} from 'lucide-react';

interface HowItWorksPageProps {
  onNavigateToAnalyze: () => void;
}

export const HowItWorksPage: React.FC<HowItWorksPageProps> = ({ onNavigateToAnalyze }) => {
  const steps = [
    {
      step: 'Step 1',
      title: 'Upload',
      summary: 'User provides an image.',
      detail: 'The user uploads a JPG, PNG, or WebP photo up to 20 MB via drag-and-drop or clipboard paste. Files remain strictly inside the local environment.',
      icon: Upload,
      accent: 'cyan',
    },
    {
      step: 'Step 2',
      title: 'Preprocess',
      summary: 'The image is resized and normalized.',
      detail: 'Images are converted to 3-channel RGB, center-cropped, bicubic scaled to 380×380, and normalized according to ImageNet standard parameters.',
      icon: Layers,
      accent: 'blue',
    },
    {
      step: 'Step 3',
      title: 'Feature Extraction',
      summary: 'The CNN extracts visual features.',
      detail: 'The EfficientNet convolutional backbone evaluates multi-scale receptive fields for sensor noise, frequency artifacts, and pixel coherence.',
      icon: Cpu,
      accent: 'indigo',
    },
    {
      step: 'Step 4',
      title: 'Classification',
      summary: 'The trained model calculates probabilities.',
      detail: 'A specialized transfer-learning classification head computes softmax probabilities across Real, AI Generated, and Manipulated categories.',
      icon: BarChart3,
      accent: 'purple',
    },
    {
      step: 'Step 5',
      title: 'Explain',
      summary: 'Grad-CAM identifies influential regions.',
      detail: 'Gradient-weighted class activation mapping backpropagates from output logits to highlight the exact spatial pixels that drove the model prediction.',
      icon: Eye,
      accent: 'rose',
    },
    {
      step: 'Step 6',
      title: 'Result',
      summary: 'TruthLens presents the prediction and confidence.',
      detail: 'The result dashboard renders the primary classification, probability ring, split-slider comparison, and file telemetry.',
      icon: CheckCircle,
      accent: 'emerald',
    },
  ];

  return (
    <div className="space-y-16 max-w-4xl mx-auto pb-12">
      {/* Title */}
      <div className="border-b border-slate-800 pb-5">
        <div className="text-xs font-mono uppercase tracking-wider text-cyan-400">
          Detection Pipeline & Methodology
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-100 mt-1">
          How It Works
        </h1>
        <p className="text-xs text-slate-400 mt-1 max-w-xl">
          An end-to-end breakdown of how local Convolutional Neural Networks and Transfer Learning differentiate physical camera sensors from generative models and digital tampering.
        </p>
      </div>

      {/* Visually Attractive Timeline with Animated Connecting Line */}
      <div className="relative space-y-6">
        {/* Continuous vertical connecting line */}
        <div className="hidden sm:block absolute left-8 top-8 bottom-8 w-0.5 bg-gradient-to-b from-cyan-500 via-purple-500 to-emerald-500 -z-0 opacity-40" />

        {steps.map((item, idx) => {
          const Icon = item.icon;

          return (
            <div
              key={idx}
              className="relative z-10 flex flex-col sm:flex-row items-start gap-5 p-6 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-colors shadow-sm"
            >
              {/* Step Icon Badge */}
              <div className="w-14 h-14 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center shrink-0 shadow-inner text-cyan-400">
                <Icon className="w-6 h-6" />
              </div>

              {/* Step Info */}
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-cyan-400 font-semibold uppercase tracking-wider">
                    {item.step}
                  </span>
                  <span className="text-slate-600 font-mono">·</span>
                  <h3 className="text-base font-bold text-slate-100">{item.title}</h3>
                </div>

                <div className="text-sm font-medium text-slate-300">
                  {item.summary}
                </div>

                <p className="text-xs text-slate-400 leading-relaxed pt-1">
                  {item.detail}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom CTA Card */}
      <div className="p-8 rounded-2xl bg-slate-900/80 border border-slate-800 text-center space-y-4">
        <h3 className="text-lg font-bold text-slate-100">Ready to test your images?</h3>
        <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
          Upload any photo to inspect its deep-learning classification probability and Grad-CAM spatial heatmap.
        </p>
        <button
          onClick={onNavigateToAnalyze}
          className="px-6 py-3 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-xl transition-colors cursor-pointer inline-flex items-center gap-2"
        >
          <span>Analyze an Image</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
