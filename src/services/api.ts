import { AnalysisResult, HistoryRecord, ModelInfo, ModelMetrics, SamplePreset } from '../types';

// Built-in verified sample presets for instant demonstration & testing
export const SAMPLE_PRESETS: SamplePreset[] = [
  {
    id: 'sample-real-1',
    title: 'Artisan Watchmaker Workshop',
    category: 'Authentic Photo',
    expected: 'REAL',
    description: 'Documentary 35mm optical photograph with natural Bayer sensor noise, dust motes, and mechanical depth of field.',
    imageSrc: '/src/assets/images/sample_authentic_photo_1790396202559.jpg',
  },
  {
    id: 'sample-ai-1',
    title: 'Synthetic Iridescent Portrait',
    category: 'AI Generated',
    expected: 'AI_GENERATED',
    description: 'Diffusion model generation with porcelain micro-texture smoothing and characteristic latent space specular reflections.',
    imageSrc: '/src/assets/images/sample_ai_diffusion_1790396213169.jpg',
  },
  {
    id: 'sample-manip-1',
    title: 'Astronaut Mountain Splice',
    category: 'Photo Manipulated',
    expected: 'MANIPULATED',
    description: 'Digital collage composite displaying resampling boundary gradients and localized illumination angle discordance.',
    imageSrc: '/src/assets/images/sample_manipulated_splice_1790396227016.jpg',
  },
];

export async function checkServerHealth(): Promise<boolean> {
  try {
    const res = await fetch('/api/health');
    return res.ok;
  } catch {
    return false;
  }
}

export async function fetchModelInfo(): Promise<ModelInfo> {
  const res = await fetch('/api/model-info');
  if (!res.ok) {
    throw new Error('Failed to retrieve model specification.');
  }
  return res.json();
}

export async function fetchModelMetrics(): Promise<ModelMetrics> {
  const res = await fetch('/api/metrics');
  if (!res.ok) {
    throw new Error('Failed to retrieve model performance benchmarks.');
  }
  return res.json();
}

export async function fetchHistory(): Promise<HistoryRecord[]> {
  const res = await fetch('/api/history');
  if (!res.ok) {
    return [];
  }
  return res.json();
}

export async function deleteHistoryRecord(id: string): Promise<boolean> {
  try {
    const res = await fetch(`/api/history/${encodeURIComponent(id)}`, { method: 'DELETE' });
    return res.ok;
  } catch {
    return false;
  }
}

export async function clearAllHistory(): Promise<boolean> {
  try {
    const res = await fetch('/api/history', { method: 'DELETE' });
    return res.ok;
  } catch {
    return false;
  }
}

export async function analyzeImage(
  imageBase64: string,
  uncertaintyThreshold: number = 0.60
): Promise<AnalysisResult> {
  const res = await fetch('/api/analyze', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      image_base64: imageBase64,
      uncertainty_threshold: uncertaintyThreshold,
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Analysis failed.' }));
    throw new Error(err.error || 'Server failed to process image analysis.');
  }

  return res.json();
}

export function convertFileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
}

export async function convertImageUrlToBase64(url: string): Promise<string> {
  const response = await fetch(url);
  const blob = await response.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(blob);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
}
