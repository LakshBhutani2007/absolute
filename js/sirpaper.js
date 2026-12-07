/* Sir's official solution key for the 30 pen-and-paper questions (Practice Set 2), as he wrote it. */
var SIRPAPER = {
"1": {
"t": "Daily sales summary",
"h": "<p>Mean = (12 + 15 + 18 + 20 + 35)/5 = 20 (₹ thousand). Median = 18 (the middle observation). Range = 35 − 12 = 23 (₹ thousand). The high value 35 pulls the mean above the median.</p>"
},
"2": {
"t": "Interpreting descriptive statistics",
"h": "<p>Mean = 50: average monthly sales are 50 units (in the dataset’s stated units). Standard deviation = 12: observed monthly sales typically vary around the mean by roughly 12 units; it measures dispersion, not a guaranteed bound. Standard error = 2: estimated standard deviation of the sampling distribution of the sample mean, indicating precision of the estimated population mean. Range = 85 − 25 = 60.</p>"
},
"3": {
"t": "Consistency across stores",
"h": "<p>Store A is more consistent: its SD is 10 versus Store B’s 30 (₹ thousand). Both average ₹100 thousand, but Store B has greater variation. Mean alone describes central tendency and hides volatility.</p>"
},
"4": {
"t": "Running descriptive statistics",
"h": "<p>Enable Analysis ToolPak if needed (File → Options → Add-ins → Excel Add-ins → Go → Analysis ToolPak). Choose Data → Data Analysis → Descriptive Statistics. Set Input Range to $B$1:$B$51, Grouped By: Columns, tick Labels in first row. Select an Output Range in an empty area (e.g., $D$1) or New Worksheet Ply; tick Summary statistics and click OK. Excel reports count, mean, standard error, median, standard deviation, variance, kurtosis, skewness, range, min, max and sum.</p>"
},
"5": {
"t": "Skewness and kurtosis",
"h": "<p>Skewness +1.8 indicates strong right asymmetry: a longer right tail, consistent with some unusually high-spending customers. Excess kurtosis +2.5 is above the normal benchmark of 0 and indicates a larger standardized fourth moment, often associated with heavier tails/outliers; it does not uniquely specify peak shape. Median ₹1,800 is often a more representative typical amount than mean ₹2,500 when a few large purchases raise the average.</p>"
},
"6": {
"t": "Negative skewness",
"h": "<p>Skewness −1.4 indicates substantial left skew: a longer tail toward low ratings. Many employees may report relatively high satisfaction while a minority give very low scores. Management could investigate dissatisfaction among the low-rating group.</p>"
},
"7": {
"t": "Standard deviation calculation",
"h": "<p>Mean = (10 + 12 + 14 + 16 + 18)/5 = 14 ₹ lakh. Sum of squared deviations = 40. Sample variance = 40/(5 − 1) = 10. Sample SD = √10 ≈ 3.162 ₹ lakh. Standard error = 3.162/√5 ≈ 1.414 ₹ lakh.</p><table class=\"sktbl\"><thead><tr><th>Sales</th><th>Deviation from 14</th><th>Squared deviation</th></tr></thead><tbody><tr><td>10</td><td>-4</td><td>16</td></tr><tr><td>12</td><td>-2</td><td>4</td></tr><tr><td>14</td><td>0</td><td>0</td></tr><tr><td>16</td><td>2</td><td>4</td></tr><tr><td>18</td><td>4</td><td>16</td></tr><tr class=\"tot\"><td>Total</td><td>0</td><td>40</td></tr></tbody></table>"
},
"8": {
"t": "Sample size and precision",
"h": "<p>SE(A) = 400/√25 = ₹80. SE(B) = 400/√100 = ₹40. Agency B has the more precise sample-mean estimate because its SE is half as large; with the same sample SD, quadrupling sample size halves SE.</p>"
},
"9": {
"t": "Advertising and sales correlation",
"h": "<p>r = +0.85: strong positive linear association. Higher advertising tends to coincide with higher sales in these observations. This does not establish causation: seasonality, promotions, store size or other factors may affect both.</p>"
},
"10": {
"t": "Reading a correlation matrix",
"h": "<p>Advertising is most strongly correlated with Sales (r = +0.82). Price and Sales have a moderately to strongly negative linear association (r = −0.65): higher prices tend to accompany lower sales. The weakest distinct-variable association is Advertising–Price (r = −0.20; smallest absolute r). Correlation cannot isolate causal direction or rule out confounders.</p>"
},
"11": {
"t": "Creating a correlation matrix",
"h": "<p>Choose Data → Data Analysis → Correlation. Input Range = $B$1:$D$31 (30 observations plus headings). Grouped By: Columns; tick Labels in first row. Specify an empty Output Range or New Worksheet Ply; click OK. The diagonal contains 1.00, and each off-diagonal value is Pearson correlation between the named pair of variables, ranging from −1 to +1. Read sign for direction and absolute value for strength.</p>"
},
"12": {
"t": "Strong negative correlation",
"h": "<p>r = −0.92: very strong negative linear relationship. As one variable increases, the other tends to decrease. Plausible example: selling price and quantity demanded for a product across comparable periods (subject to other conditions).</p>"
},
"13": {
"t": "Productivity relationships",
"h": "<p>Strongest absolute association: Absenteeism (|−0.80| = 0.80). Weakest: Age (|+0.10| = 0.10). Absenteeism is strongly negatively associated with productivity. Do not base personnel decisions on correlation alone because of confounding, selection effects, data quality and fairness concerns.</p>"
},
"14": {
"t": "Perfect correlation",
"h": "<p>Positive association. Excel would report r = +1.00, since Sales = 4 × Advertising + 60 exactly for all five rows (in ₹ thousand). Every point lies on one upward-sloping straight line. Even perfect observed correlation does not prove advertising caused the change.</p>"
},
"15": {
"t": "Banking correlation matrix",
"h": "<p>Income–Loan Amount: r = +0.75, a fairly strong positive linear relationship; higher-income customers tend to have larger loan amounts. Credit Score has the weaker association with Loan Amount (−0.10 versus +0.75 for Income). r = −0.10 is a very weak negative linear relationship, not a strong one. Additional useful variable: existing debt obligations, debt-to-income ratio, collateral value or loan tenure.</p>"
},
"16": {
"t": "Simple sales regression",
"h": "<p>Intercept = 20: predicted Sales are ₹20 lakh when Advertising = ₹0 lakh; this may be extrapolation if zero advertising was not observed. Slope = 4: an additional ₹1 lakh of Advertising is associated with ₹4 lakh higher predicted Sales. At Advertising = 10: predicted Sales = 20 + 4(10) = ₹60 lakh.</p>"
},
"17": {
"t": "Regression output interpretation",
"h": "<p>Fitted equation: predicted Sales = 15 + 3.5 × Advertising. R² = 0.75: the fitted model accounts for 75% of the sample variation in Sales. Advertising p = 0.001 &lt; 0.05, so the slope is statistically significant at 5% under the regression assumptions. At Advertising = 8: predicted Sales = 15 + 3.5(8) = 43 (in the units used for Sales).</p>"
},
"18": {
"t": "Running a simple regression",
"h": "<p>Data → Data Analysis → Regression. Input Y Range = $C$1:$C$41 (Productivity Score, dependent variable); Input X Range = $B$1:$B$41 (Training Hours, predictor). Tick Labels; choose an empty Output Range or New Worksheet Ply; optionally tick Residuals and Line Fit Plots. Click OK. Interpret coefficient sign/magnitude, R Square and p-value; statistical association alone does not prove training caused productivity.</p>"
},
"19": {
"t": "R Square and adjusted R Square",
"h": "<p>R² = 0.81: model explains 81% of the observed sample variation in Sales. Adjusted R² = 0.79 penalizes the addition of predictors relative to sample size, unlike ordinary R², which cannot fall when predictors are added to an OLS model with an intercept. Neither high R² nor Multiple R = 0.90 proves causality.</p>"
},
"20": {
"t": "Electricity prediction",
"h": "<p>Intercept 500 kWh: predicted consumption at zero production (a possible baseline load, if meaningful). Slope 120 kWh per 100 units produced. At 500 units, Production = 5 in the model’s units. Predicted electricity = 500 + 120(5) = 1,100 kWh.</p>"
},
"21": {
"t": "Multiple regression coefficients",
"h": "<p>Predicted Sales = 12 + 2.5 × Advertising − 1.8 × Price. Holding Price constant, a one-unit rise in Advertising is associated with 2.5 units higher predicted Sales. At 5%, Advertising is significant (p = 0.003); Price is not (p = 0.080). The negative Price coefficient suggests higher Price is associated with lower predicted Sales after controlling for Advertising; it does not establish a causal effect.</p>"
},
"22": {
"t": "Comparing regression models",
"h": "<p>Model B has higher R² (0.82 versus 0.60) and higher adjusted R² (0.76 versus 0.59). Adjusted R² accounts for number of predictors and sample size, discouraging unnecessary variables. A higher R² alone may conceal overfitting, unstable coefficients, data leakage or poor out-of-sample prediction; simpler, interpretable models may be preferable.</p>"
},
"23": {
"t": "Sales prediction with two predictors",
"h": "<p>Advertising coefficient 2.5: holding Footfall constant, an additional ₹1 lakh in Advertising is associated with ₹2.5 lakh higher predicted Sales. Footfall coefficient 0.02: holding Advertising constant, one additional visitor is associated with ₹0.02 lakh (₹2,000) higher predicted Sales. Prediction = 10 + 2.5(8) + 0.02(1,000) = 50 ₹ lakh. R² = 0.84: 84% of sample Sales variation is explained by the model. Both predictors are significant at 5% (p = 0.002 and 0.010). The units are those stipulated in the question; the footfall coefficient is large in business terms but must be interpreted as supplied.</p>"
},
"24": {
"t": "Constructing a PivotTable",
"h": "<p>Rows = Region; Columns = Product; Values = Sum of Sales (₹). Region totals: East ₹16,000, North ₹17,000, South ₹12,000. Product totals: Notebook ₹30,000, Pen ₹15,000. Grand total ₹45,000. A Product slicer filters the displayed PivotTable to selected products, e.g. Pen.</p><table class=\"sktbl\"><thead><tr><th>Region</th><th>Notebook (₹)</th><th>Pen (₹)</th><th>Grand Total (₹)</th></tr></thead><tbody><tr><td>East</td><td>10,000</td><td>6,000</td><td>16,000</td></tr><tr><td>North</td><td>12,000</td><td>5,000</td><td>17,000</td></tr><tr><td>South</td><td>8,000</td><td>4,000</td><td>12,000</td></tr><tr class=\"tot\"><td>Grand Total</td><td>30,000</td><td>15,000</td><td>45,000</td></tr></tbody></table>"
},
"25": {
"t": "PivotTable field settings",
"h": "<p>The PivotTable cross-tabulates total Sales for each Region × Product combination. Sum measures revenue; Count would count transactions/records rather than money. Grand totals aggregate across all displayed categories. New source transactions generally do not appear until the PivotTable is refreshed (and the source range/table includes the new rows).</p>"
},
"26": {
"t": "State-wise sales map",
"h": "<p>Use Insert → Maps → Filled Map. Select the State and Sales columns (including headers), choose Insert → Maps → Filled Map, and confirm geographic recognition. Add an India context if ambiguous. Link it back to pivot table data range. Excel shades states according to sales values using a color scale; legend indicates magnitude. Maharashtra leads with ₹120 lakh and Punjab is lowest at ₹45 lakh, suggesting a potential performance gap worth investigating.</p>"
},
"27": {
"t": "Regional PivotChart",
"h": "<p>Use a clustered column PivotChart. Horizontal axis: Region; vertical axis: Sum of Sales (₹ or ₹ lakh as applicable). Columns make differences across discrete regions easy to compare. Create the chart through PivotTable Analyze → PivotChart; when PivotTable filters/slicers change, the linked PivotChart updates accordingly.</p>"
},
"28": {
"t": "Slicer connections",
"h": "<p>A slicer provides clickable Product filters. Selecting Notebook shows only Notebook records in the connected PivotTable and PivotChart. To connect a slicer to multiple compatible PivotTables, select slicer → Slicer tab → Report Connections (PivotTable Connections) and tick the PivotTables; they typically must share the same source/cache or compatible Data Model. Slicers make active filters visible and easy to change.</p>"
},
"29": {
"t": "Sales versus target dashboard",
"h": "<p>Target achievement = Actual/Target × 100. North 80%, South 120%, East 90%, West 110%. Best relative performance: South (120%). Largest shortfall: North (₹20 lakh below target). Use a clustered column chart with Actual and Target as two series for each Region.</p><table class=\"sktbl\"><thead><tr><th>Region</th><th>Actual (₹ lakh)</th><th>Target (₹ lakh)</th><th>Achievement</th><th>Actual − Target</th></tr></thead><tbody><tr><td>North</td><td>80</td><td>100</td><td>80%</td><td>−20</td></tr><tr><td>South</td><td>120</td><td>100</td><td>120%</td><td>+20</td></tr><tr><td>East</td><td>90</td><td>100</td><td>90%</td><td>−10</td></tr><tr><td>West</td><td>110</td><td>100</td><td>110%</td><td>+10</td></tr></tbody></table>"
},
"30": {
"t": "Designing a management dashboard",
"h": "<p>Three suitable KPIs: Total Sales Revenue (Sum), Total Units Sold (Sum), and Average Revenue per Unit (Total Sales Revenue ÷ Total Units Sold, assuming units are comparable). PivotTable: Rows = State; Columns = Product Category; Values = Sum of Sales Revenue. Use a clustered column PivotChart to compare category revenue across states (or a simpler chart of state totals if there are many categories). Create a Filled Map using State and total Sales Revenue, with color shading by value. Add a Product Category slicer to filter connected PivotTables and charts; a map based on a filtered PivotTable can then reflect the selection.</p>"
}
};
