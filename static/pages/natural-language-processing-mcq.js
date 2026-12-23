const questions = [
    {
        question: "What is Tokenisation in NLP?",
        options: ["Splitting text into units such as words or subwords", "Removing very common words such as \"the\" and \"is\"", "Converting words into their dictionary base forms", "Labelling each word with its part of speech"],
        correct: 0,
        explanation: "Tokenisation is the first step in processing text, where a sentence like 'AI is cool' is split into tokens ['AI', 'is', 'cool']. This turns unstructured text into discrete elements the model can process."
    },
    {
        question: "What is the purpose of Word Embeddings (e.g., Word2Vec, GloVe)?",
        options: ["To give each word a unique ID number, assigned in alphabetical order", "To represent words as vectors so similar words lie close together", "To represent each word as a one-hot vector so that no two words overlap", "To count how often each word appears in a document"],
        correct: 1,
        explanation: "Embeddings map words to a vector space where semantic relationships are preserved. Example: The vector for 'King' minus 'Man' plus 'Woman' results in a vector very close to 'Queen'."
    },
    {
        question: "What key mechanism makes Transformer models (like BERT and GPT) so effective?",
        options: ["Convolution, which slides fixed-size windows over the text to find phrases", "Recurrence, which reads the text one word at a time, strictly in order", "Lookup tables that map each sentence to a stored answer", "Self-attention, which weighs how each word relates to every other"],
        correct: 3,
        explanation: "Self-Attention allows the model to understand context by relating every word to every other word. Example: In 'The animal didn't cross the street because **it** was too tired', attention helps the model understand that 'it' refers to 'the animal', not 'the street'."
    },
    {
        question: "What is the goal of Sentiment Analysis?",
        options: ["Finding the names of people and places in a text", "Shortening a long article into just a few key sentences that keep its meaning", "Working out whether a text's tone is positive, negative or neutral", "Working out which language a piece of text is written in from its spelling"],
        correct: 2,
        explanation: "Sentiment analysis classifies the subjective opinion in text. Example: Analysing product reviews to determine if customers are happy (positive) or angry (negative) about a new feature."
    },
    {
        question: "What does 'Large Language Model' (LLM) refer to?",
        options: ["A model trained on one large labelled dataset for one task", "A model that stores a full dictionary entry for every word in the language", "A huge neural network trained on vast amounts of text", "A rule-based system that parses grammar using a fixed set of handwritten rules"],
        correct: 2,
        explanation: "LLMs like GPT-4 are 'large' both in terms of parameter count (billions) and the size of their training data (trillions of tokens), enabling them to perform a wide range of tasks from coding to creative writing."
    },
    {
        question: "What are 'Stop Words' in NLP?",
        options: ["Words that tell a model to stop and end its generated output immediately", "Offensive words that are blocked before processing", "Rare words that the model has never seen anywhere in its training data", "Very common words, like \"the\" and \"is\", that are often removed"],
        correct: 3,
        explanation: "Stop words are high-frequency words that act as grammatical glue but don't add much semantic value to the topic. Removing them can sometimes help the model focus on the important keywords."
    },
    {
        question: "What is the difference between Stemming and Lemmatisation?",
        options: ["Stemming cuts endings by rule; lemmatisation finds the dictionary form", "Stemming finds the dictionary form; lemmatisation cuts endings by rule", "Stemming splits text into words; lemmatisation joins them again", "Stemming works on nouns only; lemmatisation works on verbs only"],
        correct: 0,
        explanation: "Stemming chops 'studies' down to 'studi', which is not a real word, while Lemmatisation looks up the dictionary form and gives 'study'. Lemmatisation also knows that 'better' is a form of 'good', which no rule for cutting endings could find."
    },
    {
        question: "What is Named Entity Recognition (NER)?",
        options: ["Detecting whether a sentence expresses an opinion", "Finding and labelling names of people, organisations and places", "Labelling each word as a noun, verb, adjective and so on", "Linking pronouns such as \"she\" to the person they refer to"],
        correct: 1,
        explanation: "NER scans text to locate and categorise entities. Example: In 'Apple bought a startup in London', it identifies 'Apple' (Organisation) and 'London' (Location)."
    },
    {
        question: "How does Machine Translation (like Google Translate) work?",
        options: ["A sequence-to-sequence model maps a sentence to one in another language", "It replaces each word with its entry in a large bilingual dictionary, in order", "It translates letter by letter using phonetic rules", "It searches the web for a human translation of the exact same sentence"],
        correct: 0,
        explanation: "Modern translation uses neural networks (often Transformers) to understand the context of the whole sentence in the source language before generating the corresponding sentence in the target language."
    },
    {
        question: "What is a Chatbot primarily designed to do?",
        options: ["Search the web and return a ranked list of links", "Summarise long documents into short paragraphs", "Hold a conversation with users through text or voice", "Classify incoming messages as spam or not spam"],
        correct: 2,
        explanation: "Chatbots use NLP to understand user queries and generate appropriate, conversational responses, ranging from simple rule-based scripts to complex AI assistants."
    },
    {
        level: 2,
        question: "With the vocabulary [cat, dog, sat, the], what is the bag-of-words vector for the sentence 'the cat sat the dog'?",
        options: ["[2, 1, 1, 1]", "[1, 1, 1, 2]", "[1, 0, 1, 2]", "[1, 1, 1, 1]"],
        correct: 1,
        explanation: "Count each vocabulary word in order: cat 1, dog 1, sat 1, the 2. The order of the numbers follows the vocabulary, not the sentence. [1, 1, 1, 1] would only record whether each word is present, not how often."
    },
    {
        level: 2,
        question: "What is the cosine similarity between a = [1, 0, 1] and b = [1, 1, 0]?",
        options: ["0.71", "0.50", "1.00", "0.00"],
        correct: 1,
        explanation: "a · b = 1 + 0 + 0 = 1. Each vector has length √2. Cosine similarity = 1 / (√2 × √2) = 1 / 2 = 0.50. The vectors share one of their two non-zero directions, so they are partly similar."
    },
    {
        level: 2,
        question: "The sentence 'I love AI and I love maths' is lowercased and split on spaces. How many tokens are there, and how many different words are in the vocabulary?",
        options: ["7 tokens and 7 different words", "6 tokens and 5 different words", "5 tokens and 5 different words", "7 tokens and 5 different words"],
        correct: 3,
        explanation: "The tokens are i, love, ai, and, i, love, maths: 7 in total. 'i' and 'love' each appear twice, so the vocabulary is {i, love, ai, and, maths}: 5 words. Tokens count every occurrence; the vocabulary counts each distinct word once."
    },
    {
        level: 2,
        question: "A bigram is a pair of neighbouring words. How many bigrams are there in 'the cat sat on the mat'?",
        options: ["6", "4", "5", "3"],
        correct: 2,
        explanation: "Six words give five neighbouring pairs: the cat, cat sat, sat on, on the, the mat. In general, n words give n - 1 bigrams. Bigrams keep a little word order, which plain bag of words throws away."
    },
    {
        level: 2,
        question: "The text 'The Quick brown fox AND the dog' is lowercased, and the stop words 'the' and 'and' are removed. How many tokens remain?",
        options: ["6", "4", "7", "5"],
        correct: 1,
        explanation: "Lowercasing gives: the, quick, brown, fox, and, the, dog (7 tokens). Removing both copies of 'the' and the 'and' leaves quick, brown, fox, dog: 4 tokens. Without lowercasing first, 'The' and 'AND' would not have matched the stop-word list."
    },
    {
        level: 2,
        question: "A vocabulary has 10,000 words. How long is the one-hot vector for a single word, and how many of its entries are 1?",
        options: ["100 entries, exactly one of which is 1", "10,000 entries, about half of which are 1", "10,000 entries, exactly one of which is 1", "One entry, holding the word's number"],
        correct: 2,
        explanation: "A one-hot vector has one position for every word in the vocabulary, and only the position of this word holds a 1. With 10,000 words, that means 9,999 zeros, which is one reason dense embeddings of a few hundred numbers are preferred."
    },
    {
        level: 2,
        question: "A model's vocabulary is {'&lt;unk&gt;': 0, 'i': 1, 'like': 2, 'ai': 3}, and any unknown word becomes '&lt;unk&gt;'. How is 'i like maths' encoded?",
        options: ["[0, 1, 2]", "[1, 2, 3]", "[1, 2]", "[1, 2, 0]"],
        correct: 3,
        explanation: "'i' is 1 and 'like' is 2. 'maths' is not in the vocabulary, so it becomes the unknown token, 0. Dropping the word would shorten the sentence and hide the fact that something was there."
    },
    {
        level: 2,
        question: "The word 'data' appears 3 times in a document of 60 words. What is its term frequency (count ÷ words in the document)?",
        options: ["20", "0.05", "3", "0.5"],
        correct: 1,
        explanation: "tf = 3 / 60 = 0.05. Dividing by the length of the document lets long and short documents be compared fairly. The value 20 is the division done the wrong way round."
    },
    {
        level: 3,
        question: "How does a bag-of-words model represent 'the dog bit the man' compared with 'the man bit the dog'?",
        options: ["With different vectors, because 'dog' has moved position", "With vectors of different lengths, one for each sentence", "With identical vectors, because word order is ignored", "With opposite vectors, because the meaning is reversed"],
        correct: 2,
        explanation: "Both sentences contain exactly the same words the same number of times, so their count vectors are identical, even though they mean very different things. This is the basic limit of bag of words, and the reason sequence models and attention were developed."
    },
    {
        level: 3,
        question: "A simple sentiment model adds +1 for each positive word and -1 for each negative word. It labels 'not good at all' as positive. Why, and what would help?",
        options: ["It scores words separately; use word pairs or a context model", "It kept too many stop words; it should remove 'at' and 'all' too", "It has too small a vocabulary; add more positive words", "It needs more training data; add more labelled reviews"],
        correct: 0,
        explanation: "The model sees 'good' (+1) and has no way to know that 'not' reverses it. Counting pairs of words (bigrams such as 'not good') or using a model that reads words in context, such as a transformer, captures negation. Note that removing stop words can make this worse, because 'not' is often on stop-word lists."
    },
    {
        level: 3,
        question: "In 1,000 news articles, 'the' appears in all 1,000 and 'volcano' appears in 5. Using idf = log₁₀(N / number of articles containing the word), what is the idf of each word?",
        options: ["'the' scores 3 and 'volcano' about 0.7", "'the' scores 1 and 'volcano' scores 1", "'the' scores 1,000 and 'volcano' scores 5", "'the' scores 0 and 'volcano' about 2.3"],
        correct: 3,
        explanation: "'the': log₁₀(1000 / 1000) = log₁₀(1) = 0. 'volcano': log₁₀(1000 / 5) = log₁₀(200) ≈ 2.3. A word that is in every article tells you nothing about which article you are reading, so it gets zero weight, while rare words carry the signal."
    },
    {
        level: 3,
        question: "Why can one-hot vectors not show that 'cat' and 'kitten' are more alike than 'cat' and 'bridge'?",
        options: ["Any two different one-hot vectors have a dot product of 0", "One-hot vectors follow alphabetical order instead of meaning", "One-hot vectors are too long for a distance to be computed", "One-hot vectors ignore the order of the words in a sentence"],
        correct: 0,
        explanation: "Two different one-hot vectors never have a 1 in the same position, so their dot product, and their cosine similarity, is always 0. Every word is equally unlike every other. Embeddings fix this by letting words share directions, so that related words end up close together."
    },
    {
        level: 3,
        question: "'The trophy did not fit in the suitcase because it was too big.' What must a model do to understand 'it', and which mechanism helps?",
        options: ["Remove 'it' as a stop word, which cleaning does", "Split 'it' into characters, which tokenising does", "Count how often 'it' appears in the text, which TF-IDF does", "Link 'it' to 'trophy' using context, which attention does"],
        correct: 3,
        explanation: "The meaning of 'it' depends on other words in the sentence: something too big to fit must be the trophy. Attention lets the model weigh every other word when it builds its representation of 'it'. Counting or deleting the word throws away exactly the information that is needed."
    },
    {
        level: 3,
        question: "A language-detection model scores 99% in testing. The test sentences were taken from the same news articles as the training sentences. Why might the score mislead?",
        options: ["The test set is too small to give a score as exact as 99%", "Language detection is easy, so 99% is the score to expect", "News writing is formal, so the test was simply far too easy", "Near-identical text in both sets inflates the test score"],
        correct: 3,
        explanation: "Sentences from one article share names, topics and phrases, so the model may recognise the article instead of the language. The fair test is to split by article, or better by source, so that nothing in the test set resembles the training set. Leakage happens with text just as it does with tables."
    },
    {
        level: 3,
        question: "Three sentences in a batch have 5, 9 and 12 tokens, but a model needs every row of a batch to have the same length. What is normally done?",
        options: ["Repeat the shorter sentences until they reach 12 tokens", "Cut every sentence down to 5 tokens", "Pad the shorter ones with a special token that the model ignores", "Split the batch up, so that each sentence is processed on its own"],
        correct: 2,
        explanation: "The shorter sentences are filled up to 12 with a padding token, and a mask tells the model to ignore those positions. Cutting everything to 5 would throw away most of the longest sentence, and repeating words would change the meaning."
    },
    {
        level: 3,
        question: "'Great, another delay.' A word-counting sentiment model labels this as positive. Why is this sentence hard for it?",
        options: ["The word 'another' is a stop word, so the model removes it", "The word 'delay' is too rare to be in the vocabulary", "The words are positive but the meaning is not; context is needed", "'Great' is positive, so the model is right and the label is wrong"],
        correct: 2,
        explanation: "The model sees 'great' and scores the sentence as positive. A person reads 'great' next to 'another delay' and recognises sarcasm. Meaning depends on how words combine, which is why models that read words in context do far better here than models that count words."
    },
    {
        level: 4,
        question: "A model trained on formal English is used on Singapore chat messages such as 'can lah' and 'paiseh, later then I send'. Its accuracy drops sharply. What is the best explanation and response?",
        options: ["The text differs from its training data; fine-tune on local chat", "The messages contain typing errors; run a spell-checker first", "The messages are too short; pad them with extra words", "The tokeniser is too slow; switch to a simpler one that splits on spaces"],
        correct: 0,
        explanation: "A model only knows the patterns in its training data. Words, spellings and grammar it never saw are a distribution shift. Subword tokenisation lets it break unknown words into pieces, but it still has to learn what they mean, which needs local examples. This is the same data drift problem covered in System Design."
    },
    {
        level: 4,
        question: "A search system based on embeddings returns 'affordable notebook computer' for the query 'cheap laptop'. A keyword search returns nothing. Why?",
        options: ["Embeddings place similar meanings close together as vectors", "Keyword search needs the words in the same order to match", "Embeddings match shared letters, such as 'top' in 'laptop'", "Embeddings store every pair of synonyms in a lookup table"],
        correct: 0,
        explanation: "The query and the product share no words, so exact matching finds nothing. An embedding model maps each text to a vector so that texts with similar meaning end up close together, and the search returns the nearest vectors by cosine similarity. This is the dot product from Linear Algebra doing useful work."
    },
    {
        level: 4,
        question: "A phone company receives 10,000 customer messages a day and wants each one sent automatically to billing, technical support or sales. Which NLP task is this?",
        options: ["Summarisation of each message in three lines", "Machine translation into three languages", "Text classification into the three departments", "Text generation of three possible replies"],
        correct: 2,
        explanation: "Each message gets exactly one of a fixed set of labels, which is classification. The method is the same as for spam filtering or sentiment analysis; only the labels differ. Spotting a familiar task inside a new business problem is half of applied NLP."
    },
    {
        level: 4,
        question: "A hospital wants to hide patients' names, ID numbers and addresses in doctors' notes before the notes are used for research. Which NLP task finds these items?",
        options: ["Named entity recognition, which tags names and IDs in text", "Machine translation, which rewrites text in another language", "Topic modelling, which groups documents by subject", "Sentiment analysis, which scores how positive a text is"],
        correct: 0,
        explanation: "Named entity recognition labels spans of text as people, places, organisations, dates and so on. Once those spans are found, they can be masked. The technique that picks out company names in news articles protects privacy here."
    },
    {
        level: 4,
        question: "A search for the Malay word 'kereta' should also find English documents about cars. What makes this possible?",
        options: ["A TF-IDF score computed across both languages at once", "A multilingual embedding that maps translations nearby", "A bag-of-words model built with a very large vocabulary", "Lowercasing and stemming applied to both languages"],
        correct: 1,
        explanation: "'kereta' and 'car' are different words with different spellings, so any method that matches words, however well cleaned or weighted, finds nothing. A multilingual embedding model is trained so that sentences with the same meaning get nearby vectors whatever the language, and search then works by nearest vectors. Meaning as geometry carries across languages."
    }
];
