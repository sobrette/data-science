## What, why and how

**What.** This chapter has two halves:

1. **Plotly**: interactive charts (hover, zoom, filter, animate) from Python, mainly through the high-level **Plotly Express** API.
2. **Data storytelling**: turning an analysis into a message that a specific audience understands, believes and acts on.

**Why.** Static charts are right for reports and papers. Interactive charts let stakeholders explore by themselves: hover to see a value, zoom into a period, toggle categories. Plotly also powers Dash and is supported by Streamlit, the most common ways Data Scientists build internal dashboards. But the most important skill here is not a library. Analyses that are correct but poorly communicated change nothing. Senior Data Scientists are distinguished as much by **communication** as by modelling: framing the question, leading with the answer, and showing just enough evidence.

**How.** Build Plotly Express charts on the course datasets, customise them, and understand the figure object underneath. Then apply a storytelling structure (context → insight → action) to the transactions data, ending with a complete one-page story.

> [!NOTE]
> Every interactive chart in this chapter was produced by the Python code shown. The figure was saved with `fig.write_json(...)` and is embedded live in the page, so you can hover, zoom and click the legend. The browser playground cannot display Plotly figures. Run these examples in Jupyter or VS Code, where `fig.show()` renders them interactively.

## Plotly

Plotly has two Python APIs:

- **Plotly Express** (`import plotly.express as px`): one function call per chart, working directly from a tidy DataFrame, like Seaborn. Use it by default.
- **Graph Objects** (`import plotly.graph_objects as go`): the lower-level classes (`go.Figure`, `go.Scatter`, `go.Bar`) that Express builds. Use them for fine control or unusual charts.

Every Plotly figure is a **data structure**: a `data` list of traces (series) plus a `layout` dict (titles, axes, legend). It is serialised to JSON and drawn in the browser by the JavaScript library **plotly.js**. This is the same library this app uses for its own charts.

```python
import pandas as pd
import plotly.express as px

tx = pd.read_csv("transactions.csv", parse_dates=["date"]).drop_duplicates()
monthly = tx.groupby(tx["date"].dt.to_period("M").dt.to_timestamp())["amount"].sum().reset_index()

fig = px.line(monthly, x="date", y="amount", markers=True, title="Monthly revenue, 2024",
              labels={"date": "", "amount": "Revenue (£)"})
fig.write_json("monthly_line.json")

print(type(fig).__name__, len(fig.data), fig.data[0].type, fig.data[0].mode)
print(fig.layout.title.text, "|", fig.layout.yaxis.title.text)
```

```output
Figure 1 scatter lines+markers
Monthly revenue, 2024 | Revenue (£)
```

```plotly
/figures/p8-plotly-storytelling/monthly_line.json
```

Hover over a point to see its exact value. That is the main practical advantage over a static chart: readers can get precise numbers without a table.

## Interactive visualizations

### Colour, facets and hover data

Express maps columns to visual channels with arguments: `color=`, `symbol=`, `size=`, `facet_col=`, `facet_row=`, `hover_data=` and `animation_frame=`.

```python
import pandas as pd
import plotly.express as px

houses = pd.read_csv("houses.csv")
houses["bedrooms"] = houses["bedrooms"].astype(str)          # discrete colours, not a gradient

fig = px.scatter(
    houses, x="area_sqm", y="price_k", color="bedrooms",
    hover_name="house_id", hover_data={"age_years": True, "distance_km": ":.1f", "bedrooms": False},
    category_orders={"bedrooms": [str(i) for i in range(1, 7)]},
    trendline=None, title="Price vs area (hover for details; click the legend to filter)",
    labels={"area_sqm": "Area (sqm)", "price_k": "Price (£k)"},
)
fig.write_json("houses_scatter.json")
print(len(fig.data), [t.name for t in fig.data])
```

```output
6 ['1', '2', '3', '4', '5', '6']
```

```plotly
/figures/p8-plotly-storytelling/houses_scatter.json
```

Express created **one trace per colour group**, which is why the legend can toggle each group: click "6" to hide it, or double-click "2" to show only that group. `hover_data` controls the tooltip: add columns, format them, or hide ones already shown.

### Bar charts and facets

