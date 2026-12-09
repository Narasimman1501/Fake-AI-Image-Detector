import React, { useState, useRef, useEffect } from 'react';
import {
  Upload,
  Image as ImageIcon,
  AlertCircle,
  X,
  FileText,
  Sliders,
  Sparkles,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { AnalysisResult, SamplePreset } from '../types';
import {
  analyzeImage,
  convertFileToBase64,
  convertImageUrlToBase64,
  SAMPLE_PRESETS,
} from '../services/api';
import { AnalysisDashboard } from '../components/AnalysisDashboard';
import { AnalysisSequence } from '../components/AnalysisSequence';

interface AnalyzePageProps {
  initialPreset?: SamplePreset | null;
  onClearInitialPreset?: () => void;
}

export const AnalyzePage: React.FC<AnalyzePageProps> = ({
  initialPreset,
  onClearInitialPreset,
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [imageMeta, setImageMeta] = useState<{ name: string; size: string; type: string; dimensions?: string } | null>(null);

  const [uncertaintyThreshold, setUncertaintyThreshold] = useState<number>(0.60);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [pendingResult, setPendingResult] = useState<AnalysisResult | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [isDragOver, setIsDragOver] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (initialPreset) {
      handleLoadPreset(initialPreset);
      if (onClearInitialPreset) {
        onClearInitialPreset();
      }
    }
  }, [initialPreset]);

  // Global clipboard paste
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      if (isAnalyzing) return;
      const items = e.clipboardData?.items;
      if (!items) return;

      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
          const file = items[i].getAsFile();
          if (file) {
            handleStageFile(file);
            break;
          }
        }
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [isAnalyzing]);

  const handleStageFile = async (file: File) => {
    setErrorMsg(null);

    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setErrorMsg('Unsupported file. Please upload JPG, PNG, or WEBP.');
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      setErrorMsg('File too large. Maximum file size is 20 MB.');
      return;
    }

    try {
      const b64 = await convertFileToBase64(file);
      setSelectedFile(file);
      setSelectedImage(b64);
      setAnalysisResult(null);
      setPendingResult(null);

      // Extract image dimensions for metadata preview
      const img = new Image();
      img.onload = () => {
        setImageMeta({
          name: file.name,
          size: `${(file.size / 1024 / 1024).toFixed(2)} MB`,
          type: file.type.replace('image/', '').toUpperCase(),
          dimensions: `${img.naturalWidth} × ${img.naturalHeight} px`,
        });
      };
      img.src = b64;
    } catch {
      setErrorMsg("We couldn't process this image file. Please try again.");
    }
  };

  const handleRunAnalysis = async () => {
    if (!selectedImage) return;
    setErrorMsg(null);
    setIsAnalyzing(true);

    try {
      const result = await analyzeImage(selectedImage, uncertaintyThreshold);
      setPendingResult(result);
    } catch (err: any) {
      console.error('Inference error:', err);
      setIsAnalyzing(false);
      setErrorMsg(err.message || "We couldn't analyze this image. Please try again.");
    }
  };

  const handleSequenceComplete = () => {
    if (pendingResult) {
      setAnalysisResult(pendingResult);
      setIsAnalyzing(false);
      setPendingResult(null);
    }
  };

  const handleLoadPreset = async (preset: SamplePreset) => {
    setErrorMsg(null);
    setIsAnalyzing(true);
    setAnalysisResult(null);

    try {
      const base64 = await convertImageUrlToBase64(preset.imageSrc);
      setSelectedImage(base64);
      setImageMeta({
        name: `${preset.title.toLowerCase().replace(/\s+/g, '_')}.jpg`,
        size: '1.24 MB',
        type: 'JPEG',
        dimensions: '1024 × 768 px',
      });
      const result = await analyzeImage(base64, uncertaintyThreshold);
      setPendingResult(result);
    } catch {
      setIsAnalyzing(false);
      setErrorMsg('Could not load sample benchmark image.');
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setSelectedImage(null);
    setImageMeta(null);
    setAnalysisResult(null);
    setPendingResult(null);
    setErrorMsg(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-10 pb-12 max-w-6xl mx-auto">
      {/* Title & Introduction */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-cyan-400">
            AI Image Forensics
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-100 mt-1">
            Analyze an Image
          </h1>
          <p className="text-xs text-slate-400 mt-1 max-w-xl">
            Upload an image and let our deep-learning model inspect it.
          </p>
        </div>

        {/* Global Threshold Slider */}
        <div className="bg-slate-900/80 border border-slate-800 px-4 py-2.5 rounded-xl flex items-center gap-4 shrink-0">
          <div className="text-xs">
            <span className="text-slate-400">Uncertainty Threshold:</span>{' '}
            <span className="font-mono font-semibold text-cyan-400 tabular-nums">
              {(uncertaintyThreshold * 100).toFixed(0)}%
            </span>
          </div>
          <input
            type="range"
            min="0.40"
            max="0.85"
            step="0.05"
            value={uncertaintyThreshold}
            onChange={(e) => setUncertaintyThreshold(parseFloat(e.target.value))}
            className="w-24 h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
            title="Adjust confidence threshold below which prediction becomes UNCERTAIN"
          />
        </div>
      </div>

      {/* Error Callout */}
      {errorMsg && (
        <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-500/40 text-rose-300 text-xs flex items-start gap-3 animate-fadeIn">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-rose-400" />
          <div className="space-y-1 flex-1">
            <div className="font-semibold text-rose-200">Analysis Error</div>
            <div>{errorMsg}</div>
          </div>
          <button onClick={() => setErrorMsg(null)} className="text-rose-400 hover:text-rose-200 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* State A: In-Flight Analysis Animation */}
      {isAnalyzing ? (
        <AnalysisSequence onComplete={handleSequenceComplete} />
      ) : analysisResult && selectedImage ? (
        /* State B: Analysis Completed Dashboard */
        <AnalysisDashboard
          result={analysisResult}
          originalImage={selectedImage}
          onNewScan={handleReset}
          uncertaintyThreshold={uncertaintyThreshold}
          onThresholdChange={(newThresh) => {
            setUncertaintyThreshold(newThresh);
            handleRunAnalysis();
          }}
        />
      ) : selectedImage && imageMeta ? (
        /* State C: File Staged Preview with Explicit Analyze Image / Remove Buttons */
        <div className="space-y-6 max-w-2xl mx-auto bg-slate-900/60 border border-slate-800 p-6 sm:p-8 rounded-2xl">
          <div className="aspect-[16/10] w-full rounded-xl overflow-hidden bg-slate-950 border border-slate-800 flex items-center justify-center">
            <img src={selectedImage} alt="Staged upload" className="w-full h-full object-contain" />
          </div>

          <div className="space-y-3 pt-2 border-t border-slate-800/80">
            <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
              <FileText className="w-4 h-4 text-cyan-400" />
              Image Information
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800/80">
                <div className="text-[10px] text-slate-500 font-mono">FILE NAME</div>
                <div className="font-medium text-slate-200 truncate mt-0.5">{imageMeta.name}</div>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800/80">
                <div className="text-[10px] text-slate-500 font-mono">RESOLUTION</div>
                <div className="font-medium text-slate-200 font-mono mt-0.5">{imageMeta.dimensions || 'Detecting...'}</div>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800/80">
                <div className="text-[10px] text-slate-500 font-mono">FILE SIZE</div>
                <div className="font-medium text-slate-200 font-mono mt-0.5">{imageMeta.size}</div>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800/80">
                <div className="text-[10px] text-slate-500 font-mono">FORMAT</div>
                <div className="font-medium text-slate-200 font-mono mt-0.5">{imageMeta.type}</div>
              </div>
            </div>
          </div>

          <div className="pt-4 flex items-center gap-3">
            <button
              onClick={handleRunAnalysis}
              className="flex-1 py-3 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 active:bg-cyan-500 rounded-xl transition-all shadow-md shadow-cyan-950 cursor-pointer flex items-center justify-center gap-2"
            >
              <span>Analyze Image</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={handleReset}
              className="px-5 py-3 text-xs font-medium text-slate-400 hover:text-slate-200 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-xl transition-colors cursor-pointer"
            >
              Remove
            </button>
          </div>
        </div>
      ) : (
        /* State D: Centered Large Upload Dropzone */
        <div className="space-y-8">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragOver(true);
            }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragOver(false);
              const file = e.dataTransfer.files?.[0];
              if (file) handleStageFile(file);
            }}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-10 sm:p-16 text-center transition-all cursor-pointer relative overflow-hidden ${
              isDragOver
                ? 'border-cyan-400 bg-cyan-950/20'
                : 'border-slate-800 hover:border-slate-700 bg-slate-900/40 hover:bg-slate-900/70'
            }`}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleStageFile(file);
              }}
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
            />

            <div className="space-y-5 max-w-md mx-auto">
              <div className="w-16 h-16 rounded-2xl bg-cyan-950/60 border border-cyan-500/30 text-cyan-400 flex items-center justify-center mx-auto shadow-inner">
                <Upload className="w-7 h-7" />
              </div>

              <div className="space-y-1.5">
                <div className="text-lg font-semibold text-slate-100">
                  Drop your image here
                </div>
                <div className="text-xs text-slate-400 font-mono">or</div>
                <div>
                  <span className="inline-block px-4 py-2 rounded-lg bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500/20 border border-cyan-500/30 text-xs font-semibold transition-colors">
                    Browse Files
                  </span>
                </div>
              </div>

              <div className="pt-2 text-xs font-mono text-slate-500 space-y-0.5">
                <div>JPG • PNG • WEBP</div>
                <div>Maximum 20 MB</div>
              </div>
            </div>
          </div>

          {/* Quick Benchmark Preset Selectors */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-400 border-b border-slate-800 pb-2">
              <span className="font-semibold uppercase tracking-wider text-slate-300">
                Or Test With Verified Benchmark Presets
              </span>
              <span>1-click inspection</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {SAMPLE_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => handleLoadPreset(preset)}
                  className="p-3.5 rounded-xl bg-slate-900/60 hover:bg-slate-900 border border-slate-800 hover:border-slate-700 text-left transition-colors flex items-center gap-3.5 cursor-pointer group"
                >
                  <div className="w-14 h-14 rounded-lg overflow-hidden bg-slate-950 shrink-0 border border-slate-800">
                    <img
                      src={preset.imageSrc}
                      alt={preset.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                  </div>
                  <div className="space-y-0.5 overflow-hidden">
                    <div className="text-xs font-semibold text-slate-200 group-hover:text-cyan-400 transition-colors truncate">
                      {preset.title}
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono truncate">
                      Category: {preset.category}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
