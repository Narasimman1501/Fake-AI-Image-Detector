"""
TruthLens - Deep Learning Authenticity Model Architecture
Implements Transfer Learning with EfficientNet-B4 / Xception CNN backbone
and a custom classification head for:
- REAL (0)
- AI_GENERATED (1)
- MANIPULATED (2)
"""

import os
from typing import Dict, Optional, Tuple
import torch
import torch.nn as nn
import torchvision.models as models

# Supported class taxonomy
CLASSES = ["REAL", "AI_GENERATED", "MANIPULATED"]
NUM_CLASSES = len(CLASSES)
CLASS_TO_IDX = {cls_name: idx for idx, cls_name in enumerate(CLASSES)}
IDX_TO_CLASS = {idx: cls_name for idx, cls_name in enumerate(CLASSES)}


class TruthLensDetector(nn.Module):
    """
    TruthLens Convolutional Neural Network detector.
    Uses pretrained EfficientNet-B4 backbone with progressive fine-tuning
    and custom dual-stage classification head with dropout regularization.
    """

    def __init__(
        self,
        backbone_name: str = "efficientnet_b4",
        pretrained: bool = True,
        num_classes: int = NUM_CLASSES,
        dropout_rate: float = 0.35,
    ):
        super(TruthLensDetector, self).__init__()
        self.backbone_name = backbone_name
        self.num_classes = num_classes

        # Load backbone
        if backbone_name == "efficientnet_b4":
            weights = models.EfficientNet_B4_Weights.DEFAULT if pretrained else None
            base_model = models.efficientnet_b4(weights=weights)
            
            # The convolutional feature extractor
            self.features = base_model.features
            self.avgpool = base_model.avgpool
            in_features = base_model.classifier[1].in_features
            
            # Target layer for Grad-CAM explainability
            self.target_layer = self.features[-1]
        elif backbone_name == "resnet50":
            weights = models.ResNet50_Weights.DEFAULT if pretrained else None
            base_model = models.resnet50(weights=weights)
            self.features = nn.Sequential(*list(base_model.children())[:-2])
            self.avgpool = base_model.avgpool
            in_features = base_model.fc.in_features
            self.target_layer = self.features[-1]
        else:
            # Fallback to EfficientNet-B0 for lightweight profiles
            weights = models.EfficientNet_B0_Weights.DEFAULT if pretrained else None
            base_model = models.efficientnet_b0(weights=weights)
            self.features = base_model.features
            self.avgpool = base_model.avgpool
            in_features = base_model.classifier[1].in_features
            self.target_layer = self.features[-1]

        # Custom Transfer Learning Classification Head
        self.classifier = nn.Sequential(
            nn.Dropout(p=dropout_rate),
            nn.Linear(in_features, 512),
            nn.BatchNorm1d(512),
            nn.SiLU(inplace=True),
            nn.Dropout(p=dropout_rate * 0.75),
            nn.Linear(512, num_classes),
        )

    def extract_features(self, x: torch.Tensor) -> torch.Tensor:
        """Extract high-level convolutional feature maps before pooling."""
        return self.features(x)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        """
        Forward pass:
        Input: Tensor of shape (Batch_Size, 3, H, W)
        Output: Raw logits of shape (Batch_Size, num_classes)
        """
        feats = self.features(x)
        pooled = self.avgpool(feats)
        flattened = torch.flatten(pooled, 1)
        logits = self.classifier(flattened)
        return logits


def load_model(
    checkpoint_path: Optional[str] = None,
    device: Optional[torch.device] = None,
    backbone_name: str = "efficientnet_b4",
) -> Tuple[TruthLensDetector, torch.device]:
    """
    Initializes and loads the TruthLens detector.
    If checkpoint exists, loads weights; otherwise initializes with pretrained backbone weights.
    """
    if device is None:
        device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

    model = TruthLensDetector(backbone_name=backbone_name, pretrained=True)

    if checkpoint_path and os.path.exists(checkpoint_path):
        try:
            state_dict = torch.load(checkpoint_path, map_location=device)
            # Handle both raw state_dict and checkpoint dictionary with metadata
            if isinstance(state_dict, dict) and "state_dict" in state_dict:
                model.load_state_dict(state_dict["state_dict"])
            else:
                model.load_state_dict(state_dict)
            print(f"[TruthLens] Loaded weights from checkpoint: {checkpoint_path}")
        except Exception as e:
            print(f"[TruthLens] Warning: Could not load checkpoint ({e}). Using initialized backbone.")
    else:
        print("[TruthLens] No custom checkpoint found. Using pretrained backbone feature extractor.")

    model.to(device)
    model.eval()
    return model, device
