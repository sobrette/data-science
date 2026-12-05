```python
import matplotlib.pyplot as plt
import seaborn as sns
```

## The object-oriented API (recommended)

```python
fig, ax = plt.subplots(figsize=(8, 4))            # one Figure, one Axes
ax.plot(x, y, label="revenue", marker="o")
ax.set(title="Monthly revenue", xlabel="Month", ylabel="GBP")
ax.legend(); ax.grid(alpha=0.3)
fig.tight_layout(); fig.savefig("revenue.png", dpi=150)
plt.show()

fig, axes = plt.subplots(2, 2, figsize=(10, 7))   # axes is a 2×2 NumPy array
axes[0, 0].hist(values, bins=30)
```

## Chart types

| Question | Matplotlib | Seaborn |
|---|---|---|
| Trend over time | `ax.plot(x, y)` | `sns.lineplot(data=df, x=, y=)` |
| Compare categories | `ax.bar(cats, vals)` / `ax.barh` | `sns.barplot(data=df, x=, y=)` |
| Distribution | `ax.hist(x, bins=30)` | `sns.histplot(x, kde=True)` |
| Distribution by group | `ax.boxplot([a, b])` | `sns.boxplot` / `sns.violinplot(data=df, x="g", y="v")` |
| Relationship | `ax.scatter(x, y, alpha=0.5)` | `sns.scatterplot(data=df, x=, y=, hue=)` |
| Correlation matrix | `ax.imshow(corr)` | `sns.heatmap(df.corr(numeric_only=True), annot=True)` |
| All pairs | — | `sns.pairplot(df, hue="class")` |

## Good practice

- Bars must start at zero; lines need not.
- Title states the takeaway; label axes with units.
- Use colour to encode meaning, not decoration; check colour-blind safety.
- Avoid 3-D and pie charts with many slices.
