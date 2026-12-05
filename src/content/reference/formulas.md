## Descriptive statistics

| Quantity | Formula | Python |
|---|---|---|
| Mean | $\bar{x} = \frac{1}{n}\sum_{i=1}^{n} x_i$ | `np.mean(x)` |
| Sample variance | $s^2 = \frac{1}{n-1}\sum_{i=1}^{n}(x_i-\bar{x})^2$ | `np.var(x, ddof=1)` |
| Sample std | $s = \sqrt{s^2}$ | `np.std(x, ddof=1)` |
| Covariance | $\text{cov}(x,y) = \frac{1}{n-1}\sum (x_i-\bar{x})(y_i-\bar{y})$ | `np.cov(x, y)[0, 1]` |
| Pearson r | $r = \frac{\text{cov}(x,y)}{s_x s_y}$ | `np.corrcoef(x, y)[0, 1]` |
| z-score | $z = \frac{x-\mu}{\sigma}$ | `(x - x.mean()) / x.std()` |

## Probability

| Rule | Formula |
|---|---|
| Complement | $P(A^c) = 1 - P(A)$ |
| Addition | $P(A \cup B) = P(A) + P(B) - P(A \cap B)$ |
| Conditional | $P(A \mid B) = \frac{P(A \cap B)}{P(B)}$ |
| Bayes | $P(A \mid B) = \frac{P(B \mid A)\,P(A)}{P(B)}$ |
| Expectation | $E[X] = \sum_x x\,P(X=x)$ |
| Variance | $\text{Var}(X) = E[X^2] - (E[X])^2$ |
| Binomial | $P(X=k) = \binom{n}{k}p^k(1-p)^{n-k}$, mean $np$, var $np(1-p)$ |
| Poisson | $P(X=k) = \frac{\lambda^k e^{-\lambda}}{k!}$, mean = var = $\lambda$ |
| Normal pdf | $f(x) = \frac{1}{\sigma\sqrt{2\pi}} e^{-\frac{(x-\mu)^2}{2\sigma^2}}$ |

## Inference

| Quantity | Formula |
|---|---|
| Standard error of mean | $SE = \frac{s}{\sqrt{n}}$ |
| CI for a mean | $\bar{x} \pm t_{\alpha/2,\,n-1}\cdot\frac{s}{\sqrt{n}}$ |
| CI for a proportion | $\hat{p} \pm z_{\alpha/2}\sqrt{\frac{\hat{p}(1-\hat{p})}{n}}$ |
| Welch t | $t = \frac{\bar{x}_1-\bar{x}_2}{\sqrt{s_1^2/n_1 + s_2^2/n_2}}$ |
| Cohen's d | $d = \frac{\bar{x}_1-\bar{x}_2}{s_p}$ |

## Linear algebra and calculus

| Quantity | Formula |
|---|---|
| Dot product | $\mathbf{a}\cdot\mathbf{b} = \sum_i a_i b_i = \lVert a\rVert\lVert b\rVert\cos\theta$ |
| Matrix product | $(AB)_{ij} = \sum_k A_{ik}B_{kj}$ |
| Eigen equation | $A\mathbf{v} = \lambda\mathbf{v}$ |
| Chain rule | $\frac{d}{dx}f(g(x)) = f'(g(x))\,g'(x)$ |
| Gradient step | $\theta \leftarrow \theta - \eta\,\nabla_\theta L$ |

## Machine learning

| Quantity | Formula |
|---|---|
| MSE | $\frac{1}{n}\sum (y_i-\hat{y}_i)^2$ |
| MAE | $\frac{1}{n}\sum \lvert y_i-\hat{y}_i\rvert$ |
| $R^2$ | $1 - \frac{\sum (y_i-\hat{y}_i)^2}{\sum (y_i-\bar{y})^2}$ |
| OLS solution | $\hat{\beta} = (X^\top X)^{-1}X^\top y$ |
| Sigmoid | $\sigma(z) = \frac{1}{1+e^{-z}}$ |
| Log loss | $-\frac{1}{n}\sum [y\log\hat{p} + (1-y)\log(1-\hat{p})]$ |
| Gini impurity | $1 - \sum_k p_k^2$ |
| Entropy | $-\sum_k p_k \log_2 p_k$ |
| Precision / Recall | $\frac{TP}{TP+FP}$ / $\frac{TP}{TP+FN}$ |
| F1 | $2\cdot\frac{P\cdot R}{P+R}$ |
