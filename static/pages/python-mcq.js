const questions = [
    {
        question: "What is Python?",
        options: ["A high-level, interpreted programming language", "A low-level language compiled to machine code", "A markup language for structuring web pages", "A query language for relational databases"],
        correct: 0,
        explanation: "Python is a popular high-level programming language known for its readability and versatility."
    },
    {
        question: "How do you print 'Hello World' in Python?",
        options: ["printf('Hello World')", "print Hello World", "echo('Hello World')", "print('Hello World')"],
        correct: 3,
        explanation: "The print() function is used to output text to the console in Python."
    },
    {
        question: "Which symbol is used for comments in Python?",
        options: ["//", "--", "#", "/* */"],
        correct: 2,
        explanation: "In Python, the hash symbol (#) is used to start a single-line comment."
    },
    {
        question: "What is a list in Python?",
        options: ["An unordered collection of unique items", "A collection of key-value pairs", "An ordered, changeable collection of items", "An ordered collection that cannot be changed"],
        correct: 2,
        explanation: "A list is a mutable, ordered sequence of items, defined using square brackets []."
    },
    {
        question: "Why is Python popular for AI?",
        options: ["It does not need libraries to train models", "It has rich libraries such as NumPy, pandas and PyTorch", "It runs faster than C for heavy numerical work because it is interpreted", "It is the only programming language that GPUs are able to run"],
        correct: 1,
        explanation: "Python's popularity in AI stems from its simplicity and the vast collection of powerful libraries available for data science and machine learning."
    },
    {
        question: "How do you assign the value 10 to a variable named 'x'?",
        options: ["let x = 10", "x == 10", "x = 10", "int x = 10"],
        correct: 2,
        explanation: "In Python, the equals sign (=) is the assignment operator. It assigns the value on the right to the variable name on the left."
    },
    {
        question: "Which loop is best when you want to iterate through a list of items?",
        options: ["for loop", "while loop", "repeat loop", "do-while loop"],
        correct: 0,
        explanation: "A 'for' loop is designed to iterate over a sequence (like a list or string). Example: 'for item in list:'."
    },
    {
        question: "How do you define a function in Python?",
        options: ["fn my_function():", "def my_function():", "function my_function():", "def my_function:"],
        correct: 1,
        explanation: "The 'def' keyword is used to start a function definition, followed by the function name and parentheses."
    },
    {
        question: "What is a Dictionary in Python?",
        options: ["A collection of key-value pairs", "An unordered set of unique values", "A fixed sequence that cannot change", "An ordered list of values"],
        correct: 0,
        explanation: "Dictionaries store data values in key:value pairs. Example: {'name': 'Alice', 'age': 25}. You access values by their key."
    },
    {
        question: "How do you use code from another file or library (like 'math')?",
        options: ["require('math')", "using math", "include math", "import math"],
        correct: 3,
        explanation: "The 'import' keyword loads an external module so you can use its functions. Example: 'import math' allows you to use 'math.sqrt()'."
    },
    {
        level: 2,
        question: "What does this code print?<pre>nums = [4, 7, 1, 9, 2]\ntotal = 0\nfor n in nums[1:4]:\n    if n % 2 == 1:\n        total += n\nprint(total)</pre>",
        options: ["17", "16", "8", "19"],
        correct: 0,
        explanation: "<code>nums[1:4]</code> is [7, 1, 9]: index 4 is not included. All three are odd, so total = 7 + 1 + 9 = 17. The answer 19 adds every number from index 1 onwards, forgetting both the slice end and the odd-number test."
    },
    {
        level: 2,
        question: "What does this code print?<pre>words = ['ai', 'ml', 'ai', 'dl', 'ai']\ncounts = {}\nfor w in words:\n    counts[w] = counts.get(w, 0) + 1\nprint(counts['ai'], len(counts))</pre>",
        options: ["3 5", "3 3", "1 3", "2 3"],
        correct: 1,
        explanation: "<code>counts.get(w, 0)</code> returns the count so far, or 0 the first time a word is seen. 'ai' appears three times, and the dictionary ends with three keys: 'ai', 'ml' and 'dl'. Counting with a dictionary like this is a pattern you will reuse constantly."
    },
    {
        level: 2,
        question: "What does this code print?<pre>scores = [55, 82, 67, 91, 48]\nout = [s // 10 for s in scores if s &gt;= 60]\nprint(out)</pre>",
        options: ["[5, 8, 6, 9, 4]", "[8.2, 6.7, 9.1]", "[8, 6, 9]", "[82, 67, 91]"],
        correct: 2,
        explanation: "The <code>if</code> keeps only 82, 67 and 91. Then <code>//</code> is floor division, so each becomes 8, 6 and 9. Using <code>/</code> would give the decimals, and leaving out the filter would give all five."
    },
    {
        level: 2,
        question: "What does this code print?<pre>name = \"ada\"\nprint(f\"{name.upper()}-{len(name) * 2}\")</pre>",
        options: ["ADA-6", "ADA-adaada", "ADA-33", "ada-6"],
        correct: 0,
        explanation: "Inside the braces, Python runs the expression: <code>name.upper()</code> is 'ADA' and <code>len(name) * 2</code> is 3 × 2 = 6. <code>name * 2</code> would repeat the string, but here the multiplication is applied to its length."
    },
    {
        level: 2,
        question: "What does this code print?<pre>a = {1, 2, 3, 4}\nb = {3, 4, 5}\nprint(len(a &amp; b), len(a | b))</pre>",
        options: ["2 5", "3 5", "2 7", "5 2"],
        correct: 0,
        explanation: "<code>a &amp; b</code> is the intersection {3, 4}, with 2 items. <code>a | b</code> is the union {1, 2, 3, 4, 5}, with 5 items, because a set stores each value once. Adding the two sizes gives 7, which counts 3 and 4 twice."
    },
    {
        level: 2,
        question: "What does this code print?<pre>n = 20\nsteps = 0\nwhile n &gt; 1:\n    n = n // 2\n    steps += 1\nprint(steps)</pre>",
        options: ["3", "4", "5", "10"],
        correct: 1,
        explanation: "n goes 20 → 10 → 5 → 2 → 1, which is 4 halvings, and the loop stops as soon as n is no longer above 1. Note that 5 // 2 is 2, because <code>//</code> drops the remainder."
    },
    {
        level: 2,
        question: "What does this code print?<pre>s = \"machine\"\nprint(s[1:4], s[-2:])</pre>",
        options: ["mac ne", "ach in", "ach ne", "achi e"],
        correct: 2,
        explanation: "<code>s[1:4]</code> takes positions 1, 2 and 3: 'ach'. Position 4 is not included. <code>s[-2:]</code> takes the last two characters: 'ne'. Slicing works the same way on strings as on lists."
    },
    {
        level: 2,
        question: "What does this code print?<pre>prices = {'pen': 2, 'book': 8, 'bag': 25}\ncheap = [k for k, v in prices.items() if v &lt; 10]\nprint(cheap)</pre>",
        options: ["['pen', 'book', 'bag']", "[2, 8]", "['pen', 'book']", "['bag']"],
        correct: 2,
        explanation: "<code>.items()</code> gives each key with its value. The condition keeps the pairs whose value is under 10, and the comprehension collects the key <code>k</code>, not the value. Writing <code>v</code> at the front would give [2, 8]."
    },
    {
        level: 3,
        question: "What does this code print, and why?<pre>a = [1, 2, 3]\nb = a\nb.append(4)\nprint(len(a))</pre>",
        options: ["3, because append returns a new list each time", "3, because b is a separate copy of the whole list", "4, because a and b are two names for one list", "3, because len(a) was fixed when a was first created"],
        correct: 2,
        explanation: "<code>b = a</code> does not copy the list. It makes a second name for the same object, so appending through b changes what a sees too. To get an independent copy, write <code>b = a.copy()</code> or <code>b = a[:]</code>. This 'aliasing' causes many real bugs when data is passed to functions."
    },
    {
        level: 3,
        question: "What does this code print?<pre>def normalise(xs):\n    m = max(xs)\n    for i in range(len(xs)):\n        xs[i] = xs[i] / m\n\ndata = [2, 4, 8]\nresult = normalise(data)\nprint(result, data)</pre>",
        options: ["None [2, 4, 8]", "[0.25, 0.5, 1.0] [2, 4, 8]", "[0.25, 0.5, 1.0] [0.25, 0.5, 1.0]", "None [0.25, 0.5, 1.0]"],
        correct: 3,
        explanation: "The function has no <code>return</code>, so it gives back <code>None</code>. But it changes the list in place, and <code>data</code> is that same list, so <code>data</code> is now [0.25, 0.5, 1.0]. Decide on purpose whether a function should return a new value or change its input, and never rely on both."
    },
    {
        level: 3,
        question: "Which expression gives the second-largest distinct value in <code>xs = [5, 9, 9, 3]</code>, which is 5?",
        options: ["<code>sorted(xs)[-2]</code>", "<code>max(xs) - 1</code>", "<code>sorted(xs, reverse=True)[1]</code>", "<code>sorted(set(xs))[-2]</code>"],
        correct: 3,
        explanation: "<code>set(xs)</code> removes the duplicate 9, giving {3, 5, 9}; sorting and taking index -2 gives 5. <code>sorted(xs)[-2]</code> and <code>sorted(xs, reverse=True)[1]</code> both return 9, because the largest value appears twice. Testing with an input that has duplicates is what exposes the difference."
    },
    {
        level: 3,
        question: "What does this code print, and why?<pre>def add_bonus(score):\n    score = score + 5\n\nmarks = 70\nadd_bonus(marks)\nprint(marks)</pre>",
        options: ["75, as the function adds 5 to marks directly", "None, as the function does not return anything", "70, as the function only rebinds its own local name", "An error, as score does not exist outside the function"],
        correct: 2,
        explanation: "<code>score = score + 5</code> creates a new number and attaches the local name <code>score</code> to it. The outside name <code>marks</code> still refers to 70. To use the result, the function must <code>return score</code> and the caller must write <code>marks = add_bonus(marks)</code>. Compare this with a list, which a function can change in place."
    },
    {
        level: 3,
        question: "What does this code print, and why?<pre>nums = [1, 2, 2, 3]\nfor n in nums:\n    if n == 2:\n        nums.remove(n)\nprint(nums)</pre>",
        options: ["An error, as the list changes size during the loop", "[1, 2, 3], as removing shifts the list and one 2 is skipped", "[1, 2, 2, 3], as a list cannot be changed inside its own loop", "[1, 3], as each 2 is removed when the loop reaches it"],
        correct: 1,
        explanation: "The loop walks by position. At position 1 it finds a 2 and removes it, so the second 2 slides into position 1. The loop then moves on to position 2, which now holds 3, and the second 2 is never checked. Build a new list instead: <code>[n for n in nums if n != 2]</code>."
    },
    {
        level: 3,
        question: "You must store 50,000 students' scores by name and look up one name at a time, thousands of times. Which structure fits best, and why?",
        options: ["A set of names, as sets remove any duplicates", "A dictionary, as it finds a key in about one step", "A tuple of pairs, as tuples cannot be changed", "A list of pairs, as lists keep their items in order"],
        correct: 1,
        explanation: "A dictionary jumps straight to a key, however many there are. A list or tuple of pairs has to be scanned from the start, which is thousands of steps per lookup. A set is fast too, but it stores only the names and has nowhere to keep the scores. Choose a structure by the operation you need most."
    },
    {
        level: 3,
        question: "This function should return True only if every number in the list is positive. What does <code>all_positive([3, -1, 5])</code> return, and what is wrong?<pre>def all_positive(xs):\n    for x in xs:\n        if x &gt; 0:\n            return True\n    return False</pre>",
        options: ["True; the function is already correct", "False; the function is already correct", "False; it stops at the first number that is not positive", "True; it stops at the first positive number it finds"],
        correct: 3,
        explanation: "The function returns as soon as it sees 3, without looking at -1. It answers the question 'is any number positive?'. For 'all', reverse the logic: return False as soon as a number that is not positive appears, and return True only after the loop has finished."
    },
    {
        level: 3,
        question: "What does this code print, and why?<pre>s = \"cat\"\ns.upper()\nprint(s)</pre>",
        options: ["An error, as the result of upper() is not used", "Cat, as upper() changes the first letter only", "CAT, as upper() changes the string in place", "cat, as string methods return a new string"],
        correct: 3,
        explanation: "Strings cannot be changed. <code>s.upper()</code> builds a new string 'CAT' and hands it back, but this code throws it away. To keep it, write <code>s = s.upper()</code>. Lists behave differently: <code>xs.sort()</code> changes the list itself and returns None."
    },
    {
        level: 4,
        question: "<code>temps</code> is a list of hourly temperature readings. Which expression gives the biggest rise between one hour and the next?",
        options: ["<code>max(b - a for a, b in zip(temps, temps[1:]))</code>", "<code>max(a - b for a, b in zip(temps, temps[1:]))</code>", "<code>max(temps) - min(temps)</code>", "<code>temps[-1] - temps[0]</code>"],
        correct: 0,
        explanation: "<code>zip(temps, temps[1:])</code> pairs each reading with the next one, so <code>b - a</code> is each hour-to-hour change and <code>max</code> picks the largest. <code>max(temps) - min(temps)</code> is the full range over the whole day, which may be spread over many hours. Swapping to <code>a - b</code> finds the biggest fall instead of the biggest rise."
    },
    {
        level: 4,
        question: "A teammate's code removes duplicates from a list of 100,000 user IDs. It is correct but takes minutes. Why, and what is the fix?<pre>seen = []\nfor uid in ids:\n    if uid not in seen:\n        seen.append(uid)</pre>",
        options: ["The list grows as it runs; create it at full size first", "Plain loops are slow; use a list comprehension instead", "<code>append</code> copies the whole list each time; use <code>+=</code>", "<code>in</code> scans the whole list each time; use a set instead"],
        correct: 3,
        explanation: "Checking <code>uid not in seen</code> on a list looks at items one by one, so the loop does roughly n² / 2 comparisons: billions for 100,000 IDs. A set finds an item in about one step, making the whole job roughly n steps. Here Big O thinking from Algorithm Design explains a real slowdown."
    },
    {
        level: 4,
        question: "A weather station receives millions of readings and must be able to report the average so far at any moment, using very little memory. What should the program store?",
        options: ["Every reading in a list, summed again on request", "Only the most recent reading and the one before", "Only the running total and the count of readings", "A set of all the distinct readings seen so far"],
        correct: 2,
        explanation: "The average is total ÷ count, and both can be updated in one step when a reading arrives: <code>total += x</code> and <code>count += 1</code>. Nothing else needs to be kept. Asking 'what is the least I must remember?' turns a memory problem into two variables."
    },
    {
        level: 4,
        question: "A biologist stores a DNA sequence as a string such as <code>seq = 'ATGCGATA'</code> and wants a dictionary giving how many times each base appears. Which line does it?",
        options: ["<code>{seq.count(b) for b in seq}</code>", "<code>{b: seq.count(b) for b in set(seq)}</code>", "<code>{b: len(seq) for b in seq}</code>", "<code>[b for b in seq if seq.count(b) &gt; 1]</code>"],
        correct: 1,
        explanation: "<code>set(seq)</code> gives each base once, and the dictionary comprehension pairs every base with its count: {'A': 3, 'T': 2, 'G': 2, 'C': 1}. The list comprehension only collects the letters that repeat, and <code>{seq.count(b) for b in seq}</code> is a set of counts with no bases attached. Counting characters in DNA is the same task as counting words in text."
    },
    {
        level: 4,
        question: "Two clubs meet in the time slots <code>a = {'Mon 3pm', 'Wed 4pm', 'Fri 3pm'}</code> and <code>b = {'Wed 4pm', 'Thu 3pm'}</code>. Which expression is True exactly when the clubs clash?",
        options: ["<code>len(a &amp; b) &gt; 0</code>", "<code>a - b == set()</code>", "<code>len(a | b) &gt; 0</code>", "<code>a == b</code>"],
        correct: 0,
        explanation: "A clash means at least one shared slot, and <code>a &amp; b</code> is the set of shared slots. <code>a | b</code> is every slot used by either club, which is never empty. <code>a == b</code> is only True if the timetables are identical. Set operations answer everyday questions about overlap directly."
    }
];
