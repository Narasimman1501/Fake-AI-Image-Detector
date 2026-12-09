"""
TruthLens - Explainable AI (Grad-CAM)
Gradient-weighted Class Activation Mapping for CNNs.
Visualizes the spatial regions in an image that influenced the model's classification.
"""

import base64
import io
from typing import Optional, Tuple
import numpy as np
from PIL import Image
import torch
import torch.nn.functional as F


class GradCAM:
    """
    Grad-CAM implementation for Convolutional Neural Networks.
    Hooks into activations and gradients of the target convolutional layer.
    """

    def __init__(self, model: torch.nn.Module, target_layer: torch.nn.Module):
        self.model = model
        self.target_layer = target_layer
        self.gradients = None
        self.activations = None
        self.hook_handles = []
        self._register_hooks()

    def _register_hooks(self):
        def forward_hook(module, input, output):
            self.activations = output.detach()

        def backward_hook(module, grad_input, grad_output):
            self.gradients = grad_output[0].detach()

        self.hook_handles.append(self.target_layer.register_forward_hook(forward_hook))
        self.hook_handles.append(self.target_layer.register_full_backward_hook(backward_hook))

    def remove_hooks(self):
        for handle in self.hook_handles:
            handle.remove()
        self.hook_handles = []

    def generate_heatmap(
        self,
        input_tensor: torch.Tensor,
        target_class_idx: Optional[int] = None,
    ) -> np.ndarray:
        """
        Computes the Grad-CAM activation map for the given input and class.
        Returns a normalized 2D numpy array with values in [0.0, 1.0].
        """
        self.model.eval()
        self.model.zero_grad()

        # Forward pass
        logits = self.model(input_tensor)

        if target_class_idx is None:
            target_class_idx = int(torch.argmax(logits, dim=1).item())

        # Target score for backpropagation
        score = logits[0, target_class_idx]

        # Backward pass to obtain gradients at target layer
        score.backward(retain_graph=True)

        if self.gradients is None or self.activations is None:
            raise RuntimeError("Grad-CAM hooks failed to capture gradients or activations.")

        # Global average pooling of gradients: weights alpha_k = (1/Z) * sum_i sum_j (d y^c / d A_ij^k)
        weights = torch.mean(self.gradients, dim=(2, 3), keepdim=True)  # Shape: (1, Channels, 1, 1)

        # Weighted combination of activation maps
        cam = torch.sum(weights * self.activations, dim=1, keepdim=True)  # Shape: (1, 1, H, W)

        # Apply ReLU to focus only on positive influences
        cam = F.relu(cam)

        # Resize to input dimensions
        _, _, H, W = input_tensor.shape
        cam = F.interpolate(cam, size=(H, W), mode="bilinear", align_corners=False)
        cam = cam.squeeze().cpu().numpy()

        # Min-max normalization
        min_val = np.min(cam)
        max_val = np.max(cam)
        if max_val - min_val > 1e-8:
            heatmap = (cam - min_val) / (max_val - min_val)
        else:
            heatmap = np.zeros_like(cam)

        return heatmap


def colormap_jet(values: np.ndarray) -> np.ndarray:
    """
    Pure Python/NumPy Jet/Turbo colormap implementation
    (no OpenCV dependency required if cv2 is absent).
    Maps float values in [0.0, 1.0] to RGB uint8 array (H, W, 3).
    """
    v = np.clip(values, 0.0, 1.0)
    
    # 4-segment piecewise linear RGB gradient
    r = np.clip(1.5 - np.abs(v * 4.0 - 3.0), 0.0, 1.0)
    g = np.clip(1.5 - np.abs(v * 4.0 - 2.0), 0.0, 1.0)
    b = np.clip(1.5 - np.abs(v * 4.0 - 1.0), 0.0, 1.0)
    
    rgb = np.stack([r, g, b], axis=-1)
    return (rgb * 255).astype(np.uint8)


def create_gradcam_overlay(
    original_pil_image: Image.Image,
    heatmap: np.ndarray,
    alpha: float = 0.45,
) -> Tuple[Image.Image, Image.Image, str]:
    """
    Blends the Grad-CAM heatmap with the original image.
    Returns:
    - Overlay PIL Image
    - Standalone Heatmap PIL Image
    - Base64 encoded PNG data URI of overlay
    """
    orig_w, orig_h = original_pil_image.size
    
    # Resize heatmap to original image size
    heatmap_pil = Image.fromarray((heatmap * 255).astype(np.uint8)).resize(
        (orig_w, orig_h), Image.Resampling.BILINEAR
    )
    heatmap_normalized = np.array(heatmap_pil).astype(np.float32) / 255.0
    colored_heatmap_arr = colormap_jet(heatmap_normalized)
    colored_heatmap_pil = Image.fromarray(colored_heatmap_arr)

    # Blend original and heatmap
    orig_arr = np.array(original_pil_image.convert("RGB")).astype(np.float32)
    overlay_arr = (1.0 - alpha) * orig_arr + alpha * colored_heatmap_arr.astype(np.float32)
    overlay_arr = np.clip(overlay_arr, 0, 255).astype(np.uint8)
    overlay_pil = Image.fromarray(overlay_arr)

    # Encode overlay to base64 data URI
    buffer = io.BytesIO()
    overlay_pil.save(buffer, format="JPEG", quality=88)
    base64_str = base64.b64encode(buffer.getvalue()).decode("utf-8")
    data_uri = f"data:image/jpeg;base64,{base64_str}"

    return overlay_pil, colored_heatmap_pil, data_uri
