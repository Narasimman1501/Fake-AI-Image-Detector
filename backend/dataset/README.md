# TruthLens Dataset Structure Guide

Organize your training, validation, and test datasets in this directory according to the following layout:

```text
dataset/
├── train/
│   ├── real/            <- Authentic unmodified digital photographs
│   ├── ai_generated/    <- Midjourney, Stable Diffusion, DALL-E, Flux, GAN images
│   └── manipulated/     <- Photoshoped, spliced, inpainted, or tampered images
├── validation/
│   ├── real/
│   ├── ai_generated/
│   └── manipulated/
└── test/
    ├── real/
    ├── ai_generated/
    └── manipulated/
```

### Supported Image Formats
- JPEG (`.jpg`, `.jpeg`)
- PNG (`.png`)
- WebP (`.webp`)
- TIFF (`.tif`, `.tiff`)
- BMP (`.bmp`)

### Recommended Public Datasets
1. **Real Photographs**:
   - RAISE Dataset (8,156 uncompressed authentic raw photos)
   - ImageNet / COCO authentic photography subsets
2. **AI Generated**:
   - GenImage Benchmark (Million-scale AI generated images across 8 generators)
   - CIFAKE (60,000 synthetic vs real images)
   - DiffusionDB (2M prompt/output pairs from Stable Diffusion)
3. **Manipulated**:
   - CASIA Image Tampering Detection Evaluation Database (v1.0 & v2.0)
   - COVERAGE (Copy-Move forgery database)
   - In-The-Wild Splice benchmark

### Running Preprocessing and Training
Once your images are copied into the folders, start training:

```bash
python backend/models/train.py --dataset dataset --backbone efficientnet_b4 --epochs 25 --batch-size 16
```
