var SIRKEY = {
"1": {
"f": "=RANDBETWEEN(1,10)",
"ds": "Enter formula in a blank cell"
},
"2": {
"f": "=RANDBETWEEN(5000,25000)",
"ds": "Enter formula in a blank cell"
},
"3": {
"f": "=SEQUENCE(100,1,1001,1)",
"ds": "Enter formula in a blank cell"
},
"4": {
"f": "=SEQUENCE(1,12,1,1)",
"ds": "Enter formula in a blank cell"
},
"5": {
"f": "=SEQUENCE(10,5,101,1)",
"ds": "Enter formula in a blank cell"
},
"6": {
"f": "=VLOOKUP(\"P005\",'Product Master'!$A$2:$F$31,4,FALSE)",
"ds": "Product Master"
},
"7": {
"f": "=VLOOKUP(\"E005\",'Employee Master'!$A$2:$H$31,3,FALSE)",
"ds": "Employee Master"
},
"8": {
"f": "=VLOOKUP(\"Premium\",'Tier Rates'!$A$2:$B$4,2,FALSE)",
"ds": "Tier Rates"
},
"9": {
"f": "=INDEX('Employee Master'!$D$2:$D$31,15)",
"ds": "Employee Master"
},
"10": {
"f": "=INDEX('Monthly Matrix'!$B$2:$G$5,2,3)",
"ds": "Monthly Matrix"
},
"11": {
"f": "=MATCH(\"P005\",'Product Master'!$A$2:$A$31,0)",
"ds": "Product Master"
},
"12": {
"f": "=MATCH(\"Mar\",'Monthly Matrix'!$B$1:$G$1,0)",
"ds": "Monthly Matrix"
},
"13": {
"f": "=XLOOKUP(\"P005\",'Product Master'!$A$2:$A$31,'Product Master'!$D$2:$D$31)",
"ds": "Product Master"
},
"14": {
"f": "=XLOOKUP(\"E005\",'Employee Master'!$A$2:$A$31,'Employee Master'!$C$2:$C$31)",
"ds": "Employee Master"
},
"15": {
"f": "=XLOOKUP(\"C999\",'Customer Master'!$A$2:$A$61,'Customer Master'!$B$2:$B$61,\"Not Found\")",
"ds": "Customer Master"
},
"16": {
"f": "=SUMIF('Sales Transactions'!$C$2:$C$121,\"North\",'Sales Transactions'!$K$2:$K$121)",
"ds": "Sales Transactions"
},
"17": {
"f": "=SUMIF('Department Expenses'!$A$2:$A$13,\"Marketing\",'Department Expenses'!$C$2:$C$13)",
"ds": "Department Expenses"
},
"18": {
"f": "=AVERAGEIF('Customer Master'!D2:D61,\"Premium\",'Customer Ratings'!B2:B61)",
"ds": "Customer Master, Customer Ratings"
},
"19": {
"f": "=AVERAGEIF('Employee Master'!$C$2:$C$31,\"Finance\",'Employee Master'!$D$2:$D$31)",
"ds": "Employee Master"
},
"20": {
"f": "=COUNTIF('Sales Transactions'!$C$2:$C$121,\"South\")",
"ds": "Sales Transactions"
},
"21": {
"f": "=COUNTIF('Employee Master'!$E$2:$E$31,\">80\")",
"ds": "Employee Master"
},
"22": {
"f": "=LEFT('Product Master'!A2,3)",
"ds": "Product Master"
},
"23": {
"f": "=RIGHT('Sales Transactions'!T2,4)",
"ds": "Sales Transactions"
},
"24": {
"f": "=TRIM(\"  \"&'Customer Master'!B2&\"  \")",
"ds": "Customer Master"
},
"25": {
"f": "=LEN('Employee Master'!B2)",
"ds": "Employee Master"
},
"26": {
"f": "=COLUMNS('Monthly Matrix'!B1:G1)",
"ds": "Monthly Matrix"
},
"27": {
"f": "=CHOOSECOLS('Sales Transactions'!A1:F10,1,4)",
"ds": "Sales Transactions"
},
"28": {
"f": "=PERCENTRANK.INC('Employee Master'!$E$2:$E$31,'Employee Master'!E2)",
"ds": "Employee Master"
},
"29": {
"f": "=SUMPRODUCT('Sales Transactions'!H2:H121,'Sales Transactions'!I2:I121)",
"ds": "Sales Transactions"
},
"30": {
"f": "=SUMPRODUCT(RANDBETWEEN(1,20)*SEQUENCE(20,1,1,0))",
"ds": "Enter formula in a blank cell"
},
"31": {
"f": "=SUMIFS('Sales Transactions'!K2:K121,'Sales Transactions'!C2:C121,\"North\",'Sales Transactions'!D2:D121,\"Electronics\")",
"ds": "Sales Transactions"
},
"32": {
"f": "=SUMIFS('Sales Transactions'!K2:K121,'Sales Transactions'!S2:S121,\"Aarav\",'Sales Transactions'!B2:B121,\"Jan\")",
"ds": "Sales Transactions"
},
"33": {
"f": "=SUMIFS('Sales Transactions'!K2:K121,'Sales Transactions'!K2:K121,\">10000\",'Sales Transactions'!C2:C121,\"West\")",
"ds": "Sales Transactions"
},
"34": {
"f": "=SUMIFS('Sales Transactions'!K2:K121,'Sales Transactions'!R2:R121,\"Premium\",'Sales Transactions'!D2:D121,\"Electronics\")",
"ds": "Sales Transactions"
},
"35": {
"f": "=SUMIFS('Department Expenses'!C2:C13,'Department Expenses'!A2:A13,\"HR\",'Department Expenses'!B2:B13,\"Q2\")",
"ds": "Department Expenses"
},
"36": {
"f": "=AVERAGEIFS('Sales Transactions'!K2:K121,'Sales Transactions'!D2:D121,\"Electronics\",'Sales Transactions'!C2:C121,\"South\")",
"ds": "Sales Transactions"
},
"37": {
"f": "=AVERAGEIFS('Employee Master'!D2:D31,'Employee Master'!C2:C31,\"Finance\",'Employee Master'!G2:G31,\">5\")",
"ds": "Employee Master"
},
"38": {
"f": "=AVERAGEIFS('Customer Ratings'!B2:B61,'Customer Master'!D2:D61,\"Premium\",'Customer Master'!C2:C61,\"Mumbai\")",
"ds": "Customer Master, Customer Ratings"
},
"39": {
"f": "=AVERAGEIFS('Delivery Log'!D2:D121,'Delivery Log'!B2:B121,\"Courier A\",'Delivery Log'!C2:C121,\"Delhi\")",
"ds": "Delivery Log"
},
"40": {
"f": "=AVERAGEIFS('Product Master'!G2:G31,'Product Master'!B2:B31,\"Clothing\",'Product Master'!D2:D31,\">2000\")",
"ds": "Product Master"
},
"41": {
"f": "=COUNTIFS('Sales Transactions'!C2:C121,\"North\",'Sales Transactions'!K2:K121,\">5000\")",
"ds": "Sales Transactions"
},
"42": {
"f": "=COUNTIFS('Employee Master'!C2:C31,\"Sales\",'Employee Master'!E2:E31,\">85\")",
"ds": "Employee Master"
},
"43": {
"f": "=COUNTIFS('Customer Master'!E2:E61,\"<30\",'Customer Master'!D2:D61,\"Premium\")",
"ds": "Customer Master"
},
"44": {
"f": "=COUNTIFS('Sales Transactions'!Q2:Q121,\"Delayed\",'Sales Transactions'!D2:D121,\"Electronics\",'Sales Transactions'!C2:C121,\"East\")",
"ds": "Sales Transactions"
},
"45": {
"f": "=COUNTIFS('Sales Transactions'!S2:S121,\"Neha\",'Sales Transactions'!B2:B121,\"Mar\",'Sales Transactions'!J2:J121,\">0.1\")",
"ds": "Sales Transactions"
},
"46": {
"f": "=XLOOKUP(\"P005\",'Product Master'!A2:A31,CHOOSECOLS('Product Master'!D2:H31,1,5))",
"ds": "Product Master"
},
"47": {
"f": "=XLOOKUP(\"E005\",'Employee Master'!A2:A31,'Employee Master'!D2:E31)",
"ds": "Employee Master"
},
"48": {
"f": "=INDEX('Monthly Matrix'!B2:G5,MATCH(\"North\",'Monthly Matrix'!A2:A5,0),MATCH(\"Mar\",'Monthly Matrix'!B1:G1,0))",
"ds": "Monthly Matrix"
},
"49": {
"f": "=INDEX('Quarterly Margins'!B2:E5,MATCH(\"Electronics\",'Quarterly Margins'!A2:A5,0),MATCH(\"Q2\",'Quarterly Margins'!B1:E1,0))",
"ds": "Quarterly Margins"
},
"50": {
"f": "=INDEX('Employee Master'!A2:H31,MATCH(\"E005\",'Employee Master'!A2:A31,0),MATCH(\"Performance Score\",'Employee Master'!A1:H1,0))",
"ds": "Employee Master"
},
"51": {
"f": "=VLOOKUP(\"P005\",'Product Master'!A2:F31,4,FALSE)*10",
"ds": "Product Master"
},
"52": {
"f": "=10000*(1-VLOOKUP(\"Premium\",'Tier Rates'!A2:B4,2,FALSE))",
"ds": "Tier Rates"
},
"53": {
"f": "=XLOOKUP(\"E005\",'Employee Master'!A2:A31,'Employee Master'!D2:D31)+5000",
"ds": "Employee Master"
},
"54": {
"f": "=XLOOKUP(\"P005\",'Product Master'!A2:A31,'Product Master'!D2:D31)*SUMPRODUCT('Sales Transactions'!H2:H121,--('Sales Transactions'!E2:E121=\"P005\"))",
"ds": "Sales Transactions, Product Master"
},
"55": {
"f": "=SUMPRODUCT('Subject Marks'!B2:B6,'Subject Marks'!C2:C6)/SUM('Subject Marks'!C2:C6)",
"ds": "Subject Marks"
},
"56": {
"f": "=SUMPRODUCT('Inventory'!B2:B31,'Inventory'!C2:C31)",
"ds": "Inventory"
},
"57": {
"f": "=SUMPRODUCT('Sales Transactions'!H2:H121,'Sales Transactions'!I2:I121,1-'Sales Transactions'!J2:J121)",
"ds": "Sales Transactions"
},
"58": {
"f": "=SUMPRODUCT('Customer Ratings'!B2:B61,'Customer Ratings'!C2:C61)/SUM('Customer Ratings'!C2:C61)",
"ds": "Customer Ratings"
},
"59": {
"f": "=PERCENTRANK.INC('Random Scores'!B2:B101,'Random Scores'!B2)",
"ds": "Random Scores"
},
"60": {
"f": "=PERCENTRANK.INC('Employee Master'!E2:E31,'Employee Master'!E2)",
"ds": "Employee Master"
},
"61": {
"f": "=SEQUENCE(12,1,1,1)",
"ds": "Enter formula in a blank cell"
},
"62": {
"f": "=SEQUENCE(50,1,1001,1)",
"ds": "Enter formula in a blank cell"
},
"63": {
"f": "=VLOOKUP(LEFT(\"P005\",1),'Category Codes'!A2:B5,2,FALSE)",
"ds": "Category Codes"
},
"64": {
"f": "=XLOOKUP(RIGHT('Sales Transactions'!T2,4),'Invoice Branches'!A2:A121,'Invoice Branches'!B2:B121)",
"ds": "Sales Transactions, Invoice Branches"
},
"65": {
"f": "=LEN(TRIM(\"  \"&'Employee Master'!B2&\"  \"))",
"ds": "Employee Master"
},
"66": {
"f": "=XLOOKUP(TRIM(\"  C005  \"),'Customer Master'!A2:A61,'Customer Master'!D2:D61)",
"ds": "Customer Master"
},
"67": {
"f": "=SUMIF('Sales Transactions'!U2:U121,LEFT(\"P005\",3),'Sales Transactions'!K2:K121)",
"ds": "Sales Transactions"
},
"68": {
"f": "=COUNTIF('Customer Master'!G2:G61,\">15\")",
"ds": "Customer Master"
},
"69": {
"f": "=COLUMNS(CHOOSECOLS('Employee Master'!A1:H31,1,4))",
"ds": "Employee Master"
},
"70": {
"f": "=SUMPRODUCT(CHOOSECOLS('Sales Transactions'!H2:K121,1),CHOOSECOLS('Sales Transactions'!H2:K121,2))",
"ds": "Sales Transactions"
},
"71": {
"f": "=SUMIF('Sales Transactions'!C2:C121,\"North\",'Sales Transactions'!K2:K121)",
"ds": "Sales Transactions"
},
"72": {
"f": "=INDEX('Quarterly Scores'!B2:E31,MATCH(\"E005\",'Quarterly Scores'!A2:A31,0),MATCH(\"Q2\",'Quarterly Scores'!B1:E1,0))",
"ds": "Quarterly Scores"
},
"73": {
"f": "=COUNTIF('Customer Master'!H2:H61,\">=0.8\")",
"ds": "Customer Master"
},
"74": {
"f": "=SUMPRODUCT('Sales Transactions'!H2:H121,'Sales Transactions'!I2:I121)",
"ds": "Sales Transactions"
},
"75": {
"f": "=SUMIFS('Sales Transactions'!K2:K121,'Sales Transactions'!C2:C121,\"North\",'Sales Transactions'!D2:D121,\"Electronics\")",
"ds": "Sales Transactions"
},
"76": {
"f": "=AVERAGEIF('Employee Master'!C2:C31,\"Finance\",'Employee Master'!D2:D31)",
"ds": "Employee Master"
},
"77": {
"f": "=SUMPRODUCT('Inventory'!B2:B31,'Inventory'!C2:C31)",
"ds": "Inventory"
},
"78": {
"f": "=PERCENTRANK.INC('Employee Master'!E2:E31,XLOOKUP(\"E005\",'Employee Master'!A2:A31,'Employee Master'!E2:E31))",
"ds": "Employee Master"
},
"79": {
"f": "=XLOOKUP(LEFT(TRIM(\"  NOR-001  \"),3),'Region Codes'!A2:A5,'Region Codes'!B2:B5)",
"ds": "Region Codes"
},
"80": {
"f": "=INDEX('Invoice Branches'!C2:C121,MATCH(RIGHT('Sales Transactions'!T2,4),'Invoice Branches'!A2:A121,0))",
"ds": "Sales Transactions, Invoice Branches"
},
"81": {
"f": "=INDEX('Monthly Matrix'!B2:G5,MATCH(\"South\",'Monthly Matrix'!A2:A5,0),MATCH(\"Apr\",'Monthly Matrix'!B1:G1,0))",
"ds": "Monthly Matrix"
},
"82": {
"f": "=SUMIFS('Campaigns'!D2:D49,'Campaigns'!B2:B49,\"Online\",'Campaigns'!C2:C49,\"North\")",
"ds": "Campaigns"
},
"83": {
"f": "=AVERAGEIF('Delivery Log'!B2:B121,\"Courier A\",'Delivery Log'!E2:E121)",
"ds": "Delivery Log"
},
"84": {
"f": "=SUMPRODUCT('Employee Master'!D2:D31,'Employee Master'!H2:H31)",
"ds": "Employee Master"
},
"85": {
"f": "=PERCENTRANK.INC('Store Sales'!C2:C25,'Store Sales'!C2)",
"ds": "Store Sales"
},
"86": {
"f": "=SUMIFS('Department Expenses'!C2:C13,'Department Expenses'!A2:A13,\"HR\",'Department Expenses'!B2:B13,\"Q2\")",
"ds": "Department Expenses"
},
"87": {
"f": "=SUMPRODUCT('Inventory'!B2:B31,'Product Master'!D2:D31-'Product Master'!E2:E31)",
"ds": "Product Master, Inventory"
},
"88": {
"f": "=AVERAGEIFS('Customer Ratings'!B2:B61,'Customer Master'!D2:D61,\"Premium\")",
"ds": "Customer Master, Customer Ratings"
},
"89": {
"f": "=COUNTIF('Attendance'!B2:B51,\"<20\")",
"ds": "Attendance"
},
"90": {
"f": "=SUMPRODUCT(CHOOSECOLS('Sales Transactions'!H2:K121,1),CHOOSECOLS('Sales Transactions'!H2:K121,2))",
"ds": "Sales Transactions"
},
"91": {
"f": "=INDEX('Monthly Matrix'!B2:G5,MATCH(\"East\",'Monthly Matrix'!A2:A5,0),MATCH(\"Jun\",'Monthly Matrix'!B1:G1,0))",
"ds": "Monthly Matrix"
},
"92": {
"f": "=SUMIF('Sales Transactions'!C2:C121,\"North\",'Sales Transactions'!K2:K121)",
"ds": "Sales Transactions"
},
"93": {
"f": "=COUNTIFS('Delivery Log'!E2:E121,\">0\",'Delivery Log'!C2:C121,\"Delhi\")",
"ds": "Delivery Log"
},
"94": {
"f": "=INDEX('Financial Matrix'!B2:M5,MATCH(\"Electronics\",'Financial Matrix'!A2:A5,0),MATCH(\"Q2 Profit\",'Financial Matrix'!B1:M1,0))",
"ds": "Financial Matrix"
},
"95": {
"f": "=SUMPRODUCT('Employee Master'!D2:D31,'Employee Master'!H2:H31)",
"ds": "Employee Master"
},
"96": {
"f": "=COUNTIFS('Sales Transactions'!C2:C121,\"North\",'Sales Transactions'!D2:D121,\"Electronics\",'Sales Transactions'!K2:K121,\">10000\")",
"ds": "Sales Transactions"
},
"97": {
"f": "=PERCENTRANK.INC('Employee Master'!E2:E31,XLOOKUP(\"E005\",'Employee Master'!A2:A31,'Employee Master'!E2:E31))",
"ds": "Employee Master"
},
"98": {
"f": "=LEN(TRIM(\"  \"&'Product Master'!A2&\"  \"))",
"ds": "Product Master"
},
"99": {
"f": "=SUMIFS('Sales Transactions'!K2:K121,'Sales Transactions'!C2:C121,\"North\",'Sales Transactions'!D2:D121,\"Clothing\")",
"ds": "Sales Transactions"
},
"100": {
"f": "=SUMPRODUCT('Sales Transactions'!H2:H121,'Sales Transactions'!I2:I121,1-'Sales Transactions'!J2:J121)",
"ds": "Sales Transactions"
}
};
