const questions = [
    {
        question: "What is debugging?",
        options: ["Finding and fixing errors in code", "Making working code run faster", "Writing tests before writing code", "Rewriting code so it is easier to read"],
        correct: 0,
        explanation: "Debugging is the systematic process of finding and resolving bugs (defects or problems) that prevent correct operation."
    },
    {
        question: "What is 'print statement debugging'?",
        options: ["Printing the source code to read it on paper", "Adding print() calls to show values as the code runs", "Printing only the final output once the program ends", "Printing the error message to a log file automatically"],
        correct: 1,
        explanation: "Print debugging is a simple but effective technique where you output variable values to understand the program state."
    },
    {
        question: "What is a breakpoint?",
        options: ["A line where the program exits for good", "An error that stops the program from running at all until it is fixed", "A comment that marks code which still needs fixing before the next release", "A marker where execution pauses so you can inspect the program"],
        correct: 3,
        explanation: "A breakpoint is a marker that tells the debugger to pause execution at a specific line of code."
    },
    {
        question: "What does a traceback (or stack trace) tell you?",
        options: ["Every line of code that has run since the program started", "The list of libraries the program imports", "The chain of function calls that led to the error", "The values of every variable when the program started"],
        correct: 2,
        explanation: "A traceback shows the call stack at the time an exception occurred, helping you locate where the error originated."
    },
    {
        question: "Why is logging better than print statements for production code?",
        options: ["It hides errors from the user completely", "It fixes simple errors automatically before they reach the user", "It supports severity levels and can send output to files", "It always runs faster than print() because it writes nothing to the screen"],
        correct: 2,
        explanation: "Logging provides a flexible way to record events, with different severity levels (INFO, WARNING, ERROR) and output handlers."
    },
    {
        question: "What is the difference between a Syntax Error and a Logic Error?",
        options: ["Syntax errors happen only in loops; logic errors happen anywhere", "Syntax errors are found by tests; logic errors by the interpreter", "Syntax errors give wrong results; logic errors stop the code running", "Syntax errors stop the code running; logic errors give wrong results"],
        correct: 3,
        explanation: "A syntax error is like a typo in a language (e.g., missing a colon). A logic error is like following a recipe correctly but using salt instead of sugar."
    },
    {
        question: "What is 'Rubber Duck Debugging'?",
        options: ["Explaining your code line by line to find the flaw yourself", "Adding print statements to every line of the code", "Asking a teammate to review the code for you", "Using a debugger tool to step through code line by line"],
        correct: 0,
        explanation: "By forcing yourself to articulate the problem and your code's logic aloud, you often spot the discrepancy between what you *thought* the code was doing and what it *actually* does."
    },
    {
        question: "Which of these is a common feature of an IDE to help with debugging?",
        options: ["A feature that runs your code on several computers", "A debugger with breakpoints and step-by-step execution", "A setting that hides warnings from the editor", "A tool that rewrites your code to remove all bugs"],
        correct: 1,
        explanation: "A debugger lets you set breakpoints, run the code one line at a time and inspect each variable as it changes, so you can see exactly where the program's state goes wrong. No tool can remove every bug for you, and hiding warnings only hides the clues."
    },
    {
        question: "What is Unit Testing?",
        options: ["Testing the whole application from end to end", "Testing the program on different operating systems", "Testing how fast the program runs under heavy load", "Testing small units, such as one function, on their own"],
        correct: 3,
        explanation: "Unit tests verify that small 'units' of code (like a single function) return the expected output for a given input, making it easier to catch bugs when changes are made."
    },
    {
        question: "When you encounter an error message you don't understand, what is a good first step?",
        options: ["Rewrite the whole function from scratch using a different approach", "Wrap the code in try/except so the error message is hidden from the user", "Read it carefully, then search for it to find similar cases", "Restart the computer and run the code again"],
        correct: 2,
        explanation: "Developers constantly rely on community knowledge. It is highly likely that someone else has encountered the exact same error and posted a solution online."
    },
    {
        level: 2,
        question: "What is the most direct conclusion from this traceback?<pre>Traceback (most recent call last):\n  File \"train.py\", line 12, in &lt;module&gt;\n    acc = evaluate(model, data)\n  File \"train.py\", line 5, in evaluate\n    return correct / len(data)\nZeroDivisionError: division by zero</pre>",
        options: ["Line 12 contains a syntax error", "<code>data</code> was empty, so <code>len(data)</code> was 0 on line 5", "<code>correct</code> was 0 when line 5 was reached", "<code>model</code> was never defined before line 12"],
        correct: 1,
        explanation: "Read from the bottom: the error is a division by zero, on line 5, in <code>evaluate</code>. The only divisor there is <code>len(data)</code>, so <code>data</code> had no items. A zero numerator (<code>correct</code>) is fine. The next step is to find out why the data arrived empty, which line 12 tells you where to start looking."
    },
    {
        level: 2,
        question: "Which error does this code raise?<pre>ages = {'ali': 15, 'bea': 16}\nprint(ages['Ali'])</pre>",
        options: ["TypeError", "KeyError", "NameError", "IndexError"],
        correct: 1,
        explanation: "Dictionary keys are case-sensitive, so 'Ali' is not the same key as 'ali'. Asking for a key that is not there raises a KeyError. A NameError would mean the variable <code>ages</code> itself did not exist."
    },
    {
        level: 2,
        question: "This function should return the last three items of a list. What does it actually print?<pre>def last_three(xs):\n    return xs[len(xs) - 3 : len(xs) - 1]\n\nprint(last_three([1, 2, 3, 4, 5]))</pre>",
        options: ["[4, 5]", "[3, 4]", "[3, 4, 5]", "[2, 3, 4]"],
        correct: 1,
        explanation: "With 5 items the slice is <code>xs[2:4]</code>. The end index is not included, so it returns items 2 and 3: [3, 4]. This is a classic off-by-one error. The simple and correct version is <code>xs[-3:]</code>."
    },
    {
        level: 2,
        question: "Which error does this code raise?<pre>total = 0\nfor x in ['3', '4']:\n    total += x</pre>",
        options: ["SyntaxError", "NameError", "ValueError", "TypeError"],
        correct: 3,
        explanation: "The list holds strings, and Python will not add a string to an integer: <code>0 + '3'</code> raises a TypeError. Converting first with <code>int(x)</code> fixes it. A ValueError would appear if the type were right but the value unusable, as in <code>int('abc')</code>."
    },
    {
        level: 2,
        question: "This function is meant to return n factorial, so <code>f(4)</code> should be 24. What does it print, and what is the fix?<pre>def f(n):\n    result = 1\n    for i in range(1, n):\n        result *= i\n    return result\n\nprint(f(4))</pre>",
        options: ["0; result should start at 0, not 1", "10; the *= should be changed to +=", "6; the range should run to n + 1", "24; the function is already correct"],
        correct: 2,
        explanation: "<code>range(1, 4)</code> gives 1, 2 and 3, so the result is 1 × 2 × 3 = 6. The 4 is never used, because a range stops before its end value. <code>range(1, n + 1)</code> gives 24."
    },
    {
        level: 2,
        question: "What happens when Python runs <code>int(\"3.7\")</code>?",
        options: ["It returns 4", "It raises a ValueError", "It returns 3", "It raises a TypeError"],
        correct: 1,
        explanation: "<code>int()</code> accepts a string only if it looks like a whole number. The type (a string) is acceptable but this particular value is not, so the error is a ValueError. <code>int(float(\"3.7\"))</code> gives 3."
    },
    {
        level: 2,
        question: "Which error does this code raise?<pre>total = 5\nprint(totl)</pre>",
        options: ["TypeError", "KeyError", "AttributeError", "NameError"],
        correct: 3,
        explanation: "<code>totl</code> is a misspelling, and Python has never seen that name, so it raises <code>NameError: name 'totl' is not defined</code>. A KeyError is for a missing dictionary key, and an AttributeError is for a missing method or property."
    },
    {
        level: 2,
        question: "What happens when this code runs?<pre>nums = [3, 1, 2]\nnums = nums.sort()\nprint(nums[0])</pre>",
        options: ["An IndexError, as the list is now empty", "A TypeError, as <code>sort()</code> returned None", "It prints 1, the smallest item", "It prints 3, the first item"],
        correct: 1,
        explanation: "<code>list.sort()</code> sorts the list in place and returns None. The second line replaces the list with that None, and <code>None[0]</code> raises <code>TypeError: 'NoneType' object is not subscriptable</code>. Write <code>nums.sort()</code> alone, or <code>nums = sorted(nums)</code>."
    },
    {
        level: 3,
        question: "A data pipeline has 8 stages. The input to stage 1 is correct and the output of stage 8 is wrong. One stage is faulty, and every output from that stage onwards is wrong. Checking the output of any one stage takes 10 minutes. Which strategy finds the faulty stage with the fewest checks in the worst case?",
        options: ["Check the middle stage, then halve the range: 3 checks", "Check the stages in a random order: about 4 checks", "Check stages 2, 4, 6 and 8 in turn: up to 4 checks", "Check each stage in order from stage 1: up to 8 checks"],
        correct: 0,
        explanation: "If the output of stage 4 is right, the fault is in stages 5 to 8; if wrong, in stages 1 to 4. Each check halves the suspects: 8 → 4 → 2 → 1, so 3 checks are enough. It relies on the error showing in every later output. This is binary search applied to debugging, and it works the same way on a long list of code changes."
    },
    {
        level: 3,
        question: "A score of exactly 50 should count as a pass. What does this code print, and what is the right fix?<pre>def count_passed(scores, pass_mark=50):\n    passed = 0\n    for s in scores:\n        if s &gt; pass_mark:\n            passed += 1\n    return passed\n\nprint(count_passed([50, 49, 75, 50]))</pre>",
        options: ["It prints 1; indent the return line", "It prints 2; change <code>&gt;</code> to <code>&gt;=</code>", "It prints 3; no fix is needed", "It prints 1; change <code>&gt;</code> to <code>&gt;=</code>"],
        correct: 3,
        explanation: "Only 75 is strictly greater than 50, so it prints 1, but the two scores of exactly 50 should pass too, giving 3. The comparison should be <code>&gt;=</code>. Boundary values such as 'exactly the pass mark' are where logic bugs hide, so always include them in your tests."
    },
    {
        level: 3,
        question: "Your first attempt at a difficult prediction task scores 100% on the training set and 100% on the test set. What should you suspect first?",
        options: ["Overfitting, as the model has memorised the training set", "A lucky random seed, so rerun it and average the scores", "Data leakage, such as the answer hiding in the inputs", "Nothing: the model is simply an excellent design"],
        correct: 2,
        explanation: "A perfect score on a hard problem is a warning sign, not a celebration. Common causes are test rows that also appear in the training data, or a feature that directly contains the label. Check for duplicates between the sets and look at which features the model relies on before believing the result."
    },
    {
        level: 3,
        question: "You are testing a function that should return the median of a list. Which single test input is most likely to expose a bug?",
        options: ["[1, 2, 3]: already sorted, with an odd number of items", "[7]: a list holding a single item", "[2, 2, 2]: three items that are all the same", "[5, 1, 4, 2]: unsorted, with an even number of items"],
        correct: 3,
        explanation: "The two classic median bugs are forgetting to sort and mishandling an even-length list, where the answer is the average of the two middle values (here 3.0). The unsorted, even-length list [5, 1, 4, 2] triggers both. The others would pass even with those bugs present. Good tests aim at the places where code is most likely to be wrong."
    },
    {
        level: 3,
        question: "What does <code>print(0.1 + 0.2 == 0.3)</code> show, and what is the right way to make such a comparison?",
        options: ["True; Python rounds floats to 15 digits before comparing", "False; compare using a small tolerance instead", "True; decimal numbers are stored exactly", "False; convert both sides to strings before comparing"],
        correct: 1,
        explanation: "Computers store most decimals in binary only approximately, and 0.1 + 0.2 comes out as 0.30000000000000004. Compare with a tolerance: <code>abs(a - b) &lt; 1e-9</code> or <code>math.isclose(a, b)</code>. This matters whenever you check a computed loss or accuracy against an expected value."
    },
    {
        level: 3,
        question: "A training script crashes on roughly one run in five, with no change to the code. What is the most useful first step?",
        options: ["Add more training data so that the randomness averages itself out", "Rerun it until it passes, then save that model", "Wrap the loop in try/except so that a crashed run restarts", "Fix the random seeds so that the failure can be repeated"],
        correct: 3,
        explanation: "A bug you cannot trigger on demand cannot be studied. The runs differ only in their random numbers (shuffling, initial weights), so fixing the seeds makes every run identical, and trying a few seeds finds one that fails every time. After that, the usual debugging loop applies."
    },
    {
        level: 3,
        question: "A function should take 10% off a price, so <code>discount(200, 10)</code> should give 180. What does it print, and what is the bug?<pre>def discount(price, pct):\n    return price - price * pct\n\nprint(discount(200, 10))</pre>",
        options: ["-1800; pct must be divided by 100 first", "20; the function returns only the discount", "190; the subtraction is the wrong way round", "180; the function is already correct"],
        correct: 0,
        explanation: "200 - 200 × 10 = 200 - 2,000 = -1,800. The function treats 10 as 'ten times' and not 'ten per cent'. Using <code>pct / 100</code> gives 200 - 20 = 180. An answer that is wildly the wrong size often points to a units mistake."
    },
    {
        level: 3,
        question: "A data pipeline loads a file, cleans it, builds features and trains a model. Where is the best place to check that the 'age' column contains no negative numbers?",
        options: ["Just before training, as the last possible moment to check", "After cleaning, since cleaning removes bad values anyway", "Straight after loading, before bad values can spread", "After training, by looking closely at the model's accuracy"],
        correct: 2,
        explanation: "A bad value is easiest to understand at the point where it enters. Three steps later it has been averaged, scaled and merged into features, and the only symptom is a model that is slightly worse for no clear reason. A one-line check such as <code>assert (df['age'] &gt;= 0).all()</code> straight after loading stops the pipeline at the cause."
    },
    {
        level: 4,
        question: "A chatbot replies in the wrong language for roughly 1 message in 50. Which approach follows the debugging loop best?",
        options: ["Collect failing messages, find what they share, then test it", "Wait for more reports, as 1 in 50 is too rare to study", "Retrain the model on more data and check the rate again", "Change several settings at once and see whether the rate drops"],
        correct: 0,
        explanation: "Rare bugs still have causes. Gathering the failing cases lets you form a hypothesis (for example, 'messages with emoji only'), and writing a new message designed to trigger it tests that hypothesis. Changing many things at once may hide the bug without telling you what it was."
    },
    {
        level: 4,
        question: "A digit classifier's training loss falls smoothly to a low value, but its test accuracy is 10%, the same as random guessing among 10 digits. Which bug explains both facts?",
        options: ["Training was stopped a few epochs too early", "The network was too small to learn the digit shapes", "Test images were prepared differently from training images", "The learning rate was far too high throughout training"],
        correct: 2,
        explanation: "Reason by elimination. A learning rate that is too high, or a model that is too small, would stop the training loss from falling nicely. Overfitting lowers test accuracy, but rarely all the way to pure chance. Chance-level accuracy with good training loss points to a mismatch, such as test pixels left at 0 to 255 while training pixels were scaled to 0 to 1, or labels lined up with the wrong images."
    },
    {
        level: 4,
        question: "Three plants on a windowsill are dying. The suspects are too much water, too little light and the wrong soil. How does the debugging method apply?",
        options: ["Ask which factor most people would blame, and change that", "Change all three factors at once, to save the plants sooner", "Change one factor at a time and keep one plant as a control", "Replace the plants and see whether the new ones survive"],
        correct: 2,
        explanation: "If you change everything at once and the plants recover, you still do not know which change mattered. Changing one factor per plant, with an unchanged plant for comparison, isolates the cause. This is the same discipline as changing one line of code at a time, and it is how controlled experiments work in science."
    },
    {
        level: 4,
        question: "A shop's dashboard shows yesterday's sales as exactly double the real figure. Which hypothesis and check make the best first step?",
        options: ["Rows were loaded twice; count the rows for each order ID", "The chart's axis is mislabelled; redraw the chart", "Prices are stored in cents; divide every single price by 100", "The report covers two days; check its date filter"],
        correct: 0,
        explanation: "The clue is the word 'exactly'. A unit mix-up would be out by a factor of 100, and a report covering two days would be roughly double, not exactly double. A factor of exactly 2 suggests that every row is present twice, for example because an import job ran two times. Counting rows per order ID confirms or rules it out in one query."
    },
    {
        level: 4,
        question: "A line-following robot works in the lab but drifts off the line in the school hall. The code is the same in both places. What is the best first hypothesis and test?",
        options: ["The hall's floor or light changes the sensor readings; log both", "One wheel is larger than the other; measure both wheels", "The code has an error that only occurs in the hall; reread every line", "The battery is flat whenever the robot is in the hall; charge it"],
        correct: 0,
        explanation: "Ask what is different between where it works and where it fails. The code and the wheels are the same in both places, so they cannot explain the difference. The surroundings are not: a shinier floor or brighter light changes what the sensors read. Recording the readings in both rooms tests the idea directly. A model that fails on new data should be investigated in the same way."
    }
];
