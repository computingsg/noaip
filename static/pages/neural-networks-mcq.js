const questions = [
    {
        question: "What is the primary function of an artificial neuron?",
        options: ["It sorts its inputs and passes the largest one forward", "It multiplies all its inputs together and outputs the product", "It computes a weighted sum of inputs and applies an activation", "It stores one training example and compares new inputs to it"],
        correct: 2,
        explanation: "An artificial neuron mimics a biological neuron by taking input signals, weighting them by importance, summing them up, and passing the result through an activation function to determine the output signal. Example: In predicting house prices, inputs might be 'size' and 'location', weighted by their market value influence."
    },
    {
        question: "Why do neural networks need non-linear activation functions like ReLU or Sigmoid?",
        options: ["They keep every output strictly between 0 and 1 so that predictions are probabilities", "They stop gradients from becoming too large", "Without them, stacked layers collapse into one linear function", "They make the matrix multiplications run much faster on GPUs"],
        correct: 2,
        explanation: "Without non-linear activation functions, a neural network would just be a series of linear transformations, equivalent to a single linear regression model. Non-linearity allows it to learn complex boundaries, like separating 'cats' from 'dogs' in images."
    },
    {
        question: "What is the main goal of the backpropagation algorithm?",
        options: ["To pass inputs forward through the layers to get a prediction", "To decide how many hidden layers the network needs", "To compute how the loss changes with respect to each weight", "To choose good starting values for the weights"],
        correct: 2,
        explanation: "Backpropagation calculates how much each weight contributed to the error (loss). This gradient information is used to update the weights to minimise the error. Example: If the model predicts '0.8' but the truth is '1.0', backprop tells us which weights to increase to get closer to 1.0."
    },
    {
        question: "Which technique is commonly used to prevent overfitting in deep neural networks?",
        options: ["Training for many more epochs on the same data until the loss reaches zero", "Removing the validation set to train on more data", "Adding many more hidden layers and many more neurons to each layer", "Dropout: randomly switching off neurons during training"],
        correct: 3,
        explanation: "Dropout forces the network to learn robust features by preventing it from relying too heavily on any single neuron. Example: It's like a sports team learning to play well even if their star player sits out a game."
    },
    {
        question: "What does one 'epoch' represent in neural network training?",
        options: ["One full pass through every example in the training set", "The time it takes for the loss to stop falling", "One forward pass of a single training example through every layer", "One update of the weights, using the gradients from a single batch of data"],
        correct: 0,
        explanation: "An epoch occurs when the model has seen every example in the training dataset once. Training usually requires multiple epochs to learn effectively. Example: Studying a textbook once (1 epoch) is rarely enough; you often need to read it multiple times."
    },
    {
        question: "What are the three main types of layers in a standard neural network?",
        options: ["Embedding, recurrent and softmax", "Input, hidden and output", "Input, convolution and pooling", "Encoder, attention and decoder"],
        correct: 1,
        explanation: "The Input layer receives the raw data. The Hidden layers process the features and learn patterns. The Output layer provides the final prediction."
    },
    {
        question: "What is a 'Loss Function' (or Cost Function)?",
        options: ["A measure of how far the predictions are from the true targets", "A function that randomly switches off neurons during training", "A rule for how big each weight update step should be", "A score that counts the fraction of correct predictions"],
        correct: 0,
        explanation: "The loss function (e.g., Mean Squared Error) quantifies how 'wrong' the model is. The goal of training is to minimise this value."
    },
    {
        question: "What happens if the 'Learning Rate' is set too low?",
        options: ["The weights will grow until they overflow", "The model will overfit the training data after only a few epochs", "Training is very slow and may stall before reaching a good minimum", "The loss jumps around wildly between steps and may diverge instead of decreasing"],
        correct: 2,
        explanation: "A low learning rate means the model takes tiny steps towards the solution. It will eventually get there, but it might take a very long time (many epochs)."
    },
    {
        question: "What is the purpose of the 'Bias' term in a neuron?",
        options: ["It scales every input by the same constant factor before the weighted sum is taken", "It shifts the activation so the output need not pass through the origin", "It randomly switches off the neuron during training to reduce overfitting", "It keeps the output between 0 and 1"],
        correct: 1,
        explanation: "Just like the 'b' (y-intercept) in the linear equation y = mx + b, the bias allows the neuron's activation to be shifted left or right, giving the model more flexibility to fit the data."
    },
    {
        question: "What is 'Batch Size' in training?",
        options: ["How many neurons there are in each hidden layer", "How large each weight update step is", "How many times the full dataset is passed through the network", "How many training examples are used for each weight update"],
        correct: 3,
        explanation: "Instead of updating weights after every single image (slow) or after the whole dataset (memory heavy), we often use a 'mini-batch' (e.g., 32 or 64 images) to strike a balance between speed and stability."
    },
    {
        level: 2,
        question: "A neuron has inputs [1, 2], weights [2, -3], bias 0.5 and a ReLU activation. What does it output?",
        options: ["-3.5", "3.5", "0", "0.5"],
        correct: 2,
        explanation: "Weighted sum: 2×1 + (-3)×2 + 0.5 = -3.5. ReLU returns max(0, -3.5) = 0. ReLU passes positive values through unchanged and turns every negative value into 0."
    },
    {
        level: 2,
        question: "A fully connected network has 8 inputs, one hidden layer of 16 neurons and 4 outputs. How many trainable parameters does it have?",
        options: ["192", "212", "28", "512"],
        correct: 1,
        explanation: "Input to hidden: 8 × 16 weights + 16 biases = 144. Hidden to output: 16 × 4 weights + 4 biases = 68. Total 212. The answer 192 counts the weights but leaves out the 20 biases."
    },
    {
        level: 2,
        question: "A network's final scores (logits) for three classes are [1, 3, 1]. After softmax, roughly what probability does the middle class get? (e ≈ 2.72, e³ ≈ 20.1)",
        options: ["About 0.95", "About 0.79", "About 0.33", "About 0.60"],
        correct: 1,
        explanation: "Softmax gives e³ / (e¹ + e³ + e¹) = 20.1 / (2.72 + 20.1 + 2.72) ≈ 20.1 / 25.5 ≈ 0.79. The answer 0.60 is just 3 / 5, which ignores the exponential. Softmax exaggerates gaps between scores."
    },
    {
        level: 2,
        question: "A neuron has inputs [2, 2], weights [1, -1], bias 0 and a sigmoid activation. What does it output?",
        options: ["1", "0.5", "2", "0"],
        correct: 1,
        explanation: "The weighted sum is 1 × 2 + (-1) × 2 + 0 = 0, and sigmoid(0) = 1 / (1 + e⁰) = 1 / 2 = 0.5. Sigmoid turns 0 into 0.5, large positive sums into values near 1, and large negative sums into values near 0."
    },
    {
        level: 2,
        question: "A weight is 0.8 and the gradient of the loss with respect to it is 0.5. With learning rate 0.2, what is the weight after one update?",
        options: ["0.3", "0.6", "0.9", "0.7"],
        correct: 3,
        explanation: "w ← w - learning rate × gradient = 0.8 - 0.2 × 0.5 = 0.8 - 0.1 = 0.7. A positive gradient means that raising the weight raises the loss, so the weight is lowered."
    },
    {
        level: 2,
        question: "A fully connected network has layers of sizes 4 → 6 → 6 → 2. How many trainable parameters does it have, counting weights and biases?",
        options: ["86", "100", "72", "18"],
        correct: 0,
        explanation: "Weights: 4 × 6 + 6 × 6 + 6 × 2 = 24 + 36 + 12 = 72. Biases: 6 + 6 + 2 = 14. Total 86. The answer 72 leaves out the biases, and 18 just adds the layer sizes."
    },
    {
        level: 2,
        question: "For one example, a classifier gives the correct class a probability of 0.25. What is its cross-entropy loss, -ln(p)? (ln 0.25 ≈ -1.39)",
        options: ["About -1.39", "About 1.39", "About 0.25", "About 0.75"],
        correct: 1,
        explanation: "-ln(0.25) = -(-1.39) = 1.39. A loss is never negative. Among four classes, 0.25 is no better than guessing, so about 1.39 is the loss an untrained four-class model starts with."
    },
    {
        level: 2,
        question: "A layer's weighted sums are [-2, 0, 3, -1]. They pass through ReLU, and the results are added up. What is the total?",
        options: ["6", "0", "3", "-3"],
        correct: 2,
        explanation: "ReLU turns every negative value into 0 and leaves the rest alone: [0, 0, 3, 0]. The total is 3. Adding the sizes of all the numbers gives 6, which would be the absolute value function, not ReLU."
    },
    {
        level: 3,
        question: "XOR outputs 1 when exactly one of its two inputs is 1. Can a single neuron learn XOR?",
        options: ["Yes: with a sigmoid activation the boundary can curve round them", "Yes: any function can be learnt with enough epochs", "Yes: as long as the learning rate is small enough", "No: one neuron draws one straight boundary, and XOR needs two"],
        correct: 3,
        explanation: "A single neuron splits the input space with one straight line. For XOR, the points (0, 1) and (1, 0) must be on one side and (0, 0) and (1, 1) on the other, and no single line can do that. A hidden layer fixes it by combining two lines. No amount of training time changes what a model is able to represent."
    },
    {
        level: 3,
        question: "The slope of the sigmoid function is never more than 0.25. In a network with 10 sigmoid layers, the gradient reaching the first layer includes a product of 10 such slopes. How large can that product be, at most?",
        options: ["Exactly 0.25, the same as for a single layer", "About 0.025, so the first layers learn a bit slower", "About 2.5, so the first layers learn the fastest", "About 0.000001, so the first layers barely learn"],
        correct: 3,
        explanation: "0.25 multiplied by itself 10 times is about 0.00000095, roughly one millionth. Backpropagation multiplies these factors by the chain rule, so the signal fades before it reaches the early layers. This is the vanishing gradient problem, and it is why ReLU, whose slope is 1 for positive inputs, replaced sigmoid in deep networks."
    },
    {
        level: 3,
        question: "A network with one hidden layer has every weight and bias initialised to zero. Why does it fail to learn useful features?",
        options: ["A learning rate cannot be applied to a weight that is exactly zero", "Zero weights make the first gradients explode, so training diverges", "The network needs negative weights, which zeros can never become", "All hidden neurons get identical updates, so they stay identical"],
        correct: 3,
        explanation: "If all the neurons in a layer start the same, they compute the same output and receive the same gradient, so they change in the same way for ever. The layer behaves like a single neuron however wide it is. Small random starting weights break this symmetry so that neurons can specialise."
    },
    {
        level: 3,
        question: "Why is a step function (0 below zero, 1 above) a poor activation for hidden layers trained by gradient descent?",
        options: ["It forces every neuron in a layer to give the same output", "Its slope is zero almost everywhere, so no gradient flows", "It is slower to compute than sigmoid on modern hardware", "Its sudden jump makes the gradients far too large everywhere"],
        correct: 1,
        explanation: "Backpropagation multiplies by the slope of each activation. A step function is flat on both sides of its jump, so that slope is 0 and the weights before it receive no signal about how to improve. Sigmoid and ReLU were chosen because they have useful slopes."
    },
    {
        level: 3,
        question: "During 50 epochs of training, the training loss falls the whole time. The validation loss is lowest at epoch 12 and rises afterwards. Which weights should you keep?",
        options: ["Those from epoch 12, where the validation loss was lowest", "An average of the weights across all 50 epochs", "Those from epoch 1, before any overfitting could begin", "Those from epoch 50, where the training loss was lowest"],
        correct: 0,
        explanation: "After epoch 12 the model keeps improving on data it has seen and gets worse on data it has not, which is overfitting. The weights that generalise best are those from epoch 12. Saving the best checkpoint and stopping soon afterwards is called early stopping."
    },
    {
        level: 3,
        question: "A layer uses dropout with rate 0.5 during training. Why does this usually help the network generalise?",
        options: ["The learning rate is halved, which steadies the training", "Half of the training examples are skipped, saving time", "Neurons cannot rely on one another, so features spread out", "Half of the weights are deleted for good, shrinking the model"],
        correct: 2,
        explanation: "On each step a random half of the neurons are switched off, so the network cannot depend on any single neuron or fragile combination. It has to learn features that are useful in many groupings. Nothing is deleted: at test time every neuron is used."
    },
    {
        level: 3,
        question: "After many epochs, a network's training loss has gone 2.30, 2.29, 2.29, 2.28. It is neither rising nor jumping about. What should you try first?",
        options: ["A larger learning rate, as the steps are probably too small", "More dropout, as the network is overfitting", "A smaller learning rate, as the steps are probably too large", "A smaller network, as this one has too many weights"],
        correct: 0,
        explanation: "The loss is falling smoothly but extremely slowly, which is the sign of steps that are too small. A learning rate that is too large shows up as a loss that jumps around or explodes. Overfitting cannot be the problem when even the training loss has hardly improved."
    },
    {
        level: 3,
        question: "Model A has 10,000 parameters and model B has 10 million. Both score 92% on the validation set. Which should you choose, and why?",
        options: ["A: the same accuracy for far less cost and overfitting risk", "Either: equal validation scores make them the same model", "B: more parameters always generalise better to new data", "B: its spare capacity will help once more data arrives"],
        correct: 0,
        explanation: "When two models do equally well, prefer the simpler one. Model A is quicker to run, cheaper to store, easier to deploy on small devices, and has less spare capacity with which to memorise noise. A bigger model has to earn its place with a better validation score."
    },
    {
        level: 4,
        question: "You must design the output layer for three tasks: (a) predicting a house price, (b) choosing one of 5 flower species, (c) deciding whether an email is spam. Which set of choices is right?",
        options: ["(a) 5 with softmax, (b) 1 linear output, (c) 1 with sigmoid", "(a) 1 linear output, (b) 5 with softmax, (c) 1 with sigmoid", "(a) 1 linear output, (b) 1 with sigmoid, (c) 5 with softmax", "(a) 1 with sigmoid, (b) 5 with sigmoid, (c) 5 with softmax"],
        correct: 1,
        explanation: "Match the output to the kind of answer. A price is any number, so one neuron with no squashing. One of 5 classes needs 5 scores turned into probabilities that sum to 1, which is softmax. A yes or no needs one probability between 0 and 1, which is sigmoid. The losses follow: mean squared error, cross-entropy and binary cross-entropy."
    },
    {
        level: 4,
        question: "You have 200 labelled examples with 20 features each. A friend suggests a 6-layer network with 2 million weights. What is the main risk, and what is a better starting point?",
        options: ["Underfitting; start with a network that has more layers", "Vanishing gradients; start by adding batch normalisation", "Overfitting; start with a small, simple model and validate it", "Slow inference; start by buying a much faster GPU"],
        correct: 2,
        explanation: "With 10,000 times more weights than examples, the network can memorise all 200 examples, noise included, and still fail on new ones. Starting with a simple model such as logistic regression or a tiny network, measured on held-out data, gives a baseline. Add capacity only when the validation score shows that the simple model is too weak."
    },
    {
        level: 4,
        question: "A weather station model must predict three numbers at once: temperature, humidity and wind speed. Which output layer and loss fit?",
        options: ["3 softmax outputs, trained with cross-entropy", "1 sigmoid output, trained with cross-entropy", "3 sigmoid outputs, trained to maximise accuracy", "3 linear outputs, trained with mean squared error"],
        correct: 3,
        explanation: "Each target is a free number, so each needs its own output with no squashing, and a loss that measures distance. Softmax would force the three outputs to be probabilities that sum to 1, which makes no sense for a temperature. The network before the output layer can be shared by all three."
    },
    {
        level: 4,
        question: "A photo app tags each picture with any of 'beach', 'sunset' and 'people'. A picture can have several tags or none. Which output layer fits?",
        options: ["3 sigmoid outputs: an independent yes or no for each tag", "1 linear output: the number of tags in the picture", "1 sigmoid output: shared between all three tags", "3 softmax outputs: three probabilities that must sum to 1"],
        correct: 0,
        explanation: "The tags are separate yes-or-no questions, so each gets its own sigmoid. Softmax makes the classes compete, so a beach at sunset with people could never score highly on all three. Choosing between softmax and sigmoid comes down to one question: can more than one answer be true?"
    },
    {
        level: 4,
        question: "A hearing aid must classify sounds within 5 milliseconds on a tiny chip. Which change helps most?",
        options: ["Add layers, so that each one has less work to do", "Use a larger batch size, so that each prediction is quicker", "Use fewer, narrower layers and accept slightly lower accuracy", "Add dropout, so that half of the neurons are skipped"],
        correct: 2,
        explanation: "The time for one prediction depends on how many multiplications the forward pass needs, which is set by the number and width of the layers. Dropout is switched off once training ends, so every neuron is still used, and a larger batch does not make a single prediction any quicker. Real designs often trade a little accuracy for speed, size or battery life."
    }
];
