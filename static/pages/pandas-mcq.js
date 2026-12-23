const questions = [
    {
        question: "What is a DataFrame?",
        options: ["A dictionary of Python lists", "A 1D labelled array of values, like a single spreadsheet column", "An N-dimensional array of numbers with no row or column labels", "A 2D table with labelled rows and columns"],
        correct: 3,
        explanation: "A DataFrame is Pandas' primary data structure, representing tabular data with rows and columns."
    },
    {
        question: "How do you read a CSV file in Pandas?",
        options: ["pd.read_csv('file.csv')", "pd.DataFrame('file.csv')", "pd.load_csv('file.csv')", "pd.open_csv('file.csv')"],
        correct: 0,
        explanation: "pd.read_csv() is the standard function to load comma-separated values into a DataFrame."
    },
    {
        question: "What does df.head() do?",
        options: ["Shows the last 5 rows", "Shows summary statistics", "Shows the column names only", "Shows the first 5 rows"],
        correct: 3,
        explanation: "df.head() returns the first n rows (default 5) for a quick preview of the data."
    },
    {
        question: "How do you select a single column 'Age' from DataFrame df?",
        options: ["df.iloc['Age']", "df['Age']", "df.select('Age')", "df.loc['Age']"],
        correct: 1,
        explanation: "Columns can be accessed using dictionary-style indexing df['Age'] or attribute access df.Age."
    },
    {
        question: "What is the purpose of df.groupby()?",
        options: ["To join two DataFrames together on a column that they share", "To split rows into groups so each group can be aggregated", "To sort the rows by the values in one or more of the DataFrame's columns", "To remove duplicate rows from the DataFrame"],
        correct: 1,
        explanation: "groupby() splits the data into groups based on some criteria, allowing you to apply functions like sum() or mean() to each group."
    },
    {
        question: "What does df.describe() do?",
        options: ["Shows statistics such as mean, std, min and max", "Shows each column's name and data type", "Shows how many values are missing per column", "Shows the number of rows and columns"],
        correct: 0,
        explanation: "df.describe() provides a quick statistical summary of your dataset, which is a great first step in Exploratory Data Analysis (EDA)."
    },
    {
        question: "How do you filter a DataFrame to show only rows where column 'A' is greater than 5?",
        options: ["df['A' > 5]", "df[df.A] > 5", "df[df['A'] > 5]", "df.loc['A'] > 5"],
        correct: 2,
        explanation: "This is called 'Boolean Indexing'. df['A'] > 5 creates a mask of True/False values, and passing this mask to df[] selects only the True rows."
    },
    {
        question: "What is the difference between .loc and .iloc?",
        options: [".loc selects by label; .iloc selects by integer position", ".loc selects rows only; .iloc selects columns only", ".loc selects by integer position; .iloc selects by label", ".loc returns a copy; .iloc returns a view"],
        correct: 0,
        explanation: ".loc['row_name'] uses the actual index label. .iloc[0] uses the zero-based position, regardless of the index name."
    },
    {
        question: "Which function is used to remove rows with missing values (NaN)?",
        options: ["df.dropna()", "df.drop_duplicates()", "df.isna()", "df.fillna()"],
        correct: 0,
        explanation: "df.dropna() removes any row (or column) that contains at least one missing value. Alternatively, df.fillna() can replace them with a value."
    },
    {
        question: "How do you combine two DataFrames based on a common key (similar to SQL JOIN)?",
        options: ["pd.concat()", "pd.append()", "pd.merge()", "pd.combine()"],
        correct: 2,
        explanation: "pd.merge() is a powerful function for joining datasets on specific columns, supporting inner, outer, left, and right joins."
    },
    {
        level: 2,
        question: "What does the last line print?<pre>df = pd.DataFrame({\n    'team':  ['A', 'A', 'B', 'B', 'B'],\n    'score': [10, 20, 30, None, 60],\n})\nprint(df['score'].mean())</pre>",
        options: ["30.0", "40.0", "24.0", "nan"],
        correct: 0,
        explanation: "Pandas skips missing values by default, so the mean uses the four real scores: (10 + 20 + 30 + 60) / 4 = 30.0. The answer 24.0 divides by 5, counting the missing row as if it were a zero."
    },
    {
        level: 2,
        question: "Using this DataFrame, what does <code>df.groupby('team')['score'].mean()</code> give?<pre>df = pd.DataFrame({\n    'team':  ['A', 'A', 'B', 'B', 'B'],\n    'score': [10, 20, 30, None, 60],\n})\n</pre>",
        options: ["A: 15.0 and B: 30.0", "A: 30.0 and B: 90.0", "A: 15.0 and B: 45.0", "A: 15.0 and B: NaN"],
        correct: 2,
        explanation: "Team A: (10 + 20) / 2 = 15. Team B has scores 30 and 60 plus one missing value, which is skipped: (30 + 60) / 2 = 45. Dividing team B's total by 3 gives the tempting wrong answer 30."
    },
    {
        level: 2,
        question: "Using this DataFrame, what does this line print?<pre>df = pd.DataFrame({\n    'team':  ['A', 'A', 'B', 'B', 'B'],\n    'score': [10, 20, 30, None, 60],\n})\nprint(len(df[(df['team'] == 'B') &amp; (df['score'] &gt; 25)]))</pre>",
        options: ["1", "2", "3", "0"],
        correct: 1,
        explanation: "Team B has three rows: 30, missing and 60. A missing value compared with 25 gives False, so only the rows with 30 and 60 pass. The filter keeps 2 rows."
    },
    {
        level: 2,
        question: "What does the last line print?<pre>df = pd.DataFrame({\n    'name':  ['Ana', 'Ben', 'Cy', 'Dee'],\n    'cls':   ['X', 'Y', 'X', 'Y'],\n    'marks': [72, 85, 64, 91],\n})\nprint(df.sort_values('marks', ascending=False).iloc[1]['name'])</pre>",
        options: ["Ana", "Cy", "Ben", "Dee"],
        correct: 2,
        explanation: "Sorted from highest to lowest, the marks are 91 (Dee), 85 (Ben), 72 (Ana) and 64 (Cy). <code>iloc[1]</code> is the second row by position, which is Ben."
    },
    {
        level: 2,
        question: "Using this DataFrame, what does this print?<pre>df = pd.DataFrame({\n    'name':  ['Ana', 'Ben', 'Cy', 'Dee'],\n    'cls':   ['X', 'Y', 'X', 'Y'],\n    'marks': [72, 85, 64, 91],\n})\ndf['passed'] = df['marks'] &gt;= 70\nprint(df['passed'].sum())</pre>",
        options: ["True", "4", "248", "3"],
        correct: 3,
        explanation: "The comparison gives True, True, False, True. Summing a True/False column counts the True values, because True counts as 1: 3 students passed. The figure 248 is the total of the passing marks, which is a different calculation."
    },
    {
        level: 2,
        question: "Using this DataFrame, what does this print?<pre>df = pd.DataFrame({\n    'name':  ['Ana', 'Ben', 'Cy', 'Dee'],\n    'cls':   ['X', 'Y', 'X', 'Y'],\n    'marks': [72, 85, 64, 91],\n})\nprint(df.loc[df['cls'] == 'X', 'marks'].max())</pre>",
        options: ["91", "72", "85", "64"],
        correct: 1,
        explanation: "<code>loc</code> takes a row condition and a column name. The rows in class X are Ana (72) and Cy (64), and the larger of their marks is 72. The overall maximum, 91, belongs to class Y."
    },
    {
        level: 2,
        question: "What does the last line print?<pre>df = pd.DataFrame({\n    'name':  ['Ana', 'Ben', 'Cy', 'Dee'],\n    'cls':   ['X', 'Y', 'X', 'Y'],\n    'marks': [72, 85, 64, 91],\n})\nabove = df[df['marks'] &gt; df['marks'].mean()]\nprint(above['name'].tolist())</pre>",
        options: ["['Dee']", "['Ana', 'Ben', 'Dee']", "['Ana', 'Cy']", "['Ben', 'Dee']"],
        correct: 3,
        explanation: "The mean is (72 + 85 + 64 + 91) / 4 = 78. Only Ben (85) and Dee (91) are above it. Ana's 72 is above 70 but below the mean."
    },
    {
        level: 2,
        question: "Using this DataFrame, what does <code>df.groupby('cls')['marks'].max()</code> give?<pre>df = pd.DataFrame({\n    'name':  ['Ana', 'Ben', 'Cy', 'Dee'],\n    'cls':   ['X', 'Y', 'X', 'Y'],\n    'marks': [72, 85, 64, 91],\n})\n</pre>",
        options: ["X: 68 and Y: 88", "X: 72 and Y: 91", "X: 136 and Y: 176", "X: 64 and Y: 85"],
        correct: 1,
        explanation: "Class X has 72 and 64, and the larger is 72. Class Y has 85 and 91, and the larger is 91. The other options are what <code>min()</code>, <code>sum()</code> and <code>mean()</code> would return."
    },
    {
        level: 3,
        question: "A table of scores has team A with 10 and 20, and team B with 30, a missing value and 60. You must fill team B's missing score without changing team B's mean. Which fill value does that?",
        options: ["60, which is team B's highest score", "0, which marks it as empty", "30, which is the overall mean", "45, which is team B's own mean"],
        correct: 3,
        explanation: "Team B's mean is 45. Filling with 45 gives (30 + 45 + 60) / 3 = 45, unchanged. Filling with the overall mean of 30 drags team B down to 40, and filling with 0 drags it to 30. In code: <code>df['score'].fillna(df.groupby('team')['score'].transform('mean'))</code>."
    },
    {
        level: 3,
        question: "Using this DataFrame, what does this code print?<pre>df = pd.DataFrame({\n    'team':  ['A', 'A', 'B', 'B', 'B'],\n    'score': [10, 20, 30, None, 60],\n})\nhigh = df[df['score'] &gt;= 30]\nprint(high.iloc[0]['score'], high.loc[4]['score'])</pre>",
        options: ["10.0 60.0", "A KeyError straight away", "30.0 60.0", "30.0, then a KeyError"],
        correct: 2,
        explanation: "Filtering keeps the rows labelled 2 and 4, and they keep their original labels. <code>iloc[0]</code> means the first row by position, which is label 2 (score 30). <code>loc[4]</code> means the row labelled 4 (score 60). <code>high.loc[0]</code> would raise a KeyError, because label 0 was filtered out."
    },
    {
        level: 3,
        question: "You merge a <code>students</code> table (100 rows, one per student) with a <code>clubs</code> table on 'student_id'. The result has 130 rows. What is the most likely reason?",
        options: ["Some students appear in several rows of <code>clubs</code>", "The two tables were sorted in different orders", "The merge stacked the tables: 100 students plus 30 clubs", "Students with no club were added again as blank rows"],
        correct: 0,
        explanation: "A merge creates one output row for every matching pair. A student who is in three clubs matches three rows of <code>clubs</code> and so appears three times. Sorting never changes the row count. Always check <code>len()</code> before and after a merge to catch this."
    },
    {
        level: 3,
        question: "A DataFrame df has the columns 'cls' and 'marks'. A student filters it with the line below. What happens, and why?<pre>df[df['cls'] == 'X' &amp; df['marks'] &gt; 70]</pre>",
        options: ["It returns no rows, as the two conditions cancel out", "It returns only the rows that pass both tests, as intended", "It returns every row, as the &amp; is ignored", "An error: each condition needs its own brackets"],
        correct: 3,
        explanation: "<code>&amp;</code> is applied before <code>==</code> and <code>&gt;</code>, so Python tries to compute <code>'X' &amp; df['marks']</code> first, which makes no sense and raises an error. Wrap each condition: <code>df[(df['cls'] == 'X') &amp; (df['marks'] &gt; 70)]</code>, which returns only the rows that pass both tests."
    },
    {
        level: 3,
        question: "Which line tells you whether any name appears more than once in the 'name' column?",
        options: ["<code>df['name'].count() &gt; 1</code>", "<code>df['name'].sort_values().count() &gt; 1</code>", "<code>df['name'].isna().sum() &gt; 1</code>", "<code>df['name'].value_counts().max() &gt; 1</code>"],
        correct: 3,
        explanation: "<code>value_counts()</code> counts how many times each name appears, and if the largest count is above 1, some name is repeated. <code>count()</code> only says how many values there are, sorted or not, and <code>isna()</code> looks for missing values. Checking for unexpected duplicates is a sensible first test on any column that should be unique."
    },
    {
        level: 3,
        question: "Five monthly incomes are 2,000, 2,200, 2,400, 2,600 and 50,000. Which summary best describes a typical income here, and why?",
        options: ["The mean, 2,300, once the largest value is left out", "The midpoint of the range, 26,000, as it lies in the middle", "The median, 2,400, as one extreme value drags the mean up", "The mean, 11,840, as it takes every one of the five values into account"],
        correct: 2,
        explanation: "The mean is 59,200 / 5 = 11,840, a figure that four of the five people are nowhere near. The median is the middle value, 2,400, and is barely affected by the outlier. <code>df['income'].median()</code> computes it. Always look at the spread of the data before choosing a summary."
    },
    {
        level: 3,
        question: "<code>df['marks'].describe()</code> for a large class shows a mean of 60 and a median (the 50% row) of 75. What does this suggest about the marks?",
        options: ["A few very high marks are pulling the mean up", "A few very low marks are pulling the mean down", "Half of the class scored below the mean of 60", "The marks are spread evenly on both sides of the mean"],
        correct: 1,
        explanation: "Half the class scored 75 or more, yet the mean is only 60. The mean is dragged towards extreme values, so there must be some very low marks, perhaps zeros for absent students. A gap between mean and median is a signal to look at the lowest and highest rows before trusting either number."
    },
    {
        level: 3,
        question: "You rank products by their average rating. Product A has an average of 5.0 from 1 review, and product B has 4.6 from 2,000 reviews. A comes first. What is the problem, and what should you add?",
        options: ["One review is too little evidence; show the count as well", "A's rating has been rounded up; show two decimal places too", "B's average hides its worst reviews; show the lowest as well", "Nothing: 5.0 is the higher average, so A should come first"],
        correct: 0,
        explanation: "A single review could easily be luck, or the seller's friend. An average means little without the number of values behind it. <code>df.groupby('product')['rating'].agg(['mean', 'count'])</code> shows both, and you can then require a minimum count before ranking."
    },
    {
        level: 4,
        question: "A student fills every missing value with the mean of the whole dataset, and only then splits it into training and test sets. Why is this a subtle mistake?",
        options: ["The mean changes after the split, so the fill becomes wrong", "The mean is skewed by outliers, so the median must be used", "Test rows shaped the fill value, so they leak into training", "Filled rows look alike, so the split is no longer random"],
        correct: 2,
        explanation: "The overall mean includes test rows, so information from the test set has shaped the training data. This is data leakage, and it makes test scores look better than they will be on new data. Split first, compute the mean on the training set only, then use that same value to fill both sets."
    },
    {
        level: 4,
        question: "A CSV of sensor readings has a 'temp' column with values like '21.5C', '19.8C' and 'N/A', so pandas reads it as text. Which plan gives a clean numeric column?",
        options: ["Strip the 'C', convert with errors set to coerce, then handle NaN", "Call <code>astype(float)</code>, then replace any errors with the mean afterwards", "Read the file again with <code>dtype=float</code> for that column", "Call <code>dropna()</code> first, then compute the mean"],
        correct: 0,
        explanation: "<code>df['temp'].str.rstrip('C')</code> removes the unit, and <code>pd.to_numeric(..., errors='coerce')</code> turns anything that still is not a number, such as 'N/A', into NaN, which you can then fill or drop. <code>astype(float)</code> crashes on '21.5C'. <code>dropna()</code> does nothing yet, because 'N/A' is still an ordinary string."
    },
    {
        level: 4,
        question: "A health app's table has one row per user per day, with a 'steps' column. You want to know how many users average more than 8,000 steps a day. Which plan is right?",
        options: ["Count the rows above 8,000 steps, then group by user", "Group by user, take each mean, then count means above 8,000", "Group by day, take each mean, then count means above 8,000", "Take the mean of the whole column, then compare with 8,000"],
        correct: 1,
        explanation: "The question is about users, so first reduce the table to one number per user: <code>df.groupby('user')['steps'].mean()</code>. Then compare with 8,000 and count: <code>(means &gt; 8000).sum()</code>. Counting rows above 8,000 would count days, not users. Decide what one 'unit' is before you count anything."
    },
    {
        level: 4,
        question: "A football table has one row per team per match, with columns 'team' and 'points' (3, 1 or 0). Which line builds the league table, best team first?",
        options: ["<code>df.groupby('team')['points'].sum().sort_values(ascending=False)</code>", "<code>df.groupby('team')['points'].count().sort_values(ascending=False)</code>", "<code>df.sort_values('points', ascending=False).groupby('team').first()</code>", "<code>df.groupby('points')['team'].sum().sort_values(ascending=False)</code>"],
        correct: 0,
        explanation: "A league table is the total points per team, largest first: group by team, sum the points, sort in descending order. Using <code>count()</code> would rank teams by matches played, and grouping by 'points' turns the question inside out. Split, apply, combine is the same recipe for marks, sales or sport."
    },
    {
        level: 4,
        question: "In a hospital table, the 'allergy' column is blank for 40% of patients. A blank might mean 'no allergy' or 'nobody asked'. What should you do before filling the blanks?",
        options: ["Drop the column, as 40% missing makes it useless", "Fill every blank with 'none', the most common value", "Find out what a blank means, as the two cases differ", "Drop those patients, as incomplete rows are invalid"],
        correct: 2,
        explanation: "Filling with 'none' would record patients who were never asked as allergy-free, which could be dangerous. Dropping rows throws away 40% of the patients, who may differ from the rest. No pandas function can tell you why data is missing; you have to ask how it was collected, and the answer decides the right method."
    }
];
