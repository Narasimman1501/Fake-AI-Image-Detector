"""
TruthLens - PyTorch Dataset Loader
Supports organized directory structure:
dataset/
  train/
    real/
    ai_generated/
    manipulated/
  validation/
    ...
  test/
    ...
"""

import os
from typing import Callable, List, Optional, Tuple
from PIL import Image
from torch.utils.data import Dataset

from backend.models.detector import CLASS_TO_IDX, CLASSES


class TruthLensDataset(Dataset):
    """
    Standard PyTorch dataset for image authenticity classification.
    Reads images categorized into 'real', 'ai_generated', and 'manipulated' subfolders.
    """

    def __init__(
        self,
        root_dir: str,
        split: str = "train",
        transform: Optional[Callable] = None,
        allowed_extensions: Tuple[str, ...] = (".jpg", ".jpeg", ".png", ".webp", ".bmp", ".tiff"),
    ):
        self.split_dir = os.path.join(root_dir, split)
        self.transform = transform
        self.samples: List[Tuple[str, int]] = []
        self.class_counts = {cls_name: 0 for cls_name in CLASSES}

        # Scan directories
        for class_name in CLASSES:
            folder_key = class_name.lower()
            class_folder = os.path.join(self.split_dir, folder_key)
            class_idx = CLASS_TO_IDX[class_name]

            if os.path.isdir(class_folder):
                for fname in sorted(os.listdir(class_folder)):
                    if fname.lower().endswith(allowed_extensions):
                        full_path = os.path.join(class_folder, fname)
                        self.samples.append((full_path, class_idx))
                        self.class_counts[class_name] += 1

    def __len__(self) -> int:
        return len(self.samples)

    def __getitem__(self, idx: int):
        img_path, label = self.samples[idx]
        image = Image.open(img_path).convert("RGB")

        if self.transform:
            image = self.transform(image)

        return image, label

    def get_class_weights(self):
        """
        Computes inverse class frequency weights for addressing dataset imbalances.
        """
        total = sum(self.class_counts.values())
        if total == 0:
            return [1.0, 1.0, 1.0]

        weights = []
        for cls_name in CLASSES:
            count = self.class_counts[cls_name]
            # Inverse frequency with smoothing
            w = total / (len(CLASSES) * max(count, 1))
            weights.append(w)
        return weights
