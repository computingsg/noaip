const questions = [
    {
        question: "What is the main data structure in NumPy?",
        options: ["Series (labelled column)", "list (Python list)", "DataFrame (labelled table)", "ndarray (N-dimensional array)"],
        correct: 3,
        explanation: "The ndarray is NumPy's primary data structure, designed for efficient storage and manipulation of large datasets."
    },
    {
        question: "Why is adding two large NumPy arrays of numbers usually much faster than adding two Python lists with a loop?",
        options: ["It stores numbers as text, which is quicker to read", "The items share one type, and the loop runs in compiled code", "It caches results so that repeated lines of code can be skipped entirely", "It runs every operation on the GPU automatically, even without a GPU library"],
        correct: 1,
        explanation: "Every item has the same type, so NumPy can run the loop in compiled C code without checking each item as Python must. The items of a new array also sit side by side in memory, which helps, although a slice such as np.arange(8)[::2] skips through it. The gain is for whole-array operations: a Python loop over a NumPy array is not faster."
    },
    {
        question: "What is Broadcasting in NumPy?",
        options: ["Stretching arrays of different shapes so they work together", "Printing the contents of an array to the console", "Converting every element of an array to the same data type, such as float64", "Copying an array to every CPU core so that calculations can run in parallel"],
        correct: 0,
        explanation: "Broadcasting describes how NumPy treats arrays with different shapes during arithmetic operations."
    },
    {
        question: "How do you create a 2x3 array of zeros?",
        options: ["np.zeros(2, 3)", "np.zeros((3, 2))", "np.empty((2, 3))", "np.zeros((2, 3))"],
        correct: 3,
        explanation: "np.zeros() takes a tuple or list of dimensions to create an array filled with zeros."
    },
    {
        question: "What is vectorisation?",
        options: ["Replacing Python loops with whole-array operations", "Splitting an array into rows for a for loop", "Converting a list of numbers into a NumPy array", "Turning a 2D array into a 1D vector"],
        correct: 0,
        explanation: "Vectorisation replaces explicit Python loops with array expressions, which are usually much faster on large arrays."
    },
    {
        question: "Which method lets you choose a new shape for an array, such as turning 12 values into 3 rows of 4, without changing its data?",
        options: ["flatten()", "astype()", "reshape()", "transpose()"],
        correct: 2,
        explanation: "reshape() allows you to reorganise the data (e.g., from a 1D list of 12 items to a 3x4 matrix), provided the total number of elements remains the same."
    },
    {
        question: "How do you calculate the Dot Product of two arrays 'a' and 'b'?",
        options: ["np.multiply(a, b)", "np.dot(a, b) or a @ b", "np.prod(a, b)", "a * b"],
        correct: 1,
        explanation: "The dot product is a fundamental algebraic operation. In NumPy, it's performed using np.dot() or the @ operator."
    },
    {
        question: "How do you select the first 3 elements of an array 'arr'?",
        options: ["arr[0:3]", "arr[1:3]", "arr[:2]", "arr[1:4]"],
        correct: 0,
        explanation: "Slicing syntax arr[start:stop] includes the 'start' index but excludes the 'stop' index. So arr[0:3] gives indices 0, 1, and 2."
    },
    {
        question: "Which function calculates the average of an array?",
        options: ["np.std()", "np.median()", "np.mean()", "np.sum()"],
        correct: 2,
        explanation: "np.mean() computes the arithmetic mean (average) of the array elements."
    },
    {
        question: "How do you generate an array of random numbers?",
        options: ["np.random.random_state()", "np.random.seed()", "np.random.rand()", "np.random.shuffle()"],
        correct: 2,
        explanation: "The np.random module contains many functions for generating random numbers, such as rand() for uniform distribution or randn() for normal distribution."
    },
    {
        level: 2,
        question: "What does this code print?<pre>a = np.arange(12).reshape(3, 4)\nprint(a[1, 2], a[:, 1].sum())</pre>",
        options: ["9 6", "5 15", "6 22", "6 15"],
        correct: 3,
        explanation: "The array is [[0, 1, 2, 3], [4, 5, 6, 7], [8, 9, 10, 11]]. Row 1, column 2 holds 6. Column 1 is [1, 5, 9], which sums to 15. The value 22 is the sum of row 1, not column 1."
    },
    {
        level: 2,
        question: "What does this code print?<pre>m = np.array([[1, 2], [3, 4], [5, 6]])\nprint(m.mean(axis=0))</pre>",
        options: ["[ 9. 12.]", "[3. 4.]", "3.5", "[1.5 3.5 5.5]"],
        correct: 1,
        explanation: "<code>axis=0</code> collapses the rows, leaving one mean per column: (1 + 3 + 5) / 3 = 3 and (2 + 4 + 6) / 3 = 4. [1.5 3.5 5.5] is what <code>axis=1</code> gives, one mean per row."
    },
    {
        level: 2,
        question: "What does this code print?<pre>x = np.array([3, -1, 4, -5, 9])\nx[x &lt; 0] = 0\nprint(x.sum())</pre>",
        options: ["22", "10", "-6", "16"],
        correct: 3,
        explanation: "The mask <code>x &lt; 0</code> picks out -1 and -5, and they are replaced by 0. The array becomes [3, 0, 4, 0, 9], which sums to 16. This one line does what ReLU does to a layer's outputs."
    },
    {
        level: 2,
        question: "What does this code print?<pre>a = np.arange(24).reshape(2, 3, 4)\nprint(a.shape, a[1, 0, 2])</pre>",
        options: ["(2, 3, 4) 18", "(4, 3, 2) 14", "(2, 3, 4) 14", "(2, 3, 4) 6"],
        correct: 2,
        explanation: "The array has 2 blocks of 3 rows of 4 numbers. Each block holds 12 numbers, so block 1 starts at 12; row 0 of that block is [12, 13, 14, 15], and position 2 in it is 14."
    },
    {
        level: 2,
        question: "What does this code print?<pre>a = np.array([[1], [2], [3]])\nb = np.array([10, 20])\nc = a + b\nprint(c.shape, c[2, 1])</pre>",
        options: ["(3, 2) 23", "(3, 1) 13", "(2, 3) 23", "A shape error is raised"],
        correct: 0,
        explanation: "a has shape (3, 1) and b has shape (2,). Broadcasting stretches a across 2 columns and b down 3 rows, giving (3, 2). The entry in row 2, column 1 is a's 3 plus b's 20, which is 23."
    },
    {
        level: 2,
        question: "A = np.array([[1, 2], [3, 4]]). What are <code>(A * A)[0, 1]</code> and <code>(A @ A)[0, 1]</code>?",
        options: ["4 and 10", "4 and 4", "10 and 4", "2 and 10"],
        correct: 0,
        explanation: "<code>*</code> multiplies matching entries, so the top-right entry is 2 × 2 = 4. <code>@</code> is matrix multiplication: row 0 of A dotted with column 1 of A is 1 × 2 + 2 × 4 = 10. Mixing these two operators up is a very common bug."
    },
    {
        level: 2,
        question: "What does this code print?<pre>x = np.array([5, 12, 7, 20, 3])\nprint(x[(x &gt; 4) &amp; (x &lt; 15)])</pre>",
        options: ["[12  7]", "[ 5 12  7]", "[ 5 12  7 20]", "[ True  True  True False False]"],
        correct: 1,
        explanation: "The mask is True where both conditions hold: 5, 12 and 7 are above 4 and below 15. Using the mask as an index keeps only those values. Printing the mask itself would show the True and False values."
    },
    {
        level: 2,
        question: "What does <code>np.ones((4, 3)) @ np.ones(3)</code> give?",
        options: ["Shape (4, 3), with every value 1.0", "Shape (4,), with every value 3.0", "A shape error is raised", "Shape (3,), with every value 4.0"],
        correct: 1,
        explanation: "(4, 3) @ (3,) gives (4,): one number per row. Each is the dot product of a row of three ones with a vector of three ones, which is 3.0."
    },
    {
        level: 3,
        question: "X has shape (100, 3). Which line subtracts each row's own mean from that row?",
        options: ["<code>X - X.mean(axis=0, keepdims=True)</code>", "<code>X - X.mean(axis=1, keepdims=True)</code>", "<code>X - X.mean(axis=1)</code>", "<code>X - X.mean(axis=0)</code>"],
        correct: 1,
        explanation: "Row means have shape (100,). To broadcast against (100, 3) they must be (100, 1), which <code>keepdims=True</code> provides. Without it, NumPy compares shapes from the right, sees 3 against 100, and raises an error. <code>axis=0</code> would subtract column means instead."
    },
    {
        level: 3,
        question: "<code>points</code> has shape (1000, 2) and <code>q</code> has shape (2,). Which line gives the straight-line distance from q to every point, as an array of shape (1000,)?",
        options: ["<code>np.sqrt((points - q) ** 2)</code>", "<code>points @ q</code>", "<code>np.sqrt(((points - q) ** 2).sum(axis=1))</code>", "<code>np.sqrt(((points - q) ** 2).sum(axis=0))</code>"],
        correct: 2,
        explanation: "<code>points - q</code> broadcasts q across all 1,000 rows. Squaring and summing along <code>axis=1</code> adds the x and y parts within each row, and the square root gives one distance per point. Summing along <code>axis=0</code> would mix all the points together and return only 2 numbers."
    },
    {
        level: 3,
        question: "What does this code print, and why?<pre>a = np.array([1, 2, 3])\na[0] = 2.9\nprint(a)</pre>",
        options: ["[2.9 2. 3.], as the array switches to floats", "[2 2 3], as an integer array drops the decimal part", "[3 2 3], as NumPy rounds to the nearest integer", "It raises an error, as 2.9 is not an integer"],
        correct: 1,
        explanation: "The array was created from integers, so its dtype is an integer type and it stays that way. Storing 2.9 cuts off the decimal part without any warning, leaving 2. If you need decimals, create the array as floats, for example <code>np.array([1, 2, 3], dtype=float)</code>. Silent bugs like this are why you check <code>a.dtype</code>."
    },
    {
        level: 3,
        question: "What does this code print, and why?<pre>a = np.arange(5)\nb = a[1:4]\nb[0] = 99\nprint(a)</pre>",
        options: ["[ 0 99  2  3  4], as a slice is a view of the same data", "[99  1  2  3  4], as b[0] refers to the first item of a", "[0 1 2 3 4], as a slice is a separate copy, like a list slice", "An error, as a slice of an array cannot be assigned to"],
        correct: 0,
        explanation: "Slicing a NumPy array does not copy it. <code>b</code> is a window onto items 1 to 3 of <code>a</code>, so writing to <code>b[0]</code> changes <code>a[1]</code>. This is different from Python lists, where a slice is a copy. Use <code>a[1:4].copy()</code> when you need an independent array."
    },
    {
        level: 3,
        question: "<code>scores</code> has shape (30, 5): 30 students and 5 tests. Which line gives each student's best score, and what shape is the result?",
        options: ["<code>scores.max(axis=1)</code>, with shape (5,)", "<code>scores.max()</code>, with shape (30, 5)", "<code>scores.max(axis=1)</code>, with shape (30,)", "<code>scores.max(axis=0)</code>, with shape (30,)"],
        correct: 2,
        explanation: "One result per student means that the 5 tests must be collapsed, and the tests run along axis 1. Collapsing axis 1 leaves the 30 students: shape (30,). <code>axis=0</code> would give the best score on each test, with shape (5,). The axis you name is the one that disappears."
    },
    {
        level: 3,
        question: "What does this code print, and what is the usual fix?<pre>x = np.array([1.0, np.nan, 3.0])\nprint(x.mean())</pre>",
        options: ["1.33; the missing value is counted as zero", "2.0; NumPy skips missing values automatically", "An error; nan cannot be stored in an array", "nan; use <code>np.nanmean(x)</code> to skip the missing value"],
        correct: 3,
        explanation: "Any sum that includes nan is nan, so the mean is nan too. NumPy does not skip missing values unless you ask: <code>np.nanmean(x)</code> gives 2.0. Pandas behaves differently and skips them by default, so it pays to know which library you are using."
    },
    {
        level: 3,
        question: "<code>a</code> has shape (3, 4) and <code>b</code> has shape (3,). What happens with <code>a + b</code>, and how do you add one value of <code>b</code> to each row of <code>a</code>?",
        options: ["An error, as 4 and 3 do not match; use <code>b[:, None]</code>", "An error, as arrays must have equal shapes; use a loop", "It works, adding b to each row; nothing more is needed", "It works, adding b to each column; use <code>b.T</code> for rows"],
        correct: 0,
        explanation: "Broadcasting lines shapes up from the right: 4 against 3 do not match and neither is 1, so NumPy raises an error. <code>b[:, None]</code> has shape (3, 1), which lines up as 3 rows and stretches across the 4 columns. Transposing a 1-D array does nothing."
    },
    {
        level: 3,
        question: "<code>scores = np.array([0.2, 0.9, 0.5, 0.7])</code>. Which expression gives the positions of the two highest scores, best first?",
        options: ["<code>np.argmax(scores)[:2]</code>", "<code>np.argsort(-scores)[::-1][:2]</code>", "<code>np.argsort(scores)[::-1][:2]</code>", "<code>np.sort(scores)[::-1][:2]</code>"],
        correct: 2,
        explanation: "<code>argsort</code> returns the positions that would sort the array: [0, 2, 3, 1]. Reversing gives [1, 3, 2, 0], and the first two are positions 1 and 3. <code>np.sort</code> returns the values (0.9 and 0.7), not where they are, and <code>argmax</code> gives only a single position. Negating the scores and also reversing cancels out, which gives the two lowest. This is how a model's top-k predictions are found."
    },
    {
        level: 4,
        question: "<code>img</code> holds an RGB photo with shape (480, 640, 3). Which expression turns it into a greyscale image of shape (480, 640) by averaging the three colour channels?",
        options: ["<code>img.mean(axis=2)</code>", "<code>img[:, :, 0]</code>", "<code>img.reshape(480, 640)</code>", "<code>img.mean(axis=0)</code>"],
        correct: 0,
        explanation: "The colour channels are the last axis (axis 2), so averaging along it leaves (480, 640). <code>axis=0</code> would average down the rows and give (640, 3). <code>reshape</code> fails, because 480 × 640 cannot hold all 480 × 640 × 3 values. Taking channel 0 alone has the right shape, but it keeps only the red values and averages nothing."
    },
    {
        level: 4,
        question: "A model outputs <code>scores</code> with shape (5, 3): 5 examples, 3 classes. <code>labels</code> has shape (5,) and holds the correct class numbers. Which line computes the accuracy?",
        options: ["<code>(scores.max(axis=1) == labels).mean()</code>", "<code>scores.argmax() == labels</code>", "<code>(scores.argmax(axis=0) == labels).mean()</code>", "<code>(scores.argmax(axis=1) == labels).mean()</code>"],
        correct: 3,
        explanation: "<code>argmax(axis=1)</code> gives the position of the highest score in each row, which is the predicted class. Comparing with the labels gives True or False per example, and the mean of those is the fraction correct. <code>max</code> returns the score itself rather than its position."
    },
    {
        level: 4,
        question: "<code>img</code> is a photo stored as an array of shape (100, 200, 3): height, width, colour. Which expression gives the left half of the photo, mirrored left to right?",
        options: ["<code>img[:, 100:, :][::-1, :, :]</code>", "<code>img[::-1, ::-1, :100]</code>", "<code>img[:, :100, :][:, ::-1, :]</code>", "<code>img[:50, :, :][::-1, :, :]</code>"],
        correct: 2,
        explanation: "Width is axis 1, so the left half is <code>img[:, :100, :]</code>, and reversing axis 1 with <code>::-1</code> mirrors it. <code>img[:50, :, :][::-1, :, :]</code> takes the top half and turns it upside down. Cropping and flipping an image are just the slicing rules you already know, applied to the right axis."
    },
    {
        level: 4,
        question: "<code>s</code> is an array holding your step count for each of 7 days. Which expression gives the change from each day to the next?",
        options: ["<code>s - s.mean()</code>", "<code>s[::-1] - s</code>", "<code>s[1:] - s[0]</code>", "<code>s[1:] - s[:-1]</code>"],
        correct: 3,
        explanation: "<code>s[1:]</code> is days 2 to 7 and <code>s[:-1]</code> is days 1 to 6. Subtracting them lines each day up with the day before, giving 6 differences. <code>s - s.mean()</code> compares each day with the weekly average instead. Shifting an array against itself is the standard way to study change over time."
    },
    {
        level: 4,
        question: "<code>rolls = np.random.randint(1, 7, size=(10000, 2))</code> simulates rolling two dice 10,000 times. Which expression estimates the probability that the two dice add up to 7?",
        options: ["<code>rolls.mean(axis=1) == 7</code>", "<code>(rolls.sum(axis=0) == 7).mean()</code>", "<code>(rolls.sum(axis=1) == 7).mean()</code>", "<code>(rolls == 7).mean()</code>"],
        correct: 2,
        explanation: "<code>rolls.sum(axis=1)</code> adds the two dice within each row, giving 10,000 totals. Comparing with 7 gives True or False for each, and the mean of those is the fraction of sevens, close to 1/6 ≈ 0.167. Simulation lets you check a probability answer with arrays you already know how to use."
    }
];
