import React, { useState, useRef } from 'react';
import {
  Upload,
  ArrowRight,
  Sliders,
  Maximize2,
  FileCheck,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Image as ImageIcon,
  Layers,
} from 'lucide-react';
import { analyzeImage, convertFileToBase64 } from '../services/api';
import { AnalysisResult } from '../types';

export const ComparePage: React.FC = () => {
  const [imageA, setImageA] = useState<string | null>(null);
  const [nameA, setNameA] = useState<string>('Image A');
  const [imageB, setImageB] = useState<string | null>(null);
  const [nameB, setNameB] = useState<string>('Image B');

  const [resultA, setResultA] = useState<AnalysisResult | null>(null);
  const [resultB, setResultB] = useState<AnalysisResult | null>(null);

  const [loadingA, setLoadingA] = useState<boolean>(false);
  const [loadingB, setLoadingB] = useState<boolean>(false);

  const [sliderPos, setSliderPos] = useState<number>(50);

  const fileInputARef = useRef<HTMLInputElement | null>(null);
  const fileInputBRef = useRef<HTMLInputElement | null>(null);

  const handleUploadA = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setLoadingA(true);
      setNameA(file.name);
      const b64 = await convertFileToBase64(file);
      setImageA(b64);
      const res = await analyzeImage(b64, 0.6);
      setResultA(res);
    } catch (err) {
      console.error('Error analyzing image A:', err);
    } finally {
      setLoadingA(false);
    }
  };

  const handleUploadB = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setLoadingB(true);
      setNameB(file.name);
      const b64 = await convertFileToBase64(file);
      setImageB(b64);
      const res = await analyzeImage(b64, 0.6);
      setResultB(res);
    } catch (err) {
      console.error('Error analyzing image B:', err);
    } finally {
      setLoadingB(false);
    }
  };

  const getPredictionBadge = (result: AnalysisResult | null) => {
    if (!result) return null;
    const isAi = result.prediction === 'AI_GENERATED';
    const isReal = result.prediction === 'REAL';
    const isManip = result.prediction === 'MANIPULATED';

    const color = isReal
      ? 'text-emerald-400 bg-emerald-950/40 border-emerald-500/30'
      : isAi
      ? 'text-rose-400 bg-rose-950/40 border-rose-500/30'
      : isManip
      ? 'text-amber-400 bg-amber-950/40 border-amber-500/30'
      : 'text-purple-300 bg-purple-950/40 border-purple-500/30';

    return (
      <div className="flex items-center justify-between p-3 rounded-lg bg-slate-900 border border-slate-800">
        <span className={`px-2 py-0.5 rounded text-xs font-mono font-medium border ${color}`}>
          {result.prediction}
        </span>
        <span className="font-mono text-xs text-slate-200">
          {(result.confidence * 100).toFixed(1)}% confidence
        </span>
      </div>
    );
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12">
      {/* Title */}
      <div className="border-b border-slate-800 pb-5">
        <div className="text-xs font-mono uppercase tracking-wider text-cyan-400">
          Differential Forensic Analysis
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-100 mt-1">
          Compare Two Images
        </h1>
        <p className="text-xs text-slate-400 mt-1 max-w-2xl">
          Upload two suspect images to run side-by-side local CNN inference, compare generative probability distributions, and wipe across pixel differences with an interactive split slider.
        </p>
      </div>

      {/* Dual Upload Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Slot A */}
        <div className="space-y-4 bg-slate-900/60 border border-slate-800 p-5 rounded-2xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <span className="text-xs font-semibold text-slate-200 flex items-center gap-2">
              <span className="w-5 h-5 rounded-md bg-cyan-950 border border-cyan-500/40 text-cyan-400 flex items-center justify-center font-mono text-[10px]">
                A
              </span>
              Target Image A
            </span>
            {imageA && (
              <button
                onClick={() => fileInputARef.current?.click()}
                className="text-xs text-cyan-400 hover:text-cyan-300 font-medium cursor-pointer"
              >
                Replace
              </button>
            )}
          </div>

          <input
            type="file"
            ref={fileInputARef}
            onChange={handleUploadA}
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
          />

          {!imageA ? (
            <div
              onClick={() => fileInputARef.current?.click()}
              className="border-2 border-dashed border-slate-800 hover:border-slate-700 bg-slate-950/40 rounded-xl p-8 text-center cursor-pointer space-y-3 transition-colors"
            >
              <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center mx-auto text-slate-400">
                <Upload className="w-5 h-5" />
              </div>
              <div className="text-xs text-slate-300 font-medium">Select Image A</div>
              <div className="text-[11px] text-slate-500">JPG, PNG, WebP</div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="aspect-[4/3] rounded-xl overflow-hidden bg-slate-950 border border-slate-800 relative">
                <img src={imageA} alt="Target A" className="w-full h-full object-contain" />
                {loadingA && (
                  <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center gap-2 text-xs text-cyan-300 font-mono">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Running CNN...
                  </div>
                )}
              </div>
              {resultA && (
                <div className="space-y-2 text-xs">
                  {getPredictionBadge(resultA)}
                  <div className="grid grid-cols-3 gap-1 text-[11px] font-mono text-center">
                    <div className="p-2 rounded bg-slate-950 border border-slate-800">
                      <div className="text-slate-400">REAL</div>
                      <div className="text-emerald-400 font-semibold">{Math.round(resultA.probabilities.real * 100)}%</div>
                    </div>
                    <div className="p-2 rounded bg-slate-950 border border-slate-800">
                      <div className="text-slate-400">AI GEN</div>
                      <div className="text-rose-400 font-semibold">{Math.round(resultA.probabilities.ai_generated * 100)}%</div>
                    </div>
                    <div className="p-2 rounded bg-slate-950 border border-slate-800">
                      <div className="text-slate-400">MANIP</div>
                      <div className="text-amber-400 font-semibold">{Math.round(resultA.probabilities.manipulated * 100)}%</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Slot B */}
        <div className="space-y-4 bg-slate-900/60 border border-slate-800 p-5 rounded-2xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <span className="text-xs font-semibold text-slate-200 flex items-center gap-2">
              <span className="w-5 h-5 rounded-md bg-purple-950 border border-purple-500/40 text-purple-400 flex items-center justify-center font-mono text-[10px]">
                B
              </span>
              Target Image B
            </span>
            {imageB && (
              <button
                onClick={() => fileInputBRef.current?.click()}
                className="text-xs text-cyan-400 hover:text-cyan-300 font-medium cursor-pointer"
              >
                Replace
              </button>
            )}
          </div>

          <input
            type="file"
            ref={fileInputBRef}
            onChange={handleUploadB}
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
          />

          {!imageB ? (
            <div
              onClick={() => fileInputBRef.current?.click()}
              className="border-2 border-dashed border-slate-800 hover:border-slate-700 bg-slate-950/40 rounded-xl p-8 text-center cursor-pointer space-y-3 transition-colors"
            >
              <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center mx-auto text-slate-400">
                <Upload className="w-5 h-5" />
              </div>
              <div className="text-xs text-slate-300 font-medium">Select Image B</div>
              <div className="text-[11px] text-slate-500">JPG, PNG, WebP</div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="aspect-[4/3] rounded-xl overflow-hidden bg-slate-950 border border-slate-800 relative">
                <img src={imageB} alt="Target B" className="w-full h-full object-contain" />
                {loadingB && (
                  <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center gap-2 text-xs text-purple-300 font-mono">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Running CNN...
                  </div>
                )}
              </div>
              {resultB && (
                <div className="space-y-2 text-xs">
                  {getPredictionBadge(resultB)}
                  <div className="grid grid-cols-3 gap-1 text-[11px] font-mono text-center">
                    <div className="p-2 rounded bg-slate-950 border border-slate-800">
                      <div className="text-slate-400">REAL</div>
                      <div className="text-emerald-400 font-semibold">{Math.round(resultB.probabilities.real * 100)}%</div>
                    </div>
                    <div className="p-2 rounded bg-slate-950 border border-slate-800">
                      <div className="text-slate-400">AI GEN</div>
                      <div className="text-rose-400 font-semibold">{Math.round(resultB.probabilities.ai_generated * 100)}%</div>
                    </div>
                    <div className="p-2 rounded bg-slate-950 border border-slate-800">
                      <div className="text-slate-400">MANIP</div>
                      <div className="text-amber-400 font-semibold">{Math.round(resultB.probabilities.manipulated * 100)}%</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Interactive Side-by-Side Wipe Comparison Viewport */}
      {imageA && imageB && (
        <div className="bg-slate-900/60 border border-slate-800 p-6 rounded-2xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
              <Sliders className="w-4 h-4 text-cyan-400" />
              Interactive Split Wipe Comparison
            </h3>
            <span className="text-xs font-mono text-slate-400">
              Split: {sliderPos}%
            </span>
          </div>

          <div className="relative rounded-xl border border-slate-800 bg-slate-950 overflow-hidden aspect-[16/9] max-h-[500px] flex items-center justify-center select-none">
            {/* Base: Image B */}
            <img
              src={imageB}
              alt="Image B"
              className="w-full h-full object-contain pointer-events-none"
            />

            {/* Foreground: Image A */}
            <div
              className="absolute inset-0 overflow-hidden"
              style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
            >
              <img
                src={imageA}
                alt="Image A"
                className="w-full h-full object-contain pointer-events-none"
              />
            </div>

            {/* Split Divider Handle */}
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-cyan-400 cursor-ew-resize flex items-center justify-center shadow-lg"
              style={{ left: `${sliderPos}%` }}
            >
              <div className="w-5 h-7 rounded-md bg-cyan-400 text-slate-950 flex items-center justify-center shadow-md">
                <Maximize2 className="w-3 h-3" />
              </div>
            </div>

            {/* Slider Input */}
            <input
              type="range"
              min="0"
              max="100"
              value={sliderPos}
              onChange={(e) => setSliderPos(Number(e.target.value))}
              className="absolute inset-0 opacity-0 cursor-ew-resize w-full h-full"
              aria-label="Split view comparison position"
            />

            <div className="absolute top-3 left-3 bg-slate-950/80 border border-slate-800 px-2 py-0.5 rounded text-[11px] font-mono text-cyan-300">
              Image A ({nameA.slice(0, 20)})
            </div>
            <div className="absolute top-3 right-3 bg-slate-950/80 border border-slate-800 px-2 py-0.5 rounded text-[11px] font-mono text-purple-300">
              Image B ({nameB.slice(0, 20)})
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
