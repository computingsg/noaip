const questions = [
    {
        question: "What is PyTorch?",
        options: ["A Python library for scraping web pages", "A Python library for plotting charts and saving them as image files", "A Python library for working with tables of data, such as CSV files", "A Python library for building and training neural networks"],
        correct: 3,
        explanation: "PyTorch is an open-source machine learning library used for applications such as computer vision and natural language processing."
    },
    {
        question: "What is a Tensor in PyTorch?",
        options: ["A file format for saving trained models", "A Python list that can hold values of any type, including strings and objects", "A single neural network layer that multiplies its inputs by a matrix of weights", "A multi-dimensional array, like a NumPy array, that can run on a GPU"],
        correct: 3,
        explanation: "Tensors are the fundamental data structure in PyTorch, similar to NumPy arrays but with GPU support."
    },
    {
        question: "How do you move a tensor to the GPU?",
        options: ["torch.gpu(tensor)", "tensor.gpu()", "tensor.to('cuda')", "tensor.to('gpu')"],
        correct: 2,
        explanation: "The .to() method is used to move tensors to different devices, such as 'cuda' for GPU or 'cpu'."
    },
    {
        question: "What does autograd do?",
        options: ["It computes gradients automatically for operations on tensors", "It chooses the best model architecture automatically", "It saves model checkpoints automatically during training", "It tunes the learning rate automatically during training"],
        correct: 0,
        explanation: "PyTorch's autograd package provides automatic differentiation for all operations on Tensors, essential for backpropagation."
    },
    {
        question: "What is nn.Module?",
        options: ["A class that updates the model's weights using the gradients", "The base class for all neural network layers and models", "A helper class that loads a dataset in shuffled batches for training", "A file format for saving trained models"],
        correct: 1,
        explanation: "nn.Module is the base class for all neural network models. Your custom models should subclass this class."
    },
    {
        question: "What does 'requires_grad=True' mean for a Tensor?",
        options: ["The tensor is moved to the GPU automatically", "The tensor is locked and cannot be changed after it is created", "PyTorch records operations on it so gradients can be computed", "Gradients are computed immediately, as soon as the tensor has been created"],
        correct: 2,
        explanation: "This flag tells PyTorch to build a computational graph for this tensor, allowing it to automatically calculate derivatives during the backward pass."
    },
    {
        question: "What is the role of an 'Optimiser' (like SGD or Adam)?",
        options: ["It updates the weights using the gradients to reduce the loss", "It measures how far predictions are from the targets", "It computes the gradient of the loss with respect to each weight in the model", "It defines the layers and connections of the network"],
        correct: 0,
        explanation: "The optimiser implements the specific update rule (like Gradient Descent) to adjust the parameters of the network."
    },
    {
        question: "Which line of code calculates the gradients?",
        options: ["model.forward()", "loss.backward()", "optimizer.zero_grad()", "optimizer.step()"],
        correct: 1,
        explanation: "Calling .backward() on the loss tensor computes the gradient of the loss with respect to all tensors that have requires_grad=True."
    },
    {
        question: "Why do we call 'model.train()' before training?",
        options: ["It starts running the full training loop automatically over every epoch", "It computes the gradients for all of the weights in the model", "It turns on training behaviour for layers such as Dropout", "It resets the weights to random starting values"],
        correct: 2,
        explanation: "Some layers like Dropout behave differently during training vs evaluation. model.train() ensures they work correctly during the learning phase."
    },
    {
        question: "What is a DataLoader used for?",
        options: ["Loading data in shuffled batches, optionally in parallel", "Splitting a dataset into separate training and test sets at random", "Normalising data so each feature has mean zero", "Downloading standard datasets such as MNIST from the internet automatically"],
        correct: 0,
        explanation: "The DataLoader wraps a Dataset and provides an iterable over the dataset, handling batching, shuffling, and multi-threaded data loading automatically."
    },
    {
        level: 2,
        question: "A model is <code>nn.Linear(10, 4)</code> followed by <code>nn.Linear(4, 2)</code>. How many trainable parameters does it have in total?",
        options: ["54", "48", "44", "60"],
        correct: 0,
        explanation: "First layer: 10 × 4 weights + 4 biases = 44. Second layer: 4 × 2 weights + 2 biases = 10. Total 54. The answer 48 counts the weights but forgets the 6 biases."
    },
    {
        level: 2,
        question: "What does this code print?<pre>x = torch.tensor(3.0, requires_grad=True)\ny = x ** 3 - 2 * x\ny.backward()\nprint(x.grad)</pre>",
        options: ["tensor(25.)", "tensor(9.)", "tensor(27.)", "tensor(21.)"],
        correct: 0,
        explanation: "dy/dx = 3x² - 2. At x = 3 that is 27 - 2 = 25. The value 21 is y itself (27 - 6), and 27 forgets the -2 from the second term."
    },
    {
        level: 2,
        question: "A dataset has 1,050 examples and is loaded with <code>DataLoader(dataset, batch_size=100)</code>. How many batches are there per epoch, and how big is the last one?",
        options: ["10 batches, and the last has 150 examples", "10 batches, and the extra 50 are dropped", "11 batches, and the last has 50 examples", "11 batches, and the last has 100 examples"],
        correct: 2,
        explanation: "Ten full batches use 1,000 examples, and the remaining 50 form an 11th, smaller batch. They are only dropped if you set <code>drop_last=True</code>. Code that assumes every batch has exactly 100 rows will break on that last batch."
    },
    {
        level: 2,
        question: "What does this code print?<pre>x = torch.tensor([[1., 2.], [3., 4.]])\nprint(x.sum(dim=0))</pre>",
        options: ["tensor([[4., 6.]])", "tensor([3., 7.])", "tensor(10.)", "tensor([4., 6.])"],
        correct: 3,
        explanation: "<code>dim=0</code> collapses the rows, adding down each column: 1 + 3 = 4 and 2 + 4 = 6. <code>dim=1</code> would add across each row and give [3., 7.]. <code>dim</code> in PyTorch works like <code>axis</code> in NumPy."
    },
    {
        level: 2,
        question: "What does this code print?<pre>logits = torch.tensor([[2.0, 0.5, 1.0],\n                       [0.1, 0.2, 3.0]])\nprint(logits.argmax(dim=1))</pre>",
        options: ["tensor([0, 1, 1])", "tensor([0, 2])", "tensor(5)", "tensor([2., 3.])"],
        correct: 1,
        explanation: "<code>argmax(dim=1)</code> returns the position of the largest score in each row: position 0 in the first row and position 2 in the second. These positions are the predicted classes. <code>max</code> would return the scores themselves."
    },
    {
        level: 2,
        question: "A weight has the value 1.0 and its gradient is 4.0. The optimiser is plain SGD with learning rate 0.1. What is the weight after <code>optimizer.step()</code>?",
        options: ["0.4", "-3.0", "0.6", "1.4"],
        correct: 2,
        explanation: "SGD computes w ← w - lr × gradient = 1.0 - 0.1 × 4.0 = 0.6. Adding instead of subtracting gives 1.4, which would climb the loss. Leaving out the learning rate gives -3.0."
    },
    {
        level: 2,
        question: "What does this code print?<pre>x = torch.zeros(6, 4)\nprint(x.view(3, -1).shape)</pre>",
        options: ["A shape error is raised", "torch.Size([6, 4])", "torch.Size([3, 4])", "torch.Size([3, 8])"],
        correct: 3,
        explanation: "The tensor holds 6 × 4 = 24 values. <code>view(3, -1)</code> asks for 3 rows and lets PyTorch work out the other size: 24 / 3 = 8. The -1 means 'whatever fits', which is how <code>x.view(batch_size, -1)</code> flattens images."
    },
    {
        level: 2,
        question: "A training set has 1,000 examples. You train for 3 epochs with batch size 50. How many times is <code>optimizer.step()</code> called?",
        options: ["3", "3,000", "20", "60"],
        correct: 3,
        explanation: "Each epoch has 1,000 / 50 = 20 batches, and the optimiser steps once per batch. Over 3 epochs that is 60 steps. It steps once per batch, not once per epoch and not once per example."
    },
    {
        level: 3,
        question: "What does this code print, and why?<pre>x = torch.tensor(2.0, requires_grad=True)\nfor _ in range(2):\n    y = x ** 2\n    y.backward()\nprint(x.grad)</pre>",
        options: ["tensor(4.), as each backward call replaces the last", "tensor(8.), as gradients add up across backward calls", "It raises an error on the second backward call", "tensor(16.), as the gradient is squared the second time"],
        correct: 1,
        explanation: "The gradient of x² at x = 2 is 4. PyTorch adds each new gradient to whatever is already stored in <code>.grad</code>, so after two calls it holds 4 + 4 = 8. This is exactly why a training loop must call <code>optimizer.zero_grad()</code> every step."
    },
    {
        level: 3,
        question: "A model is <code>nn.Linear(784, 128)</code>, ReLU, then <code>nn.Linear(128, 10)</code>. Passing a batch of images with shape (32, 1, 28, 28) straight in raises a shape error. What is the right fix?",
        options: ["Reshape the batch to (32, 28, 28) to drop the channel", "Flatten each image first, giving shape (32, 784)", "Add <code>nn.Flatten()</code> after the ReLU, before the last layer", "Change the first layer to <code>nn.Linear(28, 128)</code>"],
        correct: 1,
        explanation: "A linear layer works on the last dimension, which is 28 here, but it expects 784. <code>x.view(32, -1)</code> or an <code>nn.Flatten()</code> layer turns each 1 × 28 × 28 image into 784 numbers. Changing the layer to accept 28 would run, but it would treat every row of pixels as a separate input, which is not the model you meant."
    },
    {
        level: 3,
        question: "A student's model ends its <code>forward</code> with <code>torch.softmax(...)</code> and is trained with <code>nn.CrossEntropyLoss</code>. Training is slow and the accuracy is poor. Why?",
        options: ["The targets would need to be one-hot vectors to match softmax", "The loss needs sigmoid outputs rather than softmax ones", "The loss applies softmax itself, so it is being done twice", "Softmax removes the gradients, so no weight can update"],
        correct: 2,
        explanation: "<code>nn.CrossEntropyLoss</code> expects raw scores (logits) and applies log-softmax inside. Feeding it probabilities squashes them a second time, so the differences between classes become tiny and the gradients weak. Return the raw output of the last linear layer and apply softmax only when you want to display probabilities."
    },
    {
        level: 3,
        question: "A model containing dropout gives slightly different outputs each time it is run on the same input during testing. What is the most likely cause?",
        options: ["The test DataLoader used <code>shuffle=True</code>, so the order changed", "<code>model.eval()</code> was not called, so dropout is still active", "<code>torch.no_grad()</code> was not used, so the weights changed", "The optimiser's learning rate was left too high"],
        correct: 1,
        explanation: "In training mode, dropout switches off a random set of neurons on every forward pass, so the outputs vary. <code>model.eval()</code> turns that behaviour off. <code>no_grad()</code> only stops gradient tracking, and weights never change unless <code>optimizer.step()</code> is called."
    },
    {
        level: 3,
        question: "This code freezes a pretrained model, then replaces its last layer. Which parameters will training update?<pre>for p in model.parameters():\n    p.requires_grad = False\n\nmodel.fc = nn.Linear(512, 3)</pre>",
        options: ["Only the new <code>fc</code> layer, which requires gradients by default", "None at all, as every parameter was frozen beforehand", "Every layer except <code>fc</code>, as new layers start out frozen", "All of them, as replacing a layer unfreezes the whole model again"],
        correct: 0,
        explanation: "The loop froze the parameters that existed at that moment. The new <code>nn.Linear</code> is created afterwards, and new layers have <code>requires_grad=True</code> by default. So gradients are computed only for the new layer, which is the usual transfer learning setup."
    },
    {
        level: 3,
        question: "A regression model's predictions have shape (32, 1) and the targets have shape (32,). <code>nn.MSELoss</code> runs with only a warning, but the model learns badly. Why?",
        options: ["Only the first prediction is compared with all the targets", "The extra dimension doubles the size of every single gradient", "The two broadcast to (32, 32), so every pair is compared", "The targets are treated as a single example with 32 features"],
        correct: 2,
        explanation: "Subtracting shapes (32, 1) and (32,) broadcasts to (32, 32): each prediction is compared with every target, not only its own. The loss is a valid number, so nothing crashes. Fix it with <code>pred.squeeze(1)</code> or <code>y.unsqueeze(1)</code>. Checking shapes before the loss is the cheapest test in deep learning."
    },
    {
        level: 3,
        question: "A student wraps the whole training loop in <code>with torch.no_grad():</code> to make it faster. What happens?",
        options: ["<code>loss.backward()</code> fails, as no gradient record was kept", "Training runs faster and gives the same results", "Gradients are still computed, but are cleared before each step", "Dropout is switched off for the whole of training"],
        correct: 0,
        explanation: "<code>no_grad()</code> tells autograd not to record the operations. Without that record there is nothing to differentiate, so <code>backward()</code> raises an error. <code>no_grad()</code> is for evaluation and prediction, where no learning takes place."
    },
    {
        level: 3,
        question: "A dataset is stored sorted by class: all the cats, then all the dogs. It is loaded for training with <code>shuffle=False</code> and batch size 32. What goes wrong?",
        options: ["Each batch holds one class, so the weights lurch back and forth", "The order leaks the labels, so the test accuracy is inflated", "Training is fine, but it will only work on sorted test data", "Nothing: the order of the data does not affect training"],
        correct: 0,
        explanation: "For half of each epoch every batch says 'everything is a cat', and the weights move that way. Then every batch says 'dog'. Each update should reflect a fair mixture of the data, which is what <code>shuffle=True</code> provides. Test data does not need shuffling."
    },
    {
        level: 4,
        question: "An evaluation loop calls <code>model.eval()</code>, then runs <code>model(X)</code> on thousands of batches and keeps every output in a list. Memory use keeps climbing and it runs slowly. What is missing, and why does it matter?",
        options: ["<code>torch.cuda.empty_cache()</code>: the GPU cache fills with batches", "<code>optimizer.zero_grad()</code>: old gradients pile up in memory", "<code>loss.backward()</code>: gradients must be computed to clear them", "<code>torch.no_grad()</code>: autograd still records every step"],
        correct: 3,
        explanation: "<code>model.eval()</code> only changes how layers such as dropout behave. Autograd is separate and keeps building the record it would need for backpropagation. Wrapping evaluation in <code>with torch.no_grad():</code> switches that off, saving memory and time. Knowing which switch controls what lets you reason about code you have never seen."
    },
    {
        level: 4,
        question: "You have 500 photos of 3 local bird species and a model pretrained on a million general images, ending in a 1,000-class layer. Which plan suits such a small dataset best?",
        options: ["Reset all the weights randomly and train every layer", "Freeze the pretrained layers and train a new 3-class head", "Keep the 1,000-class layer and train only the first layer", "Unfreeze every layer and train until training accuracy is 100%"],
        correct: 1,
        explanation: "The early layers already detect edges, textures and shapes that are useful for birds too. Freezing them (<code>requires_grad = False</code>) and training only a new <code>nn.Linear(..., 3)</code> head means 500 photos have just a few thousand weights to fit, instead of millions. Starting from random weights would overfit badly on so little data."
    },
    {
        level: 4,
        question: "You want to predict house prices from 12 numeric features using PyTorch. Which final layer and loss suit the task?",
        options: ["<code>nn.Linear(..., 2)</code> with <code>nn.CrossEntropyLoss</code>", "<code>nn.Linear(..., 1)</code> with <code>nn.CrossEntropyLoss</code>", "<code>nn.Linear(..., 1)</code> with <code>nn.MSELoss</code>", "<code>nn.Linear(..., 12)</code> with <code>nn.CrossEntropyLoss</code>"],
        correct: 2,
        explanation: "A price is one number, so the model needs one output and a loss that measures distance between numbers, such as mean squared error. Cross-entropy is for choosing between classes. The training loop itself does not change at all, which is why learning it once pays off everywhere."
    },
    {
        level: 4,
        question: "You have a folder of sensor recordings in your own file format and want to train on them with a <code>DataLoader</code>. What must your custom <code>Dataset</code> class provide?",
        options: ["<code>__len__</code> and <code>__getitem__</code>", "<code>fit</code> and <code>predict</code>", "<code>step</code> and <code>zero_grad</code>", "<code>forward</code> and <code>backward</code>"],
        correct: 0,
        explanation: "A <code>DataLoader</code> needs to know only how many items there are (<code>__len__</code>) and how to fetch item number i (<code>__getitem__</code>). Given those, it handles batching and shuffling for any kind of data: images, text, sound or sensor logs. <code>forward</code> belongs to models, and <code>step</code> and <code>zero_grad</code> to optimisers."
    },
    {
        level: 4,
        question: "A physics student uses autograd on a formula that has nothing to do with neural networks. What does this print?<pre>t = torch.tensor(1.0, requires_grad=True)\nh = 20 * t - 5 * t ** 2\nh.backward()\nprint(t.grad)</pre>",
        options: ["tensor(15.)", "tensor(20.)", "tensor(-10.)", "tensor(10.)"],
        correct: 3,
        explanation: "dh/dt = 20 - 10t, which is 10 at t = 1. The value 15 is h itself. Autograd differentiates any calculation built from tensor operations, so it is a general tool for finding slopes, and training networks is only its most famous use."
    }
];
