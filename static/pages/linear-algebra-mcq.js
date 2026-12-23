const questions = [
    {
        question: "What is a vector in the context of AI?",
        options: ["A grid of numbers arranged in rows and columns, such as a whole dataset", "An ordered list of numbers, such as the features of one example", "A single number used to scale every element of a matrix up or down", "A function that maps inputs to outputs"],
        correct: 1,
        explanation: "In AI, vectors are used to represent data points, where each number corresponds to a feature."
    },
    {
        question: "What is the result of adding two vectors of the same size?",
        options: ["A vector twice as long, with the second appended to the first", "A matrix formed by multiplying each pair of elements", "A vector of the same size, with corresponding elements added", "A single number equal to the sum of all the elements"],
        correct: 2,
        explanation: "Vector addition is performed element-wise, resulting in a new vector of the same dimension."
    },
    {
        question: "What does a matrix represent in Machine Learning?",
        options: ["A dataset, with rows as examples and columns as features", "A single example, with one number for each of its measured features", "A list of the target labels for every example in the dataset", "The model's accuracy on each class"],
        correct: 0,
        explanation: "Matrices are the standard way to represent datasets in ML, with rows as samples and columns as features."
    },
    {
        question: "What is a dot product of two vectors?",
        options: ["A matrix of every element multiplied by every other element", "A vector at right angles to both input vectors", "A single number: the sum of the products of matching elements", "A vector of the products of matching elements"],
        correct: 2,
        explanation: "The dot product takes two vectors and returns a single number (scalar), which is a measure of their similarity."
    },
    {
        question: "Why is Linear Algebra important for AI?",
        options: ["Data and computations are expressed as vectors and matrices", "It is mainly used to store data in databases", "It replaces the need for calculus when training neural network models", "It is mainly used to draw charts and plots of a trained model's results"],
        correct: 0,
        explanation: "Linear Algebra provides the fundamental rules for calculating with vectors and matrices, which is how AI models process data."
    },
    {
        question: "What is required to multiply two matrices (A x B)?",
        options: ["A and B must both be square matrices", "A must have as many rows as B has columns", "A and B must have exactly the same dimensions", "A must have as many columns as B has rows"],
        correct: 3,
        explanation: "Matrix multiplication is not element-wise. If A is size (m x n) and B is (n x p), the resulting matrix will be (m x p). The inner dimensions (n) must match."
    },
    {
        question: "What is the Transpose of a matrix?",
        options: ["Rotating the whole matrix 90 degrees clockwise about its centre", "Replacing each element of the matrix with its reciprocal value, 1/x", "Reversing the order of the rows", "Swapping rows and columns, flipping it over its main diagonal"],
        correct: 3,
        explanation: "Transposing a matrix turns its rows into columns and vice versa. If A is (2x3), A-transpose is (3x2)."
    },
    {
        question: "What is an Identity Matrix?",
        options: ["A matrix whose transpose equals its negative", "A square matrix with 0s on the diagonal and 1s elsewhere", "A square matrix with 1s on the diagonal and 0s elsewhere", "A square matrix with 1s in every position"],
        correct: 2,
        explanation: "The Identity Matrix acts like the number '1' in regular multiplication. Multiplying any matrix by the Identity Matrix leaves it unchanged."
    },
    {
        question: "What is an eigenvector of a matrix?",
        options: ["A vector made of the numbers on the matrix's main diagonal", "A non-zero vector that the matrix keeps on the same line", "Any vector that gets longer each time it is multiplied by the matrix", "A vector of length 1 that points along exactly one of the coordinate axes"],
        correct: 1,
        explanation: "An eigenvector v satisfies Av = λv, so A only multiplies it by a number λ, the eigenvalue. A negative λ reverses its direction and λ = 0 sends it to the zero vector. For A = [[-2, 0], [0, 1]], the vector [1, 0] becomes [-2, 0]: the same line, the other way round. PCA (principal component analysis) is built on eigenvectors."
    },
    {
        question: "What is Dimensionality Reduction?",
        options: ["Rounding all values so they use fewer decimal places and less memory", "Using fewer features while keeping the key information", "Converting a matrix into a single vector", "Removing examples at random so the dataset becomes smaller and faster"],
        correct: 1,
        explanation: "Techniques like PCA reduce the number of features (dimensions) while preserving as much information (variance) as possible, helping to visualise data and reduce computational cost."
    },
    {
        level: 2,
        question: "A neuron has weights w = [0.5, -2, 1] and bias b = 1. For the input x = [4, 1, 3], what is w · x + b?",
        options: ["5", "3", "4", "8"],
        correct: 2,
        explanation: "w · x = 0.5×4 + (-2)×1 + 1×3 = 2 - 2 + 3 = 3. Adding the bias gives 3 + 1 = 4. Answering 3 forgets the bias, and 8 comes from losing the minus sign on -2."
    },
    {
        level: 2,
        question: "A has shape (3, 4) and B has shape (4, 2). What is the shape of A @ B, and how many multiplications does the row × column rule need to compute it?",
        options: ["(3, 2), using 6 multiplications", "(4, 4), using 16 multiplications", "(3, 2), using 24 multiplications", "(2, 3), using 24 multiplications"],
        correct: 2,
        explanation: "The inner sizes match (4 and 4), so the result takes the outer sizes: (3, 2). That is 6 cells, and each cell is a dot product of a row of 4 with a column of 4, so 6 × 4 = 24 multiplications."
    },
    {
        level: 2,
        question: "Work out the matrix product [[2, 0], [1, 3]] × [[1, 4], [2, 5]].",
        options: ["[[2, 8], [7, 15]]", "[[2, 8], [7, 19]]", "[[2, 0], [2, 15]]", "[[6, 12], [9, 15]]"],
        correct: 1,
        explanation: "Row 1: [2×1 + 0×2, 2×4 + 0×5] = [2, 8]. Row 2: [1×1 + 3×2, 1×4 + 3×5] = [7, 19]. [[2, 0], [2, 15]] is the element-by-element product, and [[6, 12], [9, 15]] is the product in the other order, B × A."
    },
    {
        level: 2,
        question: "a = [2, -1] and b = [1, 3]. What is 2a - b?",
        options: ["[1, -4]", "[3, -5]", "[3, 1]", "[5, 1]"],
        correct: 1,
        explanation: "Scale first: 2a = [4, -2]. Then subtract entry by entry: [4 - 1, -2 - 3] = [3, -5]. [5, 1] is 2a + b, and [1, -4] is a - b without the scaling."
    },
    {
        level: 2,
        question: "A = [[1, 2, 3], [4, 5, 6]]. What is the shape of its transpose Aᵀ, and which number sits in row 3, column 1 of Aᵀ?",
        options: ["Shape (3, 2), and the entry is 4", "Shape (2, 3), and the entry is 3", "Shape (3, 2), and the entry is 3", "Shape (3, 2), and the entry is 6"],
        correct: 2,
        explanation: "Transposing swaps rows and columns, so a (2, 3) matrix becomes (3, 2): Aᵀ = [[1, 4], [2, 5], [3, 6]]. Row 3 is [3, 6], and its first entry is 3. In general, the entry in row i, column j of Aᵀ is the entry in row j, column i of A."
    },
    {
        level: 2,
        question: "v = [6, 8]. What is the vector of length 1 that points in the same direction?",
        options: ["[36, 64]", "[0.43, 0.57]", "[3, 4]", "[0.6, 0.8]"],
        correct: 3,
        explanation: "The length of v is √(36 + 64) = 10. Dividing every entry by the length gives [0.6, 0.8], whose length is √(0.36 + 0.64) = 1. [0.43, 0.57] divides by the sum of the entries (14) instead of the length."
    },
    {
        level: 2,
        question: "Work out the matrix-vector product [[2, 1], [0, 3]] × [4, 5].",
        options: ["[6, 8]", "[13, 15]", "[13, 5]", "[8, 15]"],
        correct: 1,
        explanation: "Each row is dotted with the vector: 2 × 4 + 1 × 5 = 13 and 0 × 4 + 3 × 5 = 15. [8, 15] multiplies only the diagonal entries and forgets the 1 in the top row."
    },
    {
        level: 2,
        question: "What is the cosine similarity between a = [3, 4] and b = [4, 3]?",
        options: ["24", "1.00", "0.96", "0.48"],
        correct: 2,
        explanation: "a · b = 12 + 12 = 24. Both vectors have length √(9 + 16) = 5. Cosine similarity = 24 / (5 × 5) = 0.96. The value 24 is the dot product before dividing by the lengths. The vectors point in nearly, but not exactly, the same direction."
    },
    {
        level: 3,
        question: "X has shape (200, 5): 200 houses with 5 features each. You want one predicted price per house from a weight vector w. Which shape must w have, and which operation gives the 200 predictions?",
        options: ["w has shape (5,) and you compute <code>X @ w</code>", "w has shape (200,) and you compute <code>w @ X</code>", "w has shape (5,) and you compute <code>X * w</code>", "w has shape (200, 5) and you compute <code>X @ w</code>"],
        correct: 0,
        explanation: "Each prediction is a dot product of one house's 5 features with 5 weights, so w needs 5 entries. (200, 5) @ (5,) gives shape (200,). <code>X * w</code> broadcasts and only scales each column, leaving a (200, 5) table rather than one number per house."
    },
    {
        level: 3,
        question: "u = [3, 4] and v = [-4, 3]. Work out u · v and the length of each vector. Which statement is true?",
        options: ["They are perpendicular, and v is the longer one", "They point the same way, and both have length 5", "They are perpendicular, and both have length 5", "They point in opposite directions, and u is longer"],
        correct: 2,
        explanation: "u · v = 3×(-4) + 4×3 = 0, and a dot product of zero means the vectors are at right angles. Each length is √(9 + 16) = 5. A zero dot product says nothing about being 'opposite': opposite vectors give a negative dot product."
    },
    {
        level: 3,
        question: "A student says: \"Two layers with no activation, y = W2(W1 x), can learn more than a single layer y = W x.\" Why is this wrong?",
        options: ["Without a bias term, the second layer has nothing to learn", "A second layer only rescales what the first layer outputs", "Matrix multiplication is not associative, so the layers cancel", "W2(W1 x) equals (W2 W1) x, and W2 W1 is just one matrix"],
        correct: 3,
        explanation: "Matrix multiplication is associative, so W2(W1 x) = (W2 W1) x. The product W2 W1 is a single matrix, so the two layers do exactly what one linear layer could do. This is why networks need non-linear activations between layers."
    },
    {
        level: 3,
        question: "M = [[0, 1], [1, 0]]. What does M do to any vector [x, y], and what is M × M?",
        options: ["It swaps the two entries, and M × M is M again", "It flips both signs, and M × M is the identity", "It leaves the vector alone, and M × M is all zeros", "It swaps the two entries, and M × M is the identity"],
        correct: 3,
        explanation: "M × [x, y] = [0·x + 1·y, 1·x + 0·y] = [y, x], so M swaps the entries. Swapping twice puts everything back, so M × M must be the matrix that changes nothing: the identity [[1, 0], [0, 1]]. Thinking about what a matrix does is often quicker than multiplying it out."
    },
    {
        level: 3,
        question: "A has shape (2, 3) and B has shape (3, 2). Which statement about A @ B and B @ A is true?",
        options: ["Only A @ B exists; B @ A is a shape error", "Neither exists, as A and B are not square", "Both exist, with shapes (2, 3) and (3, 2)", "Both exist, with shapes (2, 2) and (3, 3)"],
        correct: 3,
        explanation: "For A @ B the inner sizes are 3 and 3, so it exists with shape (2, 2). For B @ A the inner sizes are 2 and 2, so it also exists, with shape (3, 3). Two matrices of different shapes cannot be equal, which shows clearly that the order of a matrix product matters."
    },
    {
        level: 3,
        question: "A smoothie mixes p cups of blend 1, with nutrient vector [1, 1], and q cups of blend 2, with nutrient vector [1, 2]. Which p and q give the nutrient vector [5, 7]?",
        options: ["p = 3 and q = 2", "p = 1 and q = 4", "p = 2 and q = 3", "p = 5 and q = 7"],
        correct: 0,
        explanation: "The two entries give two equations: p + q = 5 and p + 2q = 7. Subtracting the first from the second gives q = 2, so p = 3. Check: 3 × [1, 1] + 2 × [1, 2] = [5, 7]. Writing a target vector as a mix of others is what 'solving a linear system' means."
    },
    {
        level: 3,
        question: "What does the matrix W = [[2, 0], [0, 0.5]] do to any vector [x, y]?",
        options: ["It doubles both of the entries", "It swaps the two entries and doubles them both", "It rotates the vector by a quarter turn", "It doubles the first entry and halves the second"],
        correct: 3,
        explanation: "W × [x, y] = [2x + 0y, 0x + 0.5y] = [2x, 0.5y]. A matrix with numbers only on its diagonal stretches or shrinks each entry separately and never mixes them. The zeros off the diagonal are what keep x and y apart."
    },
    {
        level: 3,
        question: "A batch X has shape (64, 10), a weight matrix W has shape (10, 3) and a bias b has shape (3,). What is the shape of X @ W + b, and how is b used?",
        options: ["(10, 3), with b added to the first row only", "(64, 10), with b added to every column", "(64, 3), with b added to every row", "A shape error, as b has only 3 entries"],
        correct: 2,
        explanation: "X @ W is (64, 10) @ (10, 3) = (64, 3): three outputs for each of the 64 examples. b has one value per output, and broadcasting adds the same b to every row. This single line is a whole layer of a neural network applied to a whole batch."
    },
    {
        level: 4,
        question: "A music app stores each song as [tempo, energy, acousticness] on a 0 to 1 scale. A user loves song a = [0.9, 0.8, 0.1]. Using the dot product as the similarity score, which song should be recommended: b = [0.8, 0.9, 0.2], c = [0.2, 0.1, 0.9] or d = [0.5, 0.5, 0.5]?",
        options: ["Song b, with a score of 1.46", "Song c, with a score of 0.35", "Song d, with a score of 0.90", "Song b, with a score of 0.72"],
        correct: 0,
        explanation: "a · b = 0.72 + 0.72 + 0.02 = 1.46, a · d = 0.45 + 0.40 + 0.05 = 0.90 and a · c = 0.18 + 0.08 + 0.09 = 0.35. Song b points in nearly the same direction as a. This is how recommendation and search systems compare embeddings."
    },
    {
        level: 4,
        question: "A 28 × 28 greyscale image is flattened and fed to a dense layer of 10 neurons. How many weights does the layer have (not counting biases), and what shape is its weight matrix?",
        options: ["7,840 weights, in a matrix of shape (10, 784)", "7,850 weights, in a matrix of shape (10, 785)", "280 weights, in a matrix of shape (10, 28)", "784 weights, in a matrix of shape (1, 784)"],
        correct: 0,
        explanation: "Flattening gives 28 × 28 = 784 inputs. Each of the 10 neurons needs one weight per input, so W has shape (10, 784) and holds 7,840 weights. 7,850 is the total once the 10 biases are added, but biases live in a separate vector."
    },
    {
        level: 4,
        question: "A canteen sells three meals at prices p = [4.00, 5.00, 3.50] dollars. On Monday it sells s = [120, 80, 100] of them. Which operation gives the day's takings, and what is the answer?",
        options: ["The lengths of p and s multiplied together", "The dot product p · s, which is $1,230", "The dot product p · s, which is $880", "The sum p + s, which is $312.50"],
        correct: 1,
        explanation: "Takings = price × quantity, added over the meals: 4 × 120 + 5 × 80 + 3.5 × 100 = 480 + 400 + 350 = $1,230. That is exactly a dot product. The same operation that scores a neuron's inputs also adds up a till."
    },
    {
        level: 4,
        question: "In a 2-D game, the matrix R = [[0, -1], [1, 0]] turns a point 90° anticlockwise about the origin. Where does the point (3, 1) move to?",
        options: ["(1, 3)", "(-1, 3)", "(1, -3)", "(3, -1)"],
        correct: 1,
        explanation: "R × [3, 1] = [0×3 + (-1)×1, 1×3 + 0×1] = [-1, 3]. A sketch confirms it: a point to the right and slightly up ends up above and slightly left. Games and graphics move every corner of every object with matrix products like this one."
    },
    {
        level: 4,
        question: "A social app stores who follows whom in a matrix A, where A[i][j] = 1 if person i follows person j, and 0 otherwise. What does the sum of column j tell you?",
        options: ["How many people follow person j", "Whether person j follows themself", "How many people person j follows", "How many pairs follow each other"],
        correct: 0,
        explanation: "Column j collects A[i][j] for every person i, and each 1 means 'i follows j'. Adding them counts j's followers. The sum of row j would count the people j follows. A matrix can hold relationships as well as numbers, and row and column sums answer real questions about them."
    }
];
