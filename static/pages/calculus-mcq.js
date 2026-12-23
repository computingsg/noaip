const questions = [
    {
        question: "What is a derivative?",
        options: ["The instantaneous rate of change of a function", "The area under a function between two points", "The average value of a function over an interval", "The value a function approaches at infinity"],
        correct: 0,
        explanation: "The derivative measures how much a function's output changes when its input changes."
    },
    {
        question: "What is a gradient in machine learning?",
        options: ["A vector of partial derivatives pointing downhill most steeply", "The second derivative of the loss with respect to the weights", "A vector of partial derivatives pointing uphill most steeply", "A single number giving the total error of the model"],
        correct: 2,
        explanation: "The gradient is a vector that tells us the direction of the steepest ascent of the loss function."
    },
    {
        question: "What is Gradient Descent used for?",
        options: ["Finding parameters that maximise the model's loss", "Reducing high-dimensional data to two dimensions", "Finding parameters that minimise a function such as the loss", "Solving a system of linear equations exactly in one step"],
        correct: 2,
        explanation: "Gradient Descent is an optimisation algorithm used to minimise the loss function by moving in the direction opposite to the gradient."
    },
    {
        question: "What is the Chain Rule?",
        options: ["A way to find the points where a function crosses the x-axis", "A way to differentiate a function inside another function", "A way to integrate the product of two functions by splitting it into parts", "A way to differentiate the sum of two functions"],
        correct: 1,
        explanation: "The Chain Rule allows us to compute derivatives of complex nested functions, which is essential for backpropagation in neural networks."
    },
    {
        question: "Why is Calculus essential for training Neural Networks?",
        options: ["It sets the number of layers the network needs", "It guarantees that training finds the global minimum", "It lets us store the weights in less memory", "It tells us how to change each weight to reduce the error"],
        correct: 3,
        explanation: "Calculus (specifically derivatives) tells us how to update the model's weights to minimise the prediction error."
    },
    {
        question: "What is a 'Partial Derivative'?",
        options: ["A derivative that is only estimated from a few sample points, so it is approximate", "A derivative taken over only part of a function's domain, such as x > 0", "The sum of the derivatives with respect to every variable", "A derivative with respect to one variable, holding the others fixed"],
        correct: 3,
        explanation: "In functions with multiple inputs (like f(x, y)), a partial derivative measures how the output changes when we change only one input (e.g., x) while keeping the others (e.g., y) fixed."
    },
    {
        question: "What does the definite integral of a function from a to b represent geometrically?",
        options: ["The slope of the curve at a single point", "The signed area under the curve", "The length of the curve between two points", "The highest point reached by the curve"],
        correct: 1,
        explanation: "Integration is the reverse of differentiation. Geometrically, the definite integral adds up the area between the curve and the x-axis from a to b, counting area below the axis as negative. For example, the integral of -1 from 0 to 2 is -2."
    },
    {
        question: "What is the difference between a Global Minimum and a Local Minimum?",
        options: ["Global is lowest overall; local is lowest among its neighbours", "Global applies to one variable; local applies to many variables", "Global is always zero; local can take any value", "Global is lowest among its neighbours; local is lowest overall"],
        correct: 0,
        explanation: "A local minimum is the bottom of some valley; the global minimum is the bottom of the deepest one. A minimum can be both: the bottom of y = x² is. Optimisation algorithms might get stuck in a local minimum that is not global, and miss the best possible solution."
    },
    {
        question: "Why are Convex functions desirable in optimisation?",
        options: ["Any local minimum is also a global minimum", "They always have exactly one maximum", "Their gradient is the same at every point", "They can be minimised without computing gradients"],
        correct: 0,
        explanation: "A convex function is shaped like a bowl. There is no separate, worse valley to get stuck in, wherever gradient descent starts. It still needs a suitable learning rate to get to the bottom."
    },
    {
        question: "What is a 'Limit' in Calculus?",
        options: ["The value of a function exactly at a given point, found by substitution", "The largest value a function can ever reach anywhere across its whole domain", "The range of inputs for which a function is defined", "The value a function approaches as its input approaches some value"],
        correct: 3,
        explanation: "The slope of x² between 1 and 1 + h is 3, 2.1 and 2.01 for h = 1, 0.1 and 0.01. It approaches 2, so its limit is 2, even though h = 0 itself would give 0 ÷ 0. Limits are how derivatives and integrals are defined."
    },
    {
        level: 2,
        question: "f(x) = 3x² - 12x + 5. Where is its minimum, and what is the value of f there?",
        options: ["x = -2, where f = 41", "x = 4, where f = 5", "x = 2, where f = 5", "x = 2, where f = -7"],
        correct: 3,
        explanation: "f′(x) = 6x - 12, which is zero at x = 2. Then f(2) = 12 - 24 + 5 = -7. The curve opens upwards (the x² term is positive), so this turning point is a minimum."
    },
    {
        level: 2,
        question: "y = (2x + 1)³. What is dy/dx at x = 1?",
        options: ["108", "18", "27", "54"],
        correct: 3,
        explanation: "Chain rule: outside derivative × inside derivative = 3(2x + 1)² × 2 = 6(2x + 1)². At x = 1 this is 6 × 9 = 54. The answer 27 forgets to multiply by the inside derivative, 2."
    },
    {
        level: 2,
        question: "Gradient descent is run on L(w) = w², starting at w = 5 with learning rate 0.1. What is w after two steps?",
        options: ["4.0", "4.8", "3.2", "3.0"],
        correct: 2,
        explanation: "The gradient is 2w. Step 1: w = 5 - 0.1 × 10 = 4. Step 2: w = 4 - 0.1 × 8 = 3.2. Each step multiplies w by 0.8, so it shrinks towards the minimum at 0."
    },
    {
        level: 2,
        question: "f(x, y) = x²y + 3y. What are the partial derivatives ∂f/∂x and ∂f/∂y at the point (2, 1)?",
        options: ["∂f/∂x = 7 and ∂f/∂y = 4", "∂f/∂x = 4 and ∂f/∂y = 7", "∂f/∂x = 4 and ∂f/∂y = 4", "∂f/∂x = 2 and ∂f/∂y = 3"],
        correct: 1,
        explanation: "Treat y as a constant: ∂f/∂x = 2xy = 2 × 2 × 1 = 4. Treat x as a constant: ∂f/∂y = x² + 3 = 4 + 3 = 7. Together they form the gradient (4, 7)."
    },
    {
        level: 2,
        question: "You know only two values of a function: f(2) = 5.0 and f(2.1) = 5.6. What is the best estimate of the slope f′(2)?",
        options: ["5.6", "6", "0.06", "0.6"],
        correct: 1,
        explanation: "Slope ≈ change in output ÷ change in input = (5.6 - 5.0) / (2.1 - 2) = 0.6 / 0.1 = 6. The answer 0.6 is only the change in output, before dividing by the step."
    },
    {
        level: 2,
        question: "f(x) = x³ - 6x. At which values of x is the slope zero?",
        options: ["x = 0 and x ≈ 2.45", "x = 2 and x = -2", "x = 2 only", "x ≈ 1.41 and x ≈ -1.41"],
        correct: 3,
        explanation: "f′(x) = 3x² - 6. Setting it to zero gives x² = 2, so x = ±√2 ≈ ±1.41. The values 0 and ±2.45 are where f itself is zero, which is a different question."
    },
    {
        level: 2,
        question: "f(x) = 5x² - 3x + 7. What is the slope of f at x = 2?",
        options: ["21", "20", "17", "7"],
        correct: 2,
        explanation: "f′(x) = 10x - 3, so f′(2) = 20 - 3 = 17. The value 21 is f(2) itself, 20 - 6 + 7, which is the height of the curve and not its slope."
    },
    {
        level: 2,
        question: "L(a, b) = a² + 3ab. What is the gradient of L at the point (a, b) = (1, 2)?",
        options: ["(8, 6)", "(2, 3)", "(8, 3)", "(3, 8)"],
        correct: 2,
        explanation: "∂L/∂a = 2a + 3b = 2 + 6 = 8, treating b as a constant. ∂L/∂b = 3a = 3, treating a as a constant. The gradient lists them in the same order as the variables: (8, 3)."
    },
    {
        level: 3,
        question: "For L(w) = w², one gradient descent step gives w ← w - η × 2w = (1 - 2η) w. For which learning rates η does w get bigger in size every step, so training diverges?",
        options: ["Only η equal to 0.5", "Any η greater than 1", "Any η greater than 0.5", "Any η smaller than 0.5"],
        correct: 1,
        explanation: "w grows only if the multiplier has size above 1: |1 - 2η| &gt; 1, which for positive η means η &gt; 1. Between 0.5 and 1 the multiplier is negative but smaller than 1 in size, so w flips sign each step yet still shrinks. At exactly 0.5 it lands on 0 in one step."
    },
    {
        level: 3,
        question: "A tiny model computes z = w x + b and its loss is L = (z - 10)². With x = 2, w = 3 and b = 1, what is ∂L/∂w, and which way should w move to reduce the loss?",
        options: ["12, so w should decrease", "-12, so w should decrease", "-12, so w should increase", "-6, so w should increase"],
        correct: 2,
        explanation: "z = 3×2 + 1 = 7. Chain rule: ∂L/∂w = 2(z - 10) × x = 2 × (-3) × 2 = -12. Gradient descent moves against the gradient, so a negative gradient means w goes up. That makes sense: z = 7 is below the target 10. The value -6 is ∂L/∂z, before multiplying by x."
    },
    {
        level: 3,
        question: "For f(x) = x³, the derivative f′(x) = 3x² is zero at x = 0. Is x = 0 a minimum of f?",
        options: ["Yes: f(0) = 0 is the smallest value that f can take", "No: it is a maximum, because f is negative to the left", "Yes: any point where the slope is zero is a minimum", "No: the slope is positive on both sides, so f keeps rising"],
        correct: 3,
        explanation: "3x² is positive for every x except 0, so f rises before and after x = 0. The curve just flattens for a moment (a point of inflection). Zero slope is necessary for a minimum but not enough: you must also check what the slope does on each side."
    },
    {
        level: 3,
        question: "At the point (w₁, w₂) = (1, 1), the gradient of the loss is (4, -2). With learning rate 0.5, where does one gradient descent step go?",
        options: ["(-1, 2)", "(3, 2)", "(-1, 0)", "(3, 0)"],
        correct: 0,
        explanation: "Each weight moves against its own part of the gradient: w₁ = 1 - 0.5 × 4 = -1 and w₂ = 1 - 0.5 × (-2) = 2. (3, 0) moves with the gradient, which would increase the loss."
    },
    {
        level: 3,
        question: "y = (3x - 1)². Near x = 1, if x increases by 0.01, roughly how much does y change?",
        options: ["By about 0.12", "By about 12", "By about 0.06", "By about 0.04"],
        correct: 0,
        explanation: "Chain rule: dy/dx = 2(3x - 1) × 3 = 12 at x = 1. A small change in x is multiplied by the slope: 12 × 0.01 = 0.12. Reading a derivative as 'how sensitive the output is to the input' is the idea behind backpropagation."
    },
    {
        level: 3,
        question: "L(w) = w⁴ - 2w² has slope 4w³ - 4w, which is zero at w = -1, 0 and 1. Gradient descent with a small learning rate starts once at w = 0.1 and once at w = -0.1. Where does each run end?",
        options: ["Near w = 0 from both starting points", "Near w = 1 from 0.1, and near w = -1 from -0.1", "Near w = -1 from 0.1, and near w = 1 from -0.1", "Near w = 1 from both starting points"],
        correct: 1,
        explanation: "At w = 0.1 the slope is 0.004 - 0.4, which is negative, so w increases and rolls to the minimum at 1. By symmetry, -0.1 rolls to -1. w = 0 is a small hill between two valleys. Where you start decides which minimum you reach, which is why weights are initialised randomly."
    },
    {
        level: 3,
        question: "A function has the slope f′(x) = (x - 1)(x - 4). What kind of point does f have at x = 1 and at x = 4?",
        options: ["A flat point at both, but no maximum or minimum", "A minimum at x = 1 and a maximum at x = 4", "A minimum at both x = 1 and x = 4", "A maximum at x = 1 and a minimum at x = 4"],
        correct: 3,
        explanation: "Check the sign of the slope on each side. Below 1, both brackets are negative, so the slope is positive (rising). Between 1 and 4 the slope is negative (falling). Above 4 it is positive again. Rising then falling makes x = 1 a maximum, and falling then rising makes x = 4 a minimum."
    },
    {
        level: 3,
        question: "A tiny network computes z = 2x, then y = z², then the loss L = 3y. What is dL/dx when x = 1?",
        options: ["9", "24", "6", "12"],
        correct: 1,
        explanation: "Multiply the slope of each link in the chain. dL/dy = 3. dy/dz = 2z, and z = 2 when x = 1, so it is 4. dz/dx = 2. The product is 3 × 4 × 2 = 24. Backpropagation does exactly this, working from the loss back to the input."
    },
    {
        level: 4,
        question: "A delivery drone's energy use per km at speed v (in m/s) is modelled as E(v) = v/10 + 40/v. Which speed uses the least energy per km?",
        options: ["20 m/s", "10 m/s", "40 m/s", "4 m/s"],
        correct: 0,
        explanation: "E′(v) = 1/10 - 40/v². Setting this to zero gives v² = 400, so v = 20 m/s, where E = 2 + 2 = 4. Flying slower wastes energy on the 40/v term and flying faster wastes it on the v/10 term. The same 'set the derivative to zero' idea that trains models also solves this design problem."
    },
    {
        level: 4,
        question: "While training a network, the loss stops falling at a high value and the gradients are all very close to zero. Which explanation fits what calculus tells you?",
        options: ["The loss must have reached its true global minimum already", "The learning rate must be far too high for this model", "The weights may sit at a local minimum or saddle point", "The model has overfitted, so its gradients have died away"],
        correct: 2,
        explanation: "A zero gradient only says the surface is flat at that spot. That happens at a global minimum, but also at local minima and saddle points, where the loss can still be high. A learning rate that is too high makes the loss jump around or explode; it does not produce tiny gradients and a flat curve."
    },
    {
        level: 4,
        question: "A ball is thrown upwards and its height in metres after t seconds is h(t) = 20t - 5t². When is it highest, and how high is it then?",
        options: ["At t = 2 s, when it is 20 m high", "At t = 4 s, when it is 0 m high", "At t = 2 s, when it is 40 m high", "At t = 1 s, when it is 15 m high"],
        correct: 0,
        explanation: "The ball stops rising when its speed h′(t) = 20 - 10t is zero, at t = 2. Then h(2) = 40 - 20 = 20 m. At t = 4 it is back on the ground. Finding where a derivative is zero works for a ball exactly as it does for a loss."
    },
    {
        level: 4,
        question: "A reservoir holds V(t) = 100 + 12t - t² million litres after t days. How fast is it filling on day 2, and on which day does it stop filling and start to drain?",
        options: ["By 8 a day on day 2; it turns on day 6", "By 120 a day on day 2; it turns on day 3", "By 20 a day on day 2; it turns on day 6", "By 8 a day on day 2; it turns on day 12"],
        correct: 0,
        explanation: "The rate of change is V′(t) = 12 - 2t. On day 2 that is +8 million litres a day. The rate reaches zero when 12 - 2t = 0, on day 6, and is negative afterwards. A derivative is a rate, whether of water, money, speed or loss."
    },
    {
        level: 4,
        question: "A model predicts ŷ = 3x₁ - 0.5x₂ + 2. A user asks which input the prediction is most sensitive to. What does calculus say?",
        options: ["x₂, as its coefficient is the negative one", "It depends on the values of x₁ and x₂ at that moment", "x₁, as its partial derivative, 3, is the larger in size", "Both equally, as the model is linear in each"],
        correct: 2,
        explanation: "∂ŷ/∂x₁ = 3 and ∂ŷ/∂x₂ = -0.5. A small change in x₁ moves the prediction six times as much as the same change in x₂; the sign only gives the direction. Explaining a model by asking 'how much does the output move when this input moves?' is partial differentiation put to a new use."
    }
];