```python
import pandas as pd
import plotly.express as px

tx = pd.read_csv("transactions.csv", parse_dates=["date"]).drop_duplicates()
tx["quarter"] = "Q" + tx["date"].dt.quarter.astype(str)
q = tx.groupby(["quarter", "category"], as_index=False)["amount"].sum()

fig = px.bar(q, x="category", y="amount", facet_col="quarter", color="category",
             category_orders={"category": ["Electronics", "Home", "Sports", "Clothing", "Groceries", "Books"]},
             title="Revenue by category, per quarter", labels={"amount": "£", "category": ""})
fig.update_layout(showlegend=False)
fig.update_xaxes(tickangle=45)
fig.write_json("quarter_facets.json")
print(len(fig.data), sorted({a.text for a in fig.layout.annotations}))
```

```output
24 ['quarter=Q1', 'quarter=Q2', 'quarter=Q3', 'quarter=Q4']
```

```plotly
/figures/p8-plotly-storytelling/quarter_facets.json
```

Facets are Plotly's small multiples, and their y-axes are shared by default. Sports' summer peak (Q3) stands out, as does Electronics' weaker Q4.

### Customising: update methods

Every part of a figure can be changed after creation:

- `fig.update_layout(...)`: titles, margins, legend, fonts, template.
- `fig.update_traces(...)`: marker size, line width, hover templates.
- `fig.update_xaxes(...)` / `fig.update_yaxes(...)`: ranges, ticks, formats.
- `fig.add_hline(...)`, `add_vline`, `add_annotation`, `add_shape`: reference lines, notes and highlighted periods.

```python
import pandas as pd
import plotly.express as px

tx = pd.read_csv("transactions.csv", parse_dates=["date"]).drop_duplicates()
weekly = tx.set_index("date")["amount"].resample("W").sum().reset_index()
weekly["avg_4w"] = weekly["amount"].rolling(4).mean()

fig = px.line(weekly, x="date", y=["amount", "avg_4w"], title="Weekly revenue and 4-week average")
fig.update_traces(selector={"name": "amount"}, line={"color": "lightgrey"}, name="weekly")
fig.update_traces(selector={"name": "avg_4w"}, line={"width": 3}, name="4-week average")
fig.update_traces(hovertemplate="%{x|%d %b %Y}: £%{y:,.0f}<extra></extra>")
fig.add_hline(y=weekly["amount"].mean(), line_dash="dot", annotation_text="yearly average")
fig.add_vrect(x0="2024-06-01", x1="2024-09-30", fillcolor="orange", opacity=0.1, line_width=0,
              annotation_text="summer peak", annotation_position="top left")
fig.update_layout(yaxis_title="£", xaxis_title="", legend_title_text="", hovermode="x unified")
fig.write_json("weekly_annotated.json")
print([t.name for t in fig.data], len(fig.layout.shapes))
```

```output
['weekly', '4-week average'] 2
```

```plotly
/figures/p8-plotly-storytelling/weekly_annotated.json
```

A `hovertemplate` formats the tooltip: `%{y:,.0f}` uses d3-format syntax, and `<extra></extra>` hides the trace name box. `hovermode="x unified"` shows every series for the hovered date in one tooltip.

### Graph Objects

When Express does not offer a chart, build it from traces. This "bullet"-style comparison of actual against target per category combines two bar traces in one `go.Figure`:

```python
import pandas as pd
import plotly.graph_objects as go

tx = pd.read_csv("transactions.csv").drop_duplicates()
actual = tx.groupby("category")["amount"].sum().sort_values()
target = pd.Series({"Books": 1200, "Clothing": 1500, "Groceries": 1500, "Sports": 2800, "Home": 3500, "Electronics": 8000})[actual.index]

fig = go.Figure()
fig.add_trace(go.Bar(y=actual.index, x=target, orientation="h", name="Target", marker_color="lightgrey", width=0.8))
fig.add_trace(go.Bar(y=actual.index, x=actual, orientation="h", name="Actual", marker_color="#1f77b4", width=0.4,
                     text=[f"{a / t:.0%} of target" for a, t in zip(actual, target)], textposition="outside"))
fig.update_layout(barmode="overlay", title="Revenue vs target by category", xaxis_title="£", height=420)
fig.write_json("bullet.json")
print((actual / target).round(2).to_dict())
```

```output
{'Books': 0.78, 'Groceries': 0.82, 'Clothing': 0.88, 'Sports': 1.13, 'Home': 1.01, 'Electronics': 0.97}
```

```plotly
/figures/p8-plotly-storytelling/bullet.json
```

### Sharing interactive charts

