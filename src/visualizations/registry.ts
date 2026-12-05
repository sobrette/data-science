import { lazy, type ComponentType, type LazyExoticComponent } from 'react';

export interface WidgetDef {
  id: string;
  title: string;
  category: 'Python' | 'NumPy & Pandas' | 'Probability & Statistics' | 'Machine Learning';
  description: string;
  component: LazyExoticComponent<ComponentType>;
}

export const WIDGETS: WidgetDef[] = [
  { id: 'object-references', title: 'Object references & mutability', category: 'Python', description: 'Names vs objects, aliasing, in-place mutation and == vs is.', component: lazy(() => import('./ObjectReferencesWidget')) },
  { id: 'slicing', title: 'Indexing & slicing', category: 'Python', description: 'Exact CPython slice semantics with negative indices and steps.', component: lazy(() => import('./SlicingWidget')) },
  { id: 'numpy-axes', title: 'NumPy dimensions & axes', category: 'NumPy & Pandas', description: 'What axis=0 and axis=1 really collapse.', component: lazy(() => import('./NumpyAxesWidget')) },
  { id: 'broadcasting', title: 'NumPy broadcasting', category: 'NumPy & Pandas', description: 'Apply the broadcasting rules to any pair of shapes.', component: lazy(() => import('./BroadcastingWidget')) },
  { id: 'dataframe-filter', title: 'DataFrame filtering', category: 'NumPy & Pandas', description: 'Boolean masks combined with &, | and ~.', component: lazy(() => import('./DataFrameFilterWidget')) },
  { id: 'dataframe-merge', title: 'DataFrame merging', category: 'NumPy & Pandas', description: 'inner / left / right / outer joins with pd.merge.', component: lazy(() => import('./DataFrameMergeWidget')) },
  { id: 'distributions', title: 'Probability distributions', category: 'Probability & Statistics', description: 'Normal, binomial, Poisson, exponential and uniform.', component: lazy(() => import('./DistributionsWidget')) },
  { id: 'clt', title: 'Sampling distributions & the CLT', category: 'Probability & Statistics', description: 'Means of non-normal samples become normal.', component: lazy(() => import('./CltWidget')) },
  { id: 'confidence-intervals', title: 'Confidence intervals', category: 'Probability & Statistics', description: 'Coverage of repeated t-intervals.', component: lazy(() => import('./ConfidenceIntervalWidget')) },
  { id: 'hypothesis-test', title: 'Hypothesis testing & power', category: 'Probability & Statistics', description: "Welch's t-test, p-values, Type I/II errors and power.", component: lazy(() => import('./HypothesisTestWidget')) },
  { id: 'linear-regression', title: 'Linear regression', category: 'Machine Learning', description: 'OLS fit, residuals, R² and outliers.', component: lazy(() => import('./LinearRegressionWidget')) },
  { id: 'gradient-descent', title: 'Gradient descent', category: 'Machine Learning', description: 'Learning rates, convergence and divergence on a loss surface.', component: lazy(() => import('./GradientDescentWidget')) },
  { id: 'logistic-regression', title: 'Logistic regression', category: 'Machine Learning', description: 'Sigmoid probabilities, decision boundary and regularisation.', component: lazy(() => import('./LogisticRegressionWidget')) },
  { id: 'decision-tree', title: 'Decision trees', category: 'Machine Learning', description: 'Gini splits, depth and overfitting.', component: lazy(() => import('./DecisionTreeWidget')) },
  { id: 'confusion-threshold', title: 'Confusion matrix & thresholds', category: 'Machine Learning', description: 'Precision, recall, ROC and PR curves under class imbalance.', component: lazy(() => import('./ConfusionThresholdWidget')) },
  { id: 'kmeans', title: 'K-means clustering', category: 'Machine Learning', description: 'Assignment and update steps, inertia and initialisation.', component: lazy(() => import('./KMeansWidget')) },
  { id: 'pca', title: 'Principal component analysis', category: 'Machine Learning', description: 'Eigenvectors of the covariance matrix and explained variance.', component: lazy(() => import('./PcaWidget')) },
  { id: 'neural-network', title: 'Neural networks', category: 'Machine Learning', description: 'Backpropagation learning a non-linear boundary.', component: lazy(() => import('./NeuralNetworkWidget')) },
  { id: 'time-series', title: 'Time-series decomposition', category: 'Machine Learning', description: 'Trend, seasonality and residuals.', component: lazy(() => import('./TimeSeriesWidget')) },
];

export const widgetById = (id: string) => WIDGETS.find((w) => w.id === id);
