/* The 100 workbook questions, made concrete.
   Placeholders in formulas: {Input Label} -> absolute input cell ($X$2); {a} -> anchor of part a; {a:} -> full output range of part a;
   {$a:} -> absolute output range; {a.2:} -> 2nd column of part a's output.
   In text: [Input Label] / [a] / [a:] render as cell chips. */
var QUESTIONS = (function () {
  const ST = 'Sales Transactions', PM = 'Product Master', EM = 'Employee Master', CM = 'Customer Master', MM = 'Monthly Matrix', TR = 'Tier Rates',
    DE = 'Department Expenses', CR = 'Customer Ratings', DL = 'Delivery Log', SM = 'Subject Marks', INV = 'Inventory', RS = 'Random Scores',
    CC = 'Category Codes', IB = 'Invoice Branches', RC = 'Region Codes', QS = 'Quarterly Scores', CP = 'Campaigns', SS = 'Store Sales',
    AT = 'Attendance', FM = 'Financial Matrix', QM = 'Quarterly Margins', RN = 'Roll Number Practice', BL = 'Blank', IS = 'Incentive Slabs';
  const L = { F: 'Foundation', B: 'Business Application', I: 'Integrated Problem' };
  const out = [];
  function Q(n, lvl, sheet, ds, req, time, wb, inputs, parts, why, note) {
    out.push({ n, lvl: L[lvl], lv: lvl, sheet, ds: [sheet].concat(ds.filter(d => d !== sheet)), req, time, wb, inputs: (inputs || []).map(i => ({ label: i[0], value: i[1], alts: i[2] || [] })), parts: parts.map((p, i) => Object.assign({ id: 'abcdefghij'[i], kind: 'cell' }, p)), why, note });
  }
  const P = (ask, ref, need, hint, extra) => Object.assign({ ask, ref, need, hint }, extra || {});
  const col = (n, head) => ({ kind: 'col', n, head });

  /* ---------------- FOUNDATION ---------------- */
  Q(1, 'F', BL, [], ['RANDBETWEEN'], 5, 'Generate 50 random customer satisfaction scores between 1 and 10.', [], [
    P('Put 50 random whole scores from 1 to 10 in [a:].', '=RANDBETWEEN(1,10)', ['RANDBETWEEN'], 'Type one RANDBETWEEN formula. The checker fills it down 50 rows for you, exactly like dragging the fill handle.', Object.assign(col(50, 'Score'), { rand: [1, 10] }))
  ], 'RANDBETWEEN(bottom, top) returns a fresh whole number each time the sheet recalculates. One formula filled down gives 50 independent scores.');
  Q(2, 'F', BL, [], ['RANDBETWEEN'], 5, 'Generate 30 random daily sales values between ₹5,000 and ₹25,000.', [], [
    P('Put 30 random daily sales values from 5000 to 25000 in [a:].', '=RANDBETWEEN(5000,25000)', ['RANDBETWEEN'], 'Same pattern as Q1, only the bounds change. Do not type the ₹ sign or commas inside the formula.', Object.assign(col(30, 'Daily sales'), { rand: [5000, 25000] }))
  ], 'Numbers inside formulas are written plain: 25000, never ₹25,000. Formatting as currency is done with the cell format, not in the formula.');
  Q(3, 'F', BL, [], ['SEQUENCE'], 5, 'Create a sequence of employee IDs from 1001 to 1100.', [], [
    P('Generate the IDs 1001 to 1100 down column A, starting in [a].', '=SEQUENCE(100,1,1001)', ['SEQUENCE'], 'SEQUENCE(rows, columns, start). How many IDs are there from 1001 to 1100?', col(100, 'Employee ID'))
  ], '1001 to 1100 inclusive is 100 numbers, so rows = 100, columns = 1, start = 1001. The step defaults to 1.');
  Q(4, 'F', BL, [], ['SEQUENCE'], 5, 'Generate 12 consecutive month numbers in a single row.', [], [
    P('Spill the numbers 1 to 12 across one row, starting in [a].', '=SEQUENCE(1,12)', ['SEQUENCE'], 'A single row means rows = 1. The second argument is the number of columns.', { kind: 'block', h: 1, w: 12, head: 'Month' })
  ], 'SEQUENCE(1,12) makes 1 row and 12 columns. SEQUENCE(12) alone would go down a column instead.');
  Q(5, 'F', BL, [], ['SEQUENCE'], 5, 'Create a 10-row by 5-column matrix of consecutive numbers starting from 101.', [], [
    P('Spill a 10 × 5 grid of consecutive numbers starting at 101 from [a].', '=SEQUENCE(10,5,101)', ['SEQUENCE'], 'SEQUENCE fills across first, then down. rows, columns, start.', { kind: 'block', h: 10, w: 5, head: 'Matrix' })
  ], 'SEQUENCE fills row by row: 101 to 105 in the first row, 106 to 110 in the next, ending at 150.');
  Q(6, 'F', PM, [], ['VLOOKUP'], 5, 'Retrieve a product price by Product ID from a master table.', [['Product ID', 'P017', ['P005', 'P028']]], [
    P('Return the Price of the product in [Product ID].', '=VLOOKUP({Product ID},A2:H31,4,FALSE)', ['VLOOKUP'], 'The table starts at column A (Product ID). Price is the 4th column of A:H. Finish with FALSE for an exact match.')
  ], 'VLOOKUP searches the first column of A2:H31 for the ID, then moves to column 4 (Price) on that row. FALSE forces an exact match.');
  Q(7, 'F', EM, [], ['VLOOKUP'], 5, 'Retrieve an employee department by Employee ID.', [['Employee ID', 'E012', ['E003', 'E027']]], [
    P('Return the Department of the employee in [Employee ID].', '=VLOOKUP({Employee ID},A2:H31,3,FALSE)', ['VLOOKUP'], 'Department is column C, which is the 3rd column counting from A.')
  ], 'Count columns from the first column of your table, not from the start of the sheet. Here they happen to match because the table starts at A.');
  Q(8, 'F', TR, [], ['VLOOKUP'], 5, 'Find discount percentage based on membership category.', [['Tier', 'Standard', ['Premium', 'Basic']]], [
    P('Return the discount for the tier in [Tier].', '=VLOOKUP({Tier},A2:B4,2,FALSE)', ['VLOOKUP'], 'Two-column table A2:B4. You want column 2.')
  ], 'The result is 0.07, which is 7% once the cell is formatted as a percentage. Excel stores percentages as decimals.');
  Q(9, 'F', EM, [], ['INDEX'], 5, 'Retrieve salary in the 15th row of a salary table.', [], [
    P('Return the 15th salary in the Salary column (D2:D31).', '=INDEX(D2:D31,15)', ['INDEX'], 'INDEX(range, row_number). Row numbers count from the top of your range, not the sheet.')
  ], 'The 15th row of D2:D31 is sheet row 16, which is employee E015. INDEX counts inside the range you give it.');
  Q(10, 'F', MM, [], ['INDEX'], 5, 'Retrieve the figure in row 5, column 3 of a regional sales matrix.', [], [
    P('Return the value in row 5, column 3 of the whole matrix A1:G5.', '=INDEX(A1:G5,5,3)', ['INDEX'], 'INDEX(range, row, column). Row 5 of A1:G5 is the West row; column 3 is Feb.')
  ], 'Row 5 of A1:G5 is West and column 3 is Feb, so the answer is West’s February sales.', 'The matrix only has 4 regions, so "row 5" must count the header row. That is why the range starts at A1 here.');
  Q(11, 'F', PM, [], ['MATCH'], 5, 'Find the position of a specified product in a product list.', [['Product ID', 'P017', ['P001', 'P030']]], [
    P('Return the position of [Product ID] within A2:A31.', '=MATCH({Product ID},A2:A31,0)', ['MATCH'], 'MATCH(what, where, 0). Always type 0 for an exact match.')
  ], 'MATCH returns a position, not a value. P017 is the 17th item of A2:A31.');
  Q(12, 'F', MM, [], ['MATCH'], 5, 'Find the position of a month in a sales header row.', [['Month', 'Apr', ['Jan', 'Jun']]], [
    P('Return the position of [Month] in the month headers B1:G1.', '=MATCH({Month},B1:G1,0)', ['MATCH'], 'MATCH works on a row just as well as on a column.')
  ], 'Apr is the 4th month in B1:G1. If you searched A1:G1 instead, it would be 5 because Region takes position 1.');
  Q(13, 'F', PM, [], ['XLOOKUP'], 5, 'Retrieve product selling price by Product ID.', [['Product ID', 'P017', ['P002', 'P024']]], [
    P('Return the Price of [Product ID] using XLOOKUP.', '=XLOOKUP({Product ID},A2:A31,D2:D31)', ['XLOOKUP'], 'XLOOKUP(what, column to search, column to return).')
  ], 'XLOOKUP takes the search column and the result column separately, so you never count columns.');
  Q(14, 'F', EM, [], ['XLOOKUP'], 5, 'Retrieve an employee designation by Employee ID.', [['Employee ID', 'E009', ['E001', 'E030']]], [
    P('Return the Department (used here as designation) of [Employee ID].', '=XLOOKUP({Employee ID},A2:A31,C2:C31)', ['XLOOKUP'], 'Search A2:A31, return C2:C31.')
  ], 'Same pattern as Q13 on a different table.', 'Employee Master has no Designation column, so Department stands in for it.');
  Q(15, 'F', CM, [], ['XLOOKUP'], 5, 'Return Not Found for an absent customer ID.', [['Customer ID', 'C075', ['C012', 'C099']]], [
    P('Return the Customer Name for [Customer ID], or the text Not Found when the ID does not exist.', '=XLOOKUP({Customer ID},A2:A61,B2:B61,"Not Found")', ['XLOOKUP'], 'XLOOKUP has a 4th argument for what to show when nothing matches.')
  ], 'The 4th argument of XLOOKUP replaces the #N/A error. C075 is not in the list, so the formula shows Not Found. Change the input to C012 and it returns a name.');
  Q(16, 'F', ST, [], ['SUMIF'], 5, 'Calculate total sales for the North region.', [['Region', 'North', ['South', 'West']]], [
    P('Total Revenue (column K) for the region in [Region].', '=SUMIF(C2:C121,{Region},K2:K121)', ['SUMIF'], 'SUMIF(where to check, what to look for, what to add up).')
  ], 'SUMIF checks Region (C) against North and adds the Revenue (K) of matching rows.');
  Q(17, 'F', DE, [], ['SUMIF'], 5, 'Calculate total Marketing department expenditure.', [['Department', 'Marketing', ['HR', 'Finance']]], [
    P('Total Expense for the department in [Department].', '=SUMIF(A2:A13,{Department},C2:C13)', ['SUMIF'], 'Check column A, add column C.')
  ], 'Marketing appears in three quarter rows; SUMIF adds all three.');
  Q(18, 'F', CM, [CR], ['AVERAGEIF'], 5, 'Calculate average satisfaction for Premium customers.', [['Tier', 'Premium', ['Basic', 'Standard']]], [
    P('Average Rating from the Customer Ratings sheet for customers whose tier is [Tier].', "=AVERAGEIF(D2:D61,{Tier},'Customer Ratings'!B2:B61)", ['AVERAGEIF'], 'Tier lives on this sheet (D), ratings live on Customer Ratings (B). Both lists run C001 to C060 in the same order.')
  ], 'AVERAGEIF can test one sheet and average another, as long as both ranges are the same size and the rows line up.');
  Q(19, 'F', EM, [], ['AVERAGEIF'], 5, 'Calculate average Finance department salary.', [['Department', 'Finance', ['Sales', 'HR']]], [
    P('Average Salary for the department in [Department].', '=AVERAGEIF(C2:C31,{Department},D2:D31)', ['AVERAGEIF'], 'AVERAGEIF(range, criteria, average_range).')
  ], 'AVERAGEIF has the same order as SUMIF: the range to test, the condition, then the numbers.');
  Q(20, 'F', ST, [], ['COUNTIF'], 5, 'Count orders originating from the South region.', [['Region', 'South', ['East', 'North']]], [
    P('Number of orders from the region in [Region].', '=COUNTIF(C2:C121,{Region})', ['COUNTIF'], 'COUNTIF(range, criteria). Nothing to add up, so only two arguments.')
  ], 'COUNTIF only needs where to look and what to look for.');
  Q(21, 'F', EM, [], ['COUNTIF'], 5, 'Count employees scoring above 80.', [['Score above', 80, [70, 90]]], [
    P('Number of employees with a Performance Score above [Score above].', '=COUNTIF(E2:E31,">"&{Score above})', ['COUNTIF'], 'The operator goes inside quotes and is joined to the cell with &: ">"&K2.')
  ], 'Comparison criteria are text. ">"&K2 builds the text ">80", so the threshold can live in a cell.');
  Q(22, 'F', PM, [], ['LEFT'], 5, 'Extract the first three characters of each Product ID.', [], [
    P('In [a:], show the first 3 characters of every Product ID.', '=LEFT(A2:A31,3)', ['LEFT'], 'LEFT(text, how_many). Either spill it over the whole column or write it for row 2 and let it fill down.', col(30, 'Prefix'))
  ], 'LEFT(A2:A31,3) spills one answer per row. LEFT(A2,3) filled down gives the same result.');
  Q(23, 'F', ST, [], ['RIGHT'], 5, 'Extract the last four digits of invoice numbers.', [], [
    P('In [a:], show the last 4 characters of each Invoice Code (column T).', '=RIGHT(T2:T121,4)', ['RIGHT'], 'Invoice codes look like INV-WES-0001.', col(120, 'Invoice no.'))
  ], 'RIGHT returns text, so 0001 keeps its leading zeros. That matters when you look it up later (Q64).');
  Q(24, 'F', CM, [], ['TRIM'], 5, 'Remove unnecessary spaces from customer names.', [], [
    P('In [a:], show a cleaned copy of every Customer Name.', '=TRIM(B2:B61)', ['TRIM'], 'TRIM takes one argument: the text to clean.', col(60, 'Clean name'))
  ], 'TRIM removes spaces at both ends and squeezes double spaces between words down to one.', 'These names are already clean, so the output looks unchanged. The Text lessons use deliberately messy data so you can see TRIM work.');
  Q(25, 'F', EM, [], ['LEN'], 5, 'Count characters in each employee name.', [], [
    P('In [a:], show the number of characters in each Employee Name.', '=LEN(B2:B31)', ['LEN'], 'LEN counts every character, including the space between first and last name.', col(30, 'Length'))
  ], 'LEN counts spaces too: "Aarav Verma" is 11 characters.');
  Q(26, 'F', MM, [], ['COLUMNS'], 5, 'Count columns in a quarterly financial data range.', [], [
    P('Count the number of month columns in B1:G5.', '=COLUMNS(B1:G5)', ['COLUMNS'], 'COLUMNS only looks at the width of the range.')
  ], 'COLUMNS measures shape, not content. B to G is 6 columns.');
  Q(27, 'F', ST, [], ['CHOOSECOLS'], 5, 'Extract the first and fourth columns of a six-column sales table.', [], [
    P('Treat A1:F121 as the six-column table. Spill its 1st and 4th columns (with headers) from [a].', '=CHOOSECOLS(A1:F121,1,4)', ['CHOOSECOLS'], 'CHOOSECOLS(table, first_col, second_col).', { kind: 'block', h: 121, w: 2, head: 'Extract', row: 0 })
  ], 'CHOOSECOLS keeps only the columns you list, in the order you list them: Order ID and Category.');
  Q(28, 'F', EM, [], ['PERCENTRANK.INC'], 5, 'Calculate percentile rank of a selected employee score.', [['Score', 72, [57, 95]]], [
    P('Percentile rank of the score in [Score] among all Performance Scores (E2:E31).', '=PERCENTRANK.INC(E2:E31,{Score})', ['PERCENTRANK.INC'], 'PERCENTRANK.INC(all_values, the_value).')
  ], 'The answer is between 0 and 1. 72 is not in the list, so Excel interpolates between its neighbours. Results are cut to 3 decimals.');
  Q(29, 'F', ST, [], ['SUMPRODUCT'], 5, 'Calculate total revenue from quantities and unit prices.', [], [
    P('Total of Quantity × Unit Price across all 120 orders.', '=SUMPRODUCT(H2:H121,I2:I121)', ['SUMPRODUCT'], 'SUMPRODUCT multiplies row by row, then adds.')
  ], 'This is gross revenue before discounts, so it is more than the sum of column K.');
  Q(30, 'F', BL, [], ['RANDBETWEEN', 'SUMPRODUCT'], 5, 'Generate 20 random transaction amounts and calculate their sum using a unit-price vector of ones.', [], [
    P('Put 20 random transaction amounts from 1000 to 50000 in [a:].', '=RANDBETWEEN(1000,50000)', ['RANDBETWEEN'], 'Same as Q1.', Object.assign(col(20, 'Amount'), { rand: [1000, 50000] })),
    P('Sum the amounts with SUMPRODUCT, multiplying them by a column of 1s.', '=SUMPRODUCT({a:},SEQUENCE(20,1,1,0))', ['SUMPRODUCT'], 'You need a second range of twenty 1s. Either fill a helper column with 1, or generate it: SEQUENCE(20,1,1,0) makes twenty 1s (start 1, step 0).')
  ], 'Multiplying by 1 changes nothing, so the SUMPRODUCT equals the plain sum. It shows how SUMPRODUCT pairs two equal-sized ranges.');

  /* ---------------- BUSINESS APPLICATION ---------------- */
  Q(31, 'B', ST, [], ['SUMIFS'], 10, 'Calculate Electronics sales in the North region.', [['Category', 'Electronics', ['Clothing', 'Grocery']], ['Region', 'North', ['South', 'North']]], [
    P('Total Revenue where Category is [Category] and Region is [Region].', '=SUMIFS(K2:K121,D2:D121,{Category},C2:C121,{Region})', ['SUMIFS'], 'SUMIFS puts the sum range FIRST, then pairs of (range, criteria).')
  ], 'Every row must pass both tests. The sum range comes first in SUMIFS, unlike SUMIF.', 'In this dataset each region sells exactly one category (North only sells Electronics), so some combinations give 0.');
  Q(32, 'B', ST, [], ['SUMIFS'], 10, 'Calculate Manager A sales in January.', [['Salesperson', 'Neha', ['Riya', 'Kavya']], ['Month', 'Jan', ['Jan', 'May']]], [
    P('Total Revenue for the salesperson in [Salesperson] in the month in [Month].', '=SUMIFS(K2:K121,S2:S121,{Salesperson},B2:B121,{Month})', ['SUMIFS'], 'Salesperson is column S, Month is column B.')
  ], 'Two criteria pairs: Salesperson = Neha and Month = Jan.', 'The data has a Salesperson column rather than Manager A/B, so a salesperson stands in for the manager.');
  Q(33, 'B', ST, [], ['SUMIFS'], 10, 'Calculate West region sales for orders above ₹10,000.', [['Region', 'West', ['East', 'North']], ['Order above', 10000, [50000, 10000]]], [
    P('Total Revenue for [Region] counting only orders whose Revenue is above [Order above].', '=SUMIFS(K2:K121,C2:C121,{Region},K2:K121,">"&{Order above})', ['SUMIFS'], 'The same column can be both the thing you add and a thing you test.')
  ], 'K2:K121 appears twice: once as the sum range and once as a criteria range with ">"&X3.');
  Q(34, 'B', ST, [], ['SUMIFS'], 10, 'Calculate Electronics sales to Premium customers.', [['Category', 'Electronics', ['Clothing', 'Furniture']], ['Tier', 'Premium', ['Basic', 'Premium']]], [
    P('Total Revenue where Category is [Category] and Customer Tier is [Tier].', '=SUMIFS(K2:K121,D2:D121,{Category},R2:R121,{Tier})', ['SUMIFS'], 'Customer Tier is column R.')
  ], 'Category and customer tier are independent here, so both criteria really filter.');
  Q(35, 'B', DE, [], ['SUMIFS'], 10, 'Calculate HR expenditure during Q2.', [['Department', 'HR', ['Sales', 'Finance']], ['Quarter', 'Q2', ['Q3', 'Q1']]], [
    P('Expense for [Department] in [Quarter].', '=SUMIFS(C2:C13,A2:A13,{Department},B2:B13,{Quarter})', ['SUMIFS'], 'Sum C, test A and B.')
  ], 'Only one row matches here, but SUMIFS is still the right tool because it keeps working if more rows are added.');
  Q(36, 'B', ST, [], ['AVERAGEIFS'], 10, 'Calculate average Electronics sales in the South region.', [['Category', 'Clothing', ['Electronics', 'Grocery']], ['Region', 'South', ['North', 'East']]], [
    P('Average Revenue where Category is [Category] and Region is [Region].', '=AVERAGEIFS(K2:K121,D2:D121,{Category},C2:C121,{Region})', ['AVERAGEIFS'], 'Same layout as SUMIFS: average range first.')
  ], 'AVERAGEIFS uses the same argument order as SUMIFS.', 'South only sells Clothing in this data, so Electronics + South returns #DIV/0! (no rows to average). The default here is Clothing so you get a real number.');
  Q(37, 'B', EM, [], ['AVERAGEIFS'], 10, 'Calculate average Finance salary for employees with more than five years of experience.', [['Department', 'Finance', ['HR', 'Marketing']], ['Experience above', 5, [3, 8]]], [
    P('Average Salary in [Department] for employees with Experience above [Experience above].', '=AVERAGEIFS(D2:D31,C2:C31,{Department},G2:G31,">"&{Experience above})', ['AVERAGEIFS'], 'Experience is column G. "More than five" means ">5", not ">=5".')
  ], 'Read thresholds carefully: "more than 5" excludes 5, so the criterion is ">5".');
  Q(38, 'B', CM, [CR], ['AVERAGEIFS'], 10, 'Calculate average satisfaction of Premium customers in Mumbai.', [['Tier', 'Premium', ['Basic', 'Premium']], ['City', 'Mumbai', ['Delhi', 'Chennai']]], [
    P('Average Rating (Customer Ratings, column B) for customers with tier [Tier] in city [City].', "=AVERAGEIFS('Customer Ratings'!B2:B61,D2:D61,{Tier},C2:C61,{City})", ['AVERAGEIFS'], 'The average range is on another sheet. Criteria ranges are on this one.')
  ], 'Ranges can come from different sheets as long as they are the same size and aligned row by row.');
  Q(39, 'B', DL, [], ['AVERAGEIFS'], 10, 'Calculate average delivery time for Courier A in Delhi.', [['Courier', 'Courier A', ['Courier B', 'Courier A']], ['City', 'Delhi', ['Bengaluru', 'Chennai']]], [
    P('Average Days for [Courier] in [City].', '=AVERAGEIFS(D2:D121,B2:B121,{Courier},C2:C121,{City})', ['AVERAGEIFS'], 'Days is column D.')
  ], 'Two text criteria, one average range.');
  Q(40, 'B', PM, [], ['AVERAGEIFS'], 10, 'Calculate average profit margin of Category B products priced above ₹2,000.', [['Category', 'Clothing', ['Electronics', 'Furniture']], ['Price above', 2000, [3000, 1000]]], [
    P('Average Margin (column G) for [Category] products priced above [Price above].', '=AVERAGEIFS(G2:G31,B2:B31,{Category},D2:D31,">"&{Price above})', ['AVERAGEIFS'], 'Margin is already calculated in column G.')
  ], 'Margin, category and price sit in different columns of the same table.', 'There is no "Category B" in this data, so a named category is used. Every product has a 35% margin here, so expect 0.35.');
  Q(41, 'B', ST, [], ['COUNTIFS'], 10, 'Count North region orders worth more than ₹5,000.', [['Region', 'North', ['East', 'North']], ['Order above', 5000, [50000, 30000]]], [
    P('Number of orders in [Region] with Revenue above [Order above].', '=COUNTIFS(C2:C121,{Region},K2:K121,">"&{Order above})', ['COUNTIFS'], 'COUNTIFS is just pairs of (range, criteria).')
  ], 'COUNTIFS has no sum range, only criteria pairs.');
  Q(42, 'B', EM, [], ['COUNTIFS'], 10, 'Count Sales employees scoring above 85.', [['Department', 'Sales', ['Finance', 'HR']], ['Score above', 85, [85, 70]]], [
    P('Number of employees in [Department] with Performance Score above [Score above].', '=COUNTIFS(C2:C31,{Department},E2:E31,">"&{Score above})', ['COUNTIFS'], 'Department C, score E.')
  ], 'Two conditions on the same row: department and score.');
  Q(43, 'B', CM, [], ['COUNTIFS'], 10, 'Count Premium customers younger than 30.', [['Tier', 'Premium', ['Basic', 'Standard']], ['Age below', 30, [30, 45]]], [
    P('Number of [Tier] customers younger than [Age below].', '=COUNTIFS(D2:D61,{Tier},E2:E61,"<"&{Age below})', ['COUNTIFS'], 'Younger than 30 means "<30".')
  ], '"Younger than" is strictly less than.');
  Q(44, 'B', ST, [], ['COUNTIFS'], 10, 'Count delayed Electronics deliveries in the East region.', [['Status', 'Delayed', ['On Time', 'Delayed']], ['Category', 'Electronics', ['Electronics', 'Grocery']], ['Region', 'North', ['North', 'East']]], [
    P('Number of orders with Status [Status], Category [Category] and Region [Region].', '=COUNTIFS(Q2:Q121,{Status},D2:D121,{Category},C2:C121,{Region})', ['COUNTIFS'], 'Three criteria pairs. Status is column Q.')
  ], 'You can stack as many range/criteria pairs as you need.', 'Electronics only sells in North in this data, so East gives 0. North is the default to give a meaningful count; switch it to East to see the literal answer.');
  Q(45, 'B', ST, [], ['COUNTIFS'], 10, 'Count Manager B March transactions with discounts above 10%.', [['Salesperson', 'Kavya', ['Neha', 'Meera']], ['Month', 'Mar', ['Mar', 'Mar']], ['Discount above', 0.1, [0, 0.1]]], [
    P('Number of transactions by [Salesperson] in [Month] with Discount above [Discount above].', '=COUNTIFS(S2:S121,{Salesperson},B2:B121,{Month},J2:J121,">"&{Discount above})', ['COUNTIFS'], '10% is stored as 0.1. Discount is column J.')
  ], 'Percent thresholds are decimals inside formulas: ">0.1" or ">10%" both work, but ">10" would count nothing.', 'A salesperson stands in for "Manager B".');
  Q(46, 'B', PM, [], ['XLOOKUP'], 10, 'Retrieve price and stock quantity for a selected Product ID.', [['Product ID', 'P012', ['P003', 'P029']]], [
    P('Price of [Product ID].', '=XLOOKUP({Product ID},A2:A31,D2:D31)', ['XLOOKUP'], 'Return range D2:D31.'),
    P('Stock Quantity of [Product ID].', '=XLOOKUP({Product ID},A2:A31,H2:H31)', ['XLOOKUP'], 'Return range H2:H31.')
  ], 'Two XLOOKUPs with the same lookup, different return columns. One formula can also return both: XLOOKUP(K2,A2:A31,CHOOSECOLS(D2:H31,1,5)).');
  Q(47, 'B', EM, [], ['XLOOKUP'], 10, 'Retrieve salary and performance rating for a selected Employee ID.', [['Employee ID', 'E021', ['E004', 'E013']]], [
    P('Salary of [Employee ID].', '=XLOOKUP({Employee ID},A2:A31,D2:D31)', ['XLOOKUP'], 'Salary is column D.'),
    P('Performance Score of [Employee ID].', '=XLOOKUP({Employee ID},A2:A31,E2:E31)', ['XLOOKUP'], 'Score is column E.')
  ], 'Because D and E sit next to each other, XLOOKUP(K2,A2:A31,D2:E31) returns both in one go and spills into two cells.');
  Q(48, 'B', MM, [], ['INDEX', 'MATCH'], 10, 'Return sales for a selected region and month from a two-dimensional matrix.', [['Region', 'East', ['North', 'West']], ['Month', 'Mar', ['Jun', 'Jan']]], [
    P('Sales for [Region] in [Month].', '=INDEX(B2:G5,MATCH({Region},A2:A5,0),MATCH({Month},B1:G1,0))', ['INDEX', 'MATCH'], 'Find the row number with one MATCH, the column number with another, then feed both into INDEX(B2:G5, row, col).')
  ], 'The classic two-way lookup: MATCH down the region column for the row, MATCH across the header for the column, INDEX at the crossing.');
  Q(49, 'B', QM, [], ['INDEX', 'MATCH'], 10, 'Return margin for a selected category and quarter.', [['Category', 'Grocery', ['Electronics', 'Furniture']], ['Quarter', 'Q3', ['Q1', 'Q4']]], [
    P('Margin for [Category] in [Quarter].', '=INDEX(B2:E5,MATCH({Category},A2:A5,0),MATCH({Quarter},B1:E1,0))', ['INDEX', 'MATCH'], 'Same two-way pattern as Q48.')
  ], 'The ranges must line up: B2:E5 for data, A2:A5 for row labels, B1:E1 for column labels.');
  Q(50, 'B', EM, [], ['INDEX', 'MATCH'], 10, 'Match a KPI heading and return its value for a selected employee.', [['Employee ID', 'E008', ['E019', 'E002']], ['KPI', 'Performance Score', ['Salary', 'Experience']]], [
    P('Value of the KPI named in [KPI] for [Employee ID].', '=INDEX(A2:H31,MATCH({Employee ID},A2:A31,0),MATCH({KPI},A1:H1,0))', ['INDEX', 'MATCH'], 'Match the heading text against the header row A1:H1.')
  ], 'Matching the heading makes the formula switch columns when you change the KPI name. No column number is typed.');
  Q(51, 'B', PM, [], ['VLOOKUP'], 10, 'Retrieve product price and calculate revenue from ordered quantity.', [['Product ID', 'P017', ['P008', 'P021']], ['Quantity', 12, [5, 30]]], [
    P('Price of [Product ID].', '=VLOOKUP({Product ID},A2:H31,4,FALSE)', ['VLOOKUP'], 'Column 4 is Price.'),
    P('Revenue = that price × [Quantity].', '={a}*{Quantity}', [], 'Point at your price cell rather than typing the number.')
  ], 'Keep the lookup and the calculation in separate cells, or multiply directly: VLOOKUP(...)*K3.');
  Q(52, 'B', TR, [], ['VLOOKUP'], 10, 'Retrieve customer discount and calculate discounted invoice value.', [['Tier', 'Premium', ['Basic', 'Standard']], ['Invoice value', 25000, [8000, 120000]]], [
    P('Discount rate for [Tier].', '=VLOOKUP({Tier},A2:B4,2,FALSE)', ['VLOOKUP'], 'Same as Q8.'),
    P('Invoice value after discount for [Invoice value].', '={Invoice value}*(1-{a})', [], 'After a 12% discount you pay 88%: value × (1 − rate).')
  ], 'Discounted value = value × (1 − discount). Brackets matter: 25000*1-0.12 would be wrong.');
  Q(53, 'B', EM, [], ['XLOOKUP'], 10, 'Retrieve basic salary and calculate salary after fixed allowance.', [['Employee ID', 'E012', ['E006', 'E025']], ['Allowance', 5000, [2500, 8000]]], [
    P('Salary of [Employee ID].', '=XLOOKUP({Employee ID},A2:A31,D2:D31)', ['XLOOKUP'], 'Return D2:D31.'),
    P('Salary plus the fixed [Allowance].', '={a}+{Allowance}', [], 'Add the allowance cell.')
  ], 'A lookup result is just a number, so you can do arithmetic on it straight away.');
  Q(54, 'B', ST, [PM], ['XLOOKUP', 'SUMPRODUCT'], 10, 'Retrieve prices for multiple product orders and calculate total revenue.', [], [
    P('In [a:], return the Product Master price for each order\'s Product ID (column E).', "=XLOOKUP(E2:E121,'Product Master'!A2:A31,'Product Master'!D2:D31)", ['XLOOKUP'], 'Give XLOOKUP the whole column of IDs and it spills one price per order. Or write it for E2 and fill down, with $ on the master ranges.', col(120, 'List price')),
    P('Total revenue = Quantity × list price, summed over all orders.', '=SUMPRODUCT(H2:H121,{a:})', ['SUMPRODUCT'], 'Pair Quantity (H) with your price column.')
  ], 'Step 1 brings prices in from another sheet, step 2 multiplies and sums in one go.');
  Q(55, 'B', SM, [], ['SUMPRODUCT'], 10, 'Calculate weighted average marks using subject credits.', [], [
    P('Credit-weighted average of Marks.', '=SUMPRODUCT(B2:B6,C2:C6)/SUM(C2:C6)', ['SUMPRODUCT'], 'Weighted average = sum of (mark × credit) divided by total credits.')
  ], 'SUMPRODUCT gives the weighted total; dividing by the total weight turns it into an average.');
  Q(56, 'B', INV, [], ['SUMPRODUCT'], 10, 'Calculate inventory value using stock quantities and unit costs.', [], [
    P('Total inventory value = Quantity × Unit Cost, summed.', '=SUMPRODUCT(B2:B31,C2:C31)', ['SUMPRODUCT'], 'Two columns, multiply and add.')
  ], 'One formula replaces 30 multiplications and a SUM.');
  Q(57, 'B', ST, [], ['SUMPRODUCT'], 10, 'Calculate revenue after product-specific percentage discounts.', [], [
    P('Total of Quantity × Unit Price × (1 − Discount).', '=SUMPRODUCT(H2:H121,I2:I121,1-J2:J121)', ['SUMPRODUCT'], 'SUMPRODUCT accepts a calculated array like 1-J2:J121 as one of its arguments.')
  ], 'The result matches SUM(K2:K121), which proves the Revenue column already includes the discount.');
  Q(58, 'B', CR, [], ['SUMPRODUCT'], 10, 'Calculate weighted average rating using review counts as weights.', [], [
    P('Rating weighted by Review Count.', '=SUMPRODUCT(B2:B61,C2:C61)/SUM(C2:C61)', ['SUMPRODUCT'], 'Same pattern as Q55: weighted total over total weight.')
  ], 'Customers with more reviews pull the average harder.');
  Q(59, 'B', RS, [], ['RANDBETWEEN', 'PERCENTRANK.INC'], 10, 'Generate 100 random test scores and find percentile rank of a selected score.', [['Selected score', 75, [40, 90]]], [
    P('Put 100 random scores from 0 to 100 in [a:].', '=RANDBETWEEN(0,100)', ['RANDBETWEEN'], 'One formula, filled down 100 rows.', Object.assign(col(100, 'New score'), { rand: [0, 100] })),
    P('Percentile rank of [Selected score] among your 100 generated scores.', '=PERCENTRANK.INC({a:},{Selected score})', ['PERCENTRANK.INC'], 'Point PERCENTRANK.INC at your generated column.')
  ], 'Because the scores are random, the answer changes every time the sheet recalculates. The checker uses your own numbers.');
  Q(60, 'B', EM, [ST], ['PERCENTRANK.INC'], 10, 'Calculate percentile ranks of all salespersons using monthly sales.', [], [
    P('In [a:], total each employee\'s Revenue from Sales Transactions (match on Employee ID).', "=SUMIF('Sales Transactions'!F2:F121,A2:A31,'Sales Transactions'!K2:K121)", [], 'Employee Master has no sales figure, so build one: SUMIF over Sales Transactions with each Employee ID as the criteria.', col(30, 'Total sales')),
    P('In [b:], the percentile rank of each employee\'s total sales.', '=PERCENTRANK.INC({$a:},{a})', ['PERCENTRANK.INC'], 'Lock the whole range with $ and leave the single value relative, then fill down. Or pass the whole column twice to spill.', col(30, 'Percentile'))
  ], 'Helper column first, rank second. The $ signs keep the comparison range fixed while the value moves down.', 'Employee Master has no sales column, so part (a) builds one from Sales Transactions.');
  Q(61, 'B', BL, [], ['SEQUENCE', 'RANDBETWEEN'], 10, 'Generate 12 month numbers and random monthly sales.', [], [
    P('Month numbers 1 to 12 in [a:].', '=SEQUENCE(12)', ['SEQUENCE'], 'SEQUENCE(12) goes down a column.', col(12, 'Month')),
    P('A random sales value from 50000 to 150000 next to each month in [b:].', '=RANDBETWEEN(50000,150000)', ['RANDBETWEEN'], 'Fill down 12 rows.', Object.assign(col(12, 'Sales'), { rand: [50000, 150000] }))
  ], 'SEQUENCE builds the labels, RANDBETWEEN the values.');
  Q(62, 'B', BL, [], ['SEQUENCE', 'RANDBETWEEN'], 10, 'Generate 50 customer IDs and assign random transaction values.', [], [
    P('Customer IDs 1001 to 1050 in [a:].', '=SEQUENCE(50,1,1001)', ['SEQUENCE'], 'rows 50, columns 1, start 1001.', col(50, 'Customer ID')),
    P('A random transaction value from 500 to 25000 for each customer in [b:].', '=RANDBETWEEN(500,25000)', ['RANDBETWEEN'], 'Fill down 50 rows.', Object.assign(col(50, 'Value'), { rand: [500, 25000] }))
  ], 'Want text IDs like C1001? ="C"&SEQUENCE(50,1,1001) joins a letter to each number.');
  Q(63, 'B', CC, [], ['LEFT', 'VLOOKUP'], 10, 'Extract three-character category codes and retrieve category names.', [['Record ID', 'E017', ['P004', 'C033']]], [
    P('The prefix letter of [Record ID].', '=LEFT({Record ID},1)', ['LEFT'], 'The Prefix column holds single letters.'),
    P('The Category name for that prefix.', '=VLOOKUP({a},A2:B5,2,FALSE)', ['VLOOKUP'], 'Look the prefix up in A2:B5.')
  ], 'Extract, then look up. In one cell: VLOOKUP(LEFT(E2,1),A2:B5,2,FALSE).', 'The workbook says three characters, but the Category Codes table uses one-letter prefixes (P, E, C, I), so LEFT takes 1 character.');
  Q(64, 'B', ST, [IB], ['RIGHT', 'XLOOKUP'], 10, 'Extract four-character branch codes from invoices and retrieve branch names.', [], [
    P('In [a:], the last 4 characters of each Invoice Code.', '=RIGHT(T2:T121,4)', ['RIGHT'], 'Same as Q23.', col(120, 'Suffix')),
    P('In [b:], the Branch for each suffix from Invoice Branches.', "=XLOOKUP({a:},'Invoice Branches'!A2:A121,'Invoice Branches'!B2:B121)", ['XLOOKUP'], 'Invoice Branches column A holds the suffix as text, which is exactly what RIGHT returns.', col(120, 'Branch'))
  ], 'RIGHT returns text "0001", and the suffix column is text too, so they match. If one side were the number 1, the lookup would fail.');
  Q(65, 'B', EM, [], ['TRIM', 'LEN'], 10, 'Clean employee names and calculate their character counts.', [], [
    P('In [a:], the cleaned Employee Name.', '=TRIM(B2:B31)', ['TRIM'], 'TRIM each name.', col(30, 'Clean name')),
    P('In [b:], the length of each cleaned name.', '=LEN({a:})', ['LEN'], 'LEN of your cleaned column, or LEN(TRIM(B2)) in one go.', col(30, 'Length'))
  ], 'Always measure after cleaning. Extra spaces would inflate LEN.');
  Q(66, 'B', CM, [], ['TRIM', 'XLOOKUP'], 10, 'Clean customer codes and retrieve their segments.', [['Raw code', '  C017 ', [' C042   ', 'C003  ']]], [
    P('The cleaned version of [Raw code] (it has stray spaces).', '=TRIM({Raw code})', ['TRIM'], 'TRIM the input cell.'),
    P('The Membership Tier (segment) for that customer.', '=XLOOKUP({a},A2:A61,D2:D61)', ['XLOOKUP'], 'Look up the cleaned code, not the raw one.')
  ], 'XLOOKUP with the raw code returns #N/A because "  C017 " is not "C017". Cleaning first fixes it.', 'The input code has spaces on purpose, to imitate data copied from another system.');
  Q(67, 'B', ST, [], ['LEFT', 'SUMIF'], 10, 'Extract three-character product categories and sum sales by category code.', [['Code', 'P01', ['P00', 'P02']]], [
    P('In [a:], the first 3 characters of each Product ID (column E).', '=LEFT(E2:E121,3)', ['LEFT'], 'Codes look like P00, P01, P02.', col(120, 'Code')),
    P('Total Revenue for orders whose code equals [Code].', '=SUMIF({a:},{Code},K2:K121)', ['SUMIF'], 'Criteria range is your helper column.')
  ], 'A helper column turns "first 3 characters" into something SUMIF can test.');
  Q(68, 'B', CM, [], ['TRIM', 'LEN', 'COUNTIF'], 10, 'Count customer names longer than 15 characters after cleaning using a helper column.', [['Longer than', 11, [10, 15]]], [
    P('Helper column [a:]: length of each cleaned Customer Name.', '=LEN(TRIM(B2:B61))', ['TRIM', 'LEN'], 'Nest TRIM inside LEN.', col(60, 'Clean length')),
    P('Count how many lengths are greater than [Longer than].', '=COUNTIF({a:},">"&{Longer than})', ['COUNTIF'], 'COUNTIF on the helper column with ">"&threshold.')
  ], 'Nesting works inside-out: TRIM first, then LEN on the cleaned text, then COUNTIF on the results.', 'Every name here is 12 characters or fewer, so ">15" would give 0. The default threshold is 11 to make the count meaningful.');
  Q(69, 'B', EM, [], ['CHOOSECOLS', 'COLUMNS'], 10, 'Extract Employee ID and Salary columns and count extracted columns.', [], [
    P('Spill Employee ID and Salary (with headers) from A1:H31 starting at [a].', '=CHOOSECOLS(A1:H31,1,4)', ['CHOOSECOLS'], 'Salary is the 4th column.', { kind: 'block', h: 31, w: 2, head: 'Extract', row: 0 }),
    P('Count the columns in your extract.', '=COLUMNS({a:})', ['COLUMNS'], 'Point COLUMNS at the spilled block (you can also write the anchor followed by #).')
  ], 'A spilled result can be referred to as a range. Excel shortcut: M1# means "everything spilled from M1".');
  Q(70, 'B', ST, [], ['CHOOSECOLS', 'SUMPRODUCT'], 10, 'Select Quantity and Price columns from a sales dataset and calculate revenue.', [], [
    P('Spill Quantity and Unit Price (no headers) from A2:U121 starting at [a].', '=CHOOSECOLS(A2:U121,8,9)', ['CHOOSECOLS'], 'Quantity is the 8th column (H), Unit Price the 9th (I).', { kind: 'block', h: 120, w: 2, head: 'Qty / Price' }),
    P('Revenue = SUMPRODUCT of the two extracted columns.', '=SUMPRODUCT({a.1:},{a.2:})', ['SUMPRODUCT'], 'Use the two columns of your extract as the two arrays.')
  ], 'You can also do it in one cell: SUMPRODUCT(CHOOSECOLS(A2:U121,8),CHOOSECOLS(A2:U121,9)).');

  /* ---------------- INTEGRATED ---------------- */
  Q(71, 'I', ST, [], ['RANDBETWEEN', 'SUMIF', 'AVERAGEIF', 'COUNTIF'], 20, 'Generate 100 random sales transactions across regions; report regional total, average and count.', [['Region', 'East', ['North', 'West']]], [
    P('For the first 100 orders (rows 2 to 101), put a random sale amount from 1000 to 50000 in [a:].', '=RANDBETWEEN(1000,50000)', ['RANDBETWEEN'], 'Fill down 100 rows so each amount sits next to an order\'s Region in column C.', Object.assign(col(100, 'Random sale'), { rand: [1000, 50000] })),
    P('Total of your random sales for [Region].', '=SUMIF(C2:C101,{Region},{a:})', ['SUMIF'], 'Test C2:C101, add your random column.'),
    P('Average random sale for [Region].', '=AVERAGEIF(C2:C101,{Region},{a:})', ['AVERAGEIF'], 'Same arguments, different function.'),
    P('Number of the 100 orders in [Region].', '=COUNTIF(C2:C101,{Region})', ['COUNTIF'], 'Only two arguments.')
  ], 'Generate, then summarise. All ranges must cover the same rows (2 to 101), or SUMIF lines up the wrong rows.');
  Q(72, 'I', QS, [EM], ['XLOOKUP', 'INDEX', 'MATCH'], 20, 'Retrieve employee details and show a selected quarterly performance metric.', [['Employee ID', 'E012', ['E005', 'E027']], ['Quarter', 'Q3', ['Q1', 'Q4']]], [
    P('Employee Name for [Employee ID] (from Employee Master).', "=XLOOKUP({Employee ID},'Employee Master'!A2:A31,'Employee Master'!B2:B31)", ['XLOOKUP'], 'Look up on the other sheet.'),
    P('Department for [Employee ID].', "=XLOOKUP({Employee ID},'Employee Master'!A2:A31,'Employee Master'!C2:C31)", ['XLOOKUP'], 'Same lookup, different return column.'),
    P('Score for [Employee ID] in [Quarter] from this sheet.', '=INDEX(B2:E31,MATCH({Employee ID},A2:A31,0),MATCH({Quarter},B1:E1,0))', ['INDEX', 'MATCH'], 'Two-way lookup: row by ID, column by quarter.')
  ], 'Details come from one sheet, the metric from another. The INDEX/MATCH part changes column when you change the quarter.');
  Q(73, 'I', CM, [], ['RANDBETWEEN', 'PERCENTRANK.INC', 'COUNTIF'], 20, 'Generate 100 customer purchases; calculate percentile ranks and count top-20% customers.', [], [
    P('100 random purchase amounts from 500 to 20000 in [a:].', '=RANDBETWEEN(500,20000)', ['RANDBETWEEN'], 'Fill down 100 rows.', Object.assign(col(100, 'Purchase'), { rand: [500, 20000] })),
    P('Percentile rank of each purchase in [b:].', '=PERCENTRANK.INC({$a:},{a})', ['PERCENTRANK.INC'], 'Lock the full range with $, leave the single value relative.', col(100, 'Pct rank')),
    P('How many purchases are in the top 20% (percentile rank of at least 0.8)?', '=COUNTIF({b:},">=0.8")', ['COUNTIF'], 'Top 20% means rank ≥ 0.8.')
  ], 'Percentile rank converts "top 20%" into a simple threshold you can COUNTIF.', 'Customer Master has 60 customers; the 100 purchases sit in their own column.');
  Q(74, 'I', ST, [PM], ['VLOOKUP', 'SUMPRODUCT'], 20, 'Retrieve product prices from master data and calculate transaction revenue.', [], [
    P('In [a:], the Product Master price for each order\'s Product ID using VLOOKUP.', "=VLOOKUP(E2:E121,'Product Master'!A2:D31,4,FALSE)", ['VLOOKUP'], 'If you fill down instead of spilling, lock the table: \'Product Master\'!$A$2:$D$31.', col(120, 'List price')),
    P('Total revenue = Quantity × list price.', '=SUMPRODUCT(H2:H121,{a:})', ['SUMPRODUCT'], 'Pair H with your price column.')
  ], 'The most common fill-down bug is a lookup table without $ signs: it slides down a row each time and starts returning #N/A.');
  Q(75, 'I', ST, [], ['SUMIFS', 'AVERAGEIFS', 'COUNTIFS'], 20, 'For selected region and category, calculate total sales, average order value and transaction count.', [['Region', 'North', ['South', 'North']], ['Category', 'Electronics', ['Clothing', 'Clothing']]], [
    P('Total Revenue for [Region] and [Category].', '=SUMIFS(K2:K121,C2:C121,{Region},D2:D121,{Category})', ['SUMIFS'], 'Sum range first.'),
    P('Average order value for the same pair.', '=AVERAGEIFS(K2:K121,C2:C121,{Region},D2:D121,{Category})', ['AVERAGEIFS'], 'Copy the SUMIFS and change the function name.'),
    P('Number of transactions for the same pair.', '=COUNTIFS(C2:C121,{Region},D2:D121,{Category})', ['COUNTIFS'], 'Drop the sum range.')
  ], 'The three IFS functions share a structure: SUMIFS and AVERAGEIFS take the value range first, COUNTIFS has none. Check: total ÷ count = average.', 'Each region sells one category here, so a mismatched pair returns 0 or #DIV/0!.');
  Q(76, 'I', EM, [], ['XLOOKUP', 'AVERAGEIF', 'COUNTIF'], 20, 'Retrieve salaries; report department mean and count salaries above ₹75,000.', [['Employee ID', 'E017', ['E002', 'E029']], ['Department', 'Marketing', ['Finance', 'Sales']], ['Salary above', 75000, [50000, 85000]]], [
    P('Salary of [Employee ID].', '=XLOOKUP({Employee ID},A2:A31,D2:D31)', ['XLOOKUP'], 'Return D.'),
    P('Average salary of [Department].', '=AVERAGEIF(C2:C31,{Department},D2:D31)', ['AVERAGEIF'], 'Test C, average D.'),
    P('Number of salaries above [Salary above].', '=COUNTIF(D2:D31,">"&{Salary above})', ['COUNTIF'], '">"&cell.')
  ], 'Three separate answers built from the same table, each driven by an input cell.');
  Q(77, 'I', INV, [PM], ['VLOOKUP', 'SUMPRODUCT'], 20, 'Retrieve product unit costs and calculate total inventory valuation.', [], [
    P('In [a:], each product\'s Unit Cost from Product Master using VLOOKUP.', "=VLOOKUP(A2:A31,'Product Master'!A2:E31,5,FALSE)", ['VLOOKUP'], 'Unit Cost is the 5th column of Product Master A:E.', col(30, 'Master cost')),
    P('Total inventory value = Quantity × retrieved cost.', '=SUMPRODUCT(B2:B31,{a:})', ['SUMPRODUCT'], 'Pair Quantity (B) with your cost column.')
  ], 'Pulling cost from the master keeps valuation correct if prices change there.');
  Q(78, 'I', EM, [ST], ['PERCENTRANK.INC', 'XLOOKUP'], 20, 'Calculate sales percentile ranks and retrieve department of selected salesperson.', [['Employee ID', 'E014', ['E003', 'E026']]], [
    P('In [a:], each employee\'s total Revenue from Sales Transactions.', "=SUMIF('Sales Transactions'!F2:F121,A2:A31,'Sales Transactions'!K2:K121)", [], 'Same helper as Q60.', col(30, 'Total sales')),
    P('In [b:], each employee\'s percentile rank on total sales.', '=PERCENTRANK.INC({$a:},{a})', ['PERCENTRANK.INC'], '$ on the range, relative on the value.', col(30, 'Percentile')),
    P('Department of [Employee ID].', '=XLOOKUP({Employee ID},A2:A31,C2:C31)', ['XLOOKUP'], 'Return C.'),
    P('Percentile rank of [Employee ID], looked up from your column (b).', '=XLOOKUP({Employee ID},A2:A31,{b:})', ['XLOOKUP'], 'Your helper column can be the return range.')
  ], 'Helper columns can be lookup targets just like original data.');
  Q(79, 'I', RC, [], ['TRIM', 'LEFT', 'XLOOKUP'], 20, 'Clean customer IDs, extract region codes and retrieve regional managers.', [['Raw customer ID', '  NOR-C014  ', [' WES-C002', 'SOU-C120   ']]], [
    P('Cleaned version of [Raw customer ID].', '=TRIM({Raw customer ID})', ['TRIM'], 'Remove the spaces first.'),
    P('Its region code (first 3 characters).', '=LEFT({a},3)', ['LEFT'], 'LEFT on the cleaned text. On the raw text you would get spaces.'),
    P('The Manager for that region code.', '=XLOOKUP({b},A2:A5,B2:B5)', ['XLOOKUP'], 'Look the code up in A2:A5.')
  ], 'Order matters: TRIM before LEFT. LEFT("  NOR-C014",3) returns "  N". In one cell: XLOOKUP(LEFT(TRIM(E2),3),A2:A5,B2:B5).', 'The data has no messy IDs, so the input cell supplies one.');
  Q(80, 'I', ST, [IB], ['RIGHT', 'INDEX', 'MATCH'], 20, 'Extract invoice suffixes, match them to records and retrieve payment statuses.', [], [
    P('In [a:], the 4-character suffix of each Invoice Code.', '=RIGHT(T2:T121,4)', ['RIGHT'], 'RIGHT(…,4).', col(120, 'Suffix')),
    P('In [b:], the position of each suffix in Invoice Branches column A.', "=MATCH({a:},'Invoice Branches'!A2:A121,0)", ['MATCH'], 'Exact match with 0.', col(120, 'Row')),
    P('In [c:], the Payment Status at that position.', "=INDEX('Invoice Branches'!C2:C121,{b:})", ['INDEX'], 'INDEX the Payment Status column with your MATCH result.', col(120, 'Status'))
  ], 'INDEX/MATCH split into steps: MATCH finds the row, INDEX fetches the value. Combined: INDEX(status, MATCH(RIGHT(T2,4), suffixes, 0)).');
  Q(81, 'I', MM, [], ['INDEX', 'MATCH', 'XLOOKUP'], 20, 'Create a dynamic selected-region and selected-month sales report.', [['Region', 'South', ['West', 'North']], ['Month', 'May', ['Feb', 'Jan']]], [
    P('Sales for [Region] in [Month] using INDEX and MATCH.', '=INDEX(B2:G5,MATCH({Region},A2:A5,0),MATCH({Month},B1:G1,0))', ['INDEX', 'MATCH'], 'Two-way lookup.'),
    P('The same figure using nested XLOOKUPs.', '=XLOOKUP({Month},B1:G1,XLOOKUP({Region},A2:A5,B2:G5))', ['XLOOKUP'], 'The inner XLOOKUP returns the region\'s whole row; the outer one picks the month from that row.'),
    P('That month\'s share of the region\'s six-month total.', '={a}/SUM(XLOOKUP({Region},A2:A5,B2:G5))', ['XLOOKUP'], 'Divide by the SUM of the region\'s row.')
  ], 'XLOOKUP can return an entire row, which another function can then search or sum.');
  Q(82, 'I', CP, [], ['SUMIFS', 'AVERAGEIFS', 'COUNTIFS'], 20, 'Report campaign spend, mean conversions and success counts by channel and region.', [['Channel', 'Retail', ['Online', 'Partner']], ['Region', 'North', ['West', 'East']]], [
    P('Total Expense for [Channel] in [Region].', '=SUMIFS(D2:D49,B2:B49,{Channel},C2:C49,{Region})', ['SUMIFS'], 'Expense is D.'),
    P('Average Conversions for the same pair.', '=AVERAGEIFS(E2:E49,B2:B49,{Channel},C2:C49,{Region})', ['AVERAGEIFS'], 'Conversions is E.'),
    P('Number of successful campaigns (Successful = 1) for the pair.', '=COUNTIFS(B2:B49,{Channel},C2:C49,{Region},F2:F49,1)', ['COUNTIFS'], 'A third criterion: F equals 1.')
  ], 'Criteria can be numbers too: F2:F49,1 counts rows where Successful is 1.');
  Q(83, 'I', DL, [], ['XLOOKUP', 'AVERAGEIF', 'COUNTIFS'], 20, 'Retrieve supplier details; compute mean delivery delay and late-delivery count.', [['Order ID', 'O0045', ['O0002', 'O0110']], ['Courier', 'Courier A', ['Courier B', 'Courier A']], ['City', 'Delhi', ['Mumbai', 'Chennai']]], [
    P('Courier (supplier) that handled [Order ID].', '=XLOOKUP({Order ID},A2:A121,B2:B121)', ['XLOOKUP'], 'Return column B.'),
    P('Average Delay Days for [Courier].', '=AVERAGEIF(B2:B121,{Courier},E2:E121)', ['AVERAGEIF'], 'Delay Days is E.'),
    P('Number of late deliveries (Delay Days above 0) for [Courier] in [City].', '=COUNTIFS(B2:B121,{Courier},C2:C121,{City},E2:E121,">0")', ['COUNTIFS'], 'Late means delay > 0.')
  ], '"Late" has to be turned into a rule the sheet can test: Delay Days > 0.');
  Q(84, 'I', EM, [IS], ['VLOOKUP', 'SUMPRODUCT'], 20, 'Retrieve incentive rates and calculate total employee incentive payout.', [], [
    P('In [a:], each employee\'s incentive rate from the Incentive Slabs sheet, based on Performance Score.', "=VLOOKUP(E2:E31,'Incentive Slabs'!A2:B5,2,TRUE)", ['VLOOKUP'], 'Slabs are bands (0, 60, 75, 90), so this is the one time you want TRUE (approximate match): it finds the band each score falls into.', col(30, 'Rate')),
    P('Total payout = Salary × rate, summed.', '=SUMPRODUCT(D2:D31,{a:})', ['SUMPRODUCT'], 'Pair Salary (D) with your rates.')
  ], 'Approximate VLOOKUP (TRUE) returns the last slab whose minimum is ≤ the score. It needs the first column sorted ascending.', 'The workbook has no incentive table, so a small Incentive Slabs sheet was added for this question.');
  Q(85, 'I', SS, [], ['AVERAGEIF', 'PERCENTRANK.INC'], 20, 'Calculate regional mean store sales and store percentile rankings.', [['Region', 'North', ['South', 'East']]], [
    P('Average store Sales for [Region].', '=AVERAGEIF(B2:B25,{Region},C2:C25)', ['AVERAGEIF'], 'Test B, average C.'),
    P('In [b:], each store\'s percentile rank on Sales.', '=PERCENTRANK.INC(C2:C25,C2:C25)', ['PERCENTRANK.INC'], 'Spill with the whole column as both arguments, or fill down with $ on the first.', col(24, 'Percentile'))
  ], 'PERCENTRANK.INC(C2:C25,C2:C25) works because the second argument is "lifted": Excel runs it once per value and spills the results.');
  Q(86, 'I', DE, [], ['SEQUENCE', 'RANDBETWEEN', 'SUMIFS'], 20, 'Generate 12 monthly expense values and sum spending by category and quarter.', [['Department', 'Finance', ['HR', 'Sales']], ['Quarter', 'Q2', ['Q3', 'Q1']]], [
    P('Number the 12 rows 1 to 12 in [a:].', '=SEQUENCE(12)', ['SEQUENCE'], 'One per expense row.', col(12, 'No.')),
    P('A random expense from 10000 to 25000 for each row in [b:].', '=RANDBETWEEN(10000,25000)', ['RANDBETWEEN'], 'Fill down 12 rows.', Object.assign(col(12, 'New expense'), { rand: [10000, 25000] })),
    P('Total of your generated expenses for [Department] in [Quarter].', '=SUMIFS({b:},A2:A13,{Department},B2:B13,{Quarter})', ['SUMIFS'], 'Your random column is the sum range; Department and Quarter are the criteria.')
  ], 'A generated column can be summarised with SUMIFS exactly like real data, as long as it sits on the same rows.');
  Q(87, 'I', INV, [PM], ['XLOOKUP', 'SUMPRODUCT', 'COUNTIF'], 20, 'Retrieve selling prices and costs, calculate contribution and count products above target contribution.', [['Target', 20000, [10000, 40000]]], [
    P('In [a:], each product\'s selling Price from Product Master.', "=XLOOKUP(A2:A31,'Product Master'!A2:A31,'Product Master'!D2:D31)", ['XLOOKUP'], 'Spill over A2:A31.', col(30, 'Price')),
    P('In [b:], contribution per product = (Price − Unit Cost) × Quantity.', '=({a:}-C2:C31)*B2:B31', [], 'Use your price column, this sheet\'s Unit Cost (C) and Quantity (B).', col(30, 'Contribution')),
    P('Total contribution with SUMPRODUCT.', '=SUMPRODUCT(B2:B31,{a:}-C2:C31)', ['SUMPRODUCT'], 'Quantity × (price − cost), summed.'),
    P('How many products beat [Target] contribution?', '=COUNTIF({b:},">"&{Target})', ['COUNTIF'], 'COUNTIF on column (b).')
  ], 'Contribution = (price − cost) × quantity. Building it as a column lets you count; SUMPRODUCT gives the total directly.');
  Q(88, 'I', CR, [CM, ST], ['VLOOKUP', 'AVERAGEIFS', 'COUNTIFS'], 20, 'Retrieve customer membership tiers; report mean tier spending and high-value city counts.', [['Tier', 'Premium', ['Basic', 'Standard']], ['City', 'Mumbai', ['Delhi', 'Bengaluru']], ['High value above', 50000, [80000, 20000]]], [
    P('In [a:], each customer\'s Membership Tier from Customer Master.', "=VLOOKUP(A2:A61,'Customer Master'!A2:D61,4,FALSE)", ['VLOOKUP'], 'Tier is the 4th column of Customer Master A:D.', col(60, 'Tier')),
    P('In [b:], each customer\'s total spending (Revenue) from Sales Transactions.', "=SUMIF('Sales Transactions'!G2:G121,A2:A61,'Sales Transactions'!K2:K121)", [], 'SUMIF on Customer ID (column G of Sales Transactions).', col(60, 'Spending')),
    P('Average spending of [Tier] customers.', '=AVERAGEIFS({b:},{a:},{Tier})', ['AVERAGEIFS'], 'Average (b) where (a) equals the tier.'),
    P('Number of customers in [City] who spent more than [High value above].', "=COUNTIFS('Customer Master'!C2:C61,{City},{b:},\">\"&{High value above})", ['COUNTIFS'], 'City lives on Customer Master in the same row order.')
  ], 'Two helper columns turn a three-sheet problem into simple AVERAGEIFS and COUNTIFS.');
  Q(89, 'I', AT, [], ['RANDBETWEEN', 'PERCENTRANK.INC', 'COUNTIF'], 20, 'Generate attendance days; compute percentile ranks and count employees below a threshold.', [['Below', 18, [15, 22]]], [
    P('Random days present from 10 to 26 for all 50 employees in [a:].', '=RANDBETWEEN(10,26)', ['RANDBETWEEN'], 'Fill down 50 rows.', Object.assign(col(50, 'Days'), { rand: [10, 26] })),
    P('Percentile rank of each employee\'s days in [b:].', '=PERCENTRANK.INC({$a:},{a})', ['PERCENTRANK.INC'], '$ on the full range.', col(50, 'Percentile')),
    P('Number of employees with fewer days than [Below].', '=COUNTIF({a:},"<"&{Below})', ['COUNTIF'], '"<"&cell.')
  ], 'Same build as Q73 with a "below" threshold.');
  Q(90, 'I', ST, [], ['CHOOSECOLS', 'COLUMNS', 'SUMPRODUCT'], 20, 'Extract Employee ID, Region, Quantity and Revenue from ten columns; calculate total extracted revenue.', [], [
    P('Treat B2:K121 as the ten-column table. Spill Employee ID, Region, Quantity and Revenue (in that order) from [a].', '=CHOOSECOLS(B2:K121,5,2,7,10)', ['CHOOSECOLS'], 'Count positions inside B:K: Month is 1, Region 2, … Revenue 10.', { kind: 'block', h: 120, w: 4, head: 'Extract' }),
    P('Number of columns in your extract.', '=COLUMNS({a:})', ['COLUMNS'], 'COLUMNS of the spill.'),
    P('Total revenue from the extract using SUMPRODUCT.', '=SUMPRODUCT({a.4:})', ['SUMPRODUCT'], 'SUMPRODUCT with a single array simply adds it up. Use the 4th column of the extract.')
  ], 'Column numbers in CHOOSECOLS count from the left edge of the range you pass, not from column A.');
  Q(91, 'I', MM, [ST], ['INDEX', 'MATCH', 'SUMIFS'], 20, 'Retrieve selected branch-month target and calculate actual sales for the same branch and month.', [['Region', 'North', ['South', 'West']], ['Month', 'Feb', ['Mar', 'Jan']]], [
    P('Target for [Region] in [Month] from this matrix.', '=INDEX(B2:G5,MATCH({Region},A2:A5,0),MATCH({Month},B1:G1,0))', ['INDEX', 'MATCH'], 'Two-way lookup.'),
    P('Actual Revenue from Sales Transactions for the same region and month.', "=SUMIFS('Sales Transactions'!K2:K121,'Sales Transactions'!C2:C121,{Region},'Sales Transactions'!B2:B121,{Month})", ['SUMIFS'], 'Criteria: Region (C) and Month (B).'),
    P('Gap = actual minus target.', '={b}-{a}', [], 'Subtract part (a) from part (b). Positive means the target was beaten.')
  ], 'Target from one table, actual from another, both driven by the same two inputs.', 'The matrix is treated as the target sheet. Treat "branch" as region.');
  Q(92, 'I', ST, [], ['TRIM', 'LEFT', 'SUMIF', 'COUNTIF'], 20, 'Clean customer codes, extract region and calculate regional sales totals and transaction counts.', [['Region code', 'NOR', ['SOU', 'EAS']]], [
    P('In [a:], the 3-letter region code inside each Invoice Code (INV-NOR-0004 → NOR), cleaning first.', '=RIGHT(LEFT(TRIM(T2:T121),7),3)', ['TRIM', 'LEFT'], 'LEFT(…,7) gives "INV-NOR"; RIGHT of that, 3 characters, gives "NOR".', col(120, 'Code')),
    P('Total Revenue for [Region code].', '=SUMIF({a:},{Region code},K2:K121)', ['SUMIF'], 'Criteria range is your helper.'),
    P('Number of transactions for [Region code].', '=COUNTIF({a:},{Region code})', ['COUNTIF'], 'COUNTIF on the helper.')
  ], 'RIGHT(LEFT(text,7),3) pulls a piece out of the middle using only LEFT and RIGHT. MID(text,5,3) is the shortcut, but this question requires LEFT.', 'The codes live in the Invoice Code column.');
  Q(93, 'I', DL, [ST], ['XLOOKUP', 'AVERAGEIFS', 'COUNTIFS'], 20, 'Retrieve promised delivery days; report mean actual days and count late orders by region.', [['Order ID', 'O0020', ['O0063', 'O0101']], ['Region', 'West', ['North', 'South']]], [
    P('In [a:], each order\'s Region, looked up from Sales Transactions.', "=XLOOKUP(A2:A121,'Sales Transactions'!A2:A121,'Sales Transactions'!C2:C121)", ['XLOOKUP'], 'Order IDs match across both sheets.', col(120, 'Region')),
    P('Promised days for [Order ID] = Days − Delay Days.', '=XLOOKUP({Order ID},A2:A121,D2:D121)-XLOOKUP({Order ID},A2:A121,E2:E121)', ['XLOOKUP'], 'Two lookups subtracted.'),
    P('Average actual Days for [Region].', '=AVERAGEIFS(D2:D121,{a:},{Region})', ['AVERAGEIFS'], 'Criteria range is your Region helper.'),
    P('Number of late orders (Delay Days above 0) in [Region].', '=COUNTIFS({a:},{Region},E2:E121,">0")', ['COUNTIFS'], 'Two criteria.')
  ], 'The Delivery Log has no region, so a lookup helper column brings it in. After that, everything is a normal IFS formula.');
  Q(94, 'I', FM, [], ['INDEX', 'MATCH', 'CHOOSECOLS'], 20, 'Create a dynamic Revenue, Cost or Profit report by business unit and quarter.', [['Unit', 'Grocery', ['Electronics', 'Furniture']], ['Quarter', 'Q3', ['Q1', 'Q4']], ['Measure', 'Profit', ['Revenue', 'Cost']]], [
    P('The [Measure] for [Unit] in [Quarter].', '=INDEX(B2:M5,MATCH({Unit},A2:A5,0),MATCH({Quarter}&" "&{Measure},B1:M1,0))', ['INDEX', 'MATCH'], 'Headers look like "Q3 Profit". Build that text with & and MATCH it.'),
    P('Spill the [Measure] for [Unit] across all four quarters from [b].', '=CHOOSECOLS(INDEX(B2:M5,MATCH({Unit},A2:A5,0),0),MATCH({Measure},{"Revenue","Cost","Profit"},0)+{0,3,6,9})', ['CHOOSECOLS', 'INDEX', 'MATCH'], 'INDEX(…,row,0) returns the whole row. The measure repeats every 3 columns, so its columns are m, m+3, m+6, m+9.', { kind: 'block', h: 1, w: 4, head: 'Q1 to Q4' })
  ], 'Joining text inside MATCH and passing an array of column numbers to CHOOSECOLS are the two moves that make this report fully dynamic.');
  Q(95, 'I', ST, [EM], ['VLOOKUP', 'SUMPRODUCT'], 20, 'Retrieve commission rates and calculate total commissions on sales.', [], [
    P('In [a:], the Commission Rate of each order\'s Employee ID (from Employee Master).', "=VLOOKUP(F2:F121,'Employee Master'!A2:H31,8,FALSE)", ['VLOOKUP'], 'Commission Rate is the 8th column of A:H.', col(120, 'Rate')),
    P('Total commission = Revenue × rate, summed.', '=SUMPRODUCT(K2:K121,{a:})', ['SUMPRODUCT'], 'Pair Revenue (K) with your rates.')
  ], 'Lookup per row, then one SUMPRODUCT.');
  Q(96, 'I', ST, [], ['RANDBETWEEN', 'SUMIFS', 'AVERAGEIFS', 'COUNTIFS'], 20, 'Generate 100 orders; report revenue, average value and count of orders above ₹10,000 by region and category.', [['Region', 'South', ['North', 'South']], ['Category', 'Clothing', ['Electronics', 'Grocery']], ['Above', 10000, [25000, 5000]]], [
    P('A random order value from 1000 to 30000 for the first 100 orders in [a:].', '=RANDBETWEEN(1000,30000)', ['RANDBETWEEN'], 'Fill down 100 rows.', Object.assign(col(100, 'Order value'), { rand: [1000, 30000] })),
    P('Total of your order values for [Region] and [Category].', '=SUMIFS({a:},C2:C101,{Region},D2:D101,{Category})', ['SUMIFS'], 'Rows 2 to 101 everywhere.'),
    P('Average order value for the pair.', '=AVERAGEIFS({a:},C2:C101,{Region},D2:D101,{Category})', ['AVERAGEIFS'], 'Same structure.'),
    P('Number of the pair\'s orders above [Above].', '=COUNTIFS(C2:C101,{Region},D2:D101,{Category},{a:},">"&{Above})', ['COUNTIFS'], 'Three criteria pairs.')
  ], 'Every range in an IFS formula must be the same height. Mixing C2:C121 with a 100-row column gives #VALUE!.');
  Q(97, 'I', EM, [], ['XLOOKUP', 'INDEX', 'MATCH', 'PERCENTRANK.INC'], 20, 'Retrieve employee details and selected metric; calculate percentile rank on that metric.', [['Employee ID', 'E019', ['E004', 'E028']], ['Metric', 'Salary', ['Performance Score', 'Experience']]], [
    P('Employee Name of [Employee ID].', '=XLOOKUP({Employee ID},A2:A31,B2:B31)', ['XLOOKUP'], 'Return B.'),
    P('Value of [Metric] for that employee.', '=INDEX(A2:H31,MATCH({Employee ID},A2:A31,0),MATCH({Metric},A1:H1,0))', ['INDEX', 'MATCH'], 'Match the heading text.'),
    P('Percentile rank of that value within the whole [Metric] column.', '=PERCENTRANK.INC(INDEX(A2:H31,0,MATCH({Metric},A1:H1,0)),{b})', ['PERCENTRANK.INC', 'INDEX', 'MATCH'], 'INDEX(table, 0, col) returns an entire column. Feed it to PERCENTRANK.INC.')
  ], 'Row number 0 in INDEX means "all rows", which turns INDEX into a dynamic column picker.');
  Q(98, 'I', PM, [], ['TRIM', 'LEFT', 'RIGHT', 'LEN', 'XLOOKUP'], 20, 'Clean product codes, extract category and batch, calculate length and retrieve master details.', [['Raw code', '  P017-B05 ', ['P003-B12   ', ' P026-B01']]], [
    P('Cleaned version of [Raw code].', '=TRIM({Raw code})', ['TRIM'], 'TRIM first.'),
    P('The Product ID: first 4 characters of the cleaned code.', '=LEFT({a},4)', ['LEFT'], 'P017.'),
    P('The batch: last 3 characters.', '=RIGHT({a},3)', ['RIGHT'], 'B05.'),
    P('Length of the cleaned code.', '=LEN({a})', ['LEN'], 'Should be 8.'),
    P('Category of that product from this master table.', '=XLOOKUP({b},A2:A31,B2:B31)', ['XLOOKUP'], 'Look up part (b).')
  ], 'Every extraction runs on the cleaned code. LEN is a quick check that cleaning worked.', 'The input cell supplies a messy code with a batch suffix.');
  Q(99, 'I', ST, [], ['CHOOSECOLS', 'COLUMNS', 'SUMIFS', 'AVERAGEIFS', 'COUNTIFS'], 20, 'Select columns from a 12-column business dataset and summarize revenue, mean order and counts by segment.', [['Segment', 'Furniture', ['Grocery', 'Clothing']], ['Order above', 50000, [20000, 80000]]], [
    P('Treat A2:L121 as the 12-column dataset. Spill Category and Revenue from [a].', '=CHOOSECOLS(A2:L121,4,11)', ['CHOOSECOLS'], 'Category is the 4th column, Revenue the 11th.', { kind: 'block', h: 120, w: 2, head: 'Category / Revenue' }),
    P('Number of columns in the dataset A1:L121.', '=COLUMNS(A1:L121)', ['COLUMNS'], 'Should be 12.'),
    P('Total Revenue for segment [Segment], using your extracted columns.', '=SUMIFS({a.2:},{a.1:},{Segment})', ['SUMIFS'], 'IFS functions need real cell ranges, so point at the spilled cells (Z2:Z121 and AA2:AA121), not at a CHOOSECOLS formula.'),
    P('Average order Revenue for [Segment].', '=AVERAGEIFS({a.2:},{a.1:},{Segment})', ['AVERAGEIFS'], 'Same ranges.'),
    P('Number of [Segment] orders above [Order above].', '=COUNTIFS({a.1:},{Segment},{a.2:},">"&{Order above})', ['COUNTIFS'], 'Two criteria pairs.')
  ], 'SUMIFS(CHOOSECOLS(...), ...) is rejected by Excel because IFS functions only accept ranges. Spill first, then point at the spilled cells.');
  Q(100, 'I', RN, [PM], ['RANDBETWEEN', 'SEQUENCE', 'XLOOKUP', 'SUMPRODUCT', 'SUMIFS', 'AVERAGEIFS', 'COUNTIFS', 'PERCENTRANK.INC'], 20, 'Generate 100 transactions with a roll-number-driven deterministic seed; retrieve prices, calculate revenue, summarize performance and rank salespeople.', [['Score at least', 70, [60, 85]], ['Sales above', 15000, [10000, 20000]]], [
    P('Assign each of the 100 transactions a random product number from 1 to 30 in [a:].', '=RANDBETWEEN(1,30)', ['RANDBETWEEN'], 'Fill down 100 rows, starting next to transaction 1.', Object.assign(col(100, 'Product no.'), { rand: [1, 30], row: 5 })),
    P('In [b:], the Product Master price for each product number. Product number k is the k-th row of the master.', "=XLOOKUP({a:},SEQUENCE(30),'Product Master'!D2:D31)", ['XLOOKUP', 'SEQUENCE'], 'SEQUENCE(30) builds the numbers 1 to 30 to search in, lined up with the 30 prices.', Object.assign(col(100, 'Price'), { row: 5 })),
    P('Total revenue = Quantity (column C) × price, summed.', '=SUMPRODUCT(C6:C105,{b:})', ['SUMPRODUCT'], 'Quantity is in C6:C105.', { row: 5 }),
    P('Total Sales Amount for transactions with Performance Score of at least [Score at least].', '=SUMIFS(B6:B105,D6:D105,">="&{Score at least})', ['SUMIFS'], '">="&cell.', { row: 5 }),
    P('Average Sales Amount for the same group.', '=AVERAGEIFS(B6:B105,D6:D105,">="&{Score at least})', ['AVERAGEIFS'], 'Same arguments.', { row: 5 }),
    P('Number of transactions with score of at least [Score at least] and Sales Amount above [Sales above].', '=COUNTIFS(D6:D105,">="&{Score at least},B6:B105,">"&{Sales above})', ['COUNTIFS'], 'Two criteria pairs.', { row: 5 }),
    P('In [g:], each transaction\'s percentile rank on Performance Score.', '=PERCENTRANK.INC($D$6:$D$105,D6)', ['PERCENTRANK.INC'], 'Lock the score range.', Object.assign(col(100, 'Score pct'), { row: 5 }))
  ], 'Your roll number in B2 drives the Sales, Quantity and Score columns through MOD formulas, so your answers differ from your classmates\'. Change B2 above and every part recalculates.', 'Edit your roll number at the top of this question. The data starts at row 6.');

  return out;
})();
if (typeof module !== 'undefined') module.exports = QUESTIONS;
