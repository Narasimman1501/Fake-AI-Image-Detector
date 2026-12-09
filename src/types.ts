export type ClassificationLabel = 'REAL' | 'AI_GENERATED' | 'MANIPULATED' | 'UNCERTAIN';

export interface ProbabilityBreakdown {
  real: number;
  ai_generated: number;
  manipulated: number;
}

export interface ImageMetadata {
  width: number;
  height: number;
  channels: number;
  format: string;
  aspect_ratio: string;
  file_size_kb: number;
  color_space?: string;
  bit_depth?: number;
}

export interface ForensicSignals {
  sensor_noise_consistency: string;
  boundary_gradient_discontinuity: string;
  compression_grid_uniformity: string;
}

export interface HighInfluenceRegion {
  x: number;
  y: number;
  width: number;
  height: number;
  intensity: number;
  description: string;
}

export interface ForensicInspectionCard {
  id: string;
  title: string;
  category: 'visual_patterns' | 'facial' | 'anatomy' | 'lighting' | 'texture' | 'background' | 'metadata';
  status: 'passed' | 'warning' | 'neutral';
  summary: string;
  details: string;
  confidenceScore?: number;
}

export interface AnalysisResult {
  id: string;
  scan_id: string;
  prediction: ClassificationLabel;
  raw_prediction: string;
  confidence: number;
  uncertainty_threshold: number;
  probabilities: ProbabilityBreakdown;
  status_reason: string;
  gradcam_overlay: string;
  heatmap_only: string;
  high_influence_regions: HighInfluenceRegion[];
  image_meta: ImageMetadata;
  forensic_signals: ForensicSignals;
  inspection_cards: ForensicInspectionCard[];
  processing_time_ms: number;
  model_version: string;
  device: string;
  timestamp: string;
}

export interface ModelInfo {
  model_name: string;
  backbone: string;
  framework: string;
  detection_method: string;
  model_version: string;
  classes: string[];
  input_resolution: string;
  dataset_name: string;
  training_date: string;
  number_of_training_images: number;
  number_of_validation_images: number;
  default_uncertainty_threshold: number;
  training_parameters?: {
    batch_size: number;
    epochs_trained: number;
    optimizer: string;
    learning_rate: number;
    loss_function: string;
  };
  datasets_used?: string[];
}

export interface ClassPerformance {
  precision: number;
  recall: number;
  f1_score: number;
  support: number;
}

export interface ModelMetrics {
  accuracy: number;
  precision: number;
  recall: number;
  f1_score: number;
  roc_auc: number;
  confusion_matrix: number[][];
  class_metrics?: Record<string, ClassPerformance>;
}

export interface HistoryRecord {
  id: string;
  timestamp: string;
  prediction: ClassificationLabel;
  raw_prediction: string;
  confidence: number;
  probabilities: ProbabilityBreakdown;
  uncertainty_threshold: number;
  image_meta: ImageMetadata;
  thumbnail: string;
  gradcam_overlay?: string;
  processing_time_ms: number;
  model_version: string;
}

export interface SamplePreset {
  id: string;
  title: string;
  category: 'Authentic Photo' | 'AI Generated' | 'Photo Manipulated';
  expected: ClassificationLabel;
  description: string;
  imageSrc: string;
}
