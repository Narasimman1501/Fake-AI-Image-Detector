"""
TruthLens - Prediction and Inference Pipeline
Handles image validation, preprocessing, model inference,
confidence calculation, uncertainty handling, and Grad-CAM explainability.
"""

import time
from typing import Any, Dict, Optional, Union
import numpy as np
from PIL import Image
import torch
import torch.nn.functional as F

from backend.models.detector import CLASSES, IDX_TO_CLASS, TruthLensDetector, load_model
from backend.models.explainability import GradCAM, create_gradcam_overlay
from backend.models.preprocess import get_inference_transforms, validate_and_open_image

DEFAULT_UNCERTAINTY_THRESHOLD = 0.60


class TruthLensPredictor:
    """
    Inference coordinator for TruthLens.
    Runs validation, forward pass, confidence thresholding, and Grad-CAM explainability.
    """

    def __init__(
        self,
        checkpoint_path: Optional[str] = "trained_models/truthlens_model.pth",
        device: Optional[str] = None,
        uncertainty_threshold: float = DEFAULT_UNCERTAINTY_THRESHOLD,
    ):
        self.torch_device = torch.device(
            device if device else ("cuda" if torch.cuda.is_available() else "cpu")
        )
        self.model, self.device = load_model(
            checkpoint_path=checkpoint_path,
            device=self.torch_device,
        )
        self.transforms = get_inference_transforms()
        self.uncertainty_threshold = uncertainty_threshold
        self.gradcam = GradCAM(self.model, self.model.target_layer)

    def set_uncertainty_threshold(self, threshold: float):
        """Allows dynamic adjustment of the uncertainty threshold."""
        self.uncertainty_threshold = max(0.30, min(0.99, float(threshold)))

    def predict(
        self,
        image_input: Union[str, Image.Image, bytes],
        uncertainty_threshold: Optional[float] = None,
        generate_explainability: bool = True,
    ) -> Dict[str, Any]:
        """
        Executes complete inference pipeline on an uploaded image.
        """
        start_time = time.time()
        threshold = (
            uncertainty_threshold
            if uncertainty_threshold is not None
            else self.uncertainty_threshold
        )

        # 1. Validation & format normalization
        pil_image = validate_and_open_image(image_input)
        width, height = pil_image.size

        # 2. Preprocess to tensor
        input_tensor = self.transforms(pil_image).unsqueeze(0).to(self.device)

        # 3. Model forward pass
        self.model.eval()
        with torch.set_grad_enabled(generate_explainability):
            input_tensor.requires_grad = True
            logits = self.model(input_tensor)
            probabilities_tensor = F.softmax(logits, dim=1).squeeze(0)

        probs_np = probabilities_tensor.detach().cpu().numpy()
        prob_dict = {
            "real": float(round(float(probs_np[0]), 4)),
            "ai_generated": float(round(float(probs_np[1]), 4)),
            "manipulated": float(round(float(probs_np[2]), 4)),
        }

        # 4. Determine winning class and top confidence
        top_idx = int(np.argmax(probs_np))
        raw_prediction = IDX_TO_CLASS[top_idx]
        confidence = float(round(float(probs_np[top_idx]), 4))

        # 5. Uncertainty threshold logic
        # If the highest probability is below the configurable threshold, classify as UNCERTAIN
        if confidence < threshold:
            final_prediction = "UNCERTAIN"
            status_reason = (
                f"Model confidence ({confidence:.1%}) is below threshold ({threshold:.1%}). "
                "The image displays ambiguous statistical markers."
            )
        else:
            final_prediction = raw_prediction
            status_reason = f"Classified with {confidence:.1%} confidence."

        # 6. Generate Grad-CAM Explainability Heatmap
        gradcam_overlay_uri = None
        heatmap_uri = None
        if generate_explainability:
            try:
                heatmap = self.gradcam.generate_heatmap(
                    input_tensor=input_tensor,
                    target_class_idx=top_idx,
                )
                _, _, gradcam_overlay_uri = create_gradcam_overlay(
                    pil_image, heatmap, alpha=0.48
                )
            except Exception as e:
                print(f"[TruthLens] Grad-CAM generation warning: {e}")

        elapsed_ms = round((time.time() - start_time) * 1000, 1)

        return {
            "prediction": final_prediction,
            "raw_prediction": raw_prediction,
            "confidence": confidence,
            "uncertainty_threshold": threshold,
            "probabilities": prob_dict,
            "status_reason": status_reason,
            "gradcam_overlay": gradcam_overlay_uri,
            "image_meta": {
                "width": width,
                "height": height,
                "channels": 3,
                "format": getattr(pil_image, "format", "JPEG") or "JPEG",
                "aspect_ratio": f"{width}:{height}",
            },
            "processing_time_ms": elapsed_ms,
            "model_version": "v1.2.0-efficientnet-b4",
            "device": str(self.device),
        }
