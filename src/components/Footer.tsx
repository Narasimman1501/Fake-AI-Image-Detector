import React from 'react';
import { ShieldCheck, Lock, Cpu, AlertCircle } from 'lucide-react';

interface FooterProps {
  onNavigateTab?: (tab: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigateTab }) => {
  return (
    <footer className="mt-20 border-t border-slate-800 bg-slate-950 text-slate-400">
      {/* Disclaimer */}
      <div className="bg-slate-900/40 border-b border-slate-800/80 py-4 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex items-start gap-3">
          <AlertCircle className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
          <p className="text-xs text-slate-300 leading-relaxed">
            <span className="font-semibold text-slate-100">Fake AI Image Detector Disclaimer: </span>
            Fake AI Image Detector provides probabilistic analysis and does not guarantee image authenticity. Deep-learning classifiers identify statistical features and should be used to augment, rather than replace, human investigative verification.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-cyan-950 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
                <ShieldCheck className="w-3.5 h-3.5" />
              </div>
              <span className="text-sm font-bold text-slate-100">Fake AI Image Detector</span>
            </div>
            <p className="text-xs text-slate-400 max-w-sm leading-relaxed">
              AI-powered image authenticity analysis running entirely on local deep-learning models without external inference APIs.
            </p>
            <div className="flex items-center gap-4 text-xs text-slate-500 font-mono pt-2">
              <span>🔒 Zero Cloud Uploads</span>
              <span>•</span>
              <span>🧠 EfficientNet CNN</span>
            </div>
          </div>

          {/* Links */}
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-200 mb-3">
              Product
            </div>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  onClick={() => onNavigateTab?.('analyze')}
                  className="text-slate-400 hover:text-cyan-400 transition-colors cursor-pointer"
                >
                  Analyze
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigateTab?.('compare')}
                  className="text-slate-400 hover:text-cyan-400 transition-colors cursor-pointer"
                >
                  Compare Images
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigateTab?.('how-it-works')}
                  className="text-slate-400 hover:text-cyan-400 transition-colors cursor-pointer"
                >
                  How It Works
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigateTab?.('model')}
                  className="text-slate-400 hover:text-cyan-400 transition-colors cursor-pointer"
                >
                  Model Architecture
                </button>
              </li>
            </ul>
          </div>

          {/* Privacy & Specifications */}
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-200 mb-3">
              Privacy & Specs
            </div>
            <ul className="space-y-2 text-xs text-slate-400 font-mono">
              <li>Local Inference Engine</li>
              <li>Explainability: Grad-CAM</li>
              <li>Resolution: 380 × 380 RGB</li>
              <li>Framework: PyTorch 2.2</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 font-mono">
          <div>© {new Date().getFullYear()} Fake AI Image Detector. All rights reserved.</div>
          <div className="mt-2 sm:mt-0 flex gap-4">
            <span>Local Mode Active</span>
            <span>•</span>
            <span>Zero External Cloud AI</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
