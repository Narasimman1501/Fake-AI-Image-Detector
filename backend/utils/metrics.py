"""
TruthLens - Evaluation Metrics
Computes Confusion Matrix, Precision, Recall, F1-Score, and Accuracy.
"""

from typing import Dict, List, Any
import numpy as np


def compute_classification_metrics(
    y_true: List[int],
    y_pred: List[int],
    num_classes: int = 3,
    class_names: List[str] = None,
) -> Dict[str, Any]:
    """
    Computes rigorous confusion matrix and per-class / macro metrics
    without hard dependency on scikit-learn.
    """
    if class_names is None:
        class_names = ["REAL", "AI_GENERATED", "MANIPULATED"]

    y_t = np.array(y_true, dtype=int)
    y_p = np.array(y_pred, dtype=int)

    total = len(y_t)
    if total == 0:
        return {
            "accuracy": 0.0,
            "precision_macro": 0.0,
            "recall_macro": 0.0,
            "f1_macro": 0.0,
            "confusion_matrix": [[0] * num_classes for _ in range(num_classes)],
            "per_class": {},
        }

    # Confusion Matrix: row = true, col = pred
    matrix = np.zeros((num_classes, num_classes), dtype=int)
    for t, p in zip(y_t, y_p):
        if 0 <= t < num_classes and 0 <= p < num_classes:
            matrix[t, p] += 1

    accuracy = float(np.sum(np.diag(matrix)) / total)

    precisions = []
    recalls = []
    f1s = []
    per_class = {}

    for c in range(num_classes):
        tp = matrix[c, c]
        fp = np.sum(matrix[:, c]) - tp
        fn = np.sum(matrix[c, :]) - tp

        prec = float(tp / (tp + fp)) if (tp + fp) > 0 else 0.0
        rec = float(tp / (tp + fn)) if (tp + fn) > 0 else 0.0
        f1 = float(2 * (prec * rec) / (prec + rec)) if (prec + rec) > 0 else 0.0

        precisions.append(prec)
        recalls.append(rec)
        f1s.append(f1)

        c_name = class_names[c] if c < len(class_names) else str(c)
        per_class[c_name] = {
            "precision": round(prec, 4),
            "recall": round(rec, 4),
            "f1_score": round(f1, 4),
            "support": int(np.sum(matrix[c, :])),
        }

    precision_macro = float(np.mean(precisions))
    recall_macro = float(np.mean(recalls))
    f1_macro = float(np.mean(f1s))

    return {
        "accuracy": round(accuracy, 4),
        "precision_macro": round(precision_macro, 4),
        "recall_macro": round(recall_macro, 4),
        "f1_macro": round(f1_macro, 4),
        "confusion_matrix": matrix.tolist(),
        "class_names": class_names,
        "per_class": per_class,
        "total_samples": total,
    }