| Need | How |
| --- | --- |
| A notebook | `fig.show()` |
| Send a file | `fig.write_html("chart.html", include_plotlyjs="cdn")`: a standalone page that opens in any browser |
| A static image for slides | `fig.write_image("chart.png")` (needs the `kaleido` package) |
| Embed in a web app | `fig.to_json()` → plotly.js, as this app does |
| A dashboard | **Dash** (`dcc.Graph(figure=fig)`) or **Streamlit** (`st.plotly_chart(fig)`) |

> [!COMPARE]
> Plotly Express is to plotly.js roughly what Recharts is to D3: a declarative, data-first layer over a powerful low-level library. Because the figure is plain JSON, a Python backend (FastAPI, Phase 19) can build figures and a React front end can render them with `react-plotly.js`. That is a natural split for software engineers building data products.

## Data storytelling

A chart answers "what does the data show?". A **story** answers "so what, and what now?". The structure used by consultants, analysts and Data Scientists:

1. **Context**: what question, for whom, why now? ("Marketing must decide where to spend the Q1 budget.")
2. **Insight**: the one finding that matters, with just enough evidence. ("Sports grew 65% in H2 while Electronics fell.")
3. **Action**: what you recommend, and what happens if the recommendation is not followed. ("Shift 20% of the Electronics budget to Sports, and re-test in 6 weeks.")

### Principles

- **Start with the audience.** An executive needs the decision and its confidence. A product manager needs what to change. A fellow Data Scientist needs the method and the caveats. The same analysis yields different stories.
- **Lead with the answer** (the *pyramid principle*): conclusion first, then supporting points, then detail. Do not present your analysis in the order you did it.
- **One message per chart**, and make the title the message: "Sports revenue grew 65% in H2" rather than "Revenue by category and half".
- **Remove what does not support the message**: extra series, gridlines, legends that could be direct labels, decimal places nobody needs.
- **Direct attention**: highlight the key series in colour, grey out the rest, annotate the moment that matters.
- **Quantify uncertainty honestly**: sample sizes, intervals, and "inconclusive" when it is.
- **Separate observation from interpretation from recommendation.** "Electronics revenue fell 20%" is an observation; "because of fewer large orders" is an interpretation that needs evidence; "cut Electronics marketing" is a recommendation that needs a business case.

### From exploratory to explanatory

Exploratory charts are for you: many of them, quick, with every series shown. Explanatory charts are for your audience: few, polished, each carrying one message. Here is the same data both ways:

```python
import pandas as pd
import plotly.express as px

tx = pd.read_csv("transactions.csv", parse_dates=["date"]).drop_duplicates()
half = tx["date"].dt.month.le(6).map({True: "H1", False: "H2"})
h = tx.groupby(["category", half])["amount"].sum().unstack().round(0)
h["change"] = h["H2"] / h["H1"] - 1
order = h.sort_values("change").index.tolist()

colors = ["#2ca02c" if c in ("Sports", "Groceries") else ("#d62728" if c == "Electronics" else "lightgrey") for c in order]
fig = px.bar(h.loc[order].reset_index(), x="change", y="category", orientation="h",
             text=[f"{v:+.0%}" for v in h.loc[order, "change"]],
             title="<b>Sports and Groceries grew 65% from H1 to H2; Electronics fell 20%</b><br>"
                   "<sup>Change in revenue, second half vs first half of 2024 (n = 200 orders)</sup>")
fig.update_traces(marker_color=colors, textposition="outside", hovertemplate="%{y}: %{x:+.1%}<extra></extra>")
fig.update_layout(xaxis={"tickformat": "+.0%", "title": "", "range": [-0.45, 0.85]}, yaxis_title="", height=380)
fig.add_vline(x=0, line_width=1, line_color="black")
fig.write_json("explanatory.json")
print(h.loc[order].assign(change=lambda d: d["change"].round(3)))
```

```output
date             H1      H2  change
category
Electronics  4301.0  3447.0  -0.199
Books         501.0   437.0  -0.128
Home         1629.0  1905.0   0.169
Clothing      582.0   737.0   0.266
Sports       1197.0  1974.0   0.649
Groceries     462.0   762.0   0.649
```

```plotly
/figures/p8-plotly-storytelling/explanatory.json
```

The chart makes **one** point. The colours carry meaning (green for the biggest growth, red for the biggest decline, grey for context). The title states the conclusion, using the observed amounts only. The previous chapter's −27.5% for Electronics included imputed values for missing amounts, two of which fell in H1. A story must say which numbers it uses, and the same number must appear everywhere it is quoted. The subtitle states what is measured and the sample size, and the bars are sorted so the eye goes from worst to best.

