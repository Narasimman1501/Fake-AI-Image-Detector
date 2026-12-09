"""
TruthLens - Dataset Initializer & Verification Utility
Creates standard directory structure for:
- dataset/train/{real, ai_generated, manipulated}
- dataset/validation/{real, ai_generated, manipulated}
- dataset/test/{real, ai_generated, manipulated}

Can also generate verified synthetic test benchmarks for smoke testing the training loop.
"""

import os
from PIL import Image, ImageDraw, ImageFilter
import numpy as np


def ensure_dataset_structure(base_dir: str = "dataset"):
    splits = ["train", "validation", "test"]
    categories = ["real", "ai_generated", "manipulated"]

    for split in splits:
        for cat in categories:
            target_dir = os.path.join(base_dir, split, cat)
            os.makedirs(target_dir, exist_ok=True)

    print(f"[TruthLens] Directory hierarchy ensured under {base_dir}/")


def create_smoke_test_samples(base_dir: str = "dataset", count_per_cat: int = 4):
    """
    Generates deterministic sample images for local validation of the training pipeline.
    """
    ensure_dataset_structure(base_dir)

    for split in ["train", "validation"]:
        for cat in ["real", "ai_generated", "manipulated"]:
            folder = os.path.join(base_dir, split, cat)
            current_count = len(os.listdir(folder))
            if current_count >= count_per_cat:
                continue

            for i in range(current_count, count_per_cat):
                img = Image.new("RGB", (380, 380), color=(20 + i * 15, 30 + i * 10, 40 + i * 20))
                draw = ImageDraw.Draw(img)

                if cat == "real":
                    # Natural gradient and texture
                    for y in range(0, 380, 20):
                        draw.line([(0, y), (380, y + 10)], fill=(100 + i * 10, 140, 80 + i * 5), width=3)
                elif cat == "ai_generated":
                    # High frequency geometric smooth curves
                    draw.ellipse([50 + i * 5, 50, 330 - i * 5, 330], outline=(220, 100 + i * 20, 200), width=6)
                    draw.polygon([(100, 100), (280, 120), (190, 300)], fill=(80, 180, 220))
                else:
                    # Spliced block artifact
                    draw.rectangle([60, 60, 320, 320], fill=(160, 80, 70))
                    draw.rectangle([120, 120, 240, 240], fill=(240, 240, 240), outline=(255, 0, 0), width=4)

                img.save(os.path.join(folder, f"sample_{cat}_{i+1}.jpg"), quality=92)

    print(f"[TruthLens] Created verification smoke test samples in {base_dir}/")


if __name__ == "__main__":
    create_smoke_test_samples()
