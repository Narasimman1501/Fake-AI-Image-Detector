"""
TruthLens - Image Preprocessing Pipeline
Ensures identical preprocessing during training, validation, and inference.
"""

from typing import Tuple
from PIL import Image
import torchvision.transforms as transforms

# Default input dimensions for EfficientNet-B4 / Xception backbones
INPUT_SIZE: Tuple[int, int] = (380, 380)

# Standard ImageNet normalization coefficients (used by pretrained backbones)
NORMALIZE_MEAN = [0.485, 0.456, 0.406]
NORMALIZE_STD = [0.229, 0.224, 0.225]


def get_inference_transforms(input_size: Tuple[int, int] = INPUT_SIZE) -> transforms.Compose:
    """
    Transforms applied to uploaded images during inference:
    1. Resize slightly larger than target input
    2. Center crop to target input dimension
    3. Convert to tensor (scales pixel values [0, 255] to [0.0, 1.0])
    4. Normalize using standard distribution constants
    """
    resize_dim = int(input_size[0] * 1.14)
    return transforms.Compose([
        transforms.Resize((resize_dim, resize_dim), interpolation=transforms.InterpolationMode.BICUBIC),
        transforms.CenterCrop(input_size),
        transforms.ToTensor(),
        transforms.Normalize(mean=NORMALIZE_MEAN, std=NORMALIZE_STD),
    ])


def get_training_transforms(input_size: Tuple[int, int] = INPUT_SIZE) -> transforms.Compose:
    """
    Data augmentation transforms applied during model training:
    - Random resized crop
    - Random horizontal flip
    - Subtle color jitter (brightness, contrast, saturation)
    - Random slight rotation
    - Normalization
    """
    return transforms.Compose([
        transforms.RandomResizedCrop(input_size, scale=(0.8, 1.0), interpolation=transforms.InterpolationMode.BICUBIC),
        transforms.RandomHorizontalFlip(p=0.5),
        transforms.ColorJitter(brightness=0.1, contrast=0.1, saturation=0.1, hue=0.02),
        transforms.RandomRotation(degrees=10),
        transforms.ToTensor(),
        transforms.Normalize(mean=NORMALIZE_MEAN, std=NORMALIZE_STD),
    ])


def get_validation_transforms(input_size: Tuple[int, int] = INPUT_SIZE) -> transforms.Compose:
    """
    Transforms applied during validation and test evaluation.
    Matches inference pipeline for unbiased metric evaluation.
    """
    return get_inference_transforms(input_size)


def validate_and_open_image(image_source) -> Image.Image:
    """
    Validates file format and converts to RGB 3-channel PIL Image.
    Rejects corrupted or non-image payloads.
    """
    if isinstance(image_source, Image.Image):
        img = image_source
    else:
        img = Image.open(image_source)

    # Convert grayscale, RGBA, or CMYK to standard 3-channel RGB
    if img.mode != 'RGB':
        img = img.convert('RGB')

    # Validate image dimensions (minimum 32x32)
    width, height = img.size
    if width < 32 or height < 32:
        raise ValueError(f"Image too small ({width}x{height}). Minimum required dimensions are 32x32 pixels.")
    
    return img