## Communicating findings

### The one-page summary

Most decisions are made from a summary, not from the notebook. A reliable template:

```text
TITLE: the recommendation, as a sentence
1. Situation   – one or two lines of context and the question asked
2. Finding     – the key insight with a number and a confidence statement
3. Evidence    – 1–3 charts, each titled with its message
4. Recommendation and expected impact
5. Caveats     – data limitations, assumptions, what would change the conclusion
6. Next steps  – owner, date, how success will be measured
Appendix: method, data sources, definitions, code location
```

### Writing numbers well

- **Round for the audience**: "£18.5k", not "£18,533.26". Keep full precision in the appendix.
- **Give comparisons and denominators**: "+65% (£1,197 → £1,974)" is better than "+£778", which is better than "grew".
- **State uncertainty in plain language**: "We cannot tell yet: the test was too small to detect the expected effect" is better than "p = 0.79".
- **Be consistent**: the same metric definitions, periods and units throughout.
- **Never let a chart contradict its title.** Check the numbers behind every claim (this course does that with automated output verification).

### Anticipating questions

Before presenting, list the questions a sceptical stakeholder will ask, and answer the likely ones in the appendix:

- Is this real or noise? (sample size, intervals, tests)
- Compared with what? (baseline, previous period, target, control group)
- What else could explain it? (seasonality, mix shifts, data issues such as duplicates)
- What would it cost if we are wrong?

## Examples

### Basic: an interactive histogram with a box marginal

```python
import pandas as pd
import plotly.express as px

tx = pd.read_csv("transactions.csv").drop_duplicates().dropna(subset=["amount"])
fig = px.histogram(tx, x="amount", nbins=30, marginal="box", title="Order amounts (hover the box for quartiles)",
                   labels={"amount": "Amount (£)"})
fig.update_layout(yaxis_title="orders", bargap=0.05)
fig.write_json("histogram_box.json")
print(len(fig.data), [t.type for t in fig.data])
```

```output
2 ['histogram', 'box']
```

```plotly
/figures/p8-plotly-storytelling/histogram_box.json
```

### Intermediate: customer value explorer

An interactive view of the RFM features from Phase 7. Each bubble is a customer: frequency on x, spend on y, size for recency (bigger = more recent), and colour for segment. Hover to identify individual customers. Exploring like this is what interactivity is for.

```python
import pandas as pd
import plotly.express as px

tx = pd.read_csv("transactions.csv", parse_dates=["date"]).drop_duplicates().dropna(subset=["amount"])
customers = pd.read_csv("customers.csv").assign(segment=lambda d: d["segment"].fillna("Unknown"))
as_of = tx["date"].max() + pd.Timedelta(days=1)

rfm = (tx.groupby("customer_id")
         .agg(orders=("transaction_id", "count"), spend=("amount", "sum"), last=("date", "max"))
         .assign(recency_days=lambda d: (as_of - d["last"]).dt.days,
                 recency_weight=lambda d: 1 / (1 + d["recency_days"] / 30))
         .reset_index()
         .merge(customers[["customer_id", "name", "segment"]], on="customer_id", validate="one_to_one"))

fig = px.scatter(rfm, x="orders", y="spend", size="recency_weight", color="segment", hover_name="name",
                 hover_data={"customer_id": True, "recency_days": True, "recency_weight": False, "spend": ":,.0f"},
                 size_max=22, title="Customers by orders and spend (bubble size: recency)",
                 labels={"orders": "Orders in 2024", "spend": "Spend (£)"})
fig.write_json("rfm_explorer.json")
top = rfm.nlargest(3, "spend")[["customer_id", "name", "segment", "orders", "spend", "recency_days"]]
print(top.round(2).to_string(index=False))
```

```output
customer_id        name    segment  orders   spend  recency_days
       C032   Ella Khan Enterprise       8 1770.55            23
       C011 Chloe Smith Enterprise      12  882.71            66
       C036   Noah Khan Enterprise       8  860.54            40
```

```plotly
/figures/p8-plotly-storytelling/rfm_explorer.json
```

### Real-world Data Science: a one-page data story

The final step of an analysis: compute the facts, then write the story **from the computed numbers**, so text and data cannot disagree. The output is a short brief in the structure from this chapter, with its supporting chart.

