/* Lessons: one scene per function, grouped in acts. Drills use the same schema as questions. */
var LESSONS = (function () {
  const ST = 'Sales Transactions', PM = 'Product Master', EM = 'Employee Master', CM = 'Customer Master', MM = 'Monthly Matrix',
    DL = 'Delivery Log', INV = 'Inventory', RS = 'Random Scores', SS = 'Store Sales', FM = 'Financial Matrix', QM = 'Quarterly Margins',
    MI = 'Messy Imports', BL = 'Blank', CP = 'Campaigns', RC = 'Region Codes', RN = 'Roll Number Practice', TR = 'Tier Rates';
  const P = (ask, ref, need, hint, extra) => Object.assign({ ask, ref, need, hint }, extra || {});
  const col = (n, head) => ({ kind: 'col', n, head });
  let did = 0;
  const D = (sheet, ds, inputs, parts, why) => ({ n: 'd' + (++did), drill: true, lvl: 'Drill', lv: 'D', sheet, ds: [sheet].concat(ds.filter(d => d !== sheet)), req: [], time: 3, wb: '', inputs: (inputs || []).map(i => ({ label: i[0], value: i[1], alts: i[2] || [] })), parts: parts.map((p, i) => Object.assign({ id: 'abcdefghij'[i], kind: 'cell' }, p)), why });

  const ACTS = [
    { id: 'I', name: 'The Grid', sub: 'How formulas think' },
    { id: 'II', name: 'Text Surgery', sub: 'Cut, clean and join text' },
    { id: 'III', name: 'Making Data', sub: 'Random numbers and sequences' },
    { id: 'IV', name: 'The Search', sub: 'Find things in tables' },
    { id: 'V', name: 'Filtered Maths', sub: 'Count, sum and average with conditions' },
    { id: 'VI', name: 'Weights & Ranks', sub: 'Multiply-and-add, percentiles, decisions' },
    { id: 'VII', name: 'The Combos', sub: 'Chaining functions like the integrated questions do' }
  ];

  const prodHead = ['Product ID', 'Category', 'Product Name', 'Price'];
  const prodRows = [['P001', 'Electronics', 'Item 01', 1125], ['P002', 'Clothing', 'Item 02', 1250], ['P003', 'Grocery', 'Item 03', 1375], ['P004', 'Furniture', 'Item 04', 1500], ['P005', 'Electronics', 'Item 05', 1625], ['P006', 'Clothing', 'Item 06', 1750]];
  const salesHead = ['Order ID', 'Region', 'Channel', 'Revenue'];
  const salesRows = [['O0001', 'West', 'Retail', 115349], ['O0002', 'East', 'Partner', 28507.5], ['O0003', 'South', 'Online', 50479.8], ['O0004', 'North', 'Retail', 31936], ['O0005', 'West', 'Partner', 13868.1], ['O0006', 'East', 'Online', 28892.7], ['O0008', 'North', 'Retail', 45360]];
  const mmHead = ['Region', 'Jan', 'Feb', 'Mar', 'Apr'];
  const mmRows = [['North', 45000, 52000, 59000, 66000], ['South', 57300, 64300, 71300, 78300], ['East', 69600, 76600, 83600, 90600], ['West', 81900, 88900, 95900, 102900]];

  const L = [
    /* ---------------- ACT I ---------------- */
    {
      id: 'cells', act: 'I', fn: 'Cells & Ranges', title: 'Addresses, ranges and your first formula',
      line: 'Every cell has an address. Every formula starts with = and points at addresses instead of typing numbers.',
      body: [
        ['Addresses', 'Columns are letters, rows are numbers. K2 means column K, row 2. In Sales Transactions, K2 holds the revenue of the first order.'],
        ['Formulas start with =', 'Type =K2-L2 and Excel subtracts the Cost in L2 from the Revenue in K2. Change either cell and the answer updates by itself. That is the whole point of a spreadsheet.'],
        ['Ranges', 'A range is a block of cells written first:last. K2:K121 is every revenue figure. A2:H31 is a whole table. K:K means the entire column K.'],
        ['Functions take ranges', 'A function is a named recipe. =SUM(K2:K121) adds the whole revenue column. Everything you will learn is a function fed with ranges and values.']
      ],
      demo: { kind: 'cells' },
      traps: ['Typing the number you see instead of the cell address. =115349-82565.6 never updates; =K2-L2 does.', 'Mixing up rows and columns: K2 is column K, row 2, never "row K".', 'A range needs a colon. K2,K121 is two cells; K2:K121 is 120 cells.'],
      drills: [
        D(ST, [], [], [P('Profit of the first order: its Revenue (K2) minus its Cost (L2).', '=K2-L2', [], 'Start with = and point at the two cells.')], 'Cell arithmetic: = then addresses and operators.'),
        D(ST, [], [], [P('Total Quantity sold across all 120 orders (column H).', '=SUM(H2:H121)', ['SUM'], 'SUM of the range H2:H121.')], 'SUM adds every number in the range.')
      ]
    },
    {
      id: 'ops', act: 'I', fn: 'Operators & Text', title: 'Maths, joining, comparing',
      line: 'Operators do the arithmetic, & glues text, and comparisons answer TRUE or FALSE. Text always lives in quotes.',
      body: [
        ['Arithmetic', '+ − * / and ^ (power). Excel follows BODMAS, so use brackets: =(K2-L2)/K2 is the margin; without brackets you get K2 − (L2/K2).'],
        ['Joining text', 'The & operator glues text: =C2&"-"&B2 turns West and Jan into West-Jan. Anything typed inside the formula as text needs double quotes.'],
        ['Comparisons', '= < > <= >= and <> (not equal) return TRUE or FALSE. =K2>50000 asks "is this order above 50,000?"'],
        ['Text vs numbers', 'Text goes in quotes: "North". Numbers never do, and never with ₹ or commas: 50000. Percentages are decimals inside formulas: 10% is 0.1.']
      ],
      demo: { kind: 'eval', sheet: ST, f: '=(K2-L2)/K2' },
      traps: ['Forgetting brackets: =K2-L2/K2 is not the margin.', 'Text without quotes: =C2="North" works, =C2=North gives #NAME?.', 'Writing 10 when you mean 10%: a discount of 10 is 1000%.'],
      drills: [
        D(ST, [], [], [P('Profit margin of the first order: (Revenue − Cost) ÷ Revenue.', '=(K2-L2)/K2', [], 'Brackets first, then divide.')], 'Brackets force the subtraction to happen before the division.'),
        D(ST, [], [], [P('In [a:], a label joining Order ID and Region with a dash, like O0001-West.', '=A2:A121&"-"&C2:C121', [], 'Use & to join, with the dash in quotes.', col(120, 'Label'))], '& joins text. The dash is text, so it goes in quotes.'),
        D(ST, [], [], [P('In [a:], TRUE or FALSE: is each order\'s Revenue above 50000?', '=K2:K121>50000', [], 'A comparison on its own returns TRUE/FALSE.', col(120, 'Big?'))], 'Comparisons are the raw material of every condition you will write later.')
      ]
    },
    {
      id: 'dollar', act: 'I', fn: 'Fill Down & $', title: 'Copying formulas without breaking them',
      line: 'When you drag a formula down, its references move with it. A $ sign stops the parts that must stay still.',
      body: [
        ['Filling down', 'Write a formula for row 2, then drag the fill handle (the small square at the corner of the cell) or double-click it. Excel copies the formula to every row below.'],
        ['Relative references move', 'In row 3 the copy of =K2*2 becomes =K3*2. References without $ are relative: they shift by the same number of rows you moved.'],
        ['The $ locks', '$K$2 never moves. $K2 locks the column only; K$2 locks the row only. Lock totals, lookup tables, input cells and comparison ranges.'],
        ['F4 is your friend', 'With the cursor on a reference, press F4 to cycle K2 → $K$2 → K$2 → $K2. It works on ranges too: K2:K121 → $K$2:$K$121.']
      ],
      demo: { kind: 'fill' },
      traps: ['Forgetting $ on a lookup table, then filling down: the table slides and later rows return #N/A.', 'Locking the moving part too: $K$2/SUM($K$2:$K$121) gives the same answer in every row.', 'Input cells (rates, thresholds) almost always need $.'],
      drills: [
        D(ST, [], [], [P('In [a:], each order\'s share of total revenue: its Revenue divided by the SUM of all revenue. Write it for row 2 with $ on the total range so it fills down correctly.', '=K2/SUM($K$2:$K$121)', [], 'K2 should move as you fill down; $K$2:$K$121 must not.', col(120, 'Share'))], 'The total range is locked, the row reference moves.'),
        D(ST, [], [['INR to USD', 0.012, [0.0119, 0.0125]]], [P('In [a:], each order\'s Revenue converted to dollars using the rate in [INR to USD]. Write it for row 2 and lock the rate.', '=K2*{INR to USD}', [], 'K2 moves, the rate cell gets $ signs.', col(120, 'USD'))], 'The rate cell is shared by every row, so it is locked with $.')
      ]
    },
    {
      id: 'spill', act: 'I', fn: 'Spills & Sheets', title: 'One formula, many answers',
      line: 'Modern Excel lets one formula return a whole column of answers, and any formula can reach into another sheet.',
      body: [
        ['Spilling', 'Give a calculation a range instead of a cell: =H2:H121*I2:I121 typed once spills 120 answers down the column. One formula, no dragging.'],
        ['#SPILL!', 'A spill needs empty cells. If anything sits in the way, the formula shows #SPILL! until you clear the blockage.'],
        ['The # reference', 'Z2# means "everything that spilled from Z2". It grows and shrinks with the spill, so later formulas never point at the wrong size.'],
        ['Other sheets', "Put the sheet name and ! before the address. Names with spaces need single quotes: 'Product Master'!D2:D31. Clicking another sheet while typing writes it for you."]
      ],
      demo: { kind: 'spill', rows: 4, cols: 3, start: 1, step: 1 },
      traps: ["Forgetting the quotes around a sheet name with spaces: Product Master!D2 is an error; 'Product Master'!D2 works.", 'Typing a spill formula above cells that already have data gives #SPILL!.', 'Older Excel (2016/2019) does not spill. Your test machine is very likely Microsoft 365.'],
      drills: [
        D(ST, [], [], [P('In [a:], spill the gross value of every order: Quantity × Unit Price, in one formula.', '=H2:H121*I2:I121', [], 'Multiply two whole columns.', col(120, 'Gross'))], 'Two ranges of the same size multiply row by row and spill.'),
        D(ST, [PM], [], [P("The Price of the first product in Product Master (cell D2 on that sheet).", "='Product Master'!D2", [], "Sheet name in single quotes, then !, then the address.")], 'Cross-sheet references always carry the sheet name.')
      ]
    },
    /* ---------------- ACT II: TEXT ---------------- */
    {
      id: 'trim', act: 'II', fn: 'TRIM', title: 'Clean up spaces', line: 'Removes spaces at both ends and squeezes runs of spaces between words down to one.',
      syntax: 'TRIM(text)', args: [['text', 'The text or cell to clean.']],
      demo: { kind: 'chars', text: '  aarav   VERMA ', op: 'trim' },
      example: { sheet: MI, f: '=TRIM(A2)' },
      traps: ['TRIM does not fix capital letters. Combine with PROPER/UPPER/LOWER.', 'Data from websites sometimes contains non-breaking spaces that TRIM ignores. In this course, plain spaces are all you will meet.', 'Always TRIM before LEFT/RIGHT/LEN, or the spaces get counted and cut.'],
      drills: [
        D(MI, [], [], [P('In [a:], the cleaned version of every Raw Name.', '=TRIM(A2:A9)', ['TRIM'], 'One argument.', col(8, 'Clean'))], 'Spills one cleaned name per row.'),
        D(MI, [], [], [P('How many characters did TRIM remove from the name in A2?', '=LEN(A2)-LEN(TRIM(A2))', ['TRIM', 'LEN'], 'Length before minus length after.')], 'LEN before minus LEN after counts the removed spaces.')
      ]
    },
    {
      id: 'len', act: 'II', fn: 'LEN', title: 'Count characters', line: 'Counts every character in a piece of text, spaces included.',
      syntax: 'LEN(text)', args: [['text', 'The text or cell to measure.']],
      demo: { kind: 'chars', text: 'Aarav Verma', op: 'len' },
      example: { sheet: EM, f: '=LEN(B2)' },
      traps: ['Spaces count. "Aarav Verma" is 11, not 10.', 'LEN of a number counts its digits: LEN(2500) is 4.'],
      drills: [
        D(CM, [], [], [P('In [a:], the number of characters in each Customer Name.', '=LEN(B2:B61)', ['LEN'], 'Spill over B2:B61, or write it for B2 and fill down.', col(60, 'Length'))], 'One length per name.'),
        D(MI, [], [], [P('In [a:], the length of each messy Raw Name (spaces and all).', '=LEN(A2:A9)', ['LEN'], 'Compare these with the clean lengths.', col(8, 'Raw length'))], 'Messy names are longer because their extra spaces are counted.')
      ]
    },
    {
      id: 'left', act: 'II', fn: 'LEFT', title: 'Take characters from the start', line: 'Returns the first few characters of a piece of text.',
      syntax: 'LEFT(text, [num_chars])', args: [['text', 'The text or cell to cut from.'], ['num_chars', 'How many characters to keep. Leave it out for 1.']],
      demo: { kind: 'chars', text: 'P017-B05', op: 'left', n: 4 },
      example: { sheet: PM, f: '=LEFT(A2,3)' },
      traps: ['LEFT always returns text, even from digits. LEFT(2026,2) is the text "20", not the number 20.', 'Leading spaces are characters. TRIM first.'],
      drills: [
        D(CM, [], [], [P('In [a:], the first letter (initial) of each Customer Name.', '=LEFT(B2:B61,1)', ['LEFT'], 'num_chars is 1, or leave it out.', col(60, 'Initial'))], 'LEFT(B2) with no second argument also returns 1 character.'),
        D(PM, [], [], [P('In [a:], a 3-letter short form of each Category (Ele, Clo, …).', '=LEFT(B2:B31,3)', ['LEFT'], 'Category is column B.', col(30, 'Short'))], 'Same function, different column.')
      ]
    },
    {
      id: 'right', act: 'II', fn: 'RIGHT', title: 'Take characters from the end', line: 'Returns the last few characters of a piece of text.',
      syntax: 'RIGHT(text, [num_chars])', args: [['text', 'The text or cell to cut from.'], ['num_chars', 'How many characters to keep from the end.']],
      demo: { kind: 'chars', text: 'INV-WES-0001', op: 'right', n: 4 },
      example: { sheet: ST, f: '=RIGHT(T2,4)' },
      traps: ['The result is text: "0001" keeps its zeros. Looking it up against the number 1 fails.', 'Trailing spaces count as characters, so RIGHT("C017 ",4) gives "017 ". TRIM first.'],
      drills: [
        D(ST, [], [], [P('In [a:], the last 3 characters of each Order ID.', '=RIGHT(A2:A121,3)', ['RIGHT'], 'Order IDs look like O0001.', col(120, 'Tail'))], 'Counts from the right edge.'),
        D(MI, [], [], [P('In [a:], the last 4 characters of each Raw Code after cleaning it.', '=RIGHT(TRIM(B2:B9),4)', ['RIGHT', 'TRIM'], 'Wrap the cell in TRIM before RIGHT.', col(8, 'Customer no.'))], 'TRIM inside RIGHT removes the trailing spaces that would otherwise be "kept".')
      ]
    },
    {
      id: 'upper', act: 'II', fn: 'UPPER', title: 'All capitals', line: 'Converts every letter to upper case. Digits and symbols stay as they are.',
      syntax: 'UPPER(text)', args: [['text', 'The text to convert.']],
      demo: { kind: 'chars', text: 'nor-c014', op: 'upper' },
      example: { sheet: MI, f: '=UPPER(B2)' },
      traps: ['Lookups in Excel ignore case anyway, so UPPER is for neat output, not for making a lookup match.'],
      drills: [
        D(MI, [], [], [P('In [a:], each Raw Code cleaned and in capitals (like NOR-C014).', '=UPPER(TRIM(B2:B9))', ['UPPER', 'TRIM'], 'Nest TRIM inside UPPER.', col(8, 'Code'))], 'Nesting: the inner function runs first.'),
        D(PM, [], [], [P('In [a:], an upper-case 3-letter category code (ELE, CLO, …).', '=UPPER(LEFT(B2:B31,3))', ['UPPER', 'LEFT'], 'LEFT inside UPPER.', col(30, 'Code'))], 'Two text functions chained.')
      ]
    },
    {
      id: 'lower', act: 'II', fn: 'LOWER', title: 'All small letters', line: 'Converts every letter to lower case. PROPER is its cousin that capitalises Each Word.',
      syntax: 'LOWER(text)', args: [['text', 'The text to convert.']],
      demo: { kind: 'chars', text: 'Aarav.Verma@Mail.com', op: 'lower' },
      example: { sheet: MI, f: '=LOWER(D2)' },
      traps: ['PROPER("aarav VERMA") gives "Aarav Verma". Use it for names, LOWER for emails.'],
      drills: [
        D(MI, [], [], [P('In [a:], every Email in lower case.', '=LOWER(D2:D9)', ['LOWER'], 'Emails are in column D.', col(8, 'Email'))], 'Emails are conventionally lower case.'),
        D(MI, [], [], [P('In [a:], every Raw Name cleaned and in Proper Case (Aarav Verma).', '=PROPER(TRIM(A2:A9))', ['PROPER', 'TRIM'], 'PROPER capitalises the first letter of each word.', col(8, 'Name'))], 'TRIM fixes spacing, PROPER fixes capitals.')
      ]
    },
    {
      id: 'concat', act: 'II', fn: 'CONCAT', title: 'Join text together', line: 'Glues pieces of text into one. The & operator does the same job.',
      syntax: 'CONCAT(text1, [text2], …)', args: [['text1, text2, …', 'Cells, ranges or text in quotes, joined in order with nothing in between.']],
      demo: { kind: 'chars', op: 'concat', pieces: ['Riya', ' ', 'Sharma'] },
      example: { sheet: EM, f: '=CONCAT(B2," (",C2,")")' },
      traps: ['Spaces are not added for you. Put " " between words.', 'CONCAT(B2:B31) joins ALL 30 names into one long string. For one result per row, write CONCAT(B2, …) and fill down, or use & with ranges: B2:B31&" ("&C2:C31&")".'],
      drills: [
        D(EM, [], [], [P('In [a:], each employee as "Name (Department)", e.g. Aarav Verma (Finance). Write it for row 2 and fill down.', '=CONCAT(B2," (",C2,")")', ['CONCAT'], 'CONCAT(B2, " (", C2, ")"). Brackets inside quotes are just text.', col(30, 'Label'))], 'Each piece is joined in order. The checker fills your row-2 formula down 30 rows.'),
        D(ST, [], [], [P('In [a:], a key like West-Jan joining Region and Month for every order.', '=CONCAT(C2,"-",B2)', ['CONCAT'], 'Region first, then a dash, then Month.', col(120, 'Key'))], 'Joined keys are useful for COUNTIF over two columns at once.')
      ]
    },
    {
      id: 'textsplit', act: 'II', fn: 'TEXTSPLIT', title: 'Split text into cells', line: 'Cuts one piece of text at a separator and spills the pieces across cells.',
      syntax: 'TEXTSPLIT(text, col_delimiter, [row_delimiter])', args: [['text', 'The text to cut.'], ['col_delimiter', 'Where to cut, in quotes: "," or " ". Each piece goes in the next column.'], ['row_delimiter', 'Optional. A separator that starts a new row instead.']],
      demo: { kind: 'chars', text: 'Aarav,Delhi,98765 00001', op: 'split', delim: ',' },
      example: { sheet: MI, f: '=TEXTSPLIT(C2,",")' },
      traps: ['Needs Microsoft 365. Older Excel uses Data → Text to Columns instead.', 'It spills to the right, so the cells next to it must be empty.'],
      drills: [
        D(MI, [], [], [P('Split the Contact in C2 into its three pieces, spilling from [a].', '=TEXTSPLIT(C2,",")', ['TEXTSPLIT'], 'The separator is a comma.', { kind: 'block', h: 1, w: 3, head: 'Pieces' })], 'Three pieces spill across three cells.'),
        D(EM, [], [], [P('Split the Employee Name in B2 into first and last name from [a].', '=TEXTSPLIT(B2," ")', ['TEXTSPLIT'], 'The separator is a space: " ".', { kind: 'block', h: 1, w: 2, head: 'First / Last' })], 'A space is a perfectly good separator.')
      ]
    },
    /* ---------------- ACT III ---------------- */
    {
      id: 'randbetween', act: 'III', fn: 'RANDBETWEEN', title: 'Random whole numbers', line: 'Returns a random whole number between two limits, both included. It re-rolls every time the sheet recalculates.',
      syntax: 'RANDBETWEEN(bottom, top)', args: [['bottom', 'Smallest number allowed.'], ['top', 'Largest number allowed.']],
      demo: { kind: 'dice', lo: 1, hi: 6, n: 8 },
      example: { sheet: BL, f: '=RANDBETWEEN(1,6)' },
      traps: ['It changes on every edit (F9 forces it). To freeze numbers, copy and Paste Special → Values.', 'One cell per number: fill the formula down. =RANDBETWEEN(1,10) in one cell gives one number.', 'Whole numbers only. For decimals use RAND().'],
      drills: [
        D(BL, [], [], [P('Roll 10 dice: random whole numbers from 1 to 6 in [a:].', '=RANDBETWEEN(1,6)', ['RANDBETWEEN'], 'Write it once; it is filled down 10 rows.', Object.assign(col(10, 'Die'), { rand: [1, 6] }))], 'Each filled cell rolls independently.'),
        D(BL, [], [], [P('15 random prices from 100 to 999 in [a:].', '=RANDBETWEEN(100,999)', ['RANDBETWEEN'], 'bottom 100, top 999.', Object.assign(col(15, 'Price'), { rand: [100, 999] }))], 'Bounds are inclusive: 100 and 999 can both appear.')
      ]
    },
    {
      id: 'sequence', act: 'III', fn: 'SEQUENCE', title: 'Number lists on demand', line: 'Generates a list or grid of numbers that go up (or down) by a fixed step.',
      syntax: 'SEQUENCE(rows, [columns], [start], [step])', args: [['rows', 'How many rows tall.'], ['columns', 'How many columns wide. Default 1.'], ['start', 'First number. Default 1.'], ['step', 'Amount added each time. Default 1. Negative counts down; 0 repeats the start value.']],
      demo: { kind: 'spill', rows: 4, cols: 5, start: 10, step: 5 },
      example: { sheet: BL, f: '=SEQUENCE(4,5,10,5)' },
      traps: ['It fills across a row before moving down.', 'SEQUENCE(1,12) is a row; SEQUENCE(12) is a column.', 'SEQUENCE(20,1,1,0) gives twenty 1s, which is handy in SUMPRODUCT (Q30).'],
      drills: [
        D(BL, [], [], [P('The numbers 1 to 20 down a column from [a].', '=SEQUENCE(20)', ['SEQUENCE'], 'Only rows are needed.', col(20, 'n'))], 'Every other argument defaults to 1.'),
        D(BL, [], [], [P('The even numbers 2 to 20 across one row from [a].', '=SEQUENCE(1,10,2,2)', ['SEQUENCE'], 'rows 1, columns 10, start 2, step 2.', { kind: 'block', h: 1, w: 10, head: 'Evens' })], 'Step 2 skips the odd numbers.'),
        D(BL, [], [], [P('A countdown from 10 to 1 down a column from [a].', '=SEQUENCE(10,1,10,-1)', ['SEQUENCE'], 'A negative step counts down.', col(10, 'Count'))], 'start 10, step −1.')
      ]
    },
    /* ---------------- ACT IV: SEARCH ---------------- */
    {
      id: 'vlookup', act: 'IV', fn: 'VLOOKUP', title: 'Vertical lookup', line: 'Finds a value in the FIRST column of a table, then returns something from the same row, a set number of columns to the right.',
      syntax: 'VLOOKUP(lookup_value, table_array, col_index_num, [range_lookup])', args: [['lookup_value', 'What to search for, e.g. a Product ID.'], ['table_array', 'The whole table. Its first column must hold the lookup values.'], ['col_index_num', 'Which column of the table to return, counting the first as 1.'], ['range_lookup', 'FALSE for exact match. Leave it out only for banded tables (slabs) sorted ascending.']],
      demo: { kind: 'vlookup', head: prodHead, rows: prodRows, find: 'P004', col: 4 },
      example: { sheet: PM, f: '=VLOOKUP("P004",A2:H31,4,FALSE)' },
      traps: ['Forgetting FALSE. Without it, VLOOKUP does an approximate match that silently returns wrong rows on unsorted data.', 'It cannot look left. The lookup column must be the first column of table_array.', 'col_index_num counts from the table\'s first column, not from column A of the sheet.', 'When filling down, lock the table: $A$2:$H$31.'],
      drills: [
        D(PM, [], [['Product ID', 'P022', ['P009', 'P030']]], [P('Product Name of the product in [Product ID].', '=VLOOKUP({Product ID},A2:H31,3,FALSE)', ['VLOOKUP'], 'Product Name is column 3.')], 'Point at the input cell instead of typing "P022".'),
        D(EM, [], [['Employee ID', 'E015', ['E002', 'E028']]], [P('Experience of [Employee ID].', '=VLOOKUP({Employee ID},A2:H31,7,FALSE)', ['VLOOKUP'], 'Count: ID 1, Name 2, Dept 3, Salary 4, Score 5, Region 6, Experience 7.')], 'Counting columns is the weak spot of VLOOKUP. XLOOKUP avoids it.'),
        D(TR, [], [['Tier', 'Basic', ['Premium', 'Standard']]], [P('Discount for [Tier].', '=VLOOKUP({Tier},A2:B4,2,FALSE)', ['VLOOKUP'], 'Two-column table.')], 'Small tables work the same way.')
      ]
    },
    {
      id: 'xlookup', act: 'IV', fn: 'XLOOKUP', title: 'The modern lookup', line: 'Searches one column, returns the matching item from another column. Any direction, exact by default.',
      syntax: 'XLOOKUP(lookup_value, lookup_array, return_array, [if_not_found], [match_mode], [search_mode])', args: [['lookup_value', 'What to search for.'], ['lookup_array', 'The single column (or row) to search.'], ['return_array', 'The column(s) to return from. Same height as lookup_array.'], ['if_not_found', 'What to show instead of #N/A.'], ['match_mode', '0 exact (default), -1 exact or next smaller, 1 exact or next larger, 2 wildcards.'], ['search_mode', '1 first to last (default), -1 last to first.']],
      demo: { kind: 'xlookup', head: prodHead, rows: prodRows, find: 'Item 05', searchCol: 3, returnCol: 1 },
      example: { sheet: PM, f: '=XLOOKUP("Item 05",C2:C31,A2:A31)' },
      traps: ['lookup_array and return_array must be the same height (A2:A31 with D2:D31, not D1:D31).', 'Give it a whole column of lookup values and it spills one answer per value.', 'A multi-column return_array spills several values side by side.', 'Needs Excel 2021 or 365.'],
      drills: [
        D(PM, [], [['Product Name', 'Item 22', ['Item 03', 'Item 30']]], [P('Product ID of the product named in [Product Name]. (This looks to the LEFT, which VLOOKUP cannot do.)', '=XLOOKUP({Product Name},C2:C31,A2:A31)', ['XLOOKUP'], 'Search C, return A.')], 'XLOOKUP does not care which side the return column is on.'),
        D(CM, [], [['Customer ID', 'C099', ['C007', 'C150']]], [P('Membership Tier of [Customer ID], or the text Unknown if it does not exist.', '=XLOOKUP({Customer ID},A2:A61,D2:D61,"Unknown")', ['XLOOKUP'], '4th argument.')], 'if_not_found replaces #N/A with your own message.'),
        D(PM, [], [['Product ID', 'P010', ['P001', 'P027']]], [P('Price AND Unit Cost of [Product ID] in one formula, spilling into two cells from [a].', '=XLOOKUP({Product ID},A2:A31,D2:E31)', ['XLOOKUP'], 'Return two adjacent columns: D2:E31.', { kind: 'block', h: 1, w: 2, head: 'Price / Cost' })], 'A wider return_array returns a wider answer.')
      ]
    },
    {
      id: 'match', act: 'IV', fn: 'MATCH', title: 'Where is it?', line: 'Returns the POSITION of a value in a single row or column. Not the value itself.',
      syntax: 'MATCH(lookup_value, lookup_array, [match_type])', args: [['lookup_value', 'What to find.'], ['lookup_array', 'One row or one column to search.'], ['match_type', 'Type 0 for exact. The default (1) assumes sorted data and is a classic trap.']],
      demo: { kind: 'match', list: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'], find: 'Apr' },
      example: { sheet: MM, f: '=MATCH("Apr",B1:G1,0)' },
      traps: ['Always type the 0.', 'The position counts from the start of your range. MATCH("Apr",A1:G1,0) is 5, not 4.', 'MATCH is usually fed into INDEX.'],
      drills: [
        D(MM, [], [['Region', 'West', ['North', 'East']]], [P('Position of [Region] in A2:A5.', '=MATCH({Region},A2:A5,0)', ['MATCH'], 'Exact match, 0.')], 'West is 4th.'),
        D(EM, [], [['Heading', 'Salary', ['Region', 'Experience']]], [P('Position of the heading in [Heading] within the header row A1:H1.', '=MATCH({Heading},A1:H1,0)', ['MATCH'], 'Search across the header row.')], 'Matching headings is how formulas pick columns by name.')
      ]
    },
    {
      id: 'index', act: 'IV', fn: 'INDEX', title: 'Give me the value at…', line: 'Returns the value at a given row number (and column number) inside a range.',
      syntax: 'INDEX(array, row_num, [column_num])', args: [['array', 'The range to look inside.'], ['row_num', 'Which row of that range. 0 means all rows.'], ['column_num', 'Which column of that range. 0 means all columns.']],
      demo: { kind: 'index', head: mmHead, rows: mmRows, r: 3, c: 2 },
      example: { sheet: MM, f: '=INDEX(B2:G5,3,2)' },
      traps: ['Numbers count inside the range, not on the sheet.', 'INDEX(range,0,3) returns the whole 3rd column, handy for picking a column dynamically.'],
      drills: [
        D(EM, [], [], [P('The 10th Employee Name in B2:B31.', '=INDEX(B2:B31,10)', ['INDEX'], 'Single column, so only row_num.')], 'With one column you can skip column_num.'),
        D(FM, [], [], [P('From B2:M5, the value in row 2, column 4.', '=INDEX(B2:M5,2,4)', ['INDEX'], 'Row 2 is Clothing; column 4 of B:M is Q2 Revenue.')], 'Row and column are both relative to B2:M5.')
      ]
    },
    {
      id: 'indexmatch', act: 'IV', fn: 'INDEX + MATCH', title: 'The two-way lookup', line: 'MATCH finds the row, another MATCH finds the column, INDEX fetches the crossing. Works in any direction.',
      syntax: 'INDEX(data, MATCH(row_label, row_labels, 0), MATCH(col_label, col_labels, 0))', args: [['data', 'The numbers only, e.g. B2:G5.'], ['row_labels', 'Labels down the side, same height as data: A2:A5.'], ['col_labels', 'Labels across the top, same width as data: B1:G1.']],
      demo: { kind: 'twoway', head: mmHead, rows: mmRows, rowFind: 'East', colFind: 'Mar' },
      example: { sheet: MM, f: '=INDEX(B2:G5,MATCH("East",A2:A5,0),MATCH("Mar",B1:G1,0))' },
      traps: ['The three ranges must line up: data B2:G5, row labels A2:A5, column labels B1:G1.', 'Mixing A1:G5 as data with B1:G1 as labels shifts everything by one column.'],
      drills: [
        D(QM, [], [['Category', 'Furniture', ['Clothing', 'Electronics']], ['Quarter', 'Q2', ['Q4', 'Q1']]], [P('Margin for [Category] in [Quarter].', '=INDEX(B2:E5,MATCH({Category},A2:A5,0),MATCH({Quarter},B1:E1,0))', ['INDEX', 'MATCH'], 'Data B2:E5, rows A2:A5, columns B1:E1.')], 'Change either input and the answer moves across the grid.'),
        D(PM, [], [['Product Name', 'Item 09', ['Item 17', 'Item 26']]], [P('Product ID of [Product Name] using INDEX and MATCH (a leftward lookup).', '=INDEX(A2:A31,MATCH({Product Name},C2:C31,0))', ['INDEX', 'MATCH'], 'MATCH in C, INDEX in A.')], 'Before XLOOKUP existed, this was how everyone looked left.')
      ]
    },
    {
      id: 'choosecols', act: 'IV', fn: 'CHOOSECOLS', title: 'Keep only some columns', line: 'Returns chosen columns of a table, in the order you list them.',
      syntax: 'CHOOSECOLS(array, col_num1, [col_num2], …)', args: [['array', 'The table to pick from.'], ['col_num1, …', 'Column numbers counted from the left edge of array. Negative numbers count from the right.']],
      demo: { kind: 'choosecols', head: prodHead, rows: prodRows.slice(0, 5), pick: [1, 4] },
      example: { sheet: PM, f: '=CHOOSECOLS(A1:H31,1,4)' },
      traps: ['Numbers count inside the array you pass. CHOOSECOLS(B2:K121,2) is column C.', 'The result is an array, not a range: SUMIFS(CHOOSECOLS(…),…) is rejected. Spill it first, then point at the spilled cells.', 'Needs Microsoft 365.'],
      drills: [
        D(PM, [], [], [P('Spill Product ID and Price (headers included) from A1:H31, starting at [a].', '=CHOOSECOLS(A1:H31,1,4)', ['CHOOSECOLS'], 'Columns 1 and 4.', { kind: 'block', h: 31, w: 2, head: 'ID / Price', row: 0 })], 'Two columns out of eight.'),
        D(SS, [], [], [P('Spill Sales then Store (in that order) for all stores from [a], no headers.', '=CHOOSECOLS(A2:C25,3,1)', ['CHOOSECOLS'], 'List the column numbers in the order you want.', { kind: 'block', h: 24, w: 2, head: 'Sales / Store' })], 'CHOOSECOLS can reorder as well as select.')
      ]
    },
    {
      id: 'columns', act: 'IV', fn: 'COLUMNS', title: 'How wide is it?', line: 'Returns the number of columns in a range or array. ROWS does the same for height.',
      syntax: 'COLUMNS(array)', args: [['array', 'A range like A1:L1, or the result of another function.']],
      demo: { kind: 'columns', head: ['Category', 'Q1 Revenue', 'Q1 Cost', 'Q1 Profit', 'Q2 Revenue', 'Q2 Cost'] },
      example: { sheet: FM, f: '=COLUMNS(B1:M1)' },
      traps: ['It counts width, not filled cells. COLUMNS(A1:C1) is 3 even if the cells are empty.'],
      drills: [
        D(FM, [], [], [P('Number of data columns in B1:M5.', '=COLUMNS(B1:M5)', ['COLUMNS'], 'B to M.')], '12 columns: four quarters × three measures.'),
        D(ST, [], [], [P('Number of columns in the whole Sales Transactions table A1:U121.', '=COLUMNS(A1:U121)', ['COLUMNS'], 'A to U.')], 'U is the 21st letter.')
      ]
    },
    /* ---------------- ACT V ---------------- */
    {
      id: 'counta', act: 'V', fn: 'COUNTA', title: 'Count anything that is not empty', line: 'Counts cells that contain anything: numbers, text, errors. Only truly empty cells are skipped.',
      syntax: 'COUNTA(value1, [value2], …)', args: [['value1, …', 'Ranges to count.']],
      demo: { kind: 'counta', list: ['O0001', 'O0002', '', 'O0004', 'Total', '', '125'] },
      example: { sheet: ST, f: '=COUNTA(A2:A121)' },
      traps: ['COUNT only counts numbers. COUNTA counts text too.', 'A cell holding a single space looks empty but is counted.'],
      drills: [
        D(ST, [], [], [P('How many orders are listed in A2:A121?', '=COUNTA(A2:A121)', ['COUNTA'], 'Order IDs are text, so COUNT would give 0.')], 'COUNTA counts text; COUNT would not.'),
        D(RN, [], [], [P('How many cells in A1:A10 are not empty?', '=COUNTA(A1:A10)', ['COUNTA'], 'Row 4 is blank.')], 'Text, numbers and formulas all count; the blank row does not.')
      ]
    },
    {
      id: 'countif', act: 'V', fn: 'COUNTIF', title: 'Count with one condition', line: 'Counts the cells in a range that meet one condition.',
      syntax: 'COUNTIF(range, criteria)', args: [['range', 'Where to look.'], ['criteria', 'The condition: "North", 5, ">50000", "*NOR*" or ">"&K2.']],
      demo: { kind: 'filter', head: salesHead, rows: salesRows, tests: [{ col: 1, op: '=', v: 'North' }], agg: 'count' },
      example: { sheet: ST, f: '=COUNTIF(C2:C121,"North")' },
      traps: ['Comparisons go in quotes: ">50000". To use a cell: ">"&K2.', '* matches any text, ? matches one character: "*NOR*" means contains NOR.', 'Upper/lower case does not matter.'],
      drills: [
        D(CM, [], [['City', 'Delhi', ['Chennai', 'Mumbai']]], [P('Number of customers in [City].', '=COUNTIF(C2:C61,{City})', ['COUNTIF'], 'City is column C.')], 'Criteria from a cell, no quotes needed.'),
        D(ST, [], [], [P('Number of orders with a Rating of 4 or more (column N).', '=COUNTIF(N2:N121,">=4")', ['COUNTIF'], '"At least" is >=.')], 'The operator and number together go inside quotes.'),
        D(ST, [], [], [P('Number of Invoice Codes (column T) that contain NOR anywhere.', '=COUNTIF(T2:T121,"*NOR*")', ['COUNTIF'], 'Wildcards: * on both sides.')], '"*NOR*" means any text, then NOR, then any text.')
      ]
    },
    {
      id: 'sumif', act: 'V', fn: 'SUMIF', title: 'Add with one condition', line: 'Adds the numbers in one column for the rows where another column meets a condition.',
      syntax: 'SUMIF(range, criteria, [sum_range])', args: [['range', 'The cells to test.'], ['criteria', 'The condition.'], ['sum_range', 'The numbers to add. Leave it out to add the tested cells themselves.']],
      demo: { kind: 'filter', head: salesHead, rows: salesRows, tests: [{ col: 2, op: '=', v: 'Retail' }], agg: 'sum', valCol: 3 },
      example: { sheet: ST, f: '=SUMIF(P2:P121,"Retail",K2:K121)' },
      traps: ['The order is range, criteria, sum_range: the numbers come LAST in SUMIF but FIRST in SUMIFS.', 'range and sum_range must start on the same row.'],
      drills: [
        D(ST, [], [['Channel', 'Online', ['Retail', 'Partner']]], [P('Total Quantity (column H) sold through [Channel].', '=SUMIF(P2:P121,{Channel},H2:H121)', ['SUMIF'], 'Test P, add H.')], 'Any numeric column can be the sum range.'),
        D(SS, [], [], [P('Total Sales of stores whose Sales are above 80000.', '=SUMIF(C2:C25,">80000")', ['SUMIF'], 'When you test and add the same column, skip sum_range.')], 'With no sum_range, SUMIF adds the cells it tested.')
      ]
    },
    {
      id: 'averageif', act: 'V', fn: 'AVERAGEIF', title: 'Average with one condition', line: 'Averages the numbers for the rows that meet one condition.',
      syntax: 'AVERAGEIF(range, criteria, [average_range])', args: [['range', 'The cells to test.'], ['criteria', 'The condition.'], ['average_range', 'The numbers to average.']],
      demo: { kind: 'filter', head: salesHead, rows: salesRows, tests: [{ col: 1, op: '=', v: 'North' }], agg: 'avg', valCol: 3 },
      example: { sheet: ST, f: '=AVERAGEIF(C2:C121,"North",K2:K121)' },
      traps: ['No matching rows gives #DIV/0!. Check the spelling of your criteria.', 'Same order as SUMIF.'],
      drills: [
        D(ST, [], [['Status', 'Delayed', ['On Time']]], [P('Average Rating (column N) of orders whose Status is [Status].', '=AVERAGEIF(Q2:Q121,{Status},N2:N121)', ['AVERAGEIF'], 'Status is Q.')], 'Test Q, average N.'),
        D(CP, [], [['Channel', 'Partner', ['Online', 'Retail']]], [P('Average Conversions for [Channel] campaigns.', '=AVERAGEIF(B2:B49,{Channel},E2:E49)', ['AVERAGEIF'], 'Channel B, Conversions E.')], 'Same pattern on another sheet.')
      ]
    },
    {
      id: 'countifs', act: 'V', fn: 'COUNTIFS', title: 'Count with several conditions', line: 'Counts rows where every condition is true. Each condition is a (range, criteria) pair.',
      syntax: 'COUNTIFS(range1, criteria1, [range2, criteria2], …)', args: [['range1, criteria1', 'First test.'], ['range2, criteria2 …', 'More tests. Every range must be the same size.']],
      demo: { kind: 'filter', head: salesHead, rows: salesRows, tests: [{ col: 1, op: '=', v: 'North' }, { col: 3, op: '>', v: 40000 }], agg: 'count' },
      example: { sheet: ST, f: '=COUNTIFS(C2:C121,"North",K2:K121,">40000")' },
      traps: ['All conditions must hold at once (AND). For OR, add two COUNTIFS together.', 'Ranges of different sizes give #VALUE!.'],
      drills: [
        D(ST, [], [['Region', 'North', ['West', 'South']], ['Month', 'Feb', ['Jan', 'May']]], [P('Number of [Region] orders in [Month].', '=COUNTIFS(C2:C121,{Region},B2:B121,{Month})', ['COUNTIFS'], 'Two pairs: Region C, Month B.')], 'Both conditions are checked on the same row.'),
        D(EM, [], [['Department', 'HR', ['Finance', 'Sales']], ['Min experience', 5, [3, 8]]], [P('Number of [Department] employees with at least [Min experience] years.', '=COUNTIFS(C2:C31,{Department},G2:G31,">="&{Min experience})', ['COUNTIFS'], '">="&cell.')], 'At least means >=.')
      ]
    },
    {
      id: 'sumifs', act: 'V', fn: 'SUMIFS', title: 'Add with several conditions', line: 'Adds a column for the rows where every condition is true. The sum range comes FIRST.',
      syntax: 'SUMIFS(sum_range, criteria_range1, criteria1, [criteria_range2, criteria2], …)', args: [['sum_range', 'The numbers to add. First!'], ['criteria_range1, criteria1', 'First test.'], ['…', 'More tests.']],
      demo: { kind: 'filter', head: salesHead, rows: salesRows, tests: [{ col: 1, op: '=', v: 'West' }, { col: 2, op: '=', v: 'Retail' }], agg: 'sum', valCol: 3 },
      example: { sheet: ST, f: '=SUMIFS(K2:K121,C2:C121,"West",P2:P121,"Retail")' },
      traps: ['Sum range first (unlike SUMIF).', 'A range between two numbers needs the same column twice: K,">=20000",K,"<=50000".', 'Only real ranges are allowed, not calculated arrays.'],
      drills: [
        D(ST, [], [['Tier', 'Premium', ['Basic', 'Standard']], ['Region', 'West', ['North', 'East']]], [P('Total Revenue from [Tier] customers in [Region].', '=SUMIFS(K2:K121,R2:R121,{Tier},C2:C121,{Region})', ['SUMIFS'], 'Tier R, Region C.')], 'Sum range first, then the two pairs.'),
        D(ST, [], [], [P('Total Revenue of orders worth between 20000 and 50000 (inclusive).', '=SUMIFS(K2:K121,K2:K121,">=20000",K2:K121,"<=50000")', ['SUMIFS'], 'Use column K three times.')], 'Two conditions on the same column make a band.')
      ]
    },
    {
      id: 'averageifs', act: 'V', fn: 'AVERAGEIFS', title: 'Average with several conditions', line: 'Averages a column for the rows where every condition is true. Same layout as SUMIFS.',
      syntax: 'AVERAGEIFS(average_range, criteria_range1, criteria1, …)', args: [['average_range', 'The numbers to average. First!'], ['criteria_range1, criteria1', 'First test.'], ['…', 'More tests.']],
      demo: { kind: 'filter', head: salesHead, rows: salesRows, tests: [{ col: 1, op: '=', v: 'North' }, { col: 2, op: '=', v: 'Retail' }], agg: 'avg', valCol: 3 },
      example: { sheet: DL, f: '=AVERAGEIFS(E2:E121,B2:B121,"Courier B",C2:C121,"Mumbai")' },
      traps: ['#DIV/0! means no row passed every test.'],
      drills: [
        D(DL, [], [['Courier', 'Courier B', ['Courier A']], ['City', 'Mumbai', ['Chennai']]], [P('Average Delay Days for [Courier] in [City].', '=AVERAGEIFS(E2:E121,B2:B121,{Courier},C2:C121,{City})', ['AVERAGEIFS'], 'Delay Days is E.')], 'Average range first.'),
        D(CM, [], [['Tier', 'Basic', ['Premium', 'Standard']], ['City', 'Chennai', ['Delhi', 'Mumbai']]], [P('Average Age of [Tier] customers in [City].', '=AVERAGEIFS(E2:E61,D2:D61,{Tier},C2:C61,{City})', ['AVERAGEIFS'], 'Age E, Tier D, City C.')], 'Two text criteria.')
      ]
    },
    {
      id: 'unique', act: 'V', fn: 'UNIQUE', title: 'Remove duplicates', line: 'Returns each different value once, in order of first appearance.',
      syntax: 'UNIQUE(array, [by_col], [exactly_once])', args: [['array', 'The list to de-duplicate.'], ['by_col', 'TRUE to compare columns instead of rows. Usually left out.'], ['exactly_once', 'TRUE to keep only values that appear once.']],
      demo: { kind: 'unique', list: ['West', 'East', 'South', 'North', 'West', 'East', 'North', 'South'] },
      example: { sheet: ST, f: '=UNIQUE(C2:C121)' },
      traps: ['It spills, so leave room below.', 'Pair it with COUNTA to count distinct values.'],
      drills: [
        D(ST, [], [], [P('Spill the list of distinct Salespersons (column S) from [a].', '=UNIQUE(S2:S121)', ['UNIQUE'], 'One argument.', { kind: 'block', h: 8, w: 1, head: 'Salesperson' })], 'Eight people, each listed once.'),
        D(CM, [], [], [P('How many different cities are there in C2:C61?', '=COUNTA(UNIQUE(C2:C61))', ['UNIQUE', 'COUNTA'], 'Count the unique list.')], 'UNIQUE then COUNTA counts distinct values.')
      ]
    },
    /* ---------------- ACT VI ---------------- */
    {
      id: 'sumproduct', act: 'VI', fn: 'SUMPRODUCT', title: 'Multiply pairs, then add', line: 'Multiplies matching items of equal-sized ranges row by row, then adds all the products.',
      syntax: 'SUMPRODUCT(array1, [array2], …)', args: [['array1, array2, …', 'Ranges or calculated arrays, all the same size.']],
      demo: { kind: 'pairs', la: 'Quantity', lb: 'Unit Price', a: [26, 25, 28, 8, 3], b: [4670, 1267, 2121, 3992, 4866] },
      example: { sheet: ST, f: '=SUMPRODUCT(H2:H121,I2:I121)' },
      traps: ['All arrays must be the same size or you get #VALUE!.', 'Conditions work as arrays of TRUE/FALSE. Multiply them to turn them into 1/0: SUMPRODUCT((C2:C121="North")*K2:K121).', 'Weighted average = SUMPRODUCT(values, weights)/SUM(weights).'],
      drills: [
        D(ST, [], [], [P('Total discount given in rupees: Quantity × Unit Price × Discount, summed.', '=SUMPRODUCT(H2:H121,I2:I121,J2:J121)', ['SUMPRODUCT'], 'Three arrays.')], 'SUMPRODUCT takes as many arrays as you like.'),
        D(ST, [], [['Region', 'North', ['West', 'South']]], [P('Revenue of [Region] using SUMPRODUCT with a condition instead of SUMIF.', '=SUMPRODUCT((C2:C121={Region})*K2:K121)', ['SUMPRODUCT'], '(C2:C121=X2) gives TRUE/FALSE; multiplying makes it 1/0.')], 'This trick handles conditions SUMIFS cannot, like conditions on calculated values.')
      ]
    },
    {
      id: 'percentrank', act: 'VI', fn: 'PERCENTRANK.INC', title: 'Where does it stand?', line: 'Returns the relative standing of a value in a list, from 0 (lowest) to 1 (highest).',
      syntax: 'PERCENTRANK.INC(array, x, [significance])', args: [['array', 'All the values to compare against.'], ['x', 'The value whose rank you want. Must be within the list\'s min and max.'], ['significance', 'Digits to keep, default 3. Excel cuts off (does not round).']],
      demo: { kind: 'line', vals: [42900, 51600, 54500, 63200, 66100, 74800, 86400, 98000], x: 66100 },
      example: { sheet: SS, f: '=PERCENTRANK.INC(C2:C25,C11)' },
      traps: ['The answer is a decimal: 0.8 means 80th percentile.', 'For values not in the list, Excel interpolates between neighbours.', 'For a whole column of ranks, lock the array: PERCENTRANK.INC($C$2:$C$25,C2) and fill down.', 'x outside the list\'s range gives #N/A.'],
      drills: [
        D(SS, [], [], [P('Percentile rank of the Sales in C11 (store ST010) among all store Sales.', '=PERCENTRANK.INC(C2:C25,C11)', ['PERCENTRANK.INC'], 'array first, then the value.')], 'The smallest value scores 0, the largest 1.'),
        D(RS, [], [['Score', 60, [35, 88]]], [P('Percentile rank of the score in [Score] among B2:B101.', '=PERCENTRANK.INC(B2:B101,{Score})', ['PERCENTRANK.INC'], 'Point at the input cell.')], 'If 60 is not in the list, Excel interpolates.'),
        D(SS, [], [], [P('In [a:], the percentile rank of every store\'s Sales.', '=PERCENTRANK.INC($C$2:$C$25,C2)', ['PERCENTRANK.INC'], '$ on the array, relative on x, then fill down.', col(24, 'Rank'))], 'This is the pattern in Q60, Q73, Q85 and Q89.')
      ]
    },
    {
      id: 'if', act: 'VI', fn: 'IF', title: 'Make a decision', line: 'Tests a condition and returns one value if it is TRUE and another if it is FALSE.',
      syntax: 'IF(logical_test, value_if_true, [value_if_false])', args: [['logical_test', 'Something that is TRUE or FALSE, like K2>50000.'], ['value_if_true', 'Result when the test is TRUE.'], ['value_if_false', 'Result when it is FALSE.']],
      demo: { kind: 'fork', label: 'Revenue', value: 115349, test: '>50000', t: 'High', f: 'Normal' },
      example: { sheet: ST, f: '=IF(K2>50000,"High","Normal")' },
      traps: ['Text results need quotes; number results do not.', 'Nested IFs are read top to bottom: put the strictest test first.', 'IFERROR(formula, alternative) is IF for errors.'],
      drills: [
        D(ST, [], [['Threshold', 50000, [30000, 80000]]], [P('In [a:], show High if the order\'s Revenue is above [Threshold], otherwise Normal.', '=IF(K2:K121>{Threshold},"High","Normal")', ['IF'], 'The threshold is an input cell; lock it with $ if you fill down.', col(120, 'Size'))], 'IF works on a whole column at once and spills.'),
        D(EM, [], [], [P('In [a:], a bonus of 10% of Salary if Performance Score is at least 90, otherwise 0.', '=IF(E2:E31>=90,D2:D31*0.1,0)', ['IF'], 'value_if_true can be a calculation.', col(30, 'Bonus'))], 'Results can be numbers or calculations, not just text.')
      ]
    },
    /* ---------------- ACT VII: COMBOS ---------------- */
    {
      id: 'nest', act: 'VII', fn: 'Nesting', title: 'Read and write inside-out', combo: true,
      line: 'An integrated question is several small steps. Write each step, then wrap one around the next.',
      body: [
        ['How Excel reads it', 'Excel evaluates the innermost brackets first. In XLOOKUP(LEFT(TRIM(E2),3), …), TRIM runs, then LEFT on its result, then XLOOKUP on that.'],
        ['How to write it', 'Build it in separate cells first (clean in one cell, extract in the next, look up in a third). When each works, replace the cell reference with the formula from that cell. This is exactly how the integrated questions are split into parts here.'],
        ['Check with steps', 'Press "Show steps" on any formula to watch Excel evaluate it inside-out, just like Formulas → Evaluate Formula in Excel.']
      ],
      demo: { kind: 'eval', sheet: MI, f: "=XLOOKUP(UPPER(LEFT(TRIM(B2),3)),'Region Codes'!A2:A5,'Region Codes'!B2:B5)" },
      traps: ['Count your brackets: each function opens one and closes one.', 'Clean (TRIM) before you cut (LEFT/RIGHT) and before you look up.'],
      drills: [
        D(MI, [RC], [], [P('In [a:], the Manager for each Raw Code: clean it, take its first 3 letters in capitals, and look them up in Region Codes.', "=XLOOKUP(UPPER(LEFT(TRIM(B2:B9),3)),'Region Codes'!A2:A5,'Region Codes'!B2:B5)", ['XLOOKUP', 'LEFT', 'TRIM'], 'TRIM → LEFT(…,3) → (UPPER is optional, lookups ignore case) → XLOOKUP.', col(8, 'Manager'))], 'Four functions, one formula, read inside-out.')
      ]
    },
    {
      id: 'crit', act: 'VII', fn: 'Criteria from cells', title: 'Conditions that update themselves', combo: true,
      line: 'Every condition in COUNTIF/SUMIFS is text. Build that text from input cells with &, and the formula becomes dynamic.',
      body: [
        ['Equal to a cell', 'Just point at it: COUNTIF(C2:C121, X2).'],
        ['Comparisons', 'Join the operator to the cell: ">"&X2, "<="&X3, "<>"&X4 (not equal).'],
        ['Contains', '"*"&X2&"*" matches any text containing what is in X2.'],
        ['Why it matters', 'The rubric marks down hard-coding. A formula built on input cells keeps working when someone changes the inputs, and this trainer tests that automatically.']
      ],
      demo: { kind: 'eval', sheet: ST, f: '=COUNTIFS(C2:C121,"<>"&"North",K2:K121,">="&50000)' },
      traps: ['">X2" (with X2 inside the quotes) compares against the text X2, not the cell. The cell goes outside: ">"&X2.'],
      drills: [
        D(ST, [], [['Exclude region', 'North', ['West', 'East']], ['Min revenue', 50000, [20000, 90000]]], [P('Number of orders NOT in [Exclude region] with Revenue of at least [Min revenue].', '=COUNTIFS(C2:C121,"<>"&{Exclude region},K2:K121,">="&{Min revenue})', ['COUNTIFS'], '"<>"&cell and ">="&cell.')], 'Both conditions read from cells.'),
        D(ST, [], [['Contains', 'SOU', ['WES', 'EAS']]], [P('Total Revenue of orders whose Invoice Code contains the text in [Contains].', '=SUMIF(T2:T121,"*"&{Contains}&"*",K2:K121)', ['SUMIF'], 'Wildcards on both sides of the cell.')], 'Wildcards can wrap a cell reference too.')
      ]
    },
    {
      id: 'lookcalc', act: 'VII', fn: 'Lookup, then calculate', title: 'Use what you found', combo: true,
      line: 'A lookup result is just a number. Multiply it, add to it, or feed a whole column of them into SUMPRODUCT.',
      body: [
        ['One value', '=XLOOKUP(K2,A2:A31,D2:D31)*K3 gives price × quantity.'],
        ['Many values', 'XLOOKUP(E2:E121, ids, prices) returns one price per order. SUMPRODUCT(H2:H121, that) multiplies by quantities and adds, all in one formula.'],
        ['Conditions too', 'SUMPRODUCT((C2:C121="North")*H2:H121*XLOOKUP(…)) restricts it to one region.']
      ],
      demo: { kind: 'eval', sheet: ST, f: "=SUMPRODUCT(H2:H6,XLOOKUP(E2:E6,'Product Master'!A2:A31,'Product Master'!D2:D31))" },
      traps: ['The lookup array and return array must be the same height, or XLOOKUP returns #VALUE!.'],
      drills: [
        D(ST, [PM], [['Region', 'North', ['South', 'East']]], [P('Revenue of [Region] orders at Product Master list price: Quantity × list price, only for that region, in one formula.', "=SUMPRODUCT((C2:C121={Region})*H2:H121*XLOOKUP(E2:E121,'Product Master'!A2:A31,'Product Master'!D2:D31))", ['SUMPRODUCT', 'XLOOKUP'], 'condition × quantity × looked-up price, inside SUMPRODUCT.')], 'This is Q54 and Q74 squeezed into one cell with a condition.')
      ]
    },
    {
      id: 'helper', act: 'VII', fn: 'Helper columns', title: 'When a formula needs a range', combo: true,
      line: 'SUMIF/COUNTIF/…IFS only accept real cell ranges. If your criteria column needs calculating first, put it in a helper column.',
      body: [
        ['The rule', 'COUNTIF(LEFT(E2:E121,3),"P01") is rejected. Put =LEFT(E2:E121,3) in Z2 (it spills), then COUNTIF(Z2:Z121,"P01").'],
        ['Spill references', 'Z2# means "everything that spilled from Z2". It grows automatically if the data grows.'],
        ['The alternative', 'SUMPRODUCT accepts calculated arrays: SUMPRODUCT((LEFT(E2:E121,3)="P01")*K2:K121). Use it when a helper column is not allowed.']
      ],
      demo: { kind: 'eval', sheet: ST, f: '=SUMPRODUCT((LEFT(E2:E7,3)="P00")*K2:K7)' },
      traps: ['Helper columns must cover exactly the same rows as the data they sit beside.'],
      drills: [
        D(ST, [], [['Key', 'West-Jan', ['East-Feb', 'North-Jun']]], [
          P('In [a:], a key joining Region and Month like West-Jan for every order.', '=C2:C121&"-"&B2:B121', [], 'Region & "-" & Month.', col(120, 'Key')),
          P('Number of orders whose key equals [Key].', '=COUNTIF({a:},{Key})', ['COUNTIF'], 'COUNTIF on your helper column.')
        ], 'A joined helper key turns a two-condition count into a one-condition COUNTIF.')
      ]
    },
    {
      id: 'rankcount', act: 'VII', fn: 'Rank, then count', title: 'Top 20%, bottom 10%', combo: true,
      line: 'Percentile ranks turn "top 20%" into a simple threshold: rank ≥ 0.8. Rank in a helper column, then COUNTIF.',
      body: [
        ['Step 1', 'Helper column: =PERCENTRANK.INC($D$2:$D$31,D2), filled down.'],
        ['Step 2', 'Top 20%: COUNTIF(helper,">=0.8"). Bottom 10%: COUNTIF(helper,"<=0.1").'],
        ['Look it up', 'XLOOKUP(id, ids, helper) gives one person\'s percentile.']
      ],
      demo: { kind: 'line', vals: [32000, 38000, 44000, 50000, 56000, 62000, 68000, 74000, 80000, 90000], x: 74000 },
      traps: ['Forgetting $ on the array makes each row compare against a different list.'],
      drills: [
        D(EM, [], [['Top share', 0.75, [0.9, 0.5]]], [
          P('In [a:], each employee\'s percentile rank on Salary.', '=PERCENTRANK.INC($D$2:$D$31,D2)', ['PERCENTRANK.INC'], '$ on the array.', col(30, 'Rank')),
          P('Number of employees with a rank of at least [Top share].', '=COUNTIF({a:},">="&{Top share})', ['COUNTIF'], '">="&cell on your helper.')
        ], 'Rank first, count second.')
      ]
    },
    {
      id: 'dyncol', act: 'VII', fn: 'Pick a column by name', title: 'Dynamic columns', combo: true,
      line: 'Let the user type a heading and have the formula find that column. Three tools do it: INDEX with 0, XLOOKUP on the header row, CHOOSECOLS with MATCH.',
      body: [
        ['INDEX', 'INDEX(A2:H31,0,MATCH(K2,A1:H1,0)) returns the whole column whose heading is in K2.'],
        ['XLOOKUP', 'XLOOKUP(K2,A1:H1,A2:H31) also returns that column: it searches the header row and returns the matching column.'],
        ['CHOOSECOLS', 'CHOOSECOLS(A2:H31,MATCH(K2,A1:H1,0)) does the same. Feed the result to AVERAGE, PERCENTRANK.INC, SUM…']
      ],
      demo: { kind: 'eval', sheet: EM, f: '=AVERAGE(INDEX(A2:H6,0,MATCH("Salary",A1:H1,0)))' },
      traps: ['Row number 0 in INDEX means "every row". Leaving it blank is not the same.'],
      drills: [
        D(EM, [], [['Metric', 'Salary', ['Experience', 'Performance Score']]], [P('Average of the column named in [Metric].', '=AVERAGE(INDEX(A2:H31,0,MATCH({Metric},A1:H1,0)))', ['INDEX', 'MATCH'], 'INDEX with row 0 picks the column.')], 'Change the metric and the formula moves to a different column.')
      ]
    },
    {
      id: 'condsum', act: 'VII', fn: 'SUMPRODUCT conditions', title: 'Count and sum with logic arrays', combo: true,
      line: 'Each condition becomes a column of TRUE/FALSE. Multiplying conditions is AND; adding them is OR.',
      body: [
        ['AND', 'SUMPRODUCT((C2:C121="North")*(H2:H121>20)) counts North orders with quantity over 20.'],
        ['Sum with AND', 'SUMPRODUCT((C2:C121="North")*(H2:H121>20)*K2:K121) adds their revenue.'],
        ['OR', 'SUMPRODUCT(((C2:C121="North")+(C2:C121="West")>0)*K2:K121).']
      ],
      demo: { kind: 'eval', sheet: ST, f: '=SUMPRODUCT((C2:C9="North")*(H2:H9>5))' },
      traps: ['Wrap each condition in its own brackets.'],
      drills: [
        D(ST, [], [['Region', 'North', ['East', 'West']], ['Min qty', 20, [10, 25]]], [P('Number of [Region] orders with Quantity above [Min qty], using SUMPRODUCT.', '=SUMPRODUCT((C2:C121={Region})*(H2:H121>{Min qty}))', ['SUMPRODUCT'], 'Two bracketed conditions multiplied.')], 'TRUE×TRUE = 1, anything with FALSE = 0, so the sum is a count.')
      ]
    },
    {
      id: 'errors', act: 'VII', fn: 'Error-proofing', title: 'Handle missing values', combo: true,
      line: 'Know what each error means and catch the ones you expect.',
      body: [
        ['#N/A', 'A lookup found nothing. Check spelling, spaces, exact match, text vs number.'],
        ['#VALUE!', 'Wrong type or different-sized ranges.'],
        ['#REF!', 'Column or row number outside the range.'],
        ['#DIV/0!', 'Dividing by zero, or AVERAGEIF with no matches.'],
        ['#NAME?', 'Misspelt function, or text without quotes.'],
        ['#SPILL!', 'Cells in the way of a spilled result.'],
        ['Catching', 'IFERROR(VLOOKUP(…),"Unknown") or XLOOKUP\'s if_not_found argument.']
      ],
      demo: { kind: 'eval', sheet: CM, f: '=IFERROR(VLOOKUP("C075",A2:D61,4,FALSE),"Unknown")' },
      traps: ['Do not hide errors you do not understand. IFERROR around a wrong formula just hides the bug.'],
      drills: [
        D(CM, [], [['Customer ID', 'C075', ['C014', 'C200']]], [P('Tier of [Customer ID] with VLOOKUP, showing Unknown if it is missing.', '=IFERROR(VLOOKUP({Customer ID},A2:D61,4,FALSE),"Unknown")', ['IFERROR', 'VLOOKUP'], 'Wrap the VLOOKUP in IFERROR.')], 'IFERROR returns its second argument whenever the first is an error.')
      ]
    }
  ];
  return { ACTS, L };
})();
if (typeof module !== 'undefined') module.exports = LESSONS;
