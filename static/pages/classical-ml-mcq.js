const questions = [
    {
        question: "What is Supervised Learning?",
        options: ["Learning rules that a human expert writes by hand", "Learning by grouping examples that have no labels", "Learning from examples that come with known labels", "Learning by trial and error from rewards and penalties"],
        correct: 2,
        explanation: "Supervised learning involves training a model on a labelled dataset, where the desired output is known."
    },
    {
        question: "What is Regression?",
        options: ["Reducing the number of features before training", "Predicting a continuous value, such as a house price", "Predicting which category an example belongs to", "Grouping similar examples without using any labels"],
        correct: 1,
        explanation: "Regression algorithms predict continuous numerical values based on input features."
    },
    {
        question: "What is Classification?",
        options: ["Grouping similar emails without being told the labels", "Predicting a discrete label, such as spam or not spam", "Predicting a continuous value, such as tomorrow's rainfall", "Fitting a straight line through numerical data points"],
        correct: 1,
        explanation: "Classification algorithms assign input data into specific categories or classes."
    },
    {
        question: "What is Overfitting?",
        options: ["The model scores well on training data but poorly on new data", "The model has fewer parameters than there are features", "The model needs more epochs before the loss stops falling", "The model scores poorly on both training data and new data"],
        correct: 0,
        explanation: "Overfitting occurs when a model learns the noise in the training data rather than the underlying pattern, leading to poor generalisation."
    },
    {
        question: "What is a Decision Tree?",
        options: ["A model that draws one straight boundary between classes", "A neural network whose layers branch out like a tree", "A model that splits data with a sequence of if-then questions", "A model that groups data by repeatedly merging nearby clusters"],
        correct: 2,
        explanation: "A decision tree is a model that makes predictions by following a series of if-then rules represented as a tree structure."
    },
    {
        question: "What is Unsupervised Learning?",
        options: ["Learning a policy from rewards received after each action", "Training on labelled examples to predict a known target", "Finding structure, such as clusters, in data without labels", "Training on a small labelled set plus a large unlabelled set"],
        correct: 2,
        explanation: "Unsupervised learning deals with unlabelled data. The algorithm tries to find hidden structures or patterns, such as grouping similar customers together (clustering)."
    },
    {
        question: "What is the K-Nearest Neighbours (KNN) algorithm used for?",
        options: ["Reducing data to K dimensions while keeping most of the variance", "Clustering unlabelled data into K groups, each around a central mean point", "Building K separate decision trees and averaging all of their predictions", "Classification or regression using the closest training examples"],
        correct: 3,
        explanation: "KNN is a simple, versatile algorithm that classifies a new data point based on the majority class of its 'k' nearest neighbours in the feature space."
    },
    {
        question: "Why do we split data into 'Training' and 'Testing' sets?",
        options: ["To remove outliers before the model starts training", "To make each training epoch run faster on large datasets", "To give the model more examples to learn from overall", "To estimate how well the model performs on unseen data"],
        correct: 3,
        explanation: "We train the model on one set of data and test it on a separate, unseen set to ensure it can generalise to new information, rather than just memorising the training examples."
    },
    {
        question: "In a dataset of house prices, what would be a 'Feature' and what would be a 'Label'?",
        options: ["Feature: price; Label: number of rooms", "Feature: price; Label: location", "Feature: house ID; Label: number of rooms", "Feature: number of rooms; Label: price"],
        correct: 3,
        explanation: "Features are the inputs (characteristics like size, rooms) used to make predictions. The Label is the output or target variable we want to predict (the price)."
    },
    {
        question: "What does a Confusion Matrix help us evaluate?",
        options: ["How a classifier's predictions match or miss each true class", "How the training loss changes from one epoch to the next", "How strongly each pair of input features is correlated", "How much each feature contributes to a regression output"],
        correct: 0,
        explanation: "A confusion matrix provides a detailed breakdown of correct and incorrect predictions, helping us understand if the model is confusing specific classes (e.g., predicting 'dog' when it's actually a 'cat')."
    },
    {
        level: 2,
        question: "A classifier's results on 200 test cases are: TP = 30, FP = 20, FN = 10, TN = 140. What are its precision and recall?",
        options: ["Precision 0.75 and recall 0.60", "Precision 0.60 and recall 0.75", "Precision 0.60 and recall 0.85", "Precision 0.85 and recall 0.75"],
        correct: 1,
        explanation: "Precision = TP / (TP + FP) = 30 / 50 = 0.60: of everything flagged, 60% was right. Recall = TP / (TP + FN) = 30 / 40 = 0.75: it found 75% of the real positives. The figure 0.85 is the accuracy, (30 + 140) / 200."
    },
    {
        level: 2,
        question: "Training points: (1, 1) red, (2, 1) red, (3, 3) blue, (4, 4) blue, (5, 4) blue. Using straight-line distance, how does k-NN classify the new point (2, 2) with k = 3, and with k = 5?",
        options: ["Red with k = 3, but blue with k = 5", "Blue with k = 3, and blue with k = 5", "Blue with k = 3, but red with k = 5", "Red with k = 3, and red with k = 5"],
        correct: 0,
        explanation: "Squared distances from (2, 2): (2, 1) → 1, (1, 1) → 2, (3, 3) → 2, (4, 4) → 8, (5, 4) → 13. The three nearest are two reds and one blue, so k = 3 says red. With k = 5 every point votes: three blues beat two reds. The choice of k can change the answer."
    },
    {
        level: 2,
        question: "A model predicts y = 2x + 1. The real data points are (1, 3), (2, 6) and (3, 6). What is the mean squared error?",
        options: ["Exactly 1.00", "About 0.67", "About 0.33", "Exactly 2.00"],
        correct: 1,
        explanation: "Predictions are 3, 5 and 7. The errors are 0, 1 and -1, their squares are 0, 1 and 1, and the mean is 2 / 3 ≈ 0.67. Squaring stops the +1 and -1 errors from cancelling out, which is what would happen if you simply averaged the errors."
    },
    {
        level: 2,
        question: "A model predicts a flat's price in thousands of dollars as 50 + 3 × area, with area in m². What does it predict for an 80 m² flat, and what is its error if the flat sold for 300?",
        options: ["It predicts 4,240, so it is far too high", "It predicts 240, so it is 60 too low", "It predicts 290, so it is 10 too low", "It predicts 290, so it is 10 too high"],
        correct: 2,
        explanation: "50 + 3 × 80 = 50 + 240 = 290. The flat sold for 300, so the prediction is 10 (thousand dollars) below the real price. The answer 240 leaves out the 50, and 4,240 adds before multiplying."
    },
    {
        level: 2,
        question: "You split 2,000 labelled examples into 70% training, 15% validation and 15% test. How many examples are in each part?",
        options: ["1,400, 300 and 300", "700, 650 and 650", "1,400, 150 and 150", "1,700, 150 and 150"],
        correct: 0,
        explanation: "70% of 2,000 is 1,400, and 15% is 300, twice. The three parts add back up to 2,000. The validation set is for tuning choices, and the test set is used once at the end."
    },
    {
        level: 2,
        question: "A decision tree asks: 'Hours studied at least 5?' If yes, it predicts pass. If no, it asks: 'Attendance at least 90%?' If yes, pass; if no, fail. What does it predict for student A (3 hours, 95%) and student B (4 hours, 80%)?",
        options: ["Fail for A and pass for B", "Fail for A and fail for B", "Pass for A and fail for B", "Pass for A and pass for B"],
        correct: 2,
        explanation: "Both students studied for under 5 hours, so both go down the 'no' branch to the attendance question. A has 95% and passes; B has 80% and fails. Following one example down a tree, one question at a time, is all that prediction involves."
    },
    {
        level: 2,
        question: "On 100 test cases, a classifier gets TP = 40, TN = 45, FP = 5 and FN = 10. What are its accuracy and recall?",
        options: ["Accuracy 0.90 and recall 0.80", "Accuracy 0.85 and recall 0.80", "Accuracy 0.85 and recall 0.89", "Accuracy 0.80 and recall 0.85"],
        correct: 1,
        explanation: "Accuracy = (TP + TN) / total = 85 / 100 = 0.85. Recall = TP / (TP + FN) = 40 / 50 = 0.80. The figure 0.89 is the precision, 40 / 45."
    },
    {
        level: 2,
        question: "k-NN is used for regression with k = 3. The three nearest flats to a new flat sold for 300, 320 and 400 thousand dollars. What price does it predict?",
        options: ["400", "1,020", "340", "320"],
        correct: 2,
        explanation: "For regression, k-NN predicts the average of the neighbours' values: (300 + 320 + 400) / 3 = 340. For classification it would take a majority vote instead. The value 320 is the median, which is a different choice."
    },
    {
        level: 3,
        question: "A cancer screening model is 99% accurate on a population where 1% of patients have cancer. It turns out that it predicts 'healthy' for everyone. Which metric exposes the problem?",
        options: ["Error rate, which is 1% because few patients are missed", "Specificity, which is 1 because no one at all is flagged", "Accuracy, which is high because most people are healthy", "Recall, which is 0 because it finds no real cases"],
        correct: 3,
        explanation: "Recall = TP / (TP + FN). The model never predicts cancer, so TP = 0 and recall = 0: it misses every patient who needs help. Accuracy looks excellent only because 99% of people are healthy. On unbalanced data, always look past accuracy."
    },
    {
        level: 3,
        question: "A decision tree is trained at three depths. Depth 2: training 70%, validation 69%. Depth 6: training 88%, validation 85%. Depth 20: training 100%, validation 72%. Which depth should you choose, and what do the other two show?",
        options: ["Depth 2; its two scores are the closest together", "Depth 20; a perfect training score means it learnt best", "Depth 6; depth 2 overfits and depth 20 underfits", "Depth 6; depth 2 underfits and depth 20 overfits"],
        correct: 3,
        explanation: "Choose by validation score: depth 6 is best at 85%. Depth 2 is poor on both sets, so the model is too simple (underfitting). Depth 20 is perfect on training data but much worse on validation data, so it has memorised the training set (overfitting). A small gap matters less than a high validation score."
    },
    {
        level: 3,
        question: "A k-NN model uses two features: height in metres (1.5 to 1.9) and income in dollars (20,000 to 90,000). Its predictions depend almost entirely on income. Why, and what is the fix?",
        options: ["Income is the more useful feature; remove height", "k is set too small; raise k until height matters", "Income's huge range dominates distance; scale the features", "Height has too few distinct values; collect more data"],
        correct: 2,
        explanation: "Distance adds up the differences in each feature. Two people can differ by thousands in income but by at most 0.4 in height, so height barely changes the distance. Rescaling both features to a similar range (for example 0 to 1) lets each one count. Changing k does not fix the units."
    },
    {
        level: 3,
        question: "On a balanced two-class problem, a model scores 60% on the training set and 58% on the validation set. What is the most sensible next step?",
        options: ["Collect more rows with the same features", "Use richer features or a more flexible model", "Stop training earlier than before", "Add regularisation to reduce the overfitting"],
        correct: 1,
        explanation: "The scores are close together and both are low, only a little better than guessing. That is underfitting: the model cannot capture the pattern. It needs more to work with, such as better features or a more flexible model. Regularisation and early stopping treat overfitting, which is the opposite problem."
    },
    {
        level: 3,
        question: "A shop has every customer's purchase history but no labels of any kind. It wants to discover groups of similar customers. Which approach fits, and how is the number of groups decided?",
        options: ["Clustering, comparing the results for several values of k", "Classification, using each customer's total spend as the label", "Regression, predicting a group number for each of the customers", "Clustering, with k set equal to the number of customers"],
        correct: 0,
        explanation: "With no labels, this is unsupervised learning, and a clustering method such as k-means groups similar customers. Nobody knows the right number of groups in advance, so you try several values of k and compare how tight and how useful the groups are. Setting k to the number of customers puts each one alone, which tells you nothing."
    },
    {
        level: 3,
        question: "A company trains a model on ten years of its own hiring decisions. The model then rejects far more applicants from one particular school. What is the most likely reason?",
        options: ["Random noise, which more epochs would remove", "It learnt a pattern present in the past decisions", "Overfitting, which a larger model would have avoided", "A bug in the code, as models cannot tell schools apart"],
        correct: 1,
        explanation: "A model learns whatever patterns its labels contain. If past decisions favoured some schools, fairly or not, the model copies that and can even strengthen it. Training for longer makes it fit those labels more closely. Fairness has to be checked on the data and on the results; it does not arrive by itself."
    },
    {
        level: 3,
        question: "A k-NN model works well. Someone then adds a new feature that is just a random number for each example. What is the likely effect?",
        options: ["Distances gain noise, so accuracy may fall", "Accuracy rises, as more features always help", "Predictions get slower, but accuracy stays the same", "No effect, as the model ignores useless features"],
        correct: 0,
        explanation: "k-NN treats every feature as part of the distance and has no way to learn that one of them is meaningless. The random feature makes truly similar examples look further apart, and unlike ones look closer. More features only help when they carry information."
    },
    {
        level: 3,
        question: "A fraud model outputs a probability, and a payment is flagged when it is above a threshold. The threshold is lowered from 0.5 to 0.2. What happens to recall and precision?",
        options: ["Neither changes, as the model is the same", "Recall falls, and precision usually rises", "Both recall and precision rise together", "Recall rises, and precision usually falls"],
        correct: 3,
        explanation: "A lower threshold flags more payments. More of the real frauds are caught, so recall rises, but more honest payments are flagged too, so a smaller share of the flags are right. The model has not changed at all: the threshold is a separate choice that moves you along the trade-off."
    },
    {
        level: 4,
        question: "A model that predicts exam grades is trained on 2015 to 2022 data and scores 92% on a random 20% held out from those same years. Used in 2027, after the syllabus changed, it scores 70%. Which evaluation design would have warned the team earlier?",
        options: ["Use a random 10% for testing instead of 20%", "Report training accuracy alongside test accuracy", "Shuffle the rows more thoroughly before splitting", "Hold out the most recent years as the test set"],
        correct: 3,
        explanation: "A random split mixes all years, so the test set looks just like the training set and cannot reveal how the model copes with change over time. Training on 2015 to 2020 and testing on 2021 to 2022 imitates real use: predicting the future from the past. An evaluation should mirror how the model will actually be used."
    },
    {
        level: 4,
        question: "Checking a flagged payment costs a bank $5 of staff time, and a missed fraud costs $500. Among 100 real frauds, threshold A catches 90 with 400 false alarms, and threshold B catches 60 with 50 false alarms. Which threshold costs less overall?",
        options: ["B: fewer false alarms always cost less", "A: because its precision is the higher one", "A: about $7,450 against $20,550 for B", "B: about $550 against $2,450 for A"],
        correct: 2,
        explanation: "A: 490 flags × $5 = $2,450, plus 10 missed frauds × $500 = $5,000, total $7,450. B: 110 flags × $5 = $550, plus 40 missed × $500 = $20,000, total $20,550. A wins even though its precision is much lower (90 / 490 against 60 / 110), because a miss costs 100 times more than a check. The right trade-off between precision and recall comes from the real costs."
    },
    {
        level: 4,
        question: "A camera trap takes 10,000 photos, and only about 2% contain an animal. Rangers can afford to look through a few hundred photos, but they must not miss animals. Which metric should the model be tuned for?",
        options: ["Recall on the animal class, accepting lower precision", "F1 score, as it treats both kinds of error equally", "Overall accuracy, as most of the photos are empty", "Precision on the animal class, accepting lower recall"],
        correct: 0,
        explanation: "A missed animal is the costly mistake, so the model must find as many of the real animals as possible: high recall. Some empty photos sent for review (lower precision) are acceptable. Accuracy is misleading here, because calling every photo empty already scores 98%."
    },
    {
        level: 4,
        question: "A library has borrowing records but no ratings. Which recommendation method uses the idea behind k-nearest neighbours?",
        options: ["Suggest the newest books, as recent titles are borrowed most", "Suggest the most borrowed books to every reader", "Suggest books borrowed by readers with similar histories", "Suggest only books by authors the reader already knows"],
        correct: 2,
        explanation: "k-NN says that similar examples should have similar answers. Here an 'example' is a reader, described by what they have borrowed, and the readers nearest to you are a good guide to what you might like next. Suggesting the most popular books is a sensible baseline, but it gives everyone the same list."
    },
    {
        level: 4,
        question: "A model predicts a building's electricity use each hour with a mean absolute error of 5 kWh. A rule that just says 'the same as this hour yesterday' has an error of 4 kWh. What should the team conclude?",
        options: ["The model is good, as 5 kWh is a small error", "The two are equal, as MAE ignores the sign of an error", "The baseline is unfair, as it is given real readings from the past", "The model loses to a simple baseline, so it is not yet useful"],
        correct: 3,
        explanation: "An error means little by itself; it has to be compared with the simplest sensible alternative. Here a one-line rule is more accurate than the trained model, so the model adds cost and no benefit. The baseline is entirely fair: yesterday's reading is available when the prediction is made."
    }
];
