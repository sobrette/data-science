## Regression

| Metric | Use when | Watch out |
|---|---|---|
| MAE | Errors cost linearly; robust to outliers | Same units as target |
| RMSE | Large errors are disproportionately bad | Sensitive to outliers |
| MAPE | Stakeholders think in % | Undefined/huge when actuals near 0 |
| R² | Explaining variance relative to the mean | Can be negative on test data; not a goodness-of-business metric |

## Classification

| Metric | Use when | Watch out |
|---|---|---|
| Accuracy | Classes balanced, errors equally costly | Misleading under imbalance |
| Precision | False positives are expensive (spam filter, fraud investigation cost) | Ignores missed positives |
| Recall | False negatives are expensive (disease screening, fraud losses) | Ignores false alarms |
| F1 | Balance precision and recall | Ignores true negatives; threshold-dependent |
| ROC-AUC | Ranking quality across thresholds | Optimistic under heavy imbalance |
| PR-AUC (average precision) | Rare positive class | Baseline = prevalence |
| Log loss / Brier score | Probability quality matters | Needs calibrated probabilities |

## Choosing a threshold

1. Estimate the cost of a false positive (C_FP) and a false negative (C_FN).
2. For each threshold compute expected cost = FP·C_FP + FN·C_FN on validation data.
3. Choose the minimum; report precision/recall at that point.

## Clustering

| Metric | Meaning |
|---|---|
| Inertia | Within-cluster sum of squares (lower is tighter; always decreases with k) |
| Silhouette | −1 … 1; how much closer points are to their own cluster than the next |
| Davies–Bouldin | Lower is better |

## Forecasting

MAE, RMSE, MAPE, sMAPE and **MASE** (scaled against a naive forecast — values below 1 beat naive).
