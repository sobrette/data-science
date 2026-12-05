Start from **what you are comparing** and **the type of the outcome**. Check assumptions; when in doubt, a non-parametric test or bootstrap is a safe alternative.

| Question | Outcome type | Groups | Parametric test | Non-parametric alternative | Python |
|---|---|---|---|---|---|
| Is a mean different from a value? | numeric | 1 | one-sample t-test | Wilcoxon signed-rank | `stats.ttest_1samp`, `stats.wilcoxon` |
| Do two independent groups differ? | numeric | 2 | Welch's t-test | Mann–Whitney U | `stats.ttest_ind(a, b, equal_var=False)`, `stats.mannwhitneyu` |
| Before/after on the same units? | numeric | 2 paired | paired t-test | Wilcoxon signed-rank | `stats.ttest_rel`, `stats.wilcoxon` |
| Do 3+ groups differ? | numeric | 3+ | one-way ANOVA (Welch ANOVA if variances differ) | Kruskal–Wallis | `stats.f_oneway`, `stats.kruskal` |
| Do two proportions differ? | binary | 2 | two-proportion z-test | Fisher's exact (small counts) | `proportions_ztest`, `stats.fisher_exact` |
| Are two categorical variables associated? | categorical | table | chi-square test of independence | Fisher's exact (2×2) | `stats.chi2_contingency(pd.crosstab(a, b))` |
| Does a distribution match an expected one? | categorical | 1 | chi-square goodness of fit | — | `stats.chisquare` |
| Are two numeric variables related? | numeric × numeric | — | Pearson correlation | Spearman rank correlation | `stats.pearsonr`, `stats.spearmanr` |
| Effect of several predictors | numeric | — | linear regression | quantile regression | `smf.ols("y ~ x1 + x2", df)` |
| Any statistic, few assumptions | any | any | — | bootstrap CI / permutation test | `stats.bootstrap`, `stats.permutation_test` |

**Reminders**

- Decide hypotheses, α and sample size **before** looking at the data.
- Report effect sizes and confidence intervals, not just p-values.
- Many tests → adjust (Bonferroni, Holm, Benjamini–Hochberg via `statsmodels.stats.multitest.multipletests`).
- Statistical significance ≠ practical significance.
