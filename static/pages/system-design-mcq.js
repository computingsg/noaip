const questions = [
    {
        question: "What does 'Scalability' mean in AI system design?",
        options: ["Handling more users or data by adding resources", "Running faster for a single user on the same hardware", "Keeping running when one server fails", "Working on older devices with less memory"],
        correct: 0,
        explanation: "Scalability ensures your AI app doesn't crash when it goes from 10 users to 10 million. Vertical scaling adds power to one machine; Horizontal scaling adds more machines."
    },
    {
        question: "Why might you use a Microservices architecture for an AI application?",
        options: ["To keep all of the code in one single place so that it is easier to test and debug", "To make the whole application use less memory on each server", "To deploy and scale parts like training and inference separately", "To avoid needing an API between components"],
        correct: 2,
        explanation: "Instead of one giant 'monolith', microservices break the app into pieces. If the 'Inference Service' is overloaded, you can add more inference servers without touching the 'Training Service'."
    },
    {
        question: "In a real-time recommendation system, why is low Latency important?",
        options: ["So users get recommendations without a noticeable wait", "So the system can serve more users at the same time", "So the server uses less electricity", "So the recommendations are more accurate"],
        correct: 0,
        explanation: "Latency is the delay before a transfer of data begins following an instruction. In real-time apps, high latency means a laggy experience. Throughput is how *many* requests you can handle per second."
    },
    {
        question: "What is the primary use case for a Vector Database in AI?",
        options: ["Storing user accounts and hashed passwords securely for a login system", "Finding stored embeddings that are most similar to a query", "Storing a log of every request so that it can be analysed later", "Storing large image files for a website"],
        correct: 1,
        explanation: "Standard databases are bad at finding 'similar' things. Vector DBs index the mathematical representation of data (embeddings), allowing you to find 'nearest neighbours' instantly, which is crucial for RAG and semantic search."
    },
    {
        question: "What does 'Model Serving' refer to?",
        options: ["Making a trained model available to answer prediction requests", "Choosing the best model from several candidates", "Training a model on a dedicated, high-performance server instead of a laptop", "Saving a copy of the model's weights to a file as a backup"],
        correct: 0,
        explanation: "After training, a model is just a file. 'Serving' it means wrapping it in an API (like Flask or TensorFlow Serving) so that applications can send it data and get answers back."
    },
    {
        question: "What is an API (Application Programming Interface)?",
        options: ["A server that hosts the files for a website", "A shared database that stores data used by several different applications", "A programming language designed specifically for writing web services and apps", "A defined way for software components to request data or actions"],
        correct: 3,
        explanation: "APIs define how different software components should interact. For example, a mobile app talks to a weather server via an API to get the forecast."
    },
    {
        question: "What is the role of a Load Balancer?",
        options: ["Storing copies of frequent responses to answer faster", "Recording each request so errors can be traced", "Checking that each user is allowed to make a request", "Spreading incoming requests across several servers"],
        correct: 3,
        explanation: "A load balancer acts like a traffic cop, routing user requests to different servers to ensure high availability and reliability of the system."
    },
    {
        question: "What is Caching?",
        options: ["Compressing stored data so that it takes up less disk space on the server", "Deleting old data to free up storage space", "Splitting one large database across several machines so each holds part of it", "Keeping copies of frequently used data somewhere faster to access"],
        correct: 3,
        explanation: "Caching is crucial for performance. Instead of querying a slow database every time, we check the fast cache (RAM) first. It's like keeping your favourite book on your desk instead of the library."
    },
    {
        question: "What is a key difference between SQL and NoSQL databases?",
        options: ["SQL runs only on one server; NoSQL runs only in the cloud", "SQL uses tables with a fixed schema; NoSQL allows flexible structures", "SQL allows flexible structures; NoSQL uses tables with a fixed schema", "SQL stores only text; NoSQL stores only images"],
        correct: 1,
        explanation: "SQL (Relational) databases are great for structured data (like banking). NoSQL (Non-relational) databases are better for unstructured or rapidly changing data (like social media posts)."
    },
    {
        question: "Why is Monitoring and Logging important in production?",
        options: ["To back up the database in case of failure", "To make the deployed model more accurate on new data by retraining it automatically", "To track health, spot errors early and diagnose performance problems", "To speed up each request by caching its results in memory for next time"],
        correct: 2,
        explanation: "Once a system is live, you need to know if it's working. Logs tell you 'what happened', and metrics (monitoring) tell you 'how the system is feeling' (CPU usage, latency)."
    },
    {
        level: 2,
        question: "A model server takes 50 ms per request and handles one request at a time. What is its throughput, and how many such servers are needed for 200 requests per second?",
        options: ["50 requests per second, so 4 servers", "20 requests per second, so 10 servers", "20 requests per second, so 4 servers", "200 requests per second, so 1 server"],
        correct: 1,
        explanation: "One request every 50 ms is 1000 / 50 = 20 requests per second. For 200 per second you need 200 / 20 = 10 servers behind a load balancer. A real design adds a few spare, so that one failure does not overload the rest."
    },
    {
        level: 2,
        question: "A cache answers 80% of requests in 5 ms. The other 20% go to the model and take 105 ms. What is the average latency?",
        options: ["55 ms", "21 ms", "25 ms", "105 ms"],
        correct: 2,
        explanation: "Weighted average: 0.8 × 5 + 0.2 × 105 = 4 + 21 = 25 ms. Without the cache every request would take about 100 ms. The answer 55 ms is the plain average of 5 and 105, which ignores how often each case happens."
    },
    {
        level: 2,
        question: "A model has 25 million parameters stored as 32-bit floats. How much memory do the weights need, and how much after quantising them to 8 bits each?",
        options: ["About 25 MB, then about 6 MB", "About 100 MB, then about 25 MB", "About 100 MB, then about 50 MB", "About 800 MB, then about 200 MB"],
        correct: 1,
        explanation: "32 bits is 4 bytes, so 25 million × 4 = 100 million bytes ≈ 100 MB. At 8 bits (1 byte) each, that falls to about 25 MB, a quarter of the size. Quantisation trades a little accuracy for a model that fits on phones and runs faster."
    },
    {
        level: 2,
        question: "A service runs on two independent servers, and each is working 90% of the time. The service is up if at least one server is working. What share of the time is the service up?",
        options: ["99%", "180%", "81%", "90%"],
        correct: 0,
        explanation: "The service is down only when both are down: 0.1 × 0.1 = 0.01. So it is up 1 - 0.01 = 99% of the time. The figure 81% is the chance that both are up, which is more than the service needs. This is why systems keep spare copies."
    },
    {
        level: 2,
        question: "1,000 cameras each save one 200 KB image per minute. Roughly how much storage do they fill in a day?",
        options: ["About 200 GB", "About 12 GB", "About 2.9 TB", "About 288 GB"],
        correct: 3,
        explanation: "A day has 1,440 minutes, so there are 1,440 × 1,000 = 1,440,000 images. At 0.2 MB each that is 288,000 MB, or about 288 GB a day. Storage estimates like this decide early on whether raw images can be kept at all."
    },
    {
        level: 2,
        question: "A GPU processes a batch of 32 images in 80 ms. What is its throughput in images per second?",
        options: ["12.5", "2,560", "400", "32"],
        correct: 2,
        explanation: "80 ms is 0.08 seconds, so 1 / 0.08 = 12.5 batches fit into a second. 12.5 × 32 = 400 images per second. The answer 12.5 is batches per second, not images."
    },
    {
        level: 2,
        question: "An app runs on 3 servers that each cost $0.50 an hour, all day, every day. Roughly what does that cost in a 30-day month?",
        options: ["$360", "$1,080", "$36", "$10,800"],
        correct: 1,
        explanation: "3 servers × $0.50 × 24 hours × 30 days = $1,080. The figure $360 is the cost of one server. Small hourly prices become real money over a month, which is why spare capacity is added when needed and not left running all year."
    },
    {
        level: 2,
        question: "A request spends 40 ms travelling to the server and 40 ms coming back. The model takes 60 ms and other processing takes 20 ms. What is the total response time?",
        options: ["160 ms", "80 ms", "100 ms", "120 ms"],
        correct: 0,
        explanation: "40 + 40 + 60 + 20 = 160 ms. Half of the time is spent on the network, not in the model. That is why moving a model closer to its users, or onto the device, can matter more than making the model faster."
    },
    {
        level: 3,
        question: "System 1 screens the day's chest X-rays overnight so that doctors can review the flagged ones in the morning. System 2 suggests the next word as you type on a phone. Which serving mode suits each?",
        options: ["Batch for both, as it is the cheaper option", "Real-time for both, as faster is always better", "Real-time for the X-rays, batch for the keyboard", "Batch for the X-rays, real-time for the keyboard"],
        correct: 3,
        explanation: "Nobody is waiting on the X-rays overnight, so they can be processed together as a scheduled batch on cheaper hardware. A keyboard suggestion is useless unless it arrives within milliseconds of each keystroke, so it must be real-time, and usually runs on the device. Choose the mode by asking who is waiting and for how long."
    },
    {
        level: 3,
        question: "A spam filter's accuracy slides from 97% to 88% in the six months after launch, although nobody changed the code or the model. What is the most likely cause, and the right response?",
        options: ["Overfitting: remove some layers from the network and redeploy it", "A memory leak: restart the servers every night", "Data drift: monitor accuracy and retrain on recent emails", "High latency: add servers behind a load balancer"],
        correct: 2,
        explanation: "The model is frozen but the world is not: spammers change their wording, so the incoming emails look less and less like the training data. Monitoring would have shown the slide early, and regular retraining on recent, labelled emails keeps the model current. More servers make a system faster, not more accurate."
    },
    {
        level: 3,
        question: "A model predicting which patients will be readmitted scores 99% in testing but 70% in real use. The team finds that one input field, 'follow-up code', is only filled in after a patient has been readmitted. What went wrong?",
        options: ["Data leakage: a feature held information from the future", "Underfitting: the model was too simple for the task", "Data drift: the patients changed after the launch", "Overfitting: the model memorised its training patients"],
        correct: 0,
        explanation: "During training and testing, the field quietly gave away the answer. At prediction time it is still empty, so the model loses its best clue. For every feature, ask whether it will really be available at the moment the prediction is made. A score that looks too good is the usual first sign of leakage."
    },
    {
        level: 3,
        question: "Grouping incoming requests into batches lets a GPU handle more requests per second. What is the cost?",
        options: ["The model must be retrained for each batch size", "A request may wait for its batch to fill, raising latency", "Results come back in a different order from the requests", "Accuracy falls steadily as the batches are made larger and larger"],
        correct: 1,
        explanation: "A batch is processed almost as quickly as a single item, so throughput rises. But a request that arrives first has to wait for others before the batch is sent, so its response is slower. Systems set a maximum waiting time to balance the two. Throughput and latency often pull in opposite directions."
    },
    {
        level: 3,
        question: "A team has a new version of a model that scored better in testing. What is the safest way to release it to a million users?",
        options: ["Release it late at night, when the fewest users are online", "Switch every user over at once, to collect data the fastest", "Test it once more on the same test set, then switch over", "Give it a small share of traffic first, with a way back"],
        correct: 3,
        explanation: "A test score cannot show everything that real traffic will. Sending perhaps 5% of requests to the new model limits the damage if something is wrong, and comparing both models on live results shows whether it really is better. Keeping the old model ready means one switch undoes the change."
    },
    {
        level: 3,
        question: "A shopping app's recommendation model server crashes. What should the app show while it is down?",
        options: ["A blank section, with nothing recorded about the fault", "A simple fallback, such as the most popular items", "An error page, shown until the model is running again", "The previous user's recommendations, shown to everyone"],
        correct: 1,
        explanation: "A good system degrades gently: when the clever part fails, a simple part takes over and the user can carry on shopping. Popular items need no model. An error page turns one broken component into a broken app, and showing another user's recommendations would leak private information."
    },
    {
        level: 3,
        question: "For which of these services would caching the model's outputs help the most?",
        options: ["Classifying each user's newly taken photos", "Answering each user's own personal questions", "Translating a fixed menu that every customer reads", "Predicting tomorrow's prices from today's data"],
        correct: 2,
        explanation: "A cache only helps when the same input comes up again. A fixed menu is translated once and then served from the cache to everyone. New photos, personal questions and fresh daily data are different every time, so there is nothing to reuse."
    },
    {
        level: 3,
        question: "A news app recommends more of whatever each user clicks, and is retrained on those clicks. After some months users see a much narrower range of stories. What is happening?",
        options: ["Overfitting: it has memorised each user's past clicks", "Data leakage: test stories were used in training", "Data drift: users' interests have narrowed, and it follows them", "A feedback loop: its own choices shape the data it learns from"],
        correct: 3,
        explanation: "Users can only click on what they are shown. The model shows more of what was clicked, receives clicks only on that, and concludes that nothing else is wanted. Each round narrows the range further. Deliberately showing some varied items, and monitoring the range of what is shown, breaks the loop."
    },
    {
        level: 4,
        question: "A phone's face unlock could run in the cloud (larger model, slightly more accurate, about 300 ms per attempt, face images leave the phone) or on the device (smaller model, about 30 ms, images stay on the phone). Which design is better, and why?",
        options: ["In the cloud: the larger model makes fewer false unlocks", "On the device: a small model cannot be fooled by photos", "In the cloud: updates reach every phone at the same time", "On the device: fast, private and works with no signal"],
        correct: 3,
        explanation: "Unlocking happens dozens of times a day and must feel instant, must work in a lift or on a plane, and involves very sensitive data. Those needs outweigh a small gain in accuracy. Good system design weighs several goals together (speed, privacy, reliability, cost, accuracy) rather than maximising one."
    },
    {
        level: 4,
        question: "A shopping app gets 10 times its normal traffic for a few hours on sale days. Which design handles this best?",
        options: ["Run 10 times the servers all year, to be safe", "Add servers automatically during the peak, then remove them", "Move everything to one server that is 10 times as powerful", "Keep the usual servers and let requests queue up"],
        correct: 1,
        explanation: "Scaling out automatically (horizontal scaling behind a load balancer) matches capacity to demand, so you pay for the extra servers only while they are needed. Permanent over-provisioning wastes money for most of the year. One giant server is a single point of failure, and long queues mean lost customers."
    },
    {
        level: 4,
        question: "A hospital wants an AI system that reads X-rays for likely fractures in a busy emergency department. Which design is safest?",
        options: ["The AI ranks the cases, and a clinician makes each final decision", "The AI is used only at times when no doctor is free", "The AI sends home every patient it scores as normal, to save time", "The AI decides, and a clinician audits 1 case in every 100"],
        correct: 0,
        explanation: "No model is right every time, and a missed fracture harms a patient. Used to put the likeliest fractures at the front of the queue, the AI speeds up care while a qualified person still makes each decision and catches its mistakes. Deciding where the human sits in the loop is part of system design."
    },
    {
        level: 4,
        question: "Soil sensors on a remote farm must decide when to switch on irrigation, and the mobile signal there is unreliable. Where should the model run?",
        options: ["On a local device, syncing with the cloud when there is signal", "In the cloud, with a stronger aerial to improve the signal", "On the farmer's phone, wherever in the country the farmer may be", "In the cloud only, retrying until the signal returns"],
        correct: 0,
        explanation: "If the decision depends on the cloud, the crops wait whenever the signal drops. A small model on a local device keeps working offline, and it can upload its readings and download updates when a connection appears. The same reasoning puts models on phones and in cars: the environment sets the constraints."
    },
    {
        level: 4,
        question: "A chatbot sends every message, including 'hi' and 'thanks', to its largest and most expensive model. How could it cut cost and energy use without lowering quality where it matters?",
        options: ["Limit every reply to a single short sentence", "Send every message to two large models and compare the answers", "Send simple messages to a small model, hard ones to the large", "Shorten every prompt by removing the conversation history"],
        correct: 2,
        explanation: "Most messages are easy, and a small model answers them well for a fraction of the cost. A quick first step decides which requests need the large model. Caching common answers helps further. Matching the amount of computing to the difficulty of the task is good engineering and uses less energy."
    }
];
