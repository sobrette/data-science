import type { QuizQuestion } from '../../types';

const quiz: QuizQuestion[] = [
  {
    id: 'p8p-1', kind: 'concept', reference: 'Plotly',
    prompt: 'What is a Plotly figure, structurally?',
    options: [
      { text: 'A PNG image', why: 'It is data, rendered as SVG/WebGL in the browser.' },
      { text: 'A JSON-like structure: a list of traces (`data`) plus a `layout`', why: 'Correct. plotly.js renders it.' },
      { text: 'A Matplotlib Figure', why: 'Plotly is a separate library.' },
      { text: 'An HTML template', why: 'HTML is one export format.' },
    ],
    correct: 1,
    explanation: 'Inspect it with `fig.to_dict()` or `fig.to_json()`.',
  },
  {
    id: 'p8p-2', kind: 'concept', reference: 'Plotly',
    prompt: 'When should you use Graph Objects instead of Plotly Express?',
    options: [
      { text: 'Always; Express is deprecated', why: 'Express is the recommended starting point.' },
      { text: 'When you need fine control or a chart Express does not provide, such as overlaid custom traces', why: 'Correct.' },
      { text: 'Only for 3-D charts', why: 'Express has 3-D charts too.' },
      { text: 'When the data is in a DataFrame', why: 'That is exactly Express\'s strength.' },
    ],
    correct: 1,
    explanation: 'Express returns Graph Objects figures, so the two can be mixed.',
  },
  {
    id: 'p8p-3', kind: 'debugging', reference: 'Colour, facets and hover data',
    prompt: '`px.scatter(df, color="bedrooms")` shows a continuous colour bar instead of one colour per bedroom count. What is the fix?',
    options: [
      { text: 'Use `color_discrete_sequence`', why: 'That only applies when the column is already treated as discrete.' },
      { text: 'Convert the column to strings (or categorical) first', why: 'Correct. Numeric columns are mapped to a continuous scale.' },
      { text: 'Sort the DataFrame', why: 'Sorting does not change the colour mapping.' },
      { text: 'Use `size=` instead', why: 'That changes the encoding, not the scale type.' },
    ],
    correct: 1,
    explanation: 'Use `category_orders` to control the legend order.',
  },
  {
    id: 'p8p-4', kind: 'concept', reference: 'Colour, facets and hover data',
    prompt: 'Why can you hide a colour group by clicking its legend entry in an Express chart?',
    options: [
      { text: 'Express creates one trace per colour group, and the legend toggles traces', why: 'Correct.' },
      { text: 'Plotly re-runs the Python code', why: 'Interactions run entirely in the browser.' },
      { text: 'Legends are images', why: 'They are interactive elements.' },
      { text: 'Only Dash supports this', why: 'Plain plotly.js supports it.' },
    ],
    correct: 0,
    explanation: 'Double-click an entry to isolate that group.',
  },
  {
    id: 'p8p-5', kind: 'syntax', reference: 'Customising: update methods',
    prompt: 'Which call adds a dotted horizontal reference line at the average?',
    options: [
      { text: '`fig.add_hline(y=avg, line_dash="dot")`', why: 'Correct.' },
      { text: '`fig.axhline(avg)`', why: 'That is the Matplotlib API.' },
      { text: '`fig.update_layout(hline=avg)`', why: 'Layout has no `hline` property.' },
      { text: '`px.line(y=avg)`', why: 'That creates a new figure.' },
    ],
    correct: 0,
    explanation: '`add_vrect` highlights a period; `add_annotation` adds text.',
  },
  {
    id: 'p8p-6', kind: 'code-reading', reference: 'Customising: update methods',
    prompt: 'What does `hovertemplate="%{x|%d %b}: £%{y:,.0f}<extra></extra>"` do?',
    options: [
      { text: 'Formats the tooltip as a date and a rounded currency value, and hides the trace-name box', why: 'Correct.' },
      { text: 'Changes the axis tick labels', why: 'That is `tickformat`.' },
      { text: 'Adds a title', why: 'Titles are set in the layout.' },
      { text: 'Exports to HTML', why: 'That is write_html.' },
    ],
    correct: 0,
    explanation: 'Number formats use d3-format syntax; dates use strftime-like codes.',
  },
  {
    id: 'p8p-7', kind: 'scenario', reference: 'Sharing interactive charts',
    prompt: 'A non-technical stakeholder needs an interactive chart by email, with no Python installed. What do you send?',
    options: [
      { text: 'The notebook', why: 'They cannot run it.' },
      { text: 'A standalone HTML file from `fig.write_html("chart.html", include_plotlyjs="cdn")`', why: 'Correct.' },
      { text: 'The JSON file', why: 'It needs a renderer.' },
      { text: 'A pickle of the figure', why: 'Unreadable without Python.' },
    ],
    correct: 1,
    explanation: 'For slides, export a static image with `write_image` (kaleido).',
  },
  {
    id: 'p8p-8', kind: 'concept', reference: 'Data storytelling',
    prompt: 'Which sequence best describes a data story?',
    options: [
      { text: 'Data cleaning → method → results → conclusion', why: 'That is the order you did the work, not the order an audience needs.' },
      { text: 'Context → insight → action', why: 'Correct.' },
      { text: 'Charts → tables → appendix', why: 'That lists formats, not a narrative.' },
      { text: 'Hypothesis → p-value', why: 'Too narrow.' },
    ],
    correct: 1,
    explanation: 'Lead with the answer (the pyramid principle).',
  },
  {
    id: 'p8p-9', kind: 'scenario', reference: 'Principles',
    prompt: 'Which chart title is most effective for an executive audience?',
    options: [
      { text: '"Revenue by category and half-year"', why: 'It describes the axes, not the message.' },
      { text: '"Sports and Groceries grew 65% in H2; Electronics fell 20%"', why: 'Correct. It states the finding.' },
      { text: '"Figure 3"', why: 'It carries no information.' },
      { text: '"Interesting trends!"', why: 'Vague.' },
    ],
    correct: 1,
    explanation: 'Put what is measured, and the sample size, in a subtitle.',
  },
  {
    id: 'p8p-10', kind: 'concept', reference: 'From exploratory to explanatory',
    prompt: 'How do explanatory charts differ from exploratory ones?',
    options: [
      { text: 'They show more series', why: 'Usually fewer.' },
      { text: 'They are made for an audience: one message, highlighted, annotated and decluttered', why: 'Correct.' },
      { text: 'They are always interactive', why: 'Often static.' },
      { text: 'They use more colours', why: 'Colour is used sparingly, for emphasis.' },
    ],
    correct: 1,
    explanation: 'Exploratory charts are quick and many; they are for you.',
  },
  {
    id: 'p8p-11', kind: 'scenario', reference: 'Writing numbers well',
    prompt: 'Which statement communicates a change best?',
    options: [
      { text: '"Sports grew."', why: 'Gives no magnitude.' },
      { text: '"Sports +£777.89."', why: 'An absolute amount without a baseline or percentage.' },
      { text: '"Sports revenue grew 65% (£1,197 → £1,974) from H1 to H2."', why: 'Correct. Relative change, baseline and period.' },
      { text: '"Sports revenue changed by 0.650127."', why: 'Too much precision, and no units.' },
    ],
    correct: 2,
    explanation: 'Round for the audience, and keep full precision in the appendix.',
  },
  {
    id: 'p8p-12', kind: 'scenario', reference: 'Writing numbers well',
    prompt: 'Your A/B test is inconclusive (the interval for the difference includes zero). How do you report it?',
    options: [
      { text: '"The treatment lost", because its observed rate was lower', why: 'The data cannot distinguish the variants.' },
      { text: '"The data cannot yet tell the variants apart; plausible effects range from X to Y. A larger test is needed."', why: 'Correct.' },
      { text: 'Omit it from the report', why: 'Hiding null results misleads.' },
      { text: 'Report only the p-value', why: 'Plain language and the range of effects are clearer.' },
    ],
    correct: 1,
    explanation: 'State the uncertainty honestly, and recommend the next step.',
  },
  {
    id: 'p8p-13', kind: 'concept', reference: 'The one-page summary',
    prompt: 'Where does the method detail belong in a one-page summary for decision-makers?',
    options: [
      { text: 'First, so they trust the result', why: 'Lead with the recommendation.' },
      { text: 'In an appendix, after the recommendation, evidence and caveats', why: 'Correct.' },
      { text: 'Nowhere', why: 'It must be available for scrutiny.' },
      { text: 'In the chart titles', why: 'Titles state findings.' },
    ],
    correct: 1,
    explanation: 'Caveats stay in the main body; method details go in the appendix.',
  },
  {
    id: 'p8p-14', kind: 'scenario', reference: 'Real-world Data Science: a one-page data story',
    prompt: 'Why generate the brief\'s text from computed values (f-strings over the results) rather than typing the numbers?',
    options: [
      { text: 'It is faster to type', why: 'The main benefit is consistency.' },
      { text: 'The text cannot disagree with the data, and it updates correctly when the analysis is rerun', why: 'Correct.' },
      { text: 'Executives prefer generated text', why: 'They do not care how it was produced.' },
      { text: 'It hides the numbers', why: 'It shows them.' },
    ],
    correct: 1,
    explanation: 'Hand-copied numbers drift from the data. This lesson itself caught one such mismatch (27% vs 20%).',
  },
];

export default quiz;
