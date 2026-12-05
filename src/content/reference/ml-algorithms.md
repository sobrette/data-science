| Algorithm | Task | Strengths | Weaknesses | Needs scaling? | Start with when… |
|---|---|---|---|---|---|
| Linear regression | regression | Fast, interpretable, strong baseline | Only linear relationships (unless you engineer features); sensitive to outliers | For regularised variants | You need explanation or a baseline |
| Ridge / Lasso / Elastic Net | regression | Handle many correlated features; Lasso selects features | Still linear | Yes | Many features, risk of overfitting |
| Logistic regression | classification | Calibrated-ish probabilities, interpretable, fast | Linear boundary | Yes (with regularisation) | Baseline for any classification |
| k-nearest neighbours | both | No training, flexible boundary | Slow prediction, curse of dimensionality | Yes | Small, low-dimensional data |
| Naive Bayes | classification | Very fast, good for text | Independence assumption | No | Text classification baseline |
| Decision tree | both | Interpretable rules, handles mixed types | Overfits, unstable | No | You need explainable rules |
| Random forest | both | Robust, little tuning, handles non-linearity | Larger, less interpretable | No | Strong tabular default |
| Gradient boosting (XGBoost / LightGBM / CatBoost) | both | Usually best on tabular data | More tuning, can overfit | No | You need top accuracy on tables |
| SVM | both | Effective in high dimensions, kernels | Slow on large n; probabilities need calibration | Yes | Medium-sized, high-dimensional data |
| k-means | clustering | Simple, scalable | Assumes spherical clusters; choose k | Yes | Quick segmentation |
| DBSCAN | clustering | Finds arbitrary shapes, flags noise | Sensitive to eps; varying densities | Yes | Spatial or noisy clusters |
| PCA | dim. reduction | Fast, removes correlation | Linear; components hard to interpret | Yes | Visualisation, compression |
| Isolation Forest | anomaly detection | Scales well, no labels | Contamination parameter | No | Unlabelled anomalies |
| Neural networks | both | Images, text, audio, huge data | Data-hungry, costly, opaque | Yes | Unstructured data |

**Rule of thumb:** dummy baseline → linear/logistic model → random forest / gradient boosting. Only move on when the simpler model is demonstrably not good enough.
