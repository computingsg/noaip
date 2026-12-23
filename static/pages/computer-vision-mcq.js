const questions = [
    {
        question: "How does a computer 'see' an image?",
        options: ["As a list of the objects and text labels stored inside the image file", "As a grid of numbers giving each pixel's colour or brightness", "As a compressed text description of the scene", "As a set of vector shapes such as lines, curves and filled polygons"],
        correct: 1,
        explanation: "Digital images are stored as matrices where each cell contains numerical values (e.g., 0-255) representing the intensity of colour channels (Red, Green, Blue). Example: A black-and-white image is just a 2D grid of grey values."
    },
    {
        question: "Why are Convolutional Neural Networks (CNNs) preferred for image tasks over standard dense networks?",
        options: ["They need no training data because filters are fixed by hand", "They flatten the image first so spatial order is ignored", "They reuse small filters across the image to detect local patterns", "They connect every pixel to every neuron in the next layer"],
        correct: 2,
        explanation: "CNNs use filters (kernels) that slide over the image to detect local patterns (edges, textures) regardless of their position, maintaining the spatial structure. Example: A 'cat ear' detector should work whether the cat is in the top-left or bottom-right corner."
    },
    {
        question: "What is the key difference between Image Classification and Object Detection?",
        options: ["Classification labels the image; detection also locates objects with boxes", "Detection is classification run on a lower-resolution copy", "Classification labels every pixel; detection labels the whole image", "Classification locates objects with boxes; detection labels the whole image"],
        correct: 0,
        explanation: "Classification answers 'What is in this image?' (e.g., 'Dog'). Detection answers 'Where are the objects?' by drawing bounding boxes around them (e.g., 'Dog at [x,y]')."
    },
    {
        question: "What is the purpose of Data Augmentation in Computer Vision?",
        options: ["To increase the resolution of blurry or low-quality images before training", "To compress the training images so they load faster during each epoch", "To label new images automatically using the trained model", "To create varied training images by flipping, cropping or rotating"],
        correct: 3,
        explanation: "Augmentation creates modified versions of training images (rotating, flipping, zooming) to help the model generalise better and avoid overfitting. Example: A rotated cat is still a cat, so training on rotated versions helps the model recognise cats in any orientation."
    },
    {
        question: "How does Transfer Learning benefit Computer Vision tasks?",
        options: ["It converts a trained vision model so that it can process text instead", "It trains a fresh model from scratch on each new dataset to avoid any bias", "It copies labels from one dataset onto another dataset", "It starts from a model already trained on a large image dataset"],
        correct: 3,
        explanation: "Instead of training from scratch, you can take a model trained on millions of images (like ResNet) and fine-tune it for your specific small dataset. Example: A model that knows how to recognise 'cars' has already learned to detect edges and wheels, which helps it learn to recognise 'trucks' much faster."
    },
    {
        question: "What are RGB channels in a digital image?",
        options: ["Red, green and blue intensity values that combine into each colour", "Hue, saturation and value layers stored for each pixel", "Three copies of the image at different resolutions", "Brightness, contrast and saturation values stored for each pixel"],
        correct: 0,
        explanation: "Most colour images are composed of three channels: Red, Green, and Blue. By mixing different intensities of these three primary colours, millions of distinct colours can be represented."
    },
    {
        question: "What is 'Edge Detection' in image processing?",
        options: ["Labelling every pixel with the class of the object it belongs to", "Finding sharp changes in brightness, such as object outlines", "Cropping away the outer border pixels so the subject fills the frame", "Measuring how sharp or blurry the whole image is"],
        correct: 1,
        explanation: "Edge detection algorithms look for sharp changes in brightness or colour to identify the outlines and boundaries of objects, which is a fundamental step in understanding the image structure."
    },
    {
        question: "What is the purpose of a 'Pooling Layer' (e.g., Max Pooling) in a CNN?",
        options: ["To normalise feature values so training is more stable", "To add learnable weights that detect new kinds of edges and textures", "To upsample feature maps back to the original input image size for output", "To downsample feature maps while keeping the strongest responses"],
        correct: 3,
        explanation: "Pooling layers reduce the spatial dimensions of the data (e.g., taking the maximum value in a 2x2 grid). This reduces the computational load and makes the model more robust to small shifts in the image."
    },
    {
        question: "What is Image Segmentation?",
        options: ["Assigning a class label to every pixel in the image", "Assigning one class label to the image as a whole", "Splitting the image into equal-sized tiles for processing", "Drawing a bounding box around each object in the image"],
        correct: 0,
        explanation: "Unlike simple object detection which draws a box, segmentation colours in the exact shape of the object. Example: In a self-driving car view, painting the road pixels grey, car pixels blue, and pedestrian pixels red."
    },
    {
        question: "Which of these is an ethical concern related to Facial Recognition technology?",
        options: ["Higher hardware cost than ordinary security cameras", "Lower accuracy than humans even in good, bright lighting conditions", "Privacy risks and higher error rates for some demographic groups", "Higher energy use than almost every other kind of image processing task"],
        correct: 2,
        explanation: "Facial recognition raises privacy concerns about mass surveillance. Additionally, if trained on unbalanced datasets, it may have higher error rates for certain racial or gender groups, leading to unfair outcomes."
    },
    {
        level: 2,
        question: "A 64 × 64 image goes through a convolution with a 3 × 3 filter, padding 1 and stride 1, then a 2 × 2 max pool with stride 2. What are the sizes after each step?",
        options: ["64 × 64, then 62 × 62", "64 × 64, then 32 × 32", "62 × 62, then 31 × 31", "66 × 66, then 33 × 33"],
        correct: 1,
        explanation: "Convolution: (64 - 3 + 2×1) / 1 + 1 = 64, so padding 1 keeps the size with a 3 × 3 filter. Pooling 2 × 2 with stride 2 halves each side to 32. Without padding the convolution would give 62 × 62."
    },
    {
        level: 2,
        question: "A convolution layer applies 16 filters of size 3 × 3 to an RGB image (3 channels). How many trainable parameters does it have, including biases?",
        options: ["160", "448", "432", "144"],
        correct: 1,
        explanation: "Each filter covers 3 × 3 pixels across all 3 input channels, so it has 27 weights. 16 filters give 432 weights, plus one bias per filter: 448. The answer 160 forgets that each filter spans all three colour channels."
    },
    {
        level: 2,
        question: "The filter [[1, 0, -1], [1, 0, -1], [1, 0, -1]] is placed on the image patch [[10, 10, 0], [10, 10, 0], [10, 10, 0]]. What is the output, and what does it show?",
        options: ["30, a strong vertical edge", "60, a strong horizontal edge", "0, a flat area with no edge", "-30, a blurred diagonal edge"],
        correct: 0,
        explanation: "Multiply matching cells and add: the left column gives 10 + 10 + 10 = 30, the middle column is multiplied by 0, and the right column gives 0. The total is 30. The filter subtracts the right side from the left, so a large value means bright on the left and dark on the right: a vertical edge."
    },
    {
        level: 2,
        question: "A colour photo is 1,920 × 1,080 pixels with 3 channels, and each value takes 1 byte. Roughly how much memory does it need uncompressed?",
        options: ["About 24.9 MB", "About 0.8 MB", "About 2.1 MB", "About 6.2 MB"],
        correct: 3,
        explanation: "1,920 × 1,080 = 2,073,600 pixels. Three channels give 6,220,800 bytes, about 6.2 MB. The figure 2.1 MB forgets the colour channels. Sizes like this explain why images are compressed for storage and resized before training."
    },
    {
        level: 2,
        question: "Apply 2 × 2 max pooling with stride 2 to [[1, 3, 2, 0], [4, 2, 1, 1], [0, 1, 5, 6], [2, 2, 7, 8]]. What is the result?",
        options: ["[[4, 2], [2, 8]]", "[[2.5, 1], [1.25, 6.5]]", "[[4, 2], [2, 7]]", "[[1, 2], [0, 5]]"],
        correct: 0,
        explanation: "Take the largest value in each 2 × 2 block: top-left {1, 3, 4, 2} → 4; top-right {2, 0, 1, 1} → 2; bottom-left {0, 1, 2, 2} → 2; bottom-right {5, 6, 7, 8} → 8. [[2.5, 1], [1.25, 6.5]] is average pooling instead."
    },
    {
        level: 2,
        question: "A 28 × 28 image goes through a convolution with a 5 × 5 filter, stride 1 and no padding. How big is the output?",
        options: ["23 × 23", "28 × 28", "26 × 26", "24 × 24"],
        correct: 3,
        explanation: "Output size = (input - filter) / stride + 1 = (28 - 5) / 1 + 1 = 24. The filter can start in 24 different positions along each side. Keeping the size at 28 would need padding of 2."
    },
    {
        level: 2,
        question: "A 32 × 32 image goes through a convolution with a 3 × 3 filter, stride 2 and padding 1. How big is the output?",
        options: ["30 × 30", "32 × 32", "15 × 15", "16 × 16"],
        correct: 3,
        explanation: "(32 - 3 + 2 × 1) / 2 + 1 = 15.5 + 1 = 16.5, and the result is rounded down to 16. A stride of 2 moves the filter two pixels at a time, which halves each side, much as pooling does."
    },
    {
        level: 2,
        question: "A pixel has the colour (R, G, B) = (100, 200, 0). What is its greyscale value if the three channels are simply averaged?",
        options: ["100", "150", "300", "200"],
        correct: 0,
        explanation: "(100 + 200 + 0) / 3 = 100. The value 300 is the sum without dividing, and 150 averages only the two channels that are not zero."
    },
    {
        level: 3,
        question: "A 224 × 224 RGB image could go into a dense layer of 1,000 neurons, or into a convolution layer with 64 filters of size 3 × 3. Roughly how many weights does each need, and why are they so different?",
        options: ["About 150,000 against 1,728: the dense layer ignores colour", "About 1,728 against 150 million: every filter needs one weight per pixel", "About 150 million against 1,728: filter weights are reused everywhere", "About 150 million for both: the same pixels are being processed"],
        correct: 2,
        explanation: "Dense: 224 × 224 × 3 = 150,528 inputs, times 1,000 neurons ≈ 150 million weights. Convolution: 3 × 3 × 3 × 64 = 1,728 weights, because the same small filter slides over every position. Sharing weights is what makes CNNs practical, and it lets them spot a pattern wherever it appears."
    },
    {
        level: 3,
        question: "You are training a classifier for handwritten digits 0 to 9 and want to add data augmentation. Which augmentation is risky, and why?",
        options: ["Changing brightness a little: faint digits change their label", "Rotating by 180°: a 6 becomes a 9 but keeps the label 6", "Shifting by 2 pixels: the filters would miss the moved strokes", "Rotating by 5°: a tilted 1 would then be mistaken for a 7"],
        correct: 1,
        explanation: "An augmentation must not change what the correct label is. Small shifts, small rotations and brightness changes all still look like the same digit. A 180° rotation turns a 6 into a 9, so the model would be taught wrong answers. Always ask whether a person would still give the transformed image the same label."
    },
    {
        level: 3,
        question: "Two 3 × 3 convolutions (stride 1) are stacked. How large an area of the original image can affect one output value of the second layer?",
        options: ["3 × 3", "9 × 9", "6 × 6", "5 × 5"],
        correct: 3,
        explanation: "One second-layer value looks at a 3 × 3 patch of the first layer's output. Each of those values looked at a 3 × 3 patch of the image, and neighbouring patches overlap, so together they span 5 × 5 pixels. Each extra 3 × 3 layer adds 2, which is how deep CNNs come to 'see' large objects using small filters."
    },
    {
        level: 3,
        question: "Why are pixel values usually rescaled from 0–255 to roughly 0–1 before training a network?",
        options: ["It is needed only so that the images display properly", "It makes every image equally bright, removing lighting effects", "Small, similar-sized inputs keep the gradients stable", "Values above 1 would overflow the floating-point numbers"],
        correct: 2,
        explanation: "Inputs in the hundreds produce large weighted sums and large gradients, which make training jumpy and sensitive to the learning rate. Rescaling keeps the numbers in the range that the starting weights and activations are designed for. The image itself is unchanged: every pixel is simply divided by 255."
    },
    {
        level: 3,
        question: "A network is trained on digits centred in the image and tested on digits shifted towards a corner. Why does a CNN usually cope better than a fully connected network?",
        options: ["It stores a separate copy of each digit for every position", "The same filters are applied at every position in the image", "Its pooling layers move each digit back to the centre", "It has far more weights, so it can memorise each shifted digit"],
        correct: 1,
        explanation: "A filter that detects a curve gives the same response wherever the curve appears, because the same weights slide across the whole image. A dense layer has different weights for every pixel position, so a shifted digit looks like an entirely new input. Pooling adds a little more tolerance, but it does not move anything."
    },
    {
        level: 3,
        question: "What is gained, and what is lost, by adding more pooling layers to a CNN?",
        options: ["Fewer weights in each filter, but much slower training", "More colour channels, but smaller filters in every layer", "Less computation and a wider view, but less precise positions", "Much more precise positions, but a great deal more computation"],
        correct: 2,
        explanation: "Each pooling layer halves the height and width, so later layers do less work and each value summarises a larger area of the image. The price is that exact positions are blurred. That is acceptable for 'is there a cat?', but a problem for segmentation, where every pixel needs a label."
    },
    {
        level: 3,
        question: "To make a model faster, the input images are resized from 224 × 224 to 112 × 112. What is gained, and what is the risk?",
        options: ["About a quarter of the computation, but colours are lost", "About half of the computation, and the accuracy is usually unaffected", "About a quarter of the computation, but small details may vanish", "No saving, as the number of filters stays the same"],
        correct: 2,
        explanation: "Halving each side leaves a quarter of the pixels, so each convolution layer does about a quarter of the work. But an object that was 10 pixels wide is now 5, and fine detail such as small text or distant objects can disappear. Resolution is a trade between speed and what the model can see."
    },
    {
        level: 3,
        question: "A road-scene model trained only on daytime photos performs badly at night. What is the most effective fix?",
        options: ["Train for many more epochs on the same daytime photos as before", "Add night images, or darken some training images as augmentation", "Add more convolution layers so the model can pick out dark shapes", "Lower the learning rate and train again"],
        correct: 1,
        explanation: "The night images are unlike anything in the training data, which is a distribution shift. More epochs, more layers or a different learning rate make the model better at daytime photos only. The model needs to see data like the data it will meet, either real or produced by suitable augmentation."
    },
    {
        level: 4,
        question: "A skin-lesion classifier scores 95% at the hospital whose photos trained it, but 60% elsewhere. In the training photos, the dangerous lesions were usually photographed next to a ruler. What is the likely explanation, and how would you test it?",
        options: ["The model is too small; test it with more layers", "It needs more epochs; test it by training for longer", "It overfitted to one camera; test it at a higher resolution", "It learnt 'ruler means dangerous'; test it with rulers hidden"],
        correct: 3,
        explanation: "A model uses whatever pattern predicts the label most easily, even one that has nothing to do with the disease. This is called shortcut learning. Covering or cropping out the rulers, and testing on images from other hospitals, checks what the model really depends on. High accuracy on data that looks like the training data does not prove it learnt the right thing."
    },
    {
        level: 4,
        question: "A factory camera must measure the exact area of rust on each metal sheet. Which vision task fits best, and why are the others not enough?",
        options: ["Clustering: grouping similar sheets gives the area of each", "Classification: one label per sheet already gives the area", "Segmentation: area needs a label for every single pixel", "Detection: a bounding box matches the shape of rust exactly"],
        correct: 2,
        explanation: "Area means counting pixels, so each pixel must be labelled rust or not rust, which is segmentation. Classification only says whether a sheet has rust. Detection draws rectangles, which overestimate the area of irregular patches. Choosing the task from what you need to measure is the first design decision in any vision project."
    },
    {
        level: 4,
        question: "A supermarket wants software that looks at a photo of a crate and reports how many apples are in it and where each one is. Which vision task is this?",
        options: ["Object detection: a box and a label for each apple", "Image classification: one label for the whole photo", "Semantic segmentation: 'apple' pixels, not separate apples", "Regression: a single count for the photo, with no positions"],
        correct: 0,
        explanation: "Counting and locating separate objects needs one box per object, which is detection. Classification could only say 'apples'. Semantic segmentation marks which pixels are apple, but touching apples merge into one region, so it does not count them without extra work."
    },
    {
        level: 4,
        question: "A school is considering cameras that take attendance by recognising students' faces. What should be settled before any model is built?",
        options: ["Which model reaches the highest accuracy on a test set", "How many photos of each student are needed for training", "Whether the cameras cope with poor light in the corridors", "Consent, data storage, and who is harmed when it is wrong"],
        correct: 3,
        explanation: "Faces are sensitive personal data. Who has agreed, where the images are kept and for how long, and what happens when the system is wrong all have to be decided first. Face recognition can also be less accurate for some groups, which would mark those students absent more often. Technical choices come after these questions."
    },
    {
        level: 4,
        question: "Sound clips can be turned into spectrograms: images with time along one axis and pitch along the other. Why can a CNN classify sounds this way, and which augmentation would be risky?",
        options: ["Sounds form local patterns; flipping the pitch axis is risky", "Sounds form local patterns; a small shift in time is risky", "Spectrograms are photos; any photo augmentation is safe", "The CNN reads the audio file itself; no augmentation applies"],
        correct: 0,
        explanation: "A bird call or a spoken word makes a recognisable local shape in the spectrogram, which is exactly what filters detect. A small shift in time is harmless, because the sound simply starts a little later. Flipping the pitch axis turns low notes into high ones, which makes a different sound with the same label. An augmentation must keep the label true in every kind of data."
    }
];