```python
import pandas as pd
import plotly.express as px

tx = pd.read_csv("transactions.csv", parse_dates=["date"])
dupes = int(tx.duplicated().sum())
tx = tx.drop_duplicates().dropna(subset=["amount"])
tx["half"] = tx["date"].dt.month.le(6).map({True: "H1", False: "H2"})
h = tx.pivot_table(index="category", columns="half", values="amount", aggfunc=["sum", "count"])
h.columns = [f"{a}_{b}" for a, b in h.columns]
h["change"] = h["sum_H2"] / h["sum_H1"] - 1
total_change = h["sum_H2"].sum() / h["sum_H1"].sum() - 1
grow, fall = h["change"].idxmax(), h["change"].idxmin()

brief = f"""
RECOMMENDATION: Rebalance Q1 marketing towards {grow} and investigate the {fall} decline before cutting spend.

Situation: Marketing asked where revenue moved in 2024 to plan Q1 budgets.
Finding:   Total revenue changed {total_change:+.0%} from H1 to H2 (£{h['sum_H1'].sum():,.0f} -> £{h['sum_H2'].sum():,.0f}).
           {grow} grew {h.loc[grow, 'change']:+.0%} (£{h.loc[grow, 'sum_H1']:,.0f} -> £{h.loc[grow, 'sum_H2']:,.0f});
           {fall}, the largest category, fell {-h.loc[fall, 'change']:.0%} (£{h.loc[fall, 'sum_H1']:,.0f} -> £{h.loc[fall, 'sum_H2']:,.0f}).
Caveats:   Only {int(h.loc[fall, 'count_H1'])} and {int(h.loc[fall, 'count_H2'])} {fall} orders per half - a few large orders move the total.
           {dupes} duplicate record removed; 5 orders without an amount excluded. Synthetic data.
Next step: Track weekly {fall} order counts and average value for 6 weeks; owner: analytics; review mid-Q1.
"""
print(brief.strip())

story = h.reset_index().sort_values("change")
fig = px.bar(story, x="change", y="category", orientation="h",
             text=story["change"].map("{:+.0%}".format),
             title=f"<b>{grow} grew {h.loc[grow, 'change']:.0%} in H2; {fall} fell {-h.loc[fall, 'change']:.0%}</b>"
                   f"<br><sup>Revenue change, H2 vs H1 2024, observed amounts only</sup>")
fig.update_traces(marker_color=["#d62728" if c == fall else "#2ca02c" if c == grow else "lightgrey" for c in story["category"]],
                  textposition="outside")
fig.update_layout(xaxis_tickformat="+.0%", xaxis_title="", yaxis_title="", xaxis_range=[-0.4, 0.85], height=360)
fig.write_json("story.json")
```

```output
RECOMMENDATION: Rebalance Q1 marketing towards Sports and investigate the Electronics decline before cutting spend.

Situation: Marketing asked where revenue moved in 2024 to plan Q1 budgets.
Finding:   Total revenue changed +7% from H1 to H2 (£8,672 -> £9,261).
           Sports grew +65% (£1,197 -> £1,974);
           Electronics, the largest category, fell 20% (£4,301 -> £3,447).
Caveats:   Only 17 and 14 Electronics orders per half - a few large orders move the total.
           1 duplicate record removed; 5 orders without an amount excluded. Synthetic data.
Next step: Track weekly Electronics order counts and average value for 6 weeks; owner: analytics; review mid-Q1.
```

```plotly
/figures/p8-plotly-storytelling/story.json
```

Notice what the brief does:

- It **opens with the recommendation**.
- It **quantifies** every claim with its comparison and denominator.
- It **flags the main risk to the conclusion** (small order counts), and the cleaning that was done.
- It ends with an **owner and a date**.

