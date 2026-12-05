import type { QuizQuestion } from '../../types';

const quiz: QuizQuestion[] = [
  {
    id: 'p8m-1', kind: 'concept', reference: 'Figures and axes',
    prompt: 'In Matplotlib, what is an `Axes`?',
    options: [
      { text: 'The x and y axis lines only', why: 'Those are `Axis` objects inside an `Axes`.' },
      { text: 'One plot area, with its own data, axes, title and legend; a figure can contain several', why: 'Correct.' },
      { text: 'The whole image file', why: 'That is the `Figure`.' },
      { text: 'A colour map', why: 'Unrelated.' },
    ],
    correct: 1,
    explanation: '`fig, ax = plt.subplots()` creates one figure containing one axes.',
  },
  {
    id: 'p8m-2', kind: 'debugging', reference: 'Matplotlib',
    prompt: 'In a 2×2 grid built with `plt.subplots`, `plt.title("Revenue")` titled the wrong panel. What is the fix?',
    options: [
      { text: 'Call `plt.title` earlier', why: 'It still targets the "current" axes.' },
      { text: 'Use the object-oriented API: `axes[0, 0].set_title("Revenue")`', why: 'Correct.' },
      { text: 'Create a new figure', why: 'That does not target the panel.' },
      { text: 'Use `fig.title`', why: 'Figures have `suptitle` for an overall title, not panel titles.' },
    ],
    correct: 1,
    explanation: 'pyplot functions act on the most recently created or activated axes.',
  },
  {
    id: 'p8m-3', kind: 'concept', reference: 'Seaborn',
    prompt: 'What does `sns.barplot(data=tx, x="category", y="amount")` show by default?',
    options: [
      { text: 'The sum of amounts per category', why: 'The default estimator is the mean.' },
      { text: 'The mean amount per category with a 95% confidence interval', why: 'Correct.' },
      { text: 'The count of rows per category', why: 'That is `countplot`.' },
      { text: 'Every individual amount', why: 'That is `stripplot`.' },
    ],
    correct: 1,
    explanation: 'Pass `estimator="sum"` or `errorbar=None` to change this.',
  },
  {
    id: 'p8m-4', kind: 'scenario', reference: 'Choosing appropriate charts',
    prompt: 'You want to show how daily active users changed over the last 6 months. Which chart fits best?',
    options: [
      { text: 'Pie chart', why: 'Pie charts show parts of a whole, not change over time.' },
      { text: 'Line chart', why: 'Correct.' },
      { text: 'Box plot', why: 'That summarises distributions, losing the time order.' },
      { text: 'Heatmap of users × days', why: 'Possible for patterns, but not for the overall trend.' },
    ],
    correct: 1,
    explanation: 'A moving average helps with noisy daily series.',
  },
  {
    id: 'p8m-5', kind: 'concept', reference: 'Bar charts',
    prompt: 'Why must the value axis of a bar chart start at zero?',
    options: [
      { text: 'Matplotlib requires it', why: 'It allows any limits.' },
      { text: 'Bars encode values by length; a truncated axis exaggerates the differences', why: 'Correct.' },
      { text: 'To fit the labels', why: 'Unrelated.' },
      { text: 'It does not matter', why: 'It can make a 7% difference look like 300%.' },
    ],
    correct: 1,
    explanation: 'Dot plots and line charts can use a non-zero baseline, because they encode position, not length.',
  },
  {
    id: 'p8m-6', kind: 'concept', reference: 'Histograms',
    prompt: 'A histogram of order values has a long tail to the right. Which statement is true?',
    options: [
      { text: 'The mean is likely below the median', why: 'A right tail pulls the mean up.' },
      { text: 'The mean is likely above the median', why: 'Correct. Right skew.' },
      { text: 'The data is normally distributed', why: 'Normal distributions are symmetric.' },
      { text: 'There must be data errors', why: 'Skew is normal for money amounts.' },
    ],
    correct: 1,
    explanation: 'A log transform often makes such data roughly symmetric.',
  },
  {
    id: 'p8m-7', kind: 'concept', reference: 'Box plots',
    prompt: 'In a standard box plot, what do the box and whiskers show?',
    options: [
      { text: 'Mean ± standard deviation', why: 'That is an error-bar chart.' },
      { text: 'The interquartile range (Q1–Q3) with the median, and whiskers to the furthest points within 1.5 × IQR', why: 'Correct.' },
      { text: 'The minimum and maximum only', why: 'Points beyond the whiskers are drawn separately.' },
      { text: 'A 95% confidence interval', why: 'Box plots show the spread of the data, not uncertainty in an estimate.' },
    ],
    correct: 1,
    explanation: 'Overlay the points (`stripplot`) when the groups are small.',
  },
  {
    id: 'p8m-8', kind: 'scenario', reference: 'Violin plots',
    prompt: 'Two groups have similar means and medians, but you suspect one is made of two subpopulations. Which chart reveals that best?',
    options: [
      { text: 'A bar chart of means', why: 'It hides the distribution entirely.' },
      { text: 'A violin plot (or histogram/KDE per group)', why: 'Correct. The density shows two peaks.' },
      { text: 'A pie chart', why: 'Not for distributions.' },
      { text: 'A line chart', why: 'There is no ordered x-axis.' },
    ],
    correct: 1,
    explanation: 'Summary statistics can hide structure. Always plot the data.',
  },
  {
    id: 'p8m-9', kind: 'code-reading', reference: 'Heatmaps',
    prompt: 'Why pass `vmin=-1, vmax=1, cmap="RdBu_r"` when plotting a correlation matrix with `sns.heatmap`?',
    options: [
      { text: 'To make it faster', why: 'Speed is unaffected.' },
      { text: 'A diverging colour map centred on 0 with a fixed scale makes the sign and strength comparable across charts', why: 'Correct.' },
      { text: 'Correlations can exceed 1', why: 'They cannot.' },
      { text: 'To hide the diagonal', why: 'That needs a mask.' },
    ],
    correct: 1,
    explanation: 'Otherwise the largest value always looks darkest, however weak it is.',
  },
  {
    id: 'p8m-10', kind: 'concept', reference: 'Distribution plots',
    prompt: 'What does an ECDF plot show at x = 100?',
    options: [
      { text: 'The number of values equal to 100', why: 'That is a frequency.' },
      { text: 'The share of values less than or equal to 100', why: 'Correct.' },
      { text: 'The density at 100', why: 'That is a KDE.' },
      { text: 'The mean of values up to 100', why: 'Not an ECDF.' },
    ],
    correct: 1,
    explanation: 'Medians and percentiles can be read directly, with no bins or bandwidth to choose.',
  },
  {
    id: 'p8m-11', kind: 'concept', reference: 'Pair plots',
    prompt: 'Why does `sns.pairplot(...)` not accept `ax=`?',
    options: [
      { text: 'It is a figure-level function that creates its own grid of axes', why: 'Correct. It returns a PairGrid.' },
      { text: 'It is deprecated', why: 'It is current.' },
      { text: 'It only works in notebooks', why: 'It works anywhere.' },
      { text: 'It uses Plotly', why: 'It uses Matplotlib.' },
    ],
    correct: 0,
    explanation: 'Other figure-level functions: `displot`, `catplot`, `relplot`, `lmplot`.',
  },
  {
    id: 'p8m-12', kind: 'scenario', reference: 'Subplots',
    prompt: 'Six small-multiple charts show monthly revenue per category. Readers will compare the levels between panels. What is essential?',
    options: [
      { text: 'A different colour per panel', why: 'Optional.' },
      { text: '`sharey=True`, so every panel uses the same y-scale', why: 'Correct.' },
      { text: 'A legend in every panel', why: 'The panel titles already name the category.' },
      { text: 'A 3-D effect', why: 'It distorts.' },
    ],
    correct: 1,
    explanation: 'Independent axes make a small category look as big as a large one.',
  },
  {
    id: 'p8m-13', kind: 'debugging', reference: 'Detecting misleading charts',
    prompt: 'A slide shows a cumulative revenue line rising every month and claims "consistent growth". What is the problem?',
    options: [
      { text: 'Nothing: the line rises', why: 'A cumulative sum of non-negative values always rises.' },
      { text: 'A cumulative total cannot fall, so it hides declines; look at the monthly values', why: 'Correct.' },
      { text: 'It should be a pie chart', why: 'A pie chart cannot show change over time.' },
      { text: 'The y-axis needs a log scale', why: 'That does not fix the problem.' },
    ],
    correct: 1,
    explanation: 'In the course data, Q4 was weaker than Q3, which is invisible in the cumulative line.',
  },
  {
    id: 'p8m-14', kind: 'scenario', reference: 'Interpreting visualizations',
    prompt: 'A chart shows category X\'s average order value doubling month on month. What should you check first?',
    options: [
      { text: 'The colour palette', why: 'Not the first concern.' },
      { text: 'How many orders are behind each point; a few large orders in a small group create big swings', why: 'Correct.' },
      { text: 'The font size', why: 'Not relevant.' },
      { text: 'Whether the chart is interactive', why: 'Not relevant.' },
    ],
    correct: 1,
    explanation: 'Show sample sizes or uncertainty alongside the values.',
  },
];

export default quiz;
