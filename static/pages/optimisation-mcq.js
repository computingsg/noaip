const questions = [
    {
        question: "What is the primary goal of optimisation in machine learning training?",
        options: ["To adjust model parameters to minimise the loss", "To adjust model parameters to maximise the loss", "To make the model use as few parameters as possible", "To make the training data fit in memory"],
        correct: 0,
        explanation: "Training an AI model is essentially an optimisation problem where we try to find the set of weights that results in the lowest possible error on the training data."
    },
    {
        question: "How does Gradient Descent find the minimum of a function?",
        options: ["It repeatedly steps opposite the gradient, moving downhill", "It solves for where the function equals zero in one step", "It tries random points and keeps the lowest one found", "It repeatedly steps along the gradient, moving uphill"],
        correct: 0,
        explanation: "Imagine being on a foggy mountain. Gradient descent feels the slope under your feet and takes a step downhill. By repeating this, you eventually reach the bottom (minimum loss)."
    },
    {
        question: "What happens if your Learning Rate is too high?",
        options: ["The model overfits because it learns the data too quickly", "Updates overshoot the minimum, so the loss may bounce or diverge", "The model always gets stuck in whichever local minimum is closest to the start", "Training becomes very slow, but it finishes at a very precise minimum"],
        correct: 1,
        explanation: "The learning rate controls the step size. If the step is too big, you might step right over the valley (minimum) and end up on the other side, potentially bouncing back and forth forever."
    },
    {
        question: "How does Stochastic Gradient Descent (SGD) differ from standard Gradient Descent?",
        options: ["It always finds the global minimum, unlike ordinary Gradient Descent which may not", "It updates using one example or a small batch instead of all data", "It uses the second derivative instead of the gradient to choose each step", "It updates using the whole dataset at every step"],
        correct: 1,
        explanation: "Standard Gradient Descent calculates the error for *all* data points before one step (slow). SGD takes a step after seeing just one or a few examples, which is much faster and adds noise that can help escape local minima."
    },
    {
        question: "What is a 'Local Minimum' problem in optimisation?",
        options: ["Having a training loss that falls below zero partway through training", "Running out of memory before training is finished", "Getting stuck in a valley that is not the lowest point overall", "Reaching the lowest point overall so quickly that the result cannot be trusted"],
        correct: 2,
        explanation: "In complex landscapes, there are many small valleys (local minima). The algorithm might get stuck in a shallow one, thinking it's the bottom, while the true deepest valley (global minimum) is further away."
    },
    {
        question: "What is an 'Objective Function'?",
        options: ["The quantity the optimiser tries to minimise or maximise", "The set of all possible solutions to the problem", "The step size used at each update", "A rule the solution must satisfy, such as a budget limit"],
        correct: 0,
        explanation: "The objective function mathematically defines the goal. In AI, it's often a 'Loss Function' we want to minimise, or a 'Reward Function' we want to maximise."
    },
    {
        question: "What are 'Constraints' in an optimisation problem?",
        options: ["The starting values of the parameters", "The quantity we want to minimise or maximise", "The settings chosen before training, such as the learning rate", "Conditions the solution must satisfy, such as cost under $100"],
        correct: 3,
        explanation: "Constraints define the feasible region for the solution. You might want to minimise cost (objective) subject to quality remaining above 90% (constraint)."
    },
    {
        question: "What is the purpose of Regularisation (e.g., L1, L2)?",
        options: ["To speed up training by skipping some updates", "To scale all input features to the same range before training begins", "To penalise large weights so the model is less likely to overfit", "To increase the model's capacity so that it can fit more complex data patterns"],
        correct: 2,
        explanation: "Regularisation adds a penalty term to the loss function based on the size of the weights, encouraging the model to keep weights small and simple, which improves generalisation."
    },
    {
        question: "What is Hyperparameter Tuning?",
        options: ["Adjusting the model's weights during training using the gradients of the loss function", "Collecting more data to improve the model", "Removing input features that do not help the model make better predictions", "Searching for good settings, such as the learning rate, set before training"],
        correct: 3,
        explanation: "Model parameters (weights) are learned during training. Hyperparameters (like 'K' in KNN or learning rate) must be set *before* training, and finding the best ones is a trial-and-error optimisation process."
    },
    {
        question: "What is 'Early Stopping'?",
        options: ["Stopping training when the training loss reaches zero", "Stopping training after a fixed small number of epochs", "Stopping training as soon as the loss first increases on one batch", "Stopping training when validation performance stops improving"],
        correct: 3,
        explanation: "If we train for too long, the model might start memorising the training data (overfitting). Early stopping monitors validation error and halts training when it stops improving."
    },
    {
        level: 2,
        question: "A model predicts [3, 5, 2] and the targets are [2, 5, 4]. What is the mean squared error?",
        options: ["About 0.33", "Exactly 5.00", "About 1.67", "Exactly 1.00"],
        correct: 2,
        explanation: "Errors: 1, 0 and -2. Squares: 1, 0 and 4. Mean: 5 / 3 ≈ 1.67. The answer 1.00 is the mean absolute error, and 5.00 is the sum without dividing by 3."
    },
    {
        level: 2,
        question: "For one example, cross-entropy loss is -ln(p), where p is the probability the model gave to the correct class. Model A gave 0.9 and model B gave 0.1. What are their losses? (ln 0.9 ≈ -0.105, ln 0.1 ≈ -2.303)",
        options: ["A ≈ 0.10 and B ≈ 0.90", "A ≈ 2.30 and B ≈ 0.11", "A ≈ 0.11 and B ≈ 2.30", "A ≈ 0.90 and B ≈ 0.10"],
        correct: 2,
        explanation: "A: -ln(0.9) ≈ 0.105. B: -ln(0.1) ≈ 2.303. A confident correct answer costs almost nothing, while giving the right class only a 10% chance is punished about 22 times harder. The loss grows without limit as p approaches 0."
    },
    {
        level: 2,
        question: "Gradient descent runs on L(w) = (w - 3)² from w = 0 with learning rate 0.25. What is w after two steps?",
        options: ["3.00", "2.00", "2.25", "1.50"],
        correct: 2,
        explanation: "The gradient is 2(w - 3). Step 1: gradient = -6, so w = 0 + 0.25 × 6 = 1.5. Step 2: gradient = -3, so w = 1.5 + 0.75 = 2.25. Each step covers half the remaining distance to the minimum at w = 3."
    },
    {
        level: 2,
        question: "A model's errors on three examples are 1, 1 and 10. What are the mean absolute error (MAE) and the mean squared error (MSE)?",
        options: ["MAE = 12 and MSE = 102", "MAE = 4 and MSE = 34", "MAE = 34 and MSE = 4", "MAE = 4 and MSE = 16"],
        correct: 1,
        explanation: "MAE = (1 + 1 + 10) / 3 = 4. MSE = (1 + 1 + 100) / 3 = 34. Squaring makes the one large error dominate. The answer 16 squares the MAE, which is not the same as averaging the squares."
    },
    {
        level: 2,
        question: "A dataset has 50,000 examples and the batch size is 128. How many batches make up one epoch, if the last, smaller batch is kept?",
        options: ["391", "128", "390", "50,000"],
        correct: 0,
        explanation: "50,000 / 128 = 390.6. That is 390 full batches, which use 49,920 examples, plus one last batch with the remaining 80: 391 in all. Each batch produces one weight update."
    },
    {
        level: 2,
        question: "A schedule starts the learning rate at 0.1 and halves it after every 10 epochs. What is the learning rate during epoch 25, counting the first epoch as epoch 0?",
        options: ["0.05", "0.0125", "0.1", "0.025"],
        correct: 3,
        explanation: "Epochs 0 to 9 use 0.1, epochs 10 to 19 use 0.05, and epochs 20 to 29 use 0.025. Epoch 25 falls in the third block. Large steps early cover distance quickly, and smaller steps later let the model settle."
    },
    {
        level: 2,
        question: "L(w) = (w - 4)² + 1. Where is its minimum, and what is the loss there?",
        options: ["At w = -4, where L = 1", "At w = 0, where L = 17", "At w = 4, where L = 0", "At w = 4, where L = 1"],
        correct: 3,
        explanation: "A square is never negative and is smallest, 0, when w = 4. The loss there is 0 + 1 = 1. The lowest possible loss is not always zero: here no value of w can do better than 1."
    },
    {
        level: 2,
        question: "A weight is 2.000, its gradient is 0.02 and the learning rate is 0.1. What is the weight after one update?",
        options: ["1.980", "1.998", "2.002", "1.800"],
        correct: 1,
        explanation: "w ← 2.000 - 0.1 × 0.02 = 2.000 - 0.002 = 1.998. The step is tiny because the gradient is tiny, which is what happens close to a minimum or on a flat stretch of the loss."
    },
    {
        level: 3,
        question: "Gradient descent runs on L(w) = (w - 3)² from w = 0 with learning rate 1. What happens over many steps?",
        options: ["w jumps between 6 and 0 and never settles", "w lands on 3 after exactly one step", "w creeps towards 3 but very slowly", "w moves further away each step, towards infinity"],
        correct: 0,
        explanation: "Step 1: gradient = -6, so w = 0 + 6 = 6. Step 2: gradient = +6, so w = 6 - 6 = 0. It repeats for ever, jumping over the minimum by the same amount each time. With learning rate 0.5 it would land on 3 in one step, and above 1 each jump would get bigger. Working one case through by hand shows exactly why step size matters."
    },
    {
        level: 3,
        question: "After 30 epochs, a model's training loss is 0.05, while its validation loss is 0.90 and rising. Which change is most likely to help, and why?",
        options: ["Raise the learning rate: the optimiser is stuck", "Add regularisation or stop earlier: it is overfitting", "Train for more epochs: it is still underfitting", "Use a larger network: it lacks the capacity to learn"],
        correct: 1,
        explanation: "A low training loss with a high and rising validation loss means the model is memorising its training data. Regularisation, dropout, early stopping or more data all push it towards patterns that generalise. More epochs or a larger network would give it even more room to memorise."
    },
    {
        level: 3,
        question: "A dataset has 10,000 examples. You train for 5 epochs with batch size 100. How many weight updates happen, and what changes if the batch size is doubled?",
        options: ["100 updates; doubling the batch size halves this to 50", "500 updates; doubling the batch size halves this to 250", "50,000 updates; batch size makes no difference", "500 updates; doubling the batch size gives 1,000"],
        correct: 1,
        explanation: "One epoch is 10,000 / 100 = 100 batches, and each batch gives one update, so 5 epochs give 500 updates. With batch size 200 there are 50 batches per epoch and 250 updates. Larger batches give smoother gradients but fewer updates for the same amount of data."
    },
    {
        level: 3,
        question: "The same network is trained twice from different random starting weights, and the final losses are 0.31 and 0.12. What explains this, and what do practitioners do about it?",
        options: ["The shuffling order differed, so they switch shuffling off", "The second run trained for longer, so they add more epochs", "The loss surface is not convex, so they try several starts", "One of the runs must contain a bug, so they rerun that one"],
        correct: 2,
        explanation: "A neural network's loss surface has many valleys, and where you begin affects which one you end up in. It is normal for runs to differ. Common practice is to train from several random seeds and report the average, or keep the best run according to the validation set."
    },
    {
        level: 3,
        question: "With batch size 8 the loss curve is jagged from step to step, but with the whole dataset in each batch it is smooth. Why?",
        options: ["Small batches leave out most of the data in each epoch", "Full-batch training averages the loss over several epochs", "Small batches update the weights less often in each epoch", "Each small batch gives only a noisy estimate of the gradient"],
        correct: 3,
        explanation: "The true gradient is an average over all the examples. A batch of 8 is a small sample, so its average wobbles around the true value, sometimes pointing a little off course. The noise is not all bad: it is cheap to compute, and it can shake the weights out of poor spots."
    },
    {
        level: 3,
        question: "A house-price dataset contains a few enormous mansions. Which loss is less dominated by those outliers, and why?",
        options: ["MAE, as it does not square the large errors", "Accuracy, as it ignores the size of each error", "MSE, as squaring shrinks the very large errors", "Cross-entropy, as it is designed for rare cases"],
        correct: 0,
        explanation: "An error of 10 adds 10 to an absolute loss but 100 to a squared one, so with MSE a few huge errors can outweigh thousands of ordinary houses. MAE treats every unit of error alike. Cross-entropy and accuracy are for classification, not for prices."
    },
    {
        level: 3,
        question: "A two-class model on balanced data has a cross-entropy loss that falls quickly to 0.69 and then stays there. (ln 2 ≈ 0.693) What does this tell you?",
        options: ["It is learning steadily and needs more epochs", "Its average loss is no better than always predicting 0.5", "It has reached the lowest loss possible when classes are balanced", "It has overfitted the training data"],
        correct: 1,
        explanation: "Always saying '50% for each class' gives a loss of -ln(0.5) = ln 2 ≈ 0.69, so on average this model does no better than a guess that ignores the input. The average does not show how it got there. Giving the true class 0.5 every time averages 0.69, but so does 0.8 on one example and 0.3125 on the next. Look at individual predictions to find out which it is."
    },
    {
        level: 3,
        question: "You can afford only six training runs to find a good learning rate. Which plan makes the best use of them?",
        options: ["Use the same value six times and average the results", "Use six values close together, such as 0.010 to 0.015", "Change the learning rate and five other settings all at once", "Spread them widely, such as 0.1, 0.01, 0.001, then refine"],
        correct: 3,
        explanation: "A good learning rate can differ by factors of ten between problems, so a first pass should cover a wide range in big jumps. Once you know roughly where the best value lies, the remaining runs can narrow it down. Six close values waste the budget if the right answer is far away."
    },
    {
        level: 4,
        question: "A café sells 200 - 20p cups a day at price p dollars, and each cup costs $2 to make. Daily profit is (p - 2)(200 - 20p). Which price gives the highest profit?",
        options: ["$6", "$5", "$4", "$10"],
        correct: 0,
        explanation: "Expand: profit = -20p² + 240p - 400. Its derivative, -40p + 240, is zero at p = 6, giving 4 × 80 = $320 a day. The price $5 maximises revenue, p(200 - 20p), but ignores the cost of each cup. Choosing the right objective matters as much as doing the calculus: a model optimises exactly what you tell it to."
    },
    {
        level: 4,
        question: "A student tries ten learning rates, keeps the one that scores best on the test set, and reports that test score as the model's accuracy. What is wrong with this?",
        options: ["The ten runs should have been averaged, not compared", "Ten learning rates are too few to be a fair search", "The test set helped pick the model, so its score is optimistic", "Learning rates must be chosen before seeing any data"],
        correct: 2,
        explanation: "Picking the best of ten on the test set fits the choice to that particular set, partly by luck. The reported score will tend to be higher than on truly new data. The fix is a third split: tune on a validation set, then use the test set once at the very end."
    },
    {
        level: 4,
        question: "A hiker in thick fog wants to reach the lowest point of a valley and can only feel the slope under their feet, so they keep stepping downhill. Which weakness of gradient descent does this picture show?",
        options: ["They need to see the whole valley before taking each step", "They walk more slowly the steeper the ground becomes", "They cannot tell which way is downhill without a map", "They may stop in a small dip that is not the lowest point"],
        correct: 3,
        explanation: "Following the local slope always leads downhill, but only to the bottom of whichever dip you happen to be in. From inside a small hollow every direction is uphill, so the walker stops, with no way to know that a deeper valley lies beyond. That is a local minimum."
    },
    {
        level: 4,
        question: "A school wants the timetable with the fewest gaps between students' lessons, but no teacher may be in two rooms at the same time. In the language of optimisation, what are these two requirements?",
        options: ["The gaps are the objective; the no-clash rule is a constraint", "The no-clash rule is the objective; the gaps are a constraint", "Both are objectives, to be added together equally", "Both are constraints, so nothing is left to optimise"],
        correct: 0,
        explanation: "The objective is the quantity you want as small or as large as possible, here the total gaps. A constraint is a rule that every acceptable answer must obey, however good its score. Separating 'what do I want more of?' from 'what must never be broken?' is the first step in modelling any real optimisation problem."
    },
    {
        level: 4,
        question: "A swimmer tests three stroke rates. At 50, 60 and 70 strokes per minute, her lap times are 34, 31 and 33 seconds. Thinking like an optimiser, which rate should she try next?",
        options: ["50 again, as the first trial may have been unlucky", "100, to find out where the upper limit is", "80, as rates above 70 have not been explored and may be faster still", "Close to 60, with small changes either side of the best so far"],
        correct: 3,
        explanation: "Times improve from 50 to 60 and get worse from 60 to 70, so the minimum lies somewhere near 60. Small steps on either side, say 57 and 63, narrow it down. This is the logic of gradient descent and of tuning a learning rate: search where the evidence points, in steps small enough not to jump over the best value."
    }
];
