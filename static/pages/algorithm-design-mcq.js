const questions = [
    {
        question: "Why is Big O notation (e.g., O(n)) important in AI algorithm design?",
        options: ["It counts how many lines of code the algorithm has", "It shows how much memory the computer has available", "It shows how running time grows as the input size n grows", "It gives the exact running time of the code in seconds"],
        correct: 2,
        explanation: "In AI, we deal with massive datasets. An O(n²) algorithm might work for 100 items but will fail for 1 million. Knowing the complexity helps choose efficient algorithms for training and inference. Example: Linear search O(n) vs Binary search O(log n)."
    },
    {
        question: "What is the defining characteristic of a Greedy Algorithm?",
        options: ["It takes the best-looking choice at each step without looking back", "It stores answers to subproblems so they are not recomputed", "It tries every possible combination and keeps the best one", "It splits the problem in half and solves each half separately"],
        correct: 0,
        explanation: "Greedy algorithms make the best immediate decision without looking ahead. They are fast but not always perfect. Example: In a 'change making' problem, taking the largest coin first is a greedy strategy."
    },
    {
        question: "How does the Divide and Conquer strategy apply to processing large AI datasets?",
        options: ["Process the whole dataset in a single pass on one very powerful machine", "Keep only a random half of the data at each step to save processing time", "Split the data into chunks, process each, then combine the results", "Sort the data first, then process it in order"],
        correct: 2,
        explanation: "Processing terabytes of data on one machine is impossible. Divide and Conquer allows us to split the work across thousands of machines (like in distributed training), process chunks independently, and aggregate the gradients."
    },
    {
        question: "When should you use Dynamic Programming?",
        options: ["When the input is too large to fit in memory", "When subproblems are completely independent of each other", "When each choice can be made without considering later steps", "When subproblems overlap and their answers can be reused"],
        correct: 3,
        explanation: "DP is an optimisation technique that stores the results of expensive function calls and reuses them (memoisation). In AI, it's used in algorithms like the Viterbi algorithm for speech recognition."
    },
    {
        question: "In the K-Nearest Neighbours (K-NN) algorithm, what does 'K' represent?",
        options: ["How many clusters the data is grouped into before any predictions are made", "How many features each data point has in the input space", "How many classes the data is divided into", "How many nearest neighbours vote on the prediction"],
        correct: 3,
        explanation: "K is a hyperparameter. If K=3, the algorithm looks at the 3 closest data points. If 2 are 'Cats' and 1 is 'Dog', it predicts 'Cat'. Choosing the right K is crucial for balancing noise sensitivity vs smoothing."
    },
    {
        question: "What is Breadth-First Search (BFS) used for?",
        options: ["Sorting the nodes of a graph by their value", "Finding the shortest path in a graph with weighted edges", "Finding the shortest path in a graph with unweighted edges", "Exploring one branch fully before trying the next"],
        correct: 2,
        explanation: "BFS explores a graph layer by layer, visiting all neighbours of a node before moving deeper. It's guaranteed to find the shortest path in unweighted graphs."
    },
    {
        question: "What is the typical time complexity of efficient sorting algorithms like Merge Sort?",
        options: ["O(log n)", "O(n log n)", "O(n)", "O(n²)"],
        correct: 1,
        explanation: "While simple sorts like Bubble Sort are O(n²), efficient algorithms like Merge Sort and Quick Sort (average case) run in O(n log n), making them much faster for large datasets."
    },
    {
        question: "What is Recursion?",
        options: ["A function that runs in parallel on several processors", "A loop that keeps repeating until a stopping condition becomes false", "A function that stores its earlier results in a table so they can be reused later", "A function that solves a problem by calling itself on smaller inputs"],
        correct: 3,
        explanation: "Recursion is a technique where a problem is solved by breaking it down into smaller, self-similar subproblems. Example: Calculating Factorial(5) = 5 * Factorial(4)."
    },
    {
        question: "What is the primary purpose of a Hash Map (Dictionary)?",
        options: ["Keeping items in sorted order for fast range searches", "Fast lookup of values by key, in O(1) time on average", "Storing items in the order they were added", "Storing items so the smallest is always removed first"],
        correct: 1,
        explanation: "Hash maps map 'keys' to 'values', allowing you to instantly look up a value (like a phone number) if you know the key (the name), without searching through the whole list."
    },
    {
        question: "What does Space Complexity measure?",
        options: ["How much extra memory an algorithm uses as the input grows", "How many steps the algorithm needs for the smallest input", "How long an algorithm takes as the input grows", "How much disk space the program file takes up"],
        correct: 0,
        explanation: "Just like Time Complexity measures speed, Space Complexity ensures our algorithm doesn't crash by using more memory than the computer has available."
    },
    {
        level: 2,
        question: "What value does <code>count</code> have after this code runs with n = 5, and how does the work grow as n grows?<pre>count = 0\nfor i in range(n):\n    for j in range(i):\n        count += 1</pre>",
        options: ["25, and it grows as O(n²)", "10, and it grows as O(n²)", "5, and it grows as O(n)", "10, and it grows as O(n)"],
        correct: 1,
        explanation: "The inner loop runs 0, 1, 2, 3 and 4 times: 10 in total. In general that is n(n - 1) / 2, and Big O keeps only the fastest-growing term, n². Doubling n makes the work about four times larger."
    },
    {
        level: 2,
        question: "A sorted list holds 1,000,000 items. About how many comparisons does binary search need in the worst case?",
        options: ["About 500,000", "About 100", "About 20", "About 1,000"],
        correct: 2,
        explanation: "Each comparison halves what is left. 2²⁰ is 1,048,576, so about 20 halvings shrink a million items to one. A linear search could need all 1,000,000, and averages 500,000."
    },
    {
        level: 2,
        question: "Binary search looks for 34 in [3, 8, 15, 21, 34, 55, 89] using mid = (lo + hi) // 2. Which values does it examine, in order?",
        options: ["21, then 55, then 34", "15, then 34", "21, then 34", "3, 8, 15, 21, then 34"],
        correct: 0,
        explanation: "lo = 0, hi = 6: mid = 3, value 21, too small, so lo = 4. Now mid = (4 + 6) // 2 = 5, value 55, too big, so hi = 4. Now mid = 4, value 34: found. Tracing by hand like this is the best way to catch off-by-one mistakes in your own code."
    },
    {
        level: 2,
        question: "One pass of bubble sort walks from left to right, comparing each neighbouring pair and swapping them if they are in the wrong order. What is [5, 2, 8, 1] after one pass?",
        options: ["[2, 1, 5, 8]", "[2, 5, 1, 8]", "[1, 2, 5, 8]", "[2, 5, 8, 1]"],
        correct: 1,
        explanation: "Compare 5 and 2: swap, giving [2, 5, 8, 1]. Compare 5 and 8: leave. Compare 8 and 1: swap, giving [2, 5, 1, 8]. After one pass the largest value has 'bubbled' to the end, but the list is not yet sorted."
    },
    {
        level: 2,
        question: "What is the Big O running time of this code as n grows?<pre>for i in range(n):\n    print(i)\n\nfor i in range(n):\n    for j in range(10):\n        print(i, j)</pre>",
        options: ["O(log n)", "O(10n²)", "O(n²)", "O(n)"],
        correct: 3,
        explanation: "The first loop does n steps. The second does n × 10 steps, because the inner loop always runs exactly 10 times whatever n is. In total that is 11n steps, and Big O drops the constant: O(n). Nested loops only give n² when both of them grow with n."
    },
    {
        level: 2,
        question: "An O(n²) algorithm takes 2 seconds on 1,000 items. Roughly how long will it take on 10,000 items?",
        options: ["About 4 seconds", "About 200 seconds", "About 20 seconds", "About 2,000 seconds"],
        correct: 1,
        explanation: "The input is 10 times larger, and the work grows with its square: 10² = 100 times more. 2 × 100 = 200 seconds. An O(n) algorithm would need only 20 seconds, which shows why the growth rate matters more than the starting speed."
    },
    {
        level: 2,
        question: "Linear search looks for 4 in the list [7, 3, 9, 4, 8], checking from the left. How many items does it check in total, counting the 4 itself?",
        options: ["1", "5", "4", "3"],
        correct: 2,
        explanation: "It checks 7, 3 and 9, then finds 4 at the fourth comparison and stops. If the value were not in the list, it would have to check all 5."
    },
    {
        level: 2,
        question: "What is the Big O running time of this loop as n grows?<pre>i = n\nwhile i &gt; 1:\n    i = i // 2</pre>",
        options: ["O(n)", "O(n²)", "O(log n)", "O(1)"],
        correct: 2,
        explanation: "i is halved on every pass, so the loop runs about log₂(n) times: 10 passes for n = 1,024 and only 20 for a million. Any loop that halves its work each time is O(log n)."
    },
    {
        level: 3,
        question: "You must decide whether any two numbers in a list of 1,000,000 add up to a target. Method A compares every pair. Method B sorts the list, then moves two pointers inwards. Method C stores each number in a set and looks up the partner it needs. How do they rank?",
        options: ["All three are equal, as each one reads every number", "A is fastest, as it needs no extra memory or sorting", "C is fastest (about n), then B (n log n), then A (n²)", "B is fastest, as sorting always beats using a set"],
        correct: 2,
        explanation: "A does about n² / 2 = 500 billion comparisons. B is dominated by the sort, about n log n = 20 million steps. C does one set lookup per number, about 1 million steps. C pays for its speed with extra memory, a common trade between time and space."
    },
    {
        level: 3,
        question: "With coins worth 1, 3 and 4, you must make a total of 6 using as few coins as possible. What does the greedy rule 'always take the largest coin that fits' give, and is it the best?",
        options: ["Greedy uses 3 coins (4 + 1 + 1); the best is 2 (3 + 3)", "Greedy uses 2 coins (3 + 3), which is the best", "Greedy uses 6 coins (all 1s); the best is 2 (3 + 3)", "Greedy uses 3 coins (4 + 1 + 1), which is the best"],
        correct: 0,
        explanation: "Greedy takes the 4 first and is then forced to use 1 + 1. Taking a 3 first looks worse at that moment but leads to 3 + 3. A greedy choice never looks ahead, so it is only safe when you can argue that the locally best choice is always part of a best overall answer. Dynamic programming checks every sub-total instead."
    },
    {
        level: 3,
        question: "A plain recursive <code>fib(n)</code> calls itself twice and takes far too long for n = 40. With memoisation (storing each answer once), roughly how many different sub-problems are solved for <code>fib(40)</code>?",
        options: ["About 1,600: every pair of values is compared", "About 80: each value is computed exactly two times", "About 41: each fib(k) is solved once and reused", "About 2⁴⁰: each call still makes two more calls"],
        correct: 2,
        explanation: "There are only 41 different questions, fib(0) to fib(40). Plain recursion asks the same ones again and again, which is what makes it exponential. Storing each answer the first time turns hundreds of millions of calls into about 41 real computations. Spotting repeated sub-problems is the key insight behind dynamic programming."
    },
    {
        level: 3,
        question: "You must look up 1,000,000 different values in an unsorted list of 1,000,000 items. Which plan is the most efficient?",
        options: ["Sort the list again before each of the lookups", "Use binary search straight away on the unsorted list of items", "Use linear search every time, as sorting is too slow", "Sort the list once, then use binary search for every lookup"],
        correct: 3,
        explanation: "Linear search each time costs about n × n = a million million steps. Sorting once costs about n log n ≈ 20 million steps, and then each of the million lookups takes about 20 more. Binary search on unsorted data gives wrong answers. Paying once to organise the data is worth it when you will use it many times."
    },
    {
        level: 3,
        question: "Merge sort keeps halving a list until the pieces have one item, then merges them back, doing about n steps of work at each level of halving. For n = 1,024, how many levels are there, and roughly how much work in total?",
        options: ["2 levels, so about 2,000 steps", "1,024 levels, so about a million steps", "10 levels, so about 10 steps", "10 levels, so about 10,000 steps"],
        correct: 3,
        explanation: "1,024 halves to 1 in 10 steps, because 2¹⁰ = 1,024. Each level merges all n items once, so the total is about 10 × 1,024 ≈ 10,000 steps. That is where 'n log n' comes from. A simple n² sort would take about a million steps."
    },
    {
        level: 3,
        question: "This function should return the largest number in a list. For which input does it give a wrong answer?<pre>def largest(xs):\n    best = 0\n    for x in xs:\n        if x &gt; best:\n            best = x\n    return best</pre>",
        options: ["[-5, -2, -9]: it returns 0, which is not in the list", "[3, 3, 3]: it returns 3 after only one comparison", "[1, 9, 4]: it returns 4, the last item it looked at", "[7]: it returns 0, as the loop never runs for one item"],
        correct: 0,
        explanation: "Starting <code>best</code> at 0 quietly assumes that some number in the list is at least 0. With all negative numbers nothing beats 0, so 0 is returned. Starting from <code>xs[0]</code> fixes it. An algorithm is only correct if it works for every valid input, so hunt for the input that breaks your hidden assumption."
    },
    {
        level: 3,
        question: "To check a list for duplicates you can compare every pair, which is O(n²) and needs no extra memory, or use a set, which is O(n) but stores up to n items. When is comparing every pair the reasonable choice?",
        options: ["When the list is short and memory is very tight", "When the items are already sorted in order", "When the list is long but speed matters most", "When the list has millions of items"],
        correct: 0,
        explanation: "For 20 items on a tiny device, 190 comparisons are instant and no extra memory is used. For a million items, n² is 500 billion comparisons and the set wins easily. Time and memory can often be traded for one another, and the right choice depends on the size of the problem and the machine."
    },
    {
        level: 3,
        question: "What happens when <code>countdown(3)</code> is called?<pre>def countdown(n):\n    print(n)\n    countdown(n - 1)</pre>",
        options: ["It prints 3 once and then returns", "It prints 3, 2, 1, 0 and then stops, as n cannot go below zero", "It prints nothing, as it calls itself first", "It never stops by itself and ends in a RecursionError"],
        correct: 3,
        explanation: "The function prints 3, 2, 1, 0, -1, -2 and so on, because nothing ever tells it to stop. Python halts it with a RecursionError after about a thousand calls. Every recursive function needs a base case that ends the chain, such as returning straight away when <code>n &lt; 0</code>."
    },
    {
        level: 4,
        question: "A k-NN service stores 1,000,000 points and compares each query with every one of them. It must now answer 1,000 queries per second. What is the bottleneck, and what is a sensible fix?",
        options: ["Each query costs O(1); use a faster sorting algorithm", "Each query costs O(n); use an index to search only nearby points", "Each query costs O(log n); nothing needs to change", "Each query costs O(n²); use a much smaller value of k to cut the work"],
        correct: 1,
        explanation: "One query means a million distance calculations, so 1,000 queries per second means a billion per second. Changing k does not help, because every distance is still computed. An index such as a tree, or an approximate nearest-neighbour search, organises the points in advance so that each query looks at only a small fraction. Vector databases are built on this idea."
    },
    {
        level: 4,
        question: "One room is available. The sessions (start to end) are A 1–4, B 3–5, C 0–6, D 5–7, E 3–9, F 5–9, G 6–10 and H 8–11. Using the greedy rule 'always pick the session that finishes earliest and does not clash', how many sessions can be held?",
        options: ["2 sessions: C and G", "4 sessions: A, B, D and H", "3 sessions: C, G and H", "3 sessions: A, D and H"],
        correct: 3,
        explanation: "A finishes first (at 4). The next session starting at 4 or later that finishes earliest is D (5–7), then H (8–11): three sessions. B clashes with A, and G clashes with H. Finishing early leaves the most room for what follows, which is why this particular greedy rule can be proved to give the best answer for this problem."
    },
    {
        level: 4,
        question: "In a guessing game, a friend picks a whole number from 1 to 1,000 and answers 'higher', 'lower' or 'correct' after each guess. What is the smallest number of guesses that is always enough?",
        options: ["1,000", "10", "500", "32"],
        correct: 1,
        explanation: "Guess the middle of what remains, and each answer removes half of the possibilities: 1,000 → 500 → 250 → ... After 10 guesses fewer than one number is left, because 2¹⁰ = 1,024 is more than 1,000. This is binary search played as a game."
    },
    {
        level: 4,
        question: "A delivery driver plans a route by always driving to the nearest house not yet visited. What kind of algorithm is this, and what can be said about the route?",
        options: ["Brute force: it compares every possible route", "Dynamic programming: slow, but always the shortest", "Greedy: quick to compute, but not always the shortest", "Divide and conquer: it splits the houses into two halves"],
        correct: 2,
        explanation: "Taking the best-looking next step without looking ahead is a greedy strategy. It is fast and often gives a reasonable route, but an early choice can force a long trip back later, so the result is not guaranteed to be the shortest. For this problem, checking every route is impossibly slow once there are more than a few houses."
    },
    {
        level: 4,
        question: "A 20-team league has every pair of teams play once. A 20-team knockout removes one team per match until a winner is left. How many matches does each format need?",
        options: ["190 in the league and 19 in the knockout", "190 in the league and 10 in the knockout", "400 in the league and 20 in the knockout", "40 in the league and 19 in the knockout"],
        correct: 0,
        explanation: "League: each of the 20 teams plays 19 others, and every match is counted twice, so 20 × 19 / 2 = 190. Knockout: 19 teams must be eliminated, one per match, so 19 matches. One format grows like n² and the other like n, which is Big O turning up in a fixture list."
    }
];
