/* Quiz bank: scenario questions. TITA = type the formula; graded by running it through the engine.
   Text placeholders: [Label] -> input cell, [a:] -> pre-built helper range, [ans] -> answer cell.
   Formula placeholders (ref, MCQ options): {Label} -> absolute input cell, {a:} -> helper range. */
var QUIZBANK = (function () {
  const ST = 'Sales Transactions', PM = 'Product Master', EM = 'Employee Master', CM = 'Customer Master', MM = 'Monthly Matrix',
    DL = 'Delivery Log', SS = 'Store Sales', FM = 'Financial Matrix', QM = 'Quarterly Margins', MI = 'Messy Imports', BL = 'Blank',
    TR = 'Tier Rates', RS = 'Random Scores', CP = 'Campaigns', DE = 'Department Expenses', CR = 'Customer Ratings', SM = 'Subject Marks',
    INV = 'Inventory', AT = 'Attendance';
  // F: formula task. o = { in: [[label, value, alts]], n: rows filled, blk: [h, w], need: [...], rand: [lo, hi], pre: [{ref, n, head}] }
  const F = (q, sheet, ref, why, o) => Object.assign({ t: 'tita', q, sheet, ref, why }, o || {});
  // M: multiple choice. o = { sheet, in } when options are formulas on a sheet (verified by the engine)
  const M = (q, opts, a, why, o) => Object.assign({ t: 'mcq', q, opts, a, why }, o || {});
  const R = (lab, v, alts) => [lab, v, alts];

  const QUIZ = {
    /* ---------------- ACT I ---------------- */
    cells: [
      F('Each row of Sales Transactions is one order. Write the formula for total Revenue across all 120 orders.', ST, '=SUM(K2:K121)', 'Revenue is column K, orders run from row 2 to row 121.'),
      F('Find the largest Quantity ordered in a single order.', ST, '=MAX(H2:H121)', 'MAX over the Quantity column, H2:H121.'),
      F('What is the average customer Rating across all orders?', ST, '=AVERAGE(N2:N121)', 'Rating is column N.'),
      M('You want total Revenue for only the first 10 orders (rows 2 to 11). Which formula?', ['=SUM(K2:K11)', '=SUM(K2,K11)', '=SUM(K1:K10)', '=SUM(K2:K12)'], 0, 'A colon makes a range. K2,K11 adds only two cells, K1 is the header row, K12 is the 11th order.', { sheet: ST }),
      M('Your answer cell must show the first order\'s Revenue and update if K2 is edited. Which do you type?', ['=115349', '=K2', '="K2"', 'K2'], 1, 'Point at the cell. A typed number never updates, quotes make text, and without = it is just text.')
    ],
    ops: [
      F('In [ans], write the profit margin of the order in row 2 (Profit ÷ Revenue). It gets filled down to every order.', ST, '=M2/K2', 'Profit is M, Revenue is K. Relative references move down a row each time.', { n: 120 }),
      F('Each order\'s net amount is Quantity × Unit Price × (1 − Discount). Write it for row 2; it gets filled down.', ST, '=H2*I2*(1-J2)', 'Brackets make 1 − Discount happen before the multiplication.', { n: 120 }),
      F('Build a label for each order like "West-Jan" (Region, a hyphen, Month) with the & operator. Row 2, filled down.', ST, '=C2&"-"&B2', '& joins pieces. The hyphen is text, so it goes in quotes.', { n: 120 }),
      F('Return TRUE if the order in row 2 made a Profit above 20000, else FALSE. No IF needed. Filled down.', ST, '=M2>20000', 'A comparison on its own already returns TRUE or FALSE.', { n: 120 }),
      M('Which formula gives the margin (Revenue − Cost) ÷ Revenue for row 2?', ['=K2-L2/K2', '=(K2-L2)/K2', '=K2-(L2/K2)', '=(K2-L2/K2)'], 1, 'Division happens before subtraction unless brackets force the subtraction first.', { sheet: ST })
    ],
    dollar: [
      F('In [ans], write each order\'s share of total Revenue (its Revenue ÷ the total of all orders). It gets filled down to row 121, so lock what must not move.', ST, '=K2/SUM($K$2:$K$121)', 'The total range is locked with $; K2 stays relative so it walks down.', { n: 120 }),
      F('The GST rate sits in [GST rate]. Write the GST on each order\'s Revenue for row 2; it gets filled down. Point at the rate cell.', ST, '=K2*{GST rate}', 'Lock the rate cell with $ or every row below points at an empty cell.', { n: 120, in: [R('GST rate', 0.18, [0.05, 0.12])] }),
      F('How far is each order\'s Quantity from the average Quantity? Write it for row 2 so it can be filled down.', ST, '=H2-AVERAGE($H$2:$H$121)', 'The average range is fixed; H2 moves.', { n: 120 }),
      M('You fill =K2/SUM(K2:K121) from row 2 down to row 3. What does row 3 contain?', ['=K3/SUM(K2:K121)', '=K3/SUM(K3:K122)', '=K2/SUM(K3:K122)', '=K3/SUM($K$2:$K$121)'], 1, 'Without $, every reference moves one row, including the total range. That is the bug $ prevents.'),
      M('Which reference stays fixed when you fill both down and across?', ['K2', '$K2', 'K$2', '$K$2'], 3, 'A $ before the column and before the row.')
    ],
    spill: [
      F('With ONE formula in [ans], spill the cost per unit of every order: Cost ÷ Quantity, all 120 rows.', ST, '=L2:L121/H2:H121', 'Ranges in, many answers out. Writing =L2/H2 and filling down also works.', { n: 120 }),
      F('Standing on Sales Transactions, total the Stock Quantity of every product on the Product Master sheet.', ST, "=SUM('Product Master'!H2:H31)", 'Sheet name in single quotes (it has a space), then !, then the range.'),
      F('Standing on Sales Transactions, find the average Salary from the Employee Master sheet.', ST, "=AVERAGE('Employee Master'!D2:D31)", "'Employee Master'!D2:D31 reaches into the other sheet."),
      M('A formula in Y2 spills 120 rows. In Z2 you want the total of that whole spill, even if it grows later. You type:', ['=SUM(Y2)', '=SUM(Y2#)', '=SUM(Y:Y2)', '=SUM(#Y2)'], 1, 'The # after the anchor means the entire spill.'),
      M('Your spill formula shows #SPILL!. The most likely cause:', ['A typo in the function name', 'Cells it needs to fill are not empty', 'Text without quotes', 'The range is too small'], 1, 'A spill needs empty cells below or beside it.')
    ],

    /* ---------------- ACT II ---------------- */
    trim: [
      F('Customer names on Customer Master have stray spaces. With one formula, spill all 60 cleaned names.', CM, '=TRIM(B2:B61)', 'TRIM removes leading, trailing and doubled spaces.', { n: 60 }),
      F('On Messy Imports, show how many extra spaces TRIM removes from each name in A2:A9 (length before minus length after).', MI, '=LEN(A2:A9)-LEN(TRIM(A2:A9))', 'Before minus after. Filling =LEN(A2)-LEN(TRIM(A2)) down works too.', { n: 8 }),
      F('Clean the codes in Messy Imports column B and put them in capitals, like "NOR-C014". All 8 rows, one formula.', MI, '=UPPER(TRIM(B2:B9))', 'TRIM for the spaces, UPPER for the case. Order does not matter here.', { n: 8 }),
      M('Which of these does TRIM NOT do?', ['Remove leading spaces', 'Remove trailing spaces', 'Squeeze double spaces to one', 'Fix capital letters'], 3, 'Case needs UPPER, LOWER or PROPER.'),
      M('An XLOOKUP for " C017 " returns #N/A even though C017 exists. The fix:', ['Add FALSE at the end', 'Wrap the lookup value in TRIM', 'Switch to VLOOKUP', 'Sort the table'], 1, 'The spaces make it a different text. Clean it before looking it up.')
    ],
    len: [
      F('Count the characters in each employee name on Employee Master. One formula, all 30 names.', EM, '=LEN(B2:B31)', 'LEN counts every character, spaces included.', { n: 30 }),
      F('Give the length of each customer name AFTER removing stray spaces, for all 60 customers.', CM, '=LEN(TRIM(B2:B61))', 'Clean first, then count.', { n: 60 }),
      F('How many characters are there in all 120 Invoice Codes put together? One formula.', ST, '=SUM(LEN(T2:T121))', 'LEN on a range returns 120 lengths; SUM adds them.'),
      M('Which formula shows how many characters TRIM removed from Messy Imports A2?', ['=LEN(TRIM(A2))', '=LEN(A2)-LEN(TRIM(A2))', '=TRIM(LEN(A2))', '=LEN(A2-TRIM(A2))'], 1, 'Length before minus length after.', { sheet: MI })
    ],
    left: [
      F('Extract the first three characters of every Product ID on Product Master.', PM, '=LEFT(A2:A31,3)', 'LEFT(text, how many). A range spills all 30.', { n: 30 }),
      F('Invoice Codes look like INV-WES-0001. Return the first 7 characters (INV-WES) for every order.', ST, '=LEFT(T2:T121,7)', 'Count the characters: I-N-V, hyphen, W-E-S is 7.', { n: 120 }),
      F('Return just the first letter of each order\'s Region (W, E, S, N).', ST, '=LEFT(C2:C121)', 'Leave out the count and LEFT returns 1 character. LEFT(C2:C121,1) is the same.', { n: 120 }),
      M('In row 2 you want the 3-character code at the start of the Product ID, filled down. Which?', ['=LEFT(E2,3)', '=LEFT(3,E2)', '=RIGHT(E2,3)', '=LEFT(E2:E121)'], 0, 'Text first, then the count.', { sheet: ST, n: 120 })
    ],
    right: [
      F('Extract the last four digits of every Invoice Code.', ST, '=RIGHT(T2:T121,4)', 'RIGHT counts from the end.', { n: 120 }),
      F('Invoice Codes look like INV-WES-0001. Pull out the region code in the middle (WES) for every order, using LEFT and RIGHT.', ST, '=RIGHT(LEFT(T2:T121,7),3)', 'LEFT keeps INV-WES, then RIGHT takes its last 3.', { n: 120 }),
      F('Return the last 2 digits of each Product ID on Product Master.', PM, '=RIGHT(A2:A31,2)', 'P017 gives "17".', { n: 30 }),
      M('Messy Imports B2 holds " nor-c014 " with spaces. Which reliably returns the last three digits "014"?', ['=RIGHT(B2,3)', '=TRIM(RIGHT(B2,3))', '=RIGHT(TRIM(B2),3)', '=RIGHT(B2,5)'], 2, 'Trim first so the trailing space is not counted as a character.', { sheet: MI })
    ],
    upper: [
      F('Make a 3-letter capital code from each Category on Product Master (Electronics gives ELE).', PM, '=UPPER(LEFT(B2:B31,3))', 'LEFT takes the letters, UPPER capitalises them.', { n: 30 }),
      F('Build a region tag for each order in capitals, like "WEST", from the Region column.', ST, '=UPPER(C2:C121)', 'UPPER changes letters only.', { n: 120 }),
      M('Do you need UPPER to make XLOOKUP match "nor" with "NOR"?', ['Yes, lookups are case-sensitive', 'No, lookups ignore case', 'Only for VLOOKUP', 'Only with FALSE'], 1, 'Excel lookups and COUNTIF are not case-sensitive. UPPER is for how it looks.'),
      M('Which turns " sou-c022 " into "SOU-C022"?', ['=UPPER(B3)', '=TRIM(UPPER(B3))', '=PROPER(TRIM(B3))', '=LOWER(TRIM(B3))'], 1, 'Two jobs: remove spaces and capitalise.', { sheet: MI })
    ],
    lower: [
      F('Emails on Messy Imports (column D) have random capitals. Spill all 8 in lowercase.', MI, '=LOWER(D2:D9)', 'Emails should be consistently lowercase.', { n: 8 }),
      F('Tidy the names in Messy Imports column A into proper case with single spaces, like "Aarav Verma".', MI, '=PROPER(TRIM(A2:A9))', 'TRIM fixes spacing, PROPER capitalises each word.', { n: 8 }),
      F('Make a login for each employee: their Employee ID in lowercase followed by "@corp.in" (e001@corp.in).', EM, '=LOWER(A2:A31)&"@corp.in"', 'LOWER, then join the domain with &.', { n: 30 }),
      M('Best single function to tidy a name typed as "meera SHARMA"?', ['UPPER', 'LOWER', 'PROPER', 'TRIM'], 2, 'PROPER gives Meera Sharma.')
    ],
    concat: [
      F('Using CONCAT, build a label like "Aarav Verma (Finance)" for the employee in row 2. It gets filled down.', EM, '=CONCAT(B2," (",C2,")")', 'Pieces in order: name, " (", department, ")".', { n: 30, need: ['CONCAT'] }),
      F('Build a key for every order joining Region and Category with a hyphen, like "West-Furniture".', ST, '=C2:C121&"-"&D2:D121', '& works on whole ranges and spills. CONCAT would glue the whole range into one cell.', { n: 120 }),
      F('A report title should read like "North sales for Jan", built from the region in [Region] and the month in [Month].', ST, '=CONCAT({Region}," sales for ",{Month})', 'Point at the input cells so the title updates. Note the spaces inside the quotes.', { in: [R('Region', 'North', ['West']), R('Month', 'Jan', ['Mar'])] }),
      M('Which gives the same result as =CONCAT(C2,"-",B2)?', ['=C2+"-"+B2', '=C2&"-"&B2', '=C2,"-",B2', '=SUM(C2,"-",B2)'], 1, '& is the joining operator; + tries to add.', { sheet: ST })
    ],
    textsplit: [
      F('Messy Imports C2 holds "Aarav,Delhi,98765 00001". Split it across a row at the commas.', MI, '=TEXTSPLIT(C2,",")', 'The second argument is the column delimiter.', { blk: [1, 3] }),
      F('Split the employee name in Employee Master B2 into first name and last name, side by side.', EM, '=TEXTSPLIT(B2," ")', 'Split at the space.', { blk: [1, 2] }),
      F('Split the Invoice Code in T2 (like INV-WES-0001) into its three parts.', ST, '=TEXTSPLIT(T2,"-")', 'Split at the hyphen.', { blk: [1, 3] }),
      M('By default, TEXTSPLIT(text, ",") spills…', ['downward', 'to the right', 'into one cell', 'only with Ctrl+Shift+Enter'], 1, 'The 2nd argument splits across columns. Use the 3rd for rows.')
    ],

    /* ---------------- ACT III ---------------- */
    randbetween: [
      F('Fill [ans] and the 49 cells below it with random satisfaction scores from 1 to 10.', BL, '=RANDBETWEEN(1,10)', 'One RANDBETWEEN per cell. Type it once; it is filled down.', { n: 50, rand: [1, 10] }),
      F('Simulate 30 daily sales figures between 5000 and 25000.', BL, '=RANDBETWEEN(5000,25000)', 'No ₹ or commas inside formulas.', { n: 30, rand: [5000, 25000] }),
      F('The lowest and highest allowed scores are in [Min] and [Max]. Generate 20 random scores between them, pointing at those cells.', BL, '=RANDBETWEEN({Min},{Max})', 'Lock the input cells with $ so every row below still points at them.', { n: 20, rand: ['Min', 'Max'], in: [R('Min', 40, [10]), R('Max', 60, [20])] }),
      M('You need random prices with two decimals between 10 and 20. Which works?', ['=RANDBETWEEN(10,20)', '=RANDBETWEEN(1000,2000)/100', '=RANDBETWEEN(10.00,20.00)', '=RAND(10,20)'], 1, 'RANDBETWEEN only makes whole numbers, so make cents and divide by 100.'),
      M('How do you stop random numbers changing every time?', ['Press F9', 'Copy, then Paste Special → Values', 'Add $ signs', 'Use FALSE'], 1, 'Values do not recalculate.')
    ],
    sequence: [
      F('Create employee IDs 1001 to 1100 down one column.', BL, '=SEQUENCE(100,1,1001)', '100 numbers, 1 column, starting at 1001.', { n: 100, need: ['SEQUENCE'] }),
      F('Spill the month numbers 1 to 12 across ONE row.', BL, '=SEQUENCE(1,12)', 'rows = 1, columns = 12.', { blk: [1, 12], need: ['SEQUENCE'] }),
      F('Make a 10-row by 5-column grid of consecutive numbers starting at 101.', BL, '=SEQUENCE(10,5,101)', 'rows, columns, start. It fills across first.', { blk: [10, 5], need: ['SEQUENCE'] }),
      F('Create a column of twenty 1s with one formula (the unit vector used with SUMPRODUCT).', BL, '=SEQUENCE(20,1,1,0)', 'Step 0 repeats the start value.', { n: 20, need: ['SEQUENCE'] }),
      F('List the even numbers 2, 4, 6 … 40 down one column.', BL, '=SEQUENCE(20,1,2,2)', '20 numbers, start 2, step 2.', { n: 20, need: ['SEQUENCE'] }),
      F('The number of IDs needed is in [How many]. Generate that many numbers, starting at 1, down one column.', BL, '=SEQUENCE({How many})', 'Arguments can be cell references.', { n: 15, need: ['SEQUENCE'], in: [R('How many', 15, [8, 25])] })
    ],

    /* ---------------- ACT IV ---------------- */
    vlookup: [
      F('Using VLOOKUP, return the Price of the product whose ID is in [Product ID].', PM, '=VLOOKUP({Product ID},A2:H31,4,FALSE)', 'Price is the 4th column of A:H. FALSE means exact match.', { need: ['VLOOKUP'], in: [R('Product ID', 'P017', ['P005', 'P028'])] }),
      F('Using VLOOKUP, return the Department of the employee in [Employee ID].', EM, '=VLOOKUP({Employee ID},A2:H31,3,FALSE)', 'Department is column C, the 3rd column of the table.', { need: ['VLOOKUP'], in: [R('Employee ID', 'E012', ['E003', 'E027'])] }),
      F('Using VLOOKUP, find the discount for the membership tier typed in [Tier].', TR, '=VLOOKUP({Tier},A2:B4,2,FALSE)', 'A two-column table; the rate is column 2.', { need: ['VLOOKUP'], in: [R('Tier', 'Standard', ['Premium', 'Basic'])] }),
      F('Using VLOOKUP, return the Stock Quantity (last column) of the product in [Product ID].', PM, '=VLOOKUP({Product ID},A2:H31,8,FALSE)', 'Stock Quantity is column H, the 8th.', { need: ['VLOOKUP'], in: [R('Product ID', 'P009', ['P021', 'P030'])] }),
      M('=VLOOKUP("P010",A2:H31,4) works today but is risky because:', ['It returns the wrong column', 'Without FALSE it uses approximate match and can return a wrong row on unsorted data', 'It is slower', 'It cannot return numbers'], 1, 'Always finish with FALSE (or 0).'),
      M('Which of these can VLOOKUP NOT do?', ['Exact match', 'Return a column to the LEFT of the lookup column', 'Return text', 'Look up in another sheet'], 1, 'The lookup column must be the first column of the table.')
    ],
    xlookup: [
      F('Using XLOOKUP, return the Price of the product in [Product ID].', PM, '=XLOOKUP({Product ID},A2:A31,D2:D31)', 'Look in the ID column, return from the Price column.', { need: ['XLOOKUP'], in: [R('Product ID', 'P017', ['P005', 'P028'])] }),
      F('Return the customer Name for the ID in [Customer ID]. If the ID does not exist, show "Not Found".', CM, '=XLOOKUP({Customer ID},A2:A61,B2:B61,"Not Found")', 'The 4th argument is what to show when nothing matches.', { in: [R('Customer ID', 'C099', ['C017', 'C042'])] }),
      F('Given the product name in [Product name], return its Product ID (which sits to the LEFT of the name).', PM, '=XLOOKUP({Product name},C2:C31,A2:A31)', 'XLOOKUP can return from any column, left or right.', { in: [R('Product name', 'Item 05', ['Item 22', 'Item 13'])] }),
      F('Return the Department AND the Salary of [Employee ID] side by side, from one XLOOKUP.', EM, '=XLOOKUP({Employee ID},A2:A31,C2:D31)', 'A two-column return range spills two values.', { blk: [1, 2], need: ['XLOOKUP'], in: [R('Employee ID', 'E010', ['E021', 'E004'])] }),
      F('Standing on Sales Transactions, return the Employee Name for [Employee ID] from the Employee Master sheet.', ST, "=XLOOKUP({Employee ID},'Employee Master'!A2:A31,'Employee Master'!B2:B31)", 'Both ranges come from the other sheet.', { in: [R('Employee ID', 'E014', ['E002', 'E030'])] }),
      M('XLOOKUP gives #VALUE! with lookup_array A2:A31 and return_array D1:D31. Why?', ['A and D are far apart', 'The two ranges are different heights', 'It needs FALSE', 'D holds numbers'], 1, '30 rows against 31 rows.')
    ],
    match: [
      F('Find the position of [Product ID] in the Product ID list A2:A31.', PM, '=MATCH({Product ID},A2:A31,0)', 'MATCH returns a position. 0 means exact.', { need: ['MATCH'], in: [R('Product ID', 'P011', ['P002', 'P029'])] }),
      F('Which position is [Month] in, within the month headers B1:G1 of Monthly Matrix?', MM, '=MATCH({Month},B1:G1,0)', 'MATCH works on a row just as well as a column.', { need: ['MATCH'], in: [R('Month', 'Apr', ['Jun', 'Feb'])] }),
      F('Which column of the header row A1:H1 holds the heading typed in [Heading]?', EM, '=MATCH({Heading},A1:H1,0)', 'This is the trick behind dynamic column picking.', { need: ['MATCH'], in: [R('Heading', 'Salary', ['Experience', 'Region'])] }),
      M('Which match_type should you almost always use?', ['1', '-1', '0', 'Leave it out'], 2, '0 is exact. The default 1 assumes sorted data.'),
      M('MATCH returns:', ['The value it found', 'The position of the value inside your range', 'TRUE or FALSE', 'The row number on the sheet'], 1, 'Position inside the range, not the sheet row.')
    ],
    index: [
      F('The row number is in [Row]. Return the salary at that position in D2:D31.', EM, '=INDEX(D2:D31,{Row})', 'INDEX(range, position).', { need: ['INDEX'], in: [R('Row', 15, [3, 27])] }),
      F('On Monthly Matrix, return the value at row [Row], column [Column] of the table A1:G5.', MM, '=INDEX(A1:G5,{Row},{Column})', 'INDEX(table, row, column), counted inside the table.', { need: ['INDEX'], in: [R('Row', 5, [2, 3]), R('Column', 3, [4, 6])] }),
      F('Use INDEX with row 0 to grab the 4th column (Salary) of A2:H31, and average it, in one formula.', EM, '=AVERAGE(INDEX(A2:H31,0,4))', 'Row 0 means every row.', { need: ['INDEX'] }),
      M('INDEX(A2:H31,0,4) returns:', ['#REF!', 'The value in row 1, column 4', 'The whole 4th column', 'The number 4'], 2, 'Row 0 = all rows of that column.')
    ],
    indexmatch: [
      F('Return sales for the region in [Region] and month in [Month] from Monthly Matrix.', MM, '=INDEX(B2:G5,MATCH({Region},A2:A5,0),MATCH({Month},B1:G1,0))', 'One MATCH finds the row, one finds the column, INDEX fetches.', { need: ['INDEX', 'MATCH'], in: [R('Region', 'West', ['North', 'East']), R('Month', 'Jun', ['Feb', 'Apr'])] }),
      F('Return the margin for [Category] in [Quarter] from Quarterly Margins.', QM, '=INDEX(B2:E5,MATCH({Category},A2:A5,0),MATCH({Quarter},B1:E1,0))', 'Same two-way pattern on a different table.', { need: ['INDEX', 'MATCH'], in: [R('Category', 'Grocery', ['Clothing', 'Furniture']), R('Quarter', 'Q3', ['Q1', 'Q4'])] }),
      F('For the employee in [Employee ID], return the value under the heading typed in [KPI].', EM, '=INDEX(A2:H31,MATCH({Employee ID},A2:A31,0),MATCH({KPI},A1:H1,0))', 'Both the row and the column are found by MATCH.', { need: ['INDEX', 'MATCH'], in: [R('Employee ID', 'E010', ['E021', 'E005']), R('KPI', 'Salary', ['Experience', 'Region'])] }),
      M('For data in B2:G5, the column labels range for MATCH must be:', ['A1:G1', 'B1:G1', 'B2:G2', 'A2:A5'], 1, 'Same width as the data, so positions line up.'),
      M('The main advantage of INDEX/MATCH over VLOOKUP:', ['It is shorter', 'It can look left and in two directions', 'It ignores errors', 'It sorts data'], 1, 'Row and column are found separately.')
    ],
    choosecols: [
      F('Extract the 1st and 4th columns of the table A1:F121 (headers included).', ST, '=CHOOSECOLS(A1:F121,1,4)', 'List the column numbers you want.', { blk: [121, 2], need: ['CHOOSECOLS'] }),
      F('Pull Employee Name and Salary, in that order, for all 30 employees (no headers).', EM, '=CHOOSECOLS(A2:H31,2,4)', 'Columns 2 and 4 of A:H.', { blk: [30, 2], need: ['CHOOSECOLS'] }),
      F('Return the LAST column of the Product Master table A2:H31 without counting columns.', PM, '=CHOOSECOLS(A2:H31,-1)', 'Negative numbers count from the right.', { n: 30, need: ['CHOOSECOLS'] }),
      M('Why does =SUMIFS(CHOOSECOLS(A2:U121,11),…) fail?', ['CHOOSECOLS is too slow', 'IFS functions need real ranges, not calculated arrays', 'It needs FALSE', 'It only works inside VLOOKUP'], 1, 'Spill CHOOSECOLS into cells first, then point SUMIFS at them.')
    ],
    columns: [
      F('How many columns are in the range B1:G5 of Monthly Matrix? Use a formula.', MM, '=COLUMNS(B1:G5)', 'COLUMNS counts width.', { need: ['COLUMNS'] }),
      F('Count the columns of the whole Sales Transactions table A1:U121.', ST, '=COLUMNS(A1:U121)', 'A to U.', { need: ['COLUMNS'] }),
      F('How many pieces does the contact in Messy Imports C2 split into at the commas? One formula.', MI, '=COLUMNS(TEXTSPLIT(C2,","))', 'TEXTSPLIT spills across, COLUMNS counts it.', { need: ['COLUMNS'] }),
      M('COLUMNS(A1:C1) when all three cells are empty returns:', ['0', '3', '#N/A', '1'], 1, 'It measures the range, not its contents.')
    ],

    /* ---------------- ACT V ---------------- */
    counta: [
      F('How many orders are listed in the Order ID column? (The IDs are text.)', ST, '=COUNTA(A2:A121)', 'COUNTA counts anything that is not empty.', { need: ['COUNTA'] }),
      F('How many numeric Quantity entries are there?', ST, '=COUNT(H2:H121)', 'COUNT counts numbers only.'),
      F('Count how many customers have a name filled in on Customer Master.', CM, '=COUNTA(B2:B61)', 'Names are text, so COUNTA.', { need: ['COUNTA'] }),
      M('=COUNT(A2:A121) on the Order IDs returns 0. Why?', ['COUNT counts only numbers, and the IDs are text', 'The range is empty', 'It needs COUNTIF', 'A blocked spill'], 0, 'Use COUNTA for text.')
    ],
    countif: [
      F('Count the orders whose Status is the one typed in [Status].', ST, '=COUNTIF(Q2:Q121,{Status})', 'COUNTIF(where to look, what to match). Point at the input cell.', { need: ['COUNTIF'], in: [R('Status', 'Delayed', ['On Time'])] }),
      F('Count employees whose Performance Score is above [Score above].', EM, '=COUNTIF(E2:E31,">"&{Score above})', 'The operator is text in quotes, joined to the cell with &.', { in: [R('Score above', 80, [70, 90])] }),
      F('Count customers whose Name CONTAINS the text in [Text].', CM, '=COUNTIF(B2:B61,"*"&{Text}&"*")', '* means any text, so "*"&text&"*" means contains.', { in: [R('Text', 'Kumar', ['Verma'])] }),
      F('Count customers younger than [Age below].', CM, '=COUNTIF(E2:E61,"<"&{Age below})', '"<"& the cell.', { in: [R('Age below', 30, [25, 40])] }),
      M('Which criteria counts values above the number in K2?', ['">K2"', '">"&K2', '>K2', '"K2>"'], 1, 'Inside quotes K2 is just the letters K and 2.')
    ],
    sumif: [
      F('Total Revenue for the region in [Region].', ST, '=SUMIF(C2:C121,{Region},K2:K121)', 'SUMIF(criteria range, criteria, sum range).', { need: ['SUMIF'], in: [R('Region', 'North', ['West', 'South'])] }),
      F('Total expenditure of the department in [Department].', DE, '=SUMIF(A2:A13,{Department},C2:C13)', 'Department in A, Expense in C.', { in: [R('Department', 'Marketing', ['HR', 'Finance'])] }),
      F('Total Revenue of orders whose Revenue is above [Order above]. Only the Revenue column is involved.', ST, '=SUMIF(K2:K121,">"&{Order above})', 'Without a sum range, SUMIF adds the cells it tested.', { in: [R('Order above', 50000, [20000, 80000])] }),
      F('Total Revenue sold by the salesperson in [Salesperson].', ST, '=SUMIF(S2:S121,{Salesperson},K2:K121)', 'Salesperson is column S.', { in: [R('Salesperson', 'Neha', ['Riya', 'Aarav'])] }),
      M('In SUMIF, the range of numbers to add goes…', ['first', 'second', 'last', 'anywhere'], 2, 'range, criteria, sum_range. (SUMIFS puts it first.)')
    ],
    averageif: [
      F('Average salary of the department in [Department].', EM, '=AVERAGEIF(C2:C31,{Department},D2:D31)', 'Same layout as SUMIF.', { need: ['AVERAGEIF'], in: [R('Department', 'Finance', ['HR', 'Sales'])] }),
      F('Average Conversions for the channel in [Channel] on Campaigns.', CP, '=AVERAGEIF(B2:B49,{Channel},E2:E49)', 'Channel in B, Conversions in E.', { in: [R('Channel', 'Partner', ['Online', 'Retail'])] }),
      F('Average satisfaction Rating of customers in the tier typed in [Tier]. Tiers are on Customer Master, ratings on the Customer Ratings sheet (rows line up).', CM, "=AVERAGEIF(D2:D61,{Tier},'Customer Ratings'!B2:B61)", 'The average range can live on another sheet as long as it is the same size.', { in: [R('Tier', 'Premium', ['Basic', 'Standard'])] }),
      F('Average Delivery Days of orders rated at least [Min rating].', ST, '=AVERAGEIF(N2:N121,">="&{Min rating},O2:O121)', '">="& the cell; Delivery Days is column O.', { in: [R('Min rating', 4, [3, 4.5])] }),
      M('AVERAGEIF returns #DIV/0!. Most likely:', ['No row matched the condition', 'A typo in the function name', 'Ranges are absolute', 'The numbers are text'], 0, 'Nothing to average.')
    ],
    countifs: [
      F('Count orders from [Region] worth more than [Order above].', ST, '=COUNTIFS(C2:C121,{Region},K2:K121,">"&{Order above})', 'Pairs of range and criteria. All must be true.', { need: ['COUNTIFS'], in: [R('Region', 'North', ['East', 'West']), R('Order above', 5000, [50000, 30000])] }),
      F('Count employees in [Department] with a Performance Score above [Score above].', EM, '=COUNTIFS(C2:C31,{Department},E2:E31,">"&{Score above})', 'Two conditions, one COUNTIFS.', { in: [R('Department', 'Sales', ['Finance', 'HR']), R('Score above', 85, [70, 60])] }),
      F('Count deliveries with the Status in [Status] for [Category] in [Region].', ST, '=COUNTIFS(Q2:Q121,{Status},D2:D121,{Category},C2:C121,{Region})', 'Three conditions; order of the pairs does not matter.', { in: [R('Status', 'Delayed', ['On Time', 'Delayed']), R('Category', 'Electronics', ['Grocery', 'Clothing']), R('Region', 'North', ['East', 'South'])] }),
      F('Count orders with Revenue between [Low] and [High], both included.', ST, '=COUNTIFS(K2:K121,">="&{Low},K2:K121,"<="&{High})', 'Use the same column twice for a band.', { in: [R('Low', 20000, [50000]), R('High', 50000, [100000])] }),
      M('How do you count rows where Region is North OR South?', ['=COUNTIFS(C2:C121,"North",C2:C121,"South")', '=COUNTIF(C2:C121,"North")+COUNTIF(C2:C121,"South")', '=COUNTIFS(C2:C121,"North|South")', '=COUNTIF(C2:C121,"North","South")'], 1, 'COUNTIFS means AND. Add two counts for OR.', { sheet: ST })
    ],
    sumifs: [
      F('Total Revenue for [Category] in [Region].', ST, '=SUMIFS(K2:K121,D2:D121,{Category},C2:C121,{Region})', 'Sum range first, then the pairs.', { need: ['SUMIFS'], in: [R('Category', 'Electronics', ['Grocery', 'Clothing']), R('Region', 'North', ['South', 'West'])] }),
      F('Total Revenue sold by [Salesperson] in [Month].', ST, '=SUMIFS(K2:K121,S2:S121,{Salesperson},B2:B121,{Month})', 'Salesperson is S, Month is B.', { in: [R('Salesperson', 'Kavya', ['Rohit', 'Meera']), R('Month', 'Jan', ['Mar', 'May'])] }),
      F('Total Revenue in [Region] from orders above [Order above].', ST, '=SUMIFS(K2:K121,C2:C121,{Region},K2:K121,">"&{Order above})', 'The sum column can also be a criteria column.', { in: [R('Region', 'West', ['East', 'North']), R('Order above', 10000, [60000, 90000])] }),
      F('Expenditure of [Department] during [Quarter].', DE, '=SUMIFS(C2:C13,A2:A13,{Department},B2:B13,{Quarter})', 'Two conditions on a small table.', { in: [R('Department', 'HR', ['Sales', 'Finance']), R('Quarter', 'Q2', ['Q1', 'Q3'])] }),
      M('Which is a correct SUMIFS for North revenue?', ['=SUMIFS(C2:C121,"North",K2:K121)', '=SUMIFS(K2:K121,C2:C121,"North")', '=SUMIFS(K2:K121,"North",C2:C121)', '=SUMIF(K2:K121,C2:C121,"North")'], 1, 'Sum range first, then range, criteria.', { sheet: ST }),
      M('SUMIFS with sum range K2:K121 and criteria range C2:C120 gives:', ['A correct total', '#VALUE!', '0', '#N/A'], 1, 'Every range must be the same size.')
    ],
    averageifs: [
      F('Average delivery Days for [Courier] in [City].', DL, '=AVERAGEIFS(D2:D121,B2:B121,{Courier},C2:C121,{City})', 'Average range first.', { need: ['AVERAGEIFS'], in: [R('Courier', 'Courier A', ['Courier B']), R('City', 'Delhi', ['Mumbai', 'Chennai'])] }),
      F('Average salary of [Department] employees with more than [Experience above] years of experience.', EM, '=AVERAGEIFS(D2:D31,C2:C31,{Department},G2:G31,">"&{Experience above})', 'Experience is column G.', { in: [R('Department', 'Finance', ['Sales', 'HR']), R('Experience above', 5, [2, 8])] }),
      F('Average Stock Quantity of [Category] products priced above [Price above].', PM, '=AVERAGEIFS(H2:H31,B2:B31,{Category},D2:D31,">"&{Price above})', 'Stock is H, Price is D.', { in: [R('Category', 'Clothing', ['Electronics', 'Furniture']), R('Price above', 2000, [3000, 1000])] }),
      F('Average satisfaction Rating (Customer Ratings sheet) of [Tier] customers in [City].', CM, "=AVERAGEIFS('Customer Ratings'!B2:B61,D2:D61,{Tier},C2:C61,{City})", 'The average range comes from the other sheet.', { in: [R('Tier', 'Premium', ['Basic', 'Standard']), R('City', 'Mumbai', ['Delhi', 'Chennai'])] }),
      M('The first argument of AVERAGEIFS is:', ['The first criteria range', 'The numbers to average', 'The first criterion', 'The count'], 1, 'Same layout as SUMIFS.')
    ],
    unique: [
      F('List each Region once, as a spill.', ST, '=UNIQUE(C2:C121)', 'Order of first appearance.', { n: 4, need: ['UNIQUE'] }),
      F('How many different salespeople are there? One formula.', ST, '=COUNTA(UNIQUE(S2:S121))', 'UNIQUE then count. ROWS(UNIQUE(…)) works too.', { need: ['UNIQUE'] }),
      F('List the distinct Categories on Product Master.', PM, '=UNIQUE(B2:B31)', 'One row per category.', { n: 4, need: ['UNIQUE'] }),
      M('UNIQUE(list,,TRUE) returns:', ['Each value once', 'Only the values that appear exactly once', 'Sorted values', 'The count'], 1, 'The 3rd argument is exactly_once.')
    ],

    /* ---------------- ACT VI ---------------- */
    sumproduct: [
      F('Total revenue as Quantity × Unit Price, summed over all orders, in one formula.', ST, '=SUMPRODUCT(H2:H121,I2:I121)', 'Multiply pairs, then add.', { need: ['SUMPRODUCT'] }),
      F('Inventory value: Quantity × Unit Cost, summed over all products.', INV, '=SUMPRODUCT(B2:B31,C2:C31)', 'Same pattern.', { need: ['SUMPRODUCT'] }),
      F('Credit-weighted average of the marks on Subject Marks.', SM, '=SUMPRODUCT(B2:B6,C2:C6)/SUM(C2:C6)', 'Weighted total ÷ total weight.', { need: ['SUMPRODUCT'] }),
      F('Revenue after each order\'s own discount: Quantity × Unit Price × (1 − Discount), summed.', ST, '=SUMPRODUCT(H2:H121,I2:I121,1-J2:J121)', 'A third array: 1 − each discount.', { need: ['SUMPRODUCT'] }),
      F('Average Rating weighted by Review Count on Customer Ratings.', CR, '=SUMPRODUCT(B2:B61,C2:C61)/SUM(C2:C61)', 'Ratings × counts ÷ total counts.', { need: ['SUMPRODUCT'] }),
      M('=SUMPRODUCT(H2:H121,I2:I120) gives:', ['A total', '#VALUE!', '0', '#N/A'], 1, 'The arrays must be the same size.')
    ],
    percentrank: [
      F('Percentile rank of the score in [Score] among all Performance Scores.', EM, '=PERCENTRANK.INC(E2:E31,{Score})', 'PERCENTRANK.INC(list, value).', { need: ['PERCENTRANK.INC'], in: [R('Score', 76, [62, 93])] }),
      F('In [ans], the percentile rank of each store\'s Sales among all 24 stores. Write it for row 2; it gets filled down.', SS, '=PERCENTRANK.INC($C$2:$C$25,C2)', 'Lock the list, let the value move.', { n: 24, need: ['PERCENTRANK.INC'] }),
      F('Percentile rank of the store whose ID is in [Store]. Look up its Sales inside the formula.', SS, '=PERCENTRANK.INC(C2:C25,XLOOKUP({Store},A2:A25,C2:C25))', 'The value argument can be a lookup.', { need: ['PERCENTRANK.INC'], in: [R('Store', 'ST011', ['ST003', 'ST020'])] }),
      M('To rank every value in C2:C25 with one formula filled down, use:', ['=PERCENTRANK.INC(C2:C25,C2)', '=PERCENTRANK.INC($C$2:$C$25,C2)', '=PERCENTRANK.INC($C$2:$C$25,$C$2)', '=PERCENTRANK.INC(C2,C2:C25)'], 1, 'Locked list, moving value.', { sheet: SS, n: 24 }),
      M('PERCENTRANK.INC(list, x) when x is above the maximum of the list:', ['1', '0', '#N/A', '#VALUE!'], 2, 'x must sit within the list.')
    ],
    if: [
      F('Label each order "High" if its Revenue is above [Threshold], otherwise "Normal". Row 2, filled down.', ST, '=IF(K2>{Threshold},"High","Normal")', 'Lock the threshold cell.', { n: 120, need: ['IF'], in: [R('Threshold', 50000, [80000, 20000])] }),
      F('Grade each employee: "A" if Performance Score is at least 85, "B" if at least 70, otherwise "C". Row 2, filled down.', EM, '=IF(E2>=85,"A",IF(E2>=70,"B","C"))', 'Check the strictest condition first.', { n: 30, need: ['IF'] }),
      F('Bonus for each employee: 10% of Salary if Performance Score is above 80, otherwise 0. Row 2, filled down.', EM, '=IF(E2>80,D2*0.1,0)', '10% is 0.1 inside a formula.', { n: 30, need: ['IF'] }),
      F('Show "Escalate" for orders that are Delayed AND rated below 3, and an empty text "" otherwise. Row 2, filled down.', ST, '=IF(AND(Q2="Delayed",N2<3),"Escalate","")', 'AND inside the test.', { n: 120, need: ['IF'] }),
      M('In nested IFs, check first:', ['the easiest condition', 'the strictest condition', 'any order works', 'the FALSE case'], 1, 'Excel stops at the first TRUE.')
    ],

    /* ---------------- ACT VII ---------------- */
    nest: [
      F('Messy Imports B2:B9 has codes like " nor-c014 ". For each, return the regional manager: clean it, take the first 3 letters, look them up in Region Codes.', MI, "=XLOOKUP(LEFT(TRIM(B2:B9),3),'Region Codes'!A2:A5,'Region Codes'!B2:B5)", 'Innermost first: TRIM, then LEFT, then XLOOKUP.', { n: 8 }),
      F('From each Invoice Code, extract the clean 3-letter region code in the middle (WES, NOR…).', ST, '=RIGHT(LEFT(TRIM(T2:T121),7),3)', 'TRIM, then LEFT 7, then RIGHT 3.', { n: 120 }),
      F('Total Revenue for invoices containing the region code in [Region code], straight from the Invoice Codes.', ST, '=SUMIF(T2:T121,"*"&{Region code}&"*",K2:K121)', 'A wildcard criterion avoids a helper column.', { in: [R('Region code', 'NOR', ['WES', 'EAS'])] }),
      M('In =XLOOKUP(LEFT(TRIM(E2),3),…), which function runs first?', ['XLOOKUP', 'LEFT', 'TRIM', 'All at once'], 2, 'The innermost one.')
    ],
    crit: [
      F('Count employees in [Department] earning at least [Min salary].', EM, '=COUNTIFS(C2:C31,{Department},D2:D31,">="&{Min salary})', 'One plain cell criterion, one operator criterion.', { in: [R('Department', 'Sales', ['Finance', 'Marketing']), R('Min salary', 50000, [70000, 40000])] }),
      F('Total Revenue of orders whose Status is NOT the one in [Status].', ST, '=SUMIF(Q2:Q121,"<>"&{Status},K2:K121)', '"<>" means not equal.', { in: [R('Status', 'Delayed', ['On Time'])] }),
      F('Count products whose name contains the text in [Text] (Product Name, column C).', PM, '=COUNTIF(C2:C31,"*"&{Text}&"*")', 'Wildcards on both sides.', { in: [R('Text', '3', ['5', '0'])] }),
      M('Which counts scores above the threshold in K2?', ['=COUNTIF(E2:E31,">K2")', '=COUNTIF(E2:E31,">"&K2)', '=COUNTIF(E2:E31,>K2)', '=COUNTIF(E2:E31,K2>)'], 1, 'Operator in quotes, & the cell.'),
      M('Region is in an input cell. Why is =SUMIF(C2:C121,"North",K2:K121) marked down?', ['It is slower', 'It is hard-coded and will not update when the input changes', 'It gives a wrong answer', 'SUMIF is outdated'], 1, 'Point at the input cell.')
    ],
    lookcalc: [
      F('Revenue for an order of [Quantity] units of [Product ID] at list price, in one formula.', PM, '=VLOOKUP({Product ID},A2:H31,4,FALSE)*{Quantity}', 'Look up the price, then multiply.', { in: [R('Product ID', 'P017', ['P003', 'P024']), R('Quantity', 12, [5])] }),
      F('Invoice value is in [Invoice value]. Return it after the discount for the tier in [Tier], in one formula.', TR, '={Invoice value}*(1-VLOOKUP({Tier},A2:B4,2,FALSE))', 'value × (1 − rate).', { in: [R('Invoice value', 50000, [12000]), R('Tier', 'Premium', ['Basic', 'Standard'])] }),
      F('Total revenue at list prices: each order\'s Quantity × its product\'s Price from Product Master, summed in one formula.', ST, "=SUMPRODUCT(H2:H121,XLOOKUP(E2:E121,'Product Master'!A2:A31,'Product Master'!D2:D31))", 'XLOOKUP on a whole column of IDs returns 120 prices.'),
      F('Total commission: each order\'s Revenue × its employee\'s Commission Rate (Employee Master column H), summed.', ST, "=SUMPRODUCT(K2:K121,XLOOKUP(F2:F121,'Employee Master'!A2:A31,'Employee Master'!H2:H31))", 'Look up 120 rates, multiply, add.'),
      M('XLOOKUP(E2:E121, ids, prices) returns:', ['One price', '120 prices, one per order', '#VALUE!', 'The sum of prices'], 1, 'A column of lookup values spills a column of results.')
    ],
    helper: [
      F('A helper column [a:] holds the first 3 characters of each Product ID. Total Revenue where that code equals [Code].', ST, '=SUMIF({a:},{Code},K2:K121)', 'SUMIF can use the helper because it is a real range on the sheet.', { pre: [{ ref: '=LEFT(E2:E121,3)', n: 120, head: 'Code' }], in: [R('Code', 'P01', ['P00', 'P02'])] }),
      F('Column G already holds each customer\'s cleaned name length. Count names longer than [Longer than] characters.', CM, '=COUNTIF(G2:G61,">"&{Longer than})', 'Point COUNTIF at the helper.', { in: [R('Longer than', 11, [9, 12])] }),
      F('No helper allowed: count orders whose Product ID starts with [Prefix], using SUMPRODUCT and LEFT.', ST, '=SUMPRODUCT((LEFT(E2:E121,3)={Prefix})*1)', 'SUMPRODUCT accepts calculated arrays; COUNTIF does not.', { need: ['SUMPRODUCT'], in: [R('Prefix', 'P01', ['P00', 'P02'])] }),
      M('Why is =COUNTIF(LEFT(E2:E121,3),"P01") rejected?', ['LEFT is the wrong function', 'COUNTIF needs a real range, not a calculated array', 'P01 needs no quotes', 'It needs $'], 1, 'Use a helper column or SUMPRODUCT.')
    ],
    rankcount: [
      F('A helper column [a:] holds every candidate\'s percentile rank. Count the candidates in the top 20%.', RS, '=COUNTIF({a:},">=0.8")', 'Top 20% = rank of at least 0.8.', { pre: [{ ref: '=PERCENTRANK.INC($B$2:$B$101,B2:B101)', n: 100, head: 'Rank' }] }),
      F('Write the helper: percentile rank of each employee\'s Days Present on Attendance, for row 2, filled down.', AT, '=PERCENTRANK.INC($B$2:$B$51,B2)', 'Locked list, moving value.', { n: 50 }),
      F('Count employees with fewer than [Below] days present.', AT, '=COUNTIF(B2:B51,"<"&{Below})', '"<"& the cell.', { in: [R('Below', 15, [20, 12])] }),
      F('No helper: count stores whose Sales percentile rank is at least [Top cut], in one formula.', SS, '=SUMPRODUCT((PERCENTRANK.INC(C2:C25,C2:C25)>={Top cut})*1)', 'PERCENTRANK.INC on the whole column gives every rank at once.', { in: [R('Top cut', 0.8, [0.5, 0.9])] }),
      M('"Top 20%" in percentile-rank terms is:', ['rank ≤ 0.2', 'rank ≥ 0.8', 'rank = 0.2', 'rank ≥ 0.2'], 1, 'Beating at least 80% of the list.')
    ],
    dyncol: [
      F('Average of whichever column has the heading typed in [Metric] (Salary, Performance Score, Experience…).', EM, '=AVERAGE(INDEX(A2:H31,0,MATCH({Metric},A1:H1,0)))', 'MATCH finds the column, INDEX with row 0 returns all of it.', { in: [R('Metric', 'Salary', ['Experience', 'Performance Score'])] }),
      F('Maximum of the column named in [Metric], using XLOOKUP on the header row.', EM, '=MAX(XLOOKUP({Metric},A1:H1,A2:H31))', 'XLOOKUP across headers returns a whole column.', { need: ['XLOOKUP'], in: [R('Metric', 'Salary', ['Experience', 'Performance Score'])] }),
      F('Financial Matrix: return the value for [Unit] under the heading built from [Quarter] and [Measure], like "Q2 Profit".', FM, '=INDEX(B2:M5,MATCH({Unit},A2:A5,0),MATCH({Quarter}&" "&{Measure},B1:M1,0))', 'Build the heading with &, then MATCH it.', { in: [R('Unit', 'Grocery', ['Electronics', 'Furniture']), R('Quarter', 'Q2', ['Q4', 'Q1']), R('Measure', 'Profit', ['Revenue', 'Cost'])] }),
      F('Percentile rank of [Employee ID] on the metric named in [Metric].', EM, '=PERCENTRANK.INC(INDEX(A2:H31,0,MATCH({Metric},A1:H1,0)),INDEX(A2:H31,MATCH({Employee ID},A2:A31,0),MATCH({Metric},A1:H1,0)))', 'The list is the chosen column; the value is that employee\'s entry in it.', { in: [R('Employee ID', 'E010', ['E021', 'E003']), R('Metric', 'Salary', ['Experience', 'Performance Score'])] }),
      M('XLOOKUP("Salary",A1:H1,A2:H31) returns:', ['#VALUE!', 'The whole Salary column', 'The first salary', 'The position of Salary'], 1, 'Search the header row, return the matching column.')
    ],
    condsum: [
      F('Using SUMPRODUCT, count orders from [Region] with Quantity above [Qty above].', ST, '=SUMPRODUCT((C2:C121={Region})*(H2:H121>{Qty above}))', 'Multiply conditions for AND.', { need: ['SUMPRODUCT'], in: [R('Region', 'North', ['West', 'East']), R('Qty above', 20, [10, 30])] }),
      F('Using SUMPRODUCT, count orders that are from [Region] OR have a Rating below [Rating below].', ST, '=SUMPRODUCT(((C2:C121={Region})+(N2:N121<{Rating below})>0)*1)', 'Add conditions for OR, then >0 so a row that meets both still counts once.', { need: ['SUMPRODUCT'], in: [R('Region', 'North', ['East']), R('Rating below', 3, [4])] }),
      F('Using SUMPRODUCT, total Revenue of [Category] orders in [Month].', ST, '=SUMPRODUCT((D2:D121={Category})*(B2:B121={Month})*K2:K121)', 'Multiply the conditions by the Revenue column.', { need: ['SUMPRODUCT'], in: [R('Category', 'Electronics', ['Grocery', 'Furniture']), R('Month', 'Feb', ['Apr', 'Jun'])] }),
      F('Total Revenue of orders whose Product ID starts with [Prefix]. (SUMIF cannot apply LEFT to a range.)', ST, '=SUMPRODUCT((LEFT(E2:E121,3)={Prefix})*K2:K121)', 'Condition array × values.', { in: [R('Prefix', 'P01', ['P00', 'P02'])] }),
      M('In SUMPRODUCT logic, multiplying two conditions means:', ['OR', 'AND', 'NOT', 'XOR'], 1, 'Both must be 1 for the product to be 1.')
    ],
    errors: [
      F('Return the Membership Tier for [Customer ID]; if the ID does not exist, show "Unknown". Use IFERROR around VLOOKUP.', CM, '=IFERROR(VLOOKUP({Customer ID},A2:D61,4,FALSE),"Unknown")', 'IFERROR(formula, fallback).', { need: ['IFERROR', 'VLOOKUP'], in: [R('Customer ID', 'C075', ['C017', 'C003'])] }),
      F('Average Revenue for the region in [Region]; when no order matches, show 0 instead of #DIV/0!.', ST, '=IFERROR(AVERAGEIF(C2:C121,{Region},K2:K121),0)', 'Catch the expected error, not every error.', { need: ['IFERROR'], in: [R('Region', 'Central', ['North', 'East'])] }),
      F('The code in [Raw code] may have stray spaces and may not exist. Return that customer\'s City, or "Check ID".', CM, '=IFERROR(VLOOKUP(TRIM({Raw code}),A2:C61,3,FALSE),"Check ID")', 'Clean it, look it up, catch the miss.', { in: [R('Raw code', ' C017 ', ['C099', 'C042  '])] }),
      M('#NAME? usually means:', ['Wrong column number', 'A misspelt function or text missing its quotes', 'Division by zero', 'A blocked spill'], 1, 'Excel does not recognise a name.'),
      M('VLOOKUP returns #REF!. It means:', ['The value was not found', 'col_index_num is larger than the table width', 'FALSE is missing', 'There is text in numbers'], 1, 'Pointing outside the table.')
    ]
  };

  /* ---------- turning a quiz item into a gradable mini question ---------- */
  function mini(q, refOverride) {
    if (q._mini && !refOverride) return q._mini;
    const pre = (q.pre || []).map((p, i) => ({ id: 'abcdefghij'[i], kind: 'col', n: p.n, head: p.head, ref: p.ref }));
    const id = 'abcdefghij'[pre.length];
    const part = { id, ref: refOverride || q.ref, need: q.need || [], head: 'Answer' };
    if (q.blk) Object.assign(part, { kind: 'block', h: q.blk[0], w: q.blk[1] });
    else if (q.n > 1) Object.assign(part, { kind: 'col', n: q.n });
    else part.kind = 'cell';
    if (q.rand) part.rand = q.rand.map(x => typeof x === 'number' ? x : ((q.in || []).find(i => i[0] === x) || [])[1]);
    const m = { n: 'qz', sheet: q.sheet || BL, ds: [q.sheet || BL], inputs: (q.in || []).map(i => ({ label: i[0], value: i[1], alts: i[2] || [] })), parts: pre.concat([part]), why: q.why };
    if (!refOverride) q._mini = m;
    return m;
  }
  // text with placeholders -> text with ⟦cell⟧ chips
  function text(q, book, s) {
    const m = mini(q); const lay = RT.layout(m, book); const P = lay.parts[lay.parts.length - 1];
    s = s.replace(/\[ans\]/g, '⟦' + P.anchor + '⟧');
    s = s.replace(/\[([^\[\]]+)\]/g, (all, lab) => { const k = m.inputs.findIndex(x => x.label === lab); if (k < 0) return all; const v = String(m.inputs[k].value); return '⟦' + lay.inputs[k].rel + '¦' + (/^\s|\s$/.test(v) ? '"' + v + '"' : v) + '⟧'; });
    return RT.fillText(m, book, s);
  }
  function fill(q, book, f) { return RT.fillPlaceholders(mini(q), book, f); }
  function refF(q, book) { const m = mini(q); return RT.refFormula(m, book, m.parts.length - 1); }

  const strictEq = (a, b) => {
    if (a === null || a === undefined) a = 0; if (b === null || b === undefined) b = 0;
    if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) <= 1e-7 * Math.max(1, Math.abs(b));
    if (XL.isErr(a) || XL.isErr(b)) return XL.isErr(a) && XL.isErr(b) && a.code === b.code;
    return a === b;
  };
  const cellsOf = v => v instanceof XL.Mat ? v.flat() : [v];
  function hasRef(ast) { let f = false; XL.walk(ast, n => { if (n.t === 'ref') f = true; }); return f; }
  function refsCell(ast, r, c) { let f = false; XL.walk(ast, n => { if (n.t === 'ref' && !n.sheet && n.a && n.a.r === r && n.a.c === c && !n.b) f = true; }); return f; }

  // grade a typed formula. Returns {ok, msgs:[{t,m}], out, exp, model}
  function grade(q, book, typed, opts) {
    opts = opts || {};
    let f = String(typed || '').trim();
    if (!f) return { ok: false, msgs: [{ t: 'bad', m: 'Type a formula first.' }] };
    if (f[0] !== '=') f = '=' + f;
    const m = mini(q); const k = m.parts.length - 1;
    const res = RT.grade(m, book, k, f, { passed: [], formulas: [] }, null, opts.rngMaker);
    const out = { ok: !!res.ok, msgs: res.msgs.slice(), out: res.out, exp: res.exp, model: refF(q, book) };
    if (res.syntax) return out;
    let ast; try { ast = XL.parse(f); } catch (e) { return out; }
    const refAst = XL.parse(out.model);
    if (out.ok && hasRef(refAst) && !hasRef(ast)) {
      out.ok = false; out.msgs = [{ t: 'bad', m: 'That gives the right number, but it is typed in, not calculated. The task is the formula: point it at the cells so it works on any data.' }];
    }
    if (out.ok && res.dynamic === false) {
      out.ok = false; out.msgs = out.msgs.filter(x => x.t !== 'warn'); out.msgs.unshift({ t: 'bad', m: 'Right value for now, but it is hard-coded. When the input cell changes your formula does not. Point at the input cell instead of typing its value.' });
    }
    if (out.ok && q.rand && m.inputs.length) {
      const lay = RT.layout(m, book);
      const miss = lay.inputs.filter(i => !refsCell(ast, i.r, i.vc));
      if (miss.length) { out.ok = false; out.msgs = [{ t: 'bad', m: 'Point at the input cells (' + miss.map(i => i.rel).join(', ') + ') instead of typing the bounds.' }]; }
      else {
        const vals = lay.inputs.map(i => i.r), lo = m.inputs[0].value, hi = m.inputs[1].value;
        const cs = cellsOf(res.out);
        if (cs.some(v => typeof v !== 'number' || v < lo || v > hi)) { out.ok = false; out.msgs = [{ t: 'bad', m: 'Some values fall outside ' + lo + ' to ' + hi + '. Lock the input cells with $ so every filled row still points at them.' }]; }
        void vals;
      }
    }
    if (out.ok && !q.rand) {
      const cu = cellsOf(res.out), ce = cellsOf(res.exp);
      if (cu.length === ce.length && cu.some((v, i) => !strictEq(v, ce[i]) && !(typeof v === 'number'))) {
        out.ok = false; out.msgs = [{ t: 'bad', m: 'Very close: the letters match but capitals or spaces differ. Expected ' + RT.fmtVal(res.exp) + '.' }];
      }
    }
    return out;
  }
  function preview(q, book, typed) {
    let f = String(typed || '').trim(); if (!f) return null; if (f[0] !== '=') f = '=' + f;
    try { XL.parse(f); } catch (e) { return { err: e.message }; }
    const m = mini(q); const k = m.parts.length - 1;
    try { const r = RT.preview(m, book, k, f, { passed: [], formulas: [] }, null).r; return r.syntax ? { err: r.syntax } : { out: r.out, filled: r.filled }; } catch (e) { return { err: 'Excel would reject this formula.' }; }
  }

  return { QUIZ, mini, text, fill, refF, grade, preview, strictEq };
})();
if (typeof module !== 'undefined') module.exports = QUIZBANK;
