/* Lectures (narrated scenes), quick-check quizzes (MCQ + TITA), "when to use" lines, extra flashcards. */
var CONTENT = (function () {
  const ST = 'Sales Transactions', PM = 'Product Master', EM = 'Employee Master', CM = 'Customer Master', MM = 'Monthly Matrix',
    DL = 'Delivery Log', SS = 'Store Sales', FM = 'Financial Matrix', QM = 'Quarterly Margins', MI = 'Messy Imports', BL = 'Blank', TR = 'Tier Rates', RS = 'Random Scores', CP = 'Campaigns';
  // lecture scene helpers
  const ti = (h, s, say) => ({ v: 'title', h, s, say });
  const ic = (icon, h, say) => ({ v: 'icon', icon, h, say });
  const fo = (f, marks, say) => ({ v: 'formula', f, marks, say });
  const de = (say) => ({ v: 'demo', say });
  const pt = (h, pts, say) => ({ v: 'points', h, pts, say });
  const cp = (bad, good, say, bl, gl) => ({ v: 'compare', bad, good, bl: bl || 'Breaks', gl: gl || 'Works', say });
  const ev = (f, sheet, say) => ({ v: 'eval', f, sheet, say });

  const WHEN = {
    cells: 'Every single formula you write.', ops: 'Margins, ratios, labels, and every condition later on.', dollar: 'Any formula you will fill down: lock totals, tables, inputs.', spill: 'Whole-column answers in one formula, and anything that reads another sheet.',
    trim: 'Data pasted from a website or another system, before you look it up.', len: 'Checking codes have the right length; checking that cleaning worked.', left: 'Prefixes: category codes, region codes, the first letter.', right: 'Suffixes: invoice numbers, batch codes, last digits.',
    upper: 'Making codes look consistent: nor-c014 → NOR-C014.', lower: 'Emails and anything that should be consistently small.', concat: 'Labels and keys built from several columns.', textsplit: 'One cell holding several values separated by commas or spaces.',
    randbetween: 'Simulated data: scores, sales, attendance for practice.', sequence: 'IDs, month numbers, serials, a column of 1s for SUMPRODUCT.',
    vlookup: 'Fetch a value by ID when the ID is the FIRST column of the table.', xlookup: 'Fetch a value by anything, in any direction, with a friendly not-found message.', match: 'You need the position of something, usually to feed INDEX.', index: 'You know the row and column numbers and want the value there.',
    indexmatch: 'Two-way lookups: a row label and a column label.', choosecols: 'Pull out a few columns of a big table, in your own order.', columns: 'Counting how wide a range or result is.',
    counta: 'How many entries a list has.', countif: 'How many rows meet one condition.', sumif: 'Total of rows meeting one condition.', averageif: 'Average of rows meeting one condition.',
    countifs: 'How many rows meet several conditions at once.', sumifs: 'Total of rows meeting several conditions.', averageifs: 'Average of rows meeting several conditions.', unique: 'A clean list of the distinct values.',
    sumproduct: 'Quantity × price totals, weighted averages, conditional maths on arrays.', percentrank: 'Where a value stands in a list, from 0 to 1. Top 20% questions.', if: 'Any either-or decision: grade, flag, bonus.',
    nest: 'Every integrated question.', crit: 'Thresholds and filters that live in input cells.', lookcalc: 'Revenue from looked-up prices; values that need a lookup and a calculation.', helper: 'When an IFS function needs a column that does not exist yet.',
    rankcount: '"Count the top 20%" style questions.', dyncol: 'Reports where the user picks the metric by name.', condsum: 'Conditions SUMIFS cannot express.', errors: 'Lookups that might fail; tidy outputs.'
  };

  const LEC = {
    cells: [
      ti('The Grid', 'Act one, lesson one', 'Welcome to Absolute. Before any function, let us understand the stage everything happens on: the grid.'),
      ic('grid', 'Every cell has an address', 'A spreadsheet is a grid. Columns are letters, rows are numbers. So the cell in column K, row two, is simply called K2. That name is its address.'),
      de('Watch. Here is K2. Drag from K2 down to K6, and you have a range, written K2 colon K6. A range is just a block of cells, from the first corner to the last.'),
      cp('=115349-82565.6', '=K2-L2', 'The golden rule. Never type the numbers you see. Point at the cells that hold them. When the data changes, a formula built on addresses changes with it.', 'Typed numbers', 'Addresses'),
      pt('Remember', ['Formulas start with =', 'K2 is column K, row 2', 'K2:K121 is a range', 'Functions eat ranges: =SUM(K2:K121)'], 'Every formula starts with an equals sign. Functions are named recipes that eat ranges, like SUM of K2 to K121. That is the grid. Let us use it.')
    ],
    ops: [
      ti('Operators & Text', 'The verbs of a formula', 'Operators are the verbs of a formula. They add, multiply, join and compare.'),
      fo('=(K2-L2)/K2', [['(K2-L2)', 'brackets first'], ['/K2', 'then divide']], 'Excel follows the usual order of maths. Brackets come first, so revenue minus cost, divided by revenue, gives you the margin. Leave out the brackets and you get a different answer.'),
      ic('glue', 'The ampersand glues text', 'The ampersand glues text together. West, ampersand, a dash in quotes, ampersand, January, becomes West dash Jan. Anything you type as text inside a formula needs double quotes.'),
      ic('scale', 'Comparisons answer yes or no', 'Comparisons like greater than, less than, or not equal to, always answer TRUE or FALSE. Is this order above fifty thousand? TRUE. These answers power every condition you will write later.'),
      pt('The text rules', ['Text in quotes: "North"', 'Numbers plain: 50000', 'No ₹, no commas', 'Percent as decimal: 10% = 0.1'], 'Four rules to tattoo on your brain. Text in quotes. Numbers plain. No rupee signs or commas. And percentages as decimals: ten percent is zero point one.')
    ],
    dollar: [
      ti('Fill Down & $', 'Copy without breaking', 'This is the lesson that separates people who use Excel from people who fight it.'),
      de('Write a formula once, in row two, then drag it down. Watch the K2: it becomes K3, K4, K5. References move with the row. That is called a relative reference.'),
      ic('lock', 'The dollar sign locks', 'But some things must not move: a total, a lookup table, an input cell. Put a dollar sign in front, and that part is frozen. Dollar K dollar 2 stays exactly where it is, in every row.'),
      cp('=K2/SUM(K2:K121)', '=K2/SUM($K$2:$K$121)', 'Here is the classic bug. Without dollar signs, the total range slides down with every row and the answers drift. Lock the total, leave the row free.', 'Total slides', 'Total locked'),
      pt('F4 cycles', ['K2 → $K$2', '$K$2 → K$2', 'K$2 → $K2', '$K2 → K2'], 'You never type the dollar signs by hand. Put the cursor on a reference and press F4. It cycles through all four kinds of locking. It works in this trainer too.')
    ],
    spill: [
      ti('Spills & Sheets', 'One formula, many answers', 'Modern Excel has a superpower. One formula can return a whole column of answers.'),
      de('Type a formula that works on a range instead of one cell, and the answers spill down and across into the empty cells around it. One formula. No dragging.'),
      ic('waterfall', '#SPILL! means blocked', 'A spill needs room. If anything is sitting in the cells it wants, you get the spill error. Clear the way and it flows again.'),
      fo("='Product Master'!D2", [["'Product Master'", 'sheet name, in single quotes'], ['!', 'then an exclamation mark'], ['D2', 'then the address']], 'To reach into another sheet, write its name, then an exclamation mark, then the address. If the name has spaces, wrap it in single quotes.'),
      pt('Remember', ['Ranges in, many answers out', '#SPILL! means cells are in the way', 'Z2# refers to the whole spill', "'Sheet Name'!A1 for other sheets"], 'Spills save time, the hash sign refers to a whole spill, and sheet names with spaces go in single quotes. That wraps act one.')
    ],
    trim: [
      ti('TRIM', 'Clean up spaces', 'Data copied from websites and other systems is full of invisible junk: extra spaces. TRIM is the cleaner.'),
      ic('broom', 'Sweep the spaces', 'TRIM removes every space at the start and the end, and squeezes runs of spaces between words down to just one.'),
      de('Watch it work on a messy name. The extra spaces turn red and disappear. The single space between the words survives.'),
      cp('=XLOOKUP(" C017 ",A2:A61,D2:D61)', '=XLOOKUP(TRIM(" C017 "),A2:A61,D2:D61)', 'Why it matters: a lookup for a code with a stray space finds nothing. Clean it first, and it matches.', '#N/A', 'Found'),
      pt('Remember', ['One argument: the text', 'Ends removed, gaps squeezed to one', 'Does not change capitals', 'Clean before LEFT, RIGHT, LEN, lookups'], 'One argument, and it does not touch capital letters. Clean first, then cut, count or look up.')
    ],
    len: [
      ti('LEN', 'Count characters', 'LEN answers one question: how long is this text?'),
      ic('ruler', 'A ruler for text', 'Give it text or a cell, and it counts every character. Letters, digits, symbols, and yes, spaces.'),
      de('Watch the counter tick. Eleven characters, because the space in the middle counts too.'),
      ev('=LEN(A2)-LEN(TRIM(A2))', MI, 'A neat trick. Length before cleaning, minus length after cleaning, tells you how many junk spaces TRIM removed.'),
      pt('Remember', ['Spaces count', 'Numbers count as digits', 'LEN(TRIM(x)) measures clean text', 'Great for checking code lengths'], 'Spaces count. Measure after cleaning. And use it to check that every code has the length it should.')
    ],
    left: [
      ti('LEFT', 'Take from the start', 'LEFT is a pair of scissors that cuts from the beginning of text.'),
      fo('=LEFT(text, num_chars)', [['text', 'what to cut'], ['num_chars', 'how many to keep']], 'Two arguments. The text, and how many characters to keep from the left. Leave out the second one and you get just the first character.'),
      de('Watch. From P017 dash B05, keep four characters. P017. The rest is dropped.'),
      ic('scissors', 'The result is text', 'The result is always text, even if it looks like a number. So zero zero one keeps its zeros, which matters when you look it up later.'),
      pt('Remember', ['LEFT(text, n)', 'n defaults to 1', 'Returns text', 'TRIM first if there are spaces'], 'Text, then how many. Result is text. And trim before you cut.')
    ],
    right: [
      ti('RIGHT', 'Take from the end', 'RIGHT is LEFT in a mirror. It keeps characters from the end of the text.'),
      de('Invoice INV dash WES dash zero zero zero one. Count four from the right, and you get zero zero zero one. Leading zeros survive, because the result is text.'),
      ic('tag', 'Suffixes and batch codes', 'Use it for invoice numbers, batch codes, the last digits of an ID. Anything that lives at the end.'),
      cp('=RIGHT("C017 ",3)', '=RIGHT(TRIM("C017 "),3)', 'Careful with trailing spaces. They are characters too, so RIGHT would happily return them. Trim first.', 'Gets "17 "', 'Gets "017"'),
      pt('Remember', ['RIGHT(text, n)', 'Counts from the end', 'Returns text', 'Combine with LEFT to reach the middle'], 'And a bonus: RIGHT of LEFT can pull a piece out of the middle, which question ninety two needs.')
    ],
    upper: [
      ti('UPPER', 'All capitals', 'UPPER makes every letter a capital. Digits and symbols stay as they are.'),
      de('Watch each letter flip. n o r dash c zero one four becomes NOR dash C014.'),
      ic('tag', 'For neat codes', 'Use it to make codes look consistent. Lookups in Excel ignore case anyway, so this is about tidy output.'),
      ev('=UPPER(TRIM(B2))', MI, 'Nest it with TRIM to clean and capitalise in one go. The inner function runs first.'),
      pt('Remember', ['UPPER(text)', 'Only letters change', 'Lookups ignore case', 'Nest with TRIM for clean codes'], 'One argument, only letters change, and pair it with TRIM.')
    ],
    lower: [
      ti('LOWER and PROPER', 'Small letters, proper names', 'LOWER makes every letter small. Its cousin PROPER capitalises the first letter of each word.'),
      de('Watch an email go fully lower case. That is how emails should be stored.'),
      cp('=LOWER("aarav VERMA")', '=PROPER("aarav VERMA")', 'For names, PROPER is the right tool. aarav VERMA becomes Aarav Verma.', 'aarav verma', 'Aarav Verma'),
      pt('Remember', ['LOWER for emails', 'PROPER for names', 'UPPER for codes', 'TRIM first, always'], 'Lower for emails, proper for names, upper for codes. And trim first.')
    ],
    concat: [
      ti('CONCAT', 'Join text together', 'CONCAT glues several pieces of text into one, in order.'),
      de('Three pieces. Riya, a space, Sharma. They slide together into one. Notice the space only exists because we gave it as its own piece.'),
      fo('=CONCAT(B2, " (", C2, ")")', [['B2', 'the name'], ['" ("', 'text in quotes'], ['C2', 'the department'], ['")"', 'closing bracket']], 'Mix cells and quoted text freely. Here, the name, then an opening bracket, the department, and a closing bracket.'),
      cp('=CONCAT(B2:B31)', '=CONCAT(B2," (",C2,")")', 'One trap. Give CONCAT a whole range and it joins all thirty names into one giant string. For one result per row, write it for row two and fill down.', 'One giant string', 'One per row'),
      pt('Remember', ['Spaces are not automatic', 'Text pieces need quotes', '& does the same job', 'CONCAT(range) joins everything'], 'Spaces are not automatic, text needs quotes, and the ampersand does the same job.')
    ],
    textsplit: [
      ti('TEXTSPLIT', 'Split one cell into many', 'Sometimes one cell holds several values glued by commas. TEXTSPLIT cuts them apart.'),
      fo('=TEXTSPLIT(text, col_delimiter)', [['text', 'what to cut'], ['col_delimiter', 'where to cut, in quotes']], 'Give it the text, and the separator in quotes. A comma, a space, a dash.'),
      de('It finds every comma, cuts there, and spills each piece into its own cell, side by side. The commas themselves disappear.'),
      pt('Remember', ['Separator in quotes', 'Spills to the right', 'Needs empty cells', 'Microsoft 365 only'], 'It spills to the right, so leave room. And it needs Microsoft three six five.')
    ],
    randbetween: [
      ti('RANDBETWEEN', 'Roll the dice', 'Many workbook questions start with: generate random data. This is the function.'),
      fo('=RANDBETWEEN(bottom, top)', [['bottom', 'smallest allowed'], ['top', 'largest allowed']], 'Two arguments: the smallest and the largest number allowed. Both ends can appear. You get whole numbers only.'),
      de('Each cell rolls its own number. And every time anything on the sheet changes, they all roll again.'),
      ic('dice', 'One formula per cell', 'To get fifty random scores, write the formula once and fill it down fifty rows. Each copy rolls independently.'),
      pt('Remember', ['Whole numbers, both ends included', 'Re-rolls on every change', 'F9 forces a re-roll', 'Paste as values to freeze'], 'Both ends included. Re-rolls on every change. Paste as values to freeze.')
    ],
    sequence: [
      ti('SEQUENCE', 'Number lists on demand', 'Need IDs one thousand and one to eleven hundred? Do not type them. SEQUENCE them.'),
      fo('=SEQUENCE(rows, columns, start, step)', [['rows', 'how tall'], ['columns', 'how wide'], ['start', 'first number'], ['step', 'gap between numbers']], 'Four arguments: how many rows, how many columns, where to start, and how big each step is. Only rows is required.'),
      de('Watch it fill across the first row, then move down. One formula, twenty numbers.'),
      ic('stairs', 'Clever steps', 'A negative step counts down. A step of zero repeats the start, so SEQUENCE twenty, one, one, zero gives twenty ones. Question thirty uses exactly that.'),
      pt('Remember', ['SEQUENCE(12) is a column', 'SEQUENCE(1,12) is a row', 'Fills across, then down', 'Step 0 repeats a value'], 'One number alone gives a column. One comma twelve gives a row.')
    ],
    vlookup: [
      ti('VLOOKUP', 'Vertical lookup', 'VLOOKUP is the most famous function in Excel. Let us make it simple.'),
      ic('shelf', 'A librarian', 'Think of a librarian. You give a book code. They walk down the first shelf until they find it, then count a few books to the right and hand you that one.'),
      fo('=VLOOKUP(lookup_value, table_array, col_index_num, FALSE)', [['lookup_value', 'what to find'], ['table_array', 'the whole table'], ['col_index_num', 'which column to return'], ['FALSE', 'exact match']], 'What to find. The whole table, whose first column holds the codes. Which column number to return. And FALSE, for an exact match.'),
      de('Watch. Search the first column for P004. Found it. Count across: one, two, three, four. Return the price.'),
      cp('=VLOOKUP(K2,A2:H31,4)', '=VLOOKUP(K2,A2:H31,4,FALSE)', 'Never forget the FALSE. Without it, VLOOKUP guesses with an approximate match, and on unsorted data it silently returns the wrong row.', 'Approximate', 'Exact'),
      pt('Remember', ['Lookup column must be first', 'It only looks right', 'Count columns from the table', 'Always end with FALSE'], 'It only looks to the right, it counts from the table, not the sheet, and it always ends with FALSE.')
    ],
    xlookup: [
      ti('XLOOKUP', 'The modern lookup', 'XLOOKUP fixes everything annoying about VLOOKUP.'),
      fo('=XLOOKUP(lookup_value, lookup_array, return_array, if_not_found)', [['lookup_value', 'what to find'], ['lookup_array', 'column to search'], ['return_array', 'column to return'], ['if_not_found', 'message if missing']], 'What to find. Which column to search. Which column to return. And, optionally, what to show if it is not found.'),
      de('Search one column, return from another. Here the return column is to the left of the search column. VLOOKUP could never do that.'),
      ic('magnifier', 'No counting columns', 'You never count columns. You point at them. And it is exact by default, so no FALSE needed.'),
      pt('Superpowers', ['Looks left or right', 'if_not_found replaces #N/A', 'Wider return range = several answers', 'A column of lookups spills'], 'Give it a wider return range and it returns several values. Give it a whole column of lookups and it spills one answer per row.')
    ],
    match: [
      ti('MATCH', 'Where is it?', 'MATCH does not return a value. It returns a position.'),
      de('Walk along the months looking for April. One, two, three, four. The answer is four, not the word April.'),
      fo('=MATCH(lookup_value, lookup_array, 0)', [['lookup_value', 'what to find'], ['lookup_array', 'one row or column'], ['0', 'exact match']], 'What to find, one row or column to search, and a zero for exact match. Always type the zero.'),
      ic('pin', 'Positions are relative', 'The position counts from the start of your range. Search A1 to G1 instead of B1 to G1 and April becomes five.'),
      pt('Remember', ['Returns a position', 'Always end with 0', 'Counts inside your range', 'Usually feeds INDEX'], 'A position, a zero, counted inside your range. Its best friend is INDEX, next.')
    ],
    index: [
      ti('INDEX', 'The value at a position', 'INDEX is MATCH in reverse. You give it a position, it gives you the value.'),
      fo('=INDEX(array, row_num, column_num)', [['array', 'where to look'], ['row_num', 'how far down'], ['column_num', 'how far across']], 'A range, how many rows down, and how many columns across. Both counted inside the range.'),
      de('Row three, column two. Count down three, across two. The crossing is the answer.'),
      ic('crosshair', 'Zero means everything', 'A zero is special. Row zero means all rows, so INDEX of a table, zero, three, returns the entire third column. That trick powers dynamic reports.'),
      pt('Remember', ['Counts inside the range', 'One column? Skip column_num', '0 returns a whole row or column', 'Pairs with MATCH'], 'Count inside the range, zero means everything, and it pairs with MATCH.')
    ],
    indexmatch: [
      ti('INDEX + MATCH', 'The two-way lookup', 'Combine them, and you can look up anything by row label and column label.'),
      de('MATCH number one finds East going down. Row three. MATCH number two finds March going across. Column three. INDEX goes to the crossing.'),
      fo('=INDEX(B2:G5, MATCH(region, A2:A5, 0), MATCH(month, B1:G1, 0))', [['B2:G5', 'the numbers'], ['MATCH(region…)', 'row number'], ['MATCH(month…)', 'column number']], 'The numbers, a MATCH for the row, and a MATCH for the column. Point both MATCHes at input cells and nothing is hard coded.'),
      ic('grid', 'Line them up', 'The three ranges must line up. Data from B2. Row labels from A2, same height. Column labels from B1, same width.'),
      pt('Remember', ['Data, row MATCH, column MATCH', 'Ranges must line up', 'Both MATCHes end with 0', 'Questions 48, 49, 72, 81, 91'], 'This pattern appears in five workbook questions. Learn it once.')
    ],
    choosecols: [
      ti('CHOOSECOLS', 'Keep only some columns', 'Big table, but you only need two columns? CHOOSECOLS picks them.'),
      fo('=CHOOSECOLS(array, col_num1, col_num2)', [['array', 'the table'], ['col_num1', 'first column to keep'], ['col_num2', 'next one']], 'The table, then the column numbers you want, in the order you want them.'),
      de('Columns one and four light up, the rest fade, and a narrower table spills out.'),
      ic('cards', 'Count from the left edge', 'The numbers count from the left edge of the range you give it, not from column A. And negative numbers count from the right.'),
      pt('Remember', ['Numbers count inside the array', 'Order you list = order out', 'Result is an array, not a range', 'Spill it, then point at the cells'], 'One trap: its result is not a range, so SUMIFS will not accept it directly. Spill it first.')
    ],
    columns: [
      ti('COLUMNS', 'How wide is it?', 'The shortest lesson in the course. COLUMNS counts how many columns a range has.'),
      de('Each header ticks the counter. It never looks inside the cells, only at the width.'),
      pt('Remember', ['COLUMNS(range)', 'Counts width, not contents', 'ROWS counts height', 'Works on spilled results too'], 'Width, not contents. ROWS does the same for height. Use it on a spilled result to check its size.')
    ],
    counta: [
      ti('COUNTA', 'Count anything', 'COUNT counts only numbers. COUNTA counts anything that is not empty.'),
      de('Text counts. Numbers count. Empty cells are skipped.'),
      cp('=COUNT(A2:A121)', '=COUNTA(A2:A121)', 'Order IDs are text, so COUNT says zero. COUNTA says one hundred and twenty.', 'COUNT: 0', 'COUNTA: 120'),
      pt('Remember', ['COUNTA counts non-empty', 'COUNT counts numbers', 'A single space still counts', 'COUNTA(UNIQUE(…)) = distinct count'], 'And together with UNIQUE, it counts distinct values.')
    ],
    countif: [
      ti('COUNTIF', 'Count with one condition', 'How many orders came from the North? That is a COUNTIF.'),
      fo('=COUNTIF(range, criteria)', [['range', 'where to look'], ['criteria', 'the condition']], 'Where to look, and the condition. Nothing to add up, so just two arguments.'),
      de('Every row whose region is not North fades away. Count what is left.'),
      ic('funnel', 'Criteria are text', 'Conditions are written as text. Greater than fifty thousand goes in quotes. To use a cell, join the operator to it with an ampersand. A star matches any text, so star NOR star means contains NOR.'),
      pt('Remember', ['">50000" in quotes', '">"&K2 for a cell', '"*NOR*" means contains', 'Case does not matter'], 'Quotes around comparisons, ampersand for cells, stars for wildcards.')
    ],
    sumif: [
      ti('SUMIF', 'Add with one condition', 'Total sales for the North region? SUMIF.'),
      fo('=SUMIF(range, criteria, sum_range)', [['range', 'cells to test'], ['criteria', 'the condition'], ['sum_range', 'numbers to add']], 'The cells to test, the condition, and then, last, the numbers to add.'),
      de('Rows that fail the test fade. The revenue of the survivors flows into the total.'),
      ic('sigma', 'Numbers come last', 'In SUMIF, the numbers come last. Remember that, because in SUMIFS they move to the front.'),
      pt('Remember', ['Test, condition, then numbers', 'Skip sum_range to add the tested cells', 'Ranges must start on the same row', 'Criteria rules = COUNTIF'], 'Test, condition, numbers. Skip the third argument when you test and add the same column.')
    ],
    averageif: [
      ti('AVERAGEIF', 'Average with one condition', 'Same shape as SUMIF, but it averages.'),
      de('Filter to the North rows, add their revenue, divide by how many there are.'),
      ic('funnel', 'No match means #DIV/0!', 'If no row passes the test, there is nothing to average, and you get the divide by zero error. Usually that means a spelling mistake in the criteria.'),
      pt('Remember', ['Same order as SUMIF', 'Average range last', '#DIV/0! = no matches', 'Check total ÷ count = average'], 'Same order as SUMIF, and divide by zero means nothing matched.')
    ],
    countifs: [
      ti('COUNTIFS', 'Several conditions', 'COUNTIFS counts rows where every condition is true at the same time.'),
      fo('=COUNTIFS(range1, criteria1, range2, criteria2)', [['range1, criteria1', 'first test'], ['range2, criteria2', 'second test']], 'It takes pairs: a range and its condition, another range and its condition, as many as you need.'),
      de('First test: region is North. Then the second test: revenue above forty thousand. Only rows passing both survive.'),
      ic('funnel', 'AND, not OR', 'Every condition must hold together. For an either-or count, add two COUNTIFS together.'),
      pt('Remember', ['Pairs of range + criteria', 'All must be true (AND)', 'Same-size ranges', 'No sum range'], 'Pairs, all true, same size ranges.')
    ],
    sumifs: [
      ti('SUMIFS', 'Add with several conditions', 'The most used function in the workbook. Let us nail it.'),
      fo('=SUMIFS(sum_range, criteria_range1, criteria1, criteria_range2, criteria2)', [['sum_range', 'numbers to add, FIRST'], ['criteria_range1, criteria1', 'first test'], ['criteria_range2, criteria2', 'second test']], 'The numbers to add come first. Then pairs of range and condition.'),
      de('West, then Retail. Two filters, and the surviving revenue is added.'),
      cp('=SUMIFS(C2:C121,"North",K2:K121)', '=SUMIFS(K2:K121,C2:C121,"North")', 'The number one mistake: writing it in SUMIF order. In SUMIFS the sum range is first.', 'SUMIF order', 'SUMIFS order'),
      pt('Remember', ['Sum range FIRST', 'Then range/criteria pairs', 'Same column twice for a band', 'Real ranges only'], 'Sum range first. Use the same column twice for a between band. And only real ranges are allowed.')
    ],
    averageifs: [
      ti('AVERAGEIFS', 'Average with several conditions', 'Exactly SUMIFS, but averaging.'),
      de('North and Retail. Add the survivors, divide by how many.'),
      pt('Remember', ['Average range FIRST', 'Then range/criteria pairs', '#DIV/0! = nobody passed', 'Same shape as SUMIFS'], 'Average range first, then pairs. If you understand SUMIFS, you already understand this.')
    ],
    unique: [
      ti('UNIQUE', 'Remove duplicates', 'UNIQUE gives you each different value once.'),
      de('Read down the list. The first time a value appears, keep it. Every repeat is struck out.'),
      ev('=COUNTA(UNIQUE(C2:C61))', CM, 'Wrap it in COUNTA and you count how many distinct values there are. Four cities.'),
      pt('Remember', ['Order of first appearance', 'It spills', 'COUNTA(UNIQUE()) counts distinct', 'Third argument TRUE = appear once only'], 'It spills, keeps first-appearance order, and pairs with COUNTA.')
    ],
    sumproduct: [
      ti('SUMPRODUCT', 'Multiply pairs, then add', 'SUMPRODUCT is the quiet hero of the integrated questions.'),
      de('Quantity times price, row by row. Then add up all the products. One formula instead of a helper column and a SUM.'),
      ic('scale', 'Weighted averages', 'A weighted average is SUMPRODUCT of values and weights, divided by the SUM of the weights. Questions fifty five and fifty eight are exactly this.'),
      ev('=SUMPRODUCT((C2:C9="North")*K2:K9)', ST, 'Conditions become TRUE and FALSE. Multiply them and they become ones and zeros, so only North rows survive the sum.'),
      pt('Remember', ['Arrays must be the same size', 'Multiplies, then sums', 'Values × weights ÷ SUM(weights)', '(condition)*values for filters'], 'Same size arrays. Multiply then add. And conditions in brackets act as filters.')
    ],
    percentrank: [
      ti('PERCENTRANK.INC', 'Where does it stand?', 'Is a score of seventy good? Depends on everyone else. PERCENTRANK tells you where a value stands.'),
      fo('=PERCENTRANK.INC(array, x)', [['array', 'all the values'], ['x', 'the one you are ranking']], 'All the values first, then the one you are ranking.'),
      de('Line the values up. Count how many sit below yours. Divide by one less than the total. That fraction is the rank.'),
      ic('podium', 'Zero to one', 'The smallest value scores zero, the largest scores one. Point eight means you beat eighty percent. Excel cuts the answer to three decimals; it does not round.'),
      pt('Ranking a whole column', ['=PERCENTRANK.INC($C$2:$C$25,C2)', 'Lock the array', 'Leave x relative', 'Then COUNTIF(">=0.8") for top 20%'], 'To rank a whole column, lock the array with dollar signs and leave the value free. Then count the top twenty percent with COUNTIF.')
    ],
    if: [
      ti('IF', 'Make a decision', 'IF lets a cell decide.'),
      fo('=IF(logical_test, value_if_true, value_if_false)', [['logical_test', 'a yes/no question'], ['value_if_true', 'answer if yes'], ['value_if_false', 'answer if no']], 'A yes or no question, what to show if yes, and what to show if no.'),
      de('Revenue is one lakh fifteen thousand. Is it above fifty thousand? Yes. So the cell says High.'),
      ic('fork', 'Nested decisions', 'You can put an IF inside another IF for three outcomes. Check the strictest condition first, because Excel stops at the first TRUE.'),
      pt('Remember', ['Text results in quotes', 'Results can be calculations', 'Strictest test first', 'IFERROR is IF for errors'], 'Text in quotes, calculations allowed, strictest first.')
    ],
    nest: [
      ti('Nesting', 'Read and write inside-out', 'Integrated questions are not harder functions. They are simple functions stacked together.'),
      ic('chain', 'Inside-out', 'Excel always works from the innermost brackets outwards. In a formula like XLOOKUP of LEFT of TRIM, TRIM runs first, then LEFT, then XLOOKUP.'),
      ev("=XLOOKUP(LEFT(TRIM(B2),3),'Region Codes'!A2:A5,'Region Codes'!B2:B5)", MI, 'Watch each layer resolve. The messy code is trimmed, cut to three letters, and looked up.'),
      pt('How to build one', ['Step 1 in its own cell', 'Step 2 points at step 1', 'Test each step', 'Then paste the inner formula in'], 'To write one, build each step in its own cell first. When each works, swap the cell reference for the formula inside it. That is exactly how the parts of the workbook questions are laid out.')
    ],
    crit: [
      ti('Criteria from Cells', 'Conditions that update themselves', 'Examiners love one thing: formulas that keep working when the inputs change.'),
      cp('=COUNTIF(E2:E31,">80")', '=COUNTIF(E2:E31,">"&K2)', 'Hard coded: the eighty is buried in the formula. Dynamic: the threshold lives in K2 and the formula reads it. Change K2, the answer moves.', 'Hard-coded', 'Dynamic'),
      fo('">"&K2', [['">"', 'operator as text'], ['&', 'glue'], ['K2', 'the cell']], 'The operator stays in quotes, the cell stays outside, and the ampersand glues them.'),
      pt('Patterns', ['Equals: K2', 'Greater: ">"&K2', 'Not equal: "<>"&K2', 'Contains: "*"&K2&"*"'], 'Equal is just the cell. Greater, not equal, and contains all use the ampersand. This trainer tests every answer by changing the inputs, so you will know.')
    ],
    lookcalc: [
      ti('Lookup, then Calculate', 'Use what you found', 'A lookup result is just a number. You can do maths on it straight away.'),
      ic('link', 'One value', 'Look up a price and multiply by quantity in the same cell. XLOOKUP of the ID, times the quantity cell.'),
      ev("=SUMPRODUCT(H2:H6,XLOOKUP(E2:E6,'Product Master'!A2:A31,'Product Master'!D2:D31))", ST, 'Many values: give XLOOKUP a whole column of IDs and it returns a whole column of prices. SUMPRODUCT then multiplies by quantity and adds.'),
      pt('Remember', ['Lookup result = number', 'Column of IDs → column of prices', 'SUMPRODUCT(qty, XLOOKUP(…))', 'Questions 54, 74, 77, 87'], 'This one move solves four workbook questions.')
    ],
    helper: [
      ti('Helper Columns', 'When a formula needs a range', 'SUMIF and COUNTIF and their cousins are picky. They only accept real cells.'),
      cp('=COUNTIF(LEFT(E2:E121,3),"P01")', '=COUNTIF(Z2:Z121,"P01")', 'You cannot hand COUNTIF a calculation. Put the calculation in a helper column first, then point at those cells.', 'Rejected', 'Helper column'),
      ic('columns', 'Build, then point', 'A helper column is just a spilled or filled-down calculation sitting beside your data. Then any IFS function can use it.'),
      pt('Remember', ['IFS functions need ranges', 'Spill or fill a helper first', 'Z2# grows with the data', 'SUMPRODUCT accepts arrays directly'], 'Or skip the helper and use SUMPRODUCT, which happily accepts calculations.')
    ],
    rankcount: [
      ti('Rank, then Count', 'Top twenty percent questions', 'Count the customers in the top twenty percent. Sounds hard. It is two steps.'),
      de('Step one: rank everyone with PERCENTRANK in a helper column. Each value gets a score from zero to one.'),
      ic('podium', 'Top 20% = rank ≥ 0.8', 'Step two: top twenty percent means a rank of at least point eight. So COUNTIF the helper column, greater than or equal to zero point eight.'),
      pt('Remember', ['Helper: PERCENTRANK.INC($A$2:$A$101, A2)', 'Top 20%: COUNTIF(helper, ">=0.8")', 'Bottom 10%: "<=0.1"', 'Questions 73, 78, 89'], 'Rank, then count. Questions seventy three and eighty nine use exactly this.')
    ],
    dyncol: [
      ti('Pick a Column by Name', 'Dynamic reports', 'What if the user types the metric name, and the formula finds that column?'),
      ev('=AVERAGE(INDEX(A2:H6,0,MATCH("Salary",A1:H1,0)))', EM, 'MATCH finds Salary in the header row. INDEX with row zero returns that entire column. AVERAGE finishes the job.'),
      pt('Three ways', ['INDEX(table, 0, MATCH(name, headers, 0))', 'XLOOKUP(name, headers, table)', 'CHOOSECOLS(table, MATCH(name, headers, 0))'], 'Three tools do it: INDEX with zero, XLOOKUP across the header row, or CHOOSECOLS with MATCH.'),
      ic('crosshair', 'Questions 50, 94, 97', 'This is how questions fifty, ninety four and ninety seven become fully dynamic.')
    ],
    condsum: [
      ti('SUMPRODUCT Logic', 'Count and sum with conditions', 'SUMPRODUCT can do anything SUMIFS can, and more.'),
      ev('=SUMPRODUCT((C2:C9="North")*(H2:H9>5))', ST, 'Each condition becomes a column of TRUE and FALSE. Multiplying them means both must be true. Summing counts the survivors.'),
      pt('The rules', ['Multiply conditions = AND', 'Add conditions = OR', 'Multiply by a range to sum it', 'Each condition in its own brackets'], 'Multiply for AND, add for OR, and keep every condition in its own brackets.')
    ],
    errors: [
      ti('Error-proofing', 'Read the error, fix the formula', 'Errors are not failures. They are Excel telling you exactly what went wrong.'),
      pt('The usual suspects', ['#N/A: lookup found nothing', '#VALUE!: wrong type or size', '#REF!: column number too big', '#DIV/0!: nothing to average', '#NAME?: typo or missing quotes', '#SPILL!: cells in the way'], 'Not available means a lookup found nothing. Value means wrong type or mismatched sizes. Ref means you pointed outside the range. Divide by zero, name, and spill, you already know.'),
      ev('=IFERROR(VLOOKUP("C075",A2:D61,4,FALSE),"Unknown")', CM, 'When a missing value is expected, catch it. IFERROR tries the formula, and if it errors, shows your message instead.'),
      ic('shield', 'Do not hide bugs', 'But never wrap a broken formula in IFERROR to make the error go away. Fix the cause first. That completes the course. Now take on the workbook.')
    ]
  };

  const QUIZ = (typeof QUIZBANK !== 'undefined' ? QUIZBANK : require('./quiz.js')).QUIZ;

  // a few hand-written flashcards beyond the auto-generated ones
  const CARDS = [
    ['What does F4 do while editing a reference?', 'Cycles K2 → $K$2 → K$2 → $K2 → K2.'],
    ['SUMIF vs SUMIFS: where is the sum range?', 'SUMIF: last. SUMIFS: first.'],
    ['How do you write "greater than the value in K2" as criteria?', '">"&K2'],
    ['How do you write "contains the text in K2" as criteria?', '"*"&K2&"*"'],
    ['Weighted average formula', '=SUMPRODUCT(values, weights)/SUM(weights)'],
    ['Two-way lookup pattern', '=INDEX(data, MATCH(row_label, row_labels, 0), MATCH(col_label, col_labels, 0))'],
    ['Top 20% count pattern', 'Helper: =PERCENTRANK.INC($A$2:$A$101,A2), then =COUNTIF(helper,">=0.8")'],
    ['Pick a column by its heading', '=INDEX(table, 0, MATCH(heading, header_row, 0))'],
    ['Pull the middle of INV-NOR-0004 with LEFT and RIGHT', '=RIGHT(LEFT(code,7),3) gives NOR'],
    ['Count distinct values', '=COUNTA(UNIQUE(range))'],
    ['Twenty 1s in one formula', '=SEQUENCE(20,1,1,0)'],
    ['Why does SUMIFS(CHOOSECOLS(...)) fail?', 'IFS functions need real ranges. Spill CHOOSECOLS first, then point at the cells.'],
    ['Discounted value', '=value*(1-discount)'],
    ['Percent inside a formula', 'Decimal: 10% = 0.1 (">0.1" or ">10%")'],
    ['What does Z2# mean?', 'The whole range spilled from Z2.'],
    ['Lookup a whole column of IDs at once', '=XLOOKUP(E2:E121, ids, prices) spills one result per ID.'],
    ['Excel PERCENTRANK rounding', 'It truncates (cuts) to 3 decimals, it does not round.'],
    ['Freeze random numbers', 'Copy, then Paste Special → Values.']
  ];
  return { WHEN, LEC, QUIZ, CARDS };
})();
if (typeof module !== 'undefined') module.exports = CONTENT;