Because every number is generated from the data, rerunning the script next quarter produces an updated, consistent brief, the same principle that keeps every output in this course verified. (`idxmax` picked Sports over Groceries because Sports' change is marginally larger; in a real brief, you would mention both.)

## Comparisons with other languages

| Concept | Plotly (Python) | JavaScript | C# |
| --- | --- | --- | --- |
| High-level API | `plotly.express` | Recharts, Vega-Lite, Chart.js | LiveCharts |
| Low-level API | `plotly.graph_objects` | plotly.js / D3 | ScottPlot |
| Figure model | JSON: `data` (traces) + `layout` | the same JSON in plotly.js | — |
| Dashboards | Dash, Streamlit | React + plotly.js | Blazor + charts |
| Static export | `write_image` (kaleido) | canvas/SVG export | image export |

## Common mistakes

1. **Interactivity as decoration.** If the reader must hover to find the message, the chart failed. The title and annotations must carry it.
2. **Too many traces**, so the legend becomes the chart. Facet, filter, or highlight a few.
3. **Numeric categories getting a continuous colour scale** (`color="bedrooms"` as an int). Convert to string for discrete colours.
4. **Huge HTML files** from embedding plotly.js in every export. Use `include_plotlyjs="cdn"`.
5. **Plotting hundreds of thousands of points as SVG.** Use `render_mode="webgl"` (`px.scatter`) or aggregate first.
6. **Presenting the analysis chronologically** ("first we cleaned the data…") instead of leading with the answer.
7. **Titles that describe the axes** instead of stating the finding.
8. **Hiding uncertainty or sample sizes**, or presenting an inconclusive test as a result.
9. **Mixing observation, interpretation and recommendation** without saying which is which.
10. **One deck for every audience.** Tailor the depth to the decision-maker.

## Under the hood

- **Figure = JSON.** `fig.to_dict()` and `fig.to_json()` expose the exact structure plotly.js receives. Express functions are wrappers that group the DataFrame, create one trace per group, and fill in layout defaults from a **template** (`plotly`, `plotly_white`, `simple_white`…).
- **Validation.** Graph Objects validate every property against the plotly.js schema. A typo such as `marker_colr` raises `ValueError` with suggestions, instead of being silently ignored.
- **Rendering.** plotly.js draws SVG for most charts and WebGL for large scatter and heatmap traces, and handles hover, zoom and legend clicks entirely in the browser, with no Python server needed. Dash adds a server for callbacks that recompute figures.
- **Magic underscores.** `update_layout(xaxis_title="x")` is shorthand for `update_layout(xaxis={"title": {"text": "x"}})`.

```python
import json
import plotly.express as px

fig = px.bar(x=["a", "b"], y=[3, 5])
spec = json.loads(fig.to_json())
print(sorted(spec), sorted(spec["data"][0])[:6])
try:
    fig.update_traces(marker_colr="red")
except ValueError as e:
    print("ValueError:", str(e).splitlines()[0])
    print(next(line for line in str(e).splitlines() if "Did you mean" in line))
```

```output
['data', 'layout'] ['alignmentgroup', 'hovertemplate', 'legendgroup', 'marker', 'name', 'offsetgroup']
ValueError: Invalid property specified for object of type plotly.graph_objs.bar.Marker: 'colr'
Did you mean "color"?
```

## Interview questions

1. **When would you choose an interactive chart over a static one?** When the audience needs to explore (look up exact values, zoom into periods, filter categories), as in dashboards and exploratory tools. Use static charts for reports and slides, where the message must be fixed.
2. **What is the difference between Plotly Express and Graph Objects?** Express is a high-level, DataFrame-first API that creates whole figures in one call; Graph Objects are the underlying trace and layout classes for full control. Express returns Graph Objects figures.
3. **How do you present a finding to executives?** Lead with the recommendation and its impact; give one or two charts whose titles state the message; quantify uncertainty plainly; put the method and caveats in an appendix; anticipate questions.
4. **What makes a chart title effective?** It states the finding ("Sports grew 65% in H2"), not a description of the axes.
5. **Your A/B test was inconclusive. How do you communicate it?** State that the data cannot distinguish the options, give the interval of plausible effects, explain why (sample size or power), and recommend a next step (run longer, or accept the risk).
6. **How would you share an interactive chart with a non-technical stakeholder?** A standalone HTML file (`write_html`), a dashboard (Dash or Streamlit), or a static image for slides, with the message in the title.

## Summary

- **Plotly Express** builds interactive charts from tidy DataFrames (`px.line`, `px.scatter`, `px.bar`, `px.histogram`) with `color`, `facet_col`, `hover_data` and `labels`. Customise with `update_layout`, `update_traces`, `add_hline`/`add_vrect`/`add_annotation`, and use **Graph Objects** for full control.
- A figure is JSON (`data` + `layout`) rendered by plotly.js. Share it as HTML, through Dash or Streamlit, or as JSON to a web front end.
- **Storytelling**: know the audience; context → insight → action; lead with the answer; one message per chart, stated in the title; highlight and annotate; remove clutter; state uncertainty and sample sizes.
- **Communicate** with a one-page summary (recommendation, finding, evidence, caveats, next steps), well-chosen numbers with comparisons, and answers to the obvious questions.

**Next (Phase 9):** the scientific Python stack: SciPy, statsmodels and the scikit-learn estimator API.
