const questions = [
    {
        question: "What is Probability?",
        options: ["A number from -1 to 1 measuring how two events are related", "A number from 0 to 100 that counts how often an event occurred", "A number that can be any positive value for likely events", "A number from 0 to 1 measuring how likely an event is"],
        correct: 3,
        explanation: "Probability quantifies uncertainty. It runs from 0 to 1, and a larger number means a more likely event. When you roll a fair die, a 7 has probability 0 and a number below 7 has probability 1."
    },
    {
        question: "What is Conditional Probability?",
        options: ["The probability that two events both occur", "The probability that at least one of two events occurs", "The probability of an event when there is no other information", "The probability of an event given that another has occurred"],
        correct: 3,
        explanation: "Conditional probability P(A|B) measures the likelihood of A happening given that B is known to have happened."
    },
    {
        question: "What is Bayes' Theorem used for?",
        options: ["Measuring how strongly two variables are correlated", "Updating a probability as new evidence comes in", "Counting the ways to arrange a set of objects", "Finding the most likely value from a list of outcomes"],
        correct: 1,
        explanation: "Bayes' Theorem provides a way to update our beliefs (probabilities) based on new data or evidence."
    },
    {
        question: "What is a Probability Distribution?",
        options: ["A list of all the values actually observed in one sample of data", "A chart showing how two variables change together across a sample", "A description of how likely each possible value is", "The single most likely value of a variable"],
        correct: 2,
        explanation: "A probability distribution lists all possible outcomes and their associated probabilities."
    },
    {
        question: "Why is Probability important in AI?",
        options: ["It guarantees that a trained model's predictions will always be correct", "Real-world data is noisy, so predictions involve uncertainty", "It is needed only for image models", "It removes the need to collect any labelled training data at all"],
        correct: 1,
        explanation: "AI operates in the real world where data is often incomplete or noisy, and probability provides the framework to handle this uncertainty."
    },
    {
        question: "What does it mean for two events to be 'Independent'?",
        options: ["One event happening does not change the other's probability", "The two events cannot both happen at the same time, so P(A and B) = 0", "The two events always happen together whenever either one of them happens", "The two events have the same probability"],
        correct: 0,
        explanation: "If flipping a coin (Heads/Tails) doesn't change the probability of rolling a die (1-6), the events are independent. P(A and B) = P(A) * P(B)."
    },
    {
        question: "What is a Random Variable?",
        options: ["A variable whose value can never be measured, even after the experiment", "A variable in a program that changes to a new value at random time intervals", "A variable whose value depends on the outcome of a random process", "A variable that always equals its average"],
        correct: 2,
        explanation: "A random variable maps outcomes of a random process to numbers. Example: Let X be the number of Heads in 10 coin flips."
    },
    {
        question: "What is the Normal Distribution (Bell Curve)?",
        options: ["A symmetric, bell-shaped distribution centred on the mean", "A distribution with two peaks of equal height", "A skewed distribution with a long tail stretching out to the right", "A distribution where every value in a fixed range is exactly equally likely"],
        correct: 0,
        explanation: "Many natural phenomena (heights, test scores, errors) follow a normal distribution. ~68% of data falls within one standard deviation of the mean."
    },
    {
        question: "What does Variance measure?",
        options: ["The difference between the largest and smallest values", "How spread out values are around the mean", "How strongly two variables move together", "The middle value when the data is sorted"],
        correct: 1,
        explanation: "Variance (and its square root, Standard Deviation) quantifies the dispersion of data. Low variance means data points are close to the mean; high variance means they are spread out."
    },
    {
        question: "Does Correlation imply Causation?",
        options: ["Only when the correlation is positive, meaning both variables rise together", "Yes: if two variables move together, then one of them must cause the other", "Only when the correlation is above 0.9", "No: two variables can move together without one causing the other"],
        correct: 3,
        explanation: "Just because ice cream sales and shark attacks both go up in summer (correlation), it doesn't mean eating ice cream causes shark attacks. There is a confounding variable: heat."
    },
    {
        level: 2,
        question: "A bag holds 3 red and 2 blue marbles. You draw two marbles without putting the first one back. What is the probability that both are red?",
        options: ["0.30", "0.60", "0.36", "0.25"],
        correct: 0,
        explanation: "P(first red) = 3/5. One red is now gone, so P(second red | first red) = 2/4. Multiply: 3/5 × 2/4 = 6/20 = 0.30. The answer 0.36 = 3/5 × 3/5 would be right only if the first marble were put back."
    },
    {
        level: 2,
        question: "A classifier gets each prediction right with probability 0.9, independently. What is the probability that it makes at least one mistake in 3 predictions?",
        options: ["0.001", "0.729", "0.271", "0.300"],
        correct: 2,
        explanation: "It is easier to find the complement. P(all three right) = 0.9³ = 0.729, so P(at least one mistake) = 1 - 0.729 = 0.271. The answer 0.001 is the chance that all three are wrong."
    },
    {
        level: 2,
        question: "In a game you gain 10 points with probability 0.2 and lose 2 points otherwise. What is the expected number of points per round?",
        options: ["+0.4", "+8.0", "+2.0", "-0.4"],
        correct: 0,
        explanation: "E = 10 × 0.2 + (-2) × 0.8 = 2 - 1.6 = +0.4. On average you gain a little each round, even though you lose in 4 rounds out of 5."
    },
    {
        level: 2,
        question: "P(A) = 0.5, P(B) = 0.4 and P(A and B) = 0.2. What is P(A or B)?",
        options: ["0.9", "0.5", "0.7", "0.2"],
        correct: 2,
        explanation: "P(A or B) = P(A) + P(B) - P(A and B) = 0.5 + 0.4 - 0.2 = 0.7. Simply adding gives 0.9, which counts the overlap twice."
    },
    {
        level: 2,
        question: "Of 100 students, 60 revise daily and 45 of those pass. Of the 40 who do not revise daily, 15 pass. What is P(pass | revises daily)?",
        options: ["0.375", "0.60", "0.45", "0.75"],
        correct: 3,
        explanation: "Look only at the 60 who revise daily: 45 of them pass, so 45 / 60 = 0.75. The figure 0.45 is P(pass and revises daily) out of everyone, 0.60 is the overall pass rate, and 0.375 is the pass rate for the other group."
    },
    {
        level: 2,
        question: "The data are 2, 4, 4 and 6. What are the mean and the (population) standard deviation?",
        options: ["Mean 4, standard deviation 2", "Mean 16, standard deviation about 1.41", "Mean 4, standard deviation 8", "Mean 4, standard deviation about 1.41"],
        correct: 3,
        explanation: "Mean = 16 / 4 = 4. The squared distances from the mean are 4, 0, 0 and 4, and their average (the variance) is 2. The standard deviation is √2 ≈ 1.41. Answering 2 gives the variance, not its square root."
    },
    {
        level: 2,
        question: "A fair coin is flipped three times. What is the probability of getting exactly two heads?",
        options: ["0.25", "0.5", "0.125", "0.375"],
        correct: 3,
        explanation: "There are 2³ = 8 equally likely outcomes. Exactly two heads happens in three of them: HHT, HTH and THH. So the probability is 3 / 8 = 0.375. The value 0.125 is the chance of one particular sequence."
    },
    {
        level: 2,
        question: "Two fair dice are rolled. What is the expected value of their total?",
        options: ["3.5", "7", "6", "12"],
        correct: 1,
        explanation: "One die has an expected value of (1 + 2 + 3 + 4 + 5 + 6) / 6 = 3.5. The expected value of a sum is the sum of the expected values, so two dice give 3.5 + 3.5 = 7."
    },
    {
        level: 3,
        question: "In a class of 40 students, 16 play chess, 10 do coding and 4 do both. Are the events 'plays chess' and 'does coding' independent?",
        options: ["No: P(both) = 0.10 is smaller than P(chess) = 0.40", "Yes: P(both) = 0.10, which equals 0.40 × 0.25", "No: 4 students do both, so the two events overlap", "Yes: the two events are mutually exclusive, so they must be"],
        correct: 1,
        explanation: "Independent means P(A and B) = P(A) × P(B). Here P(chess) = 0.40, P(coding) = 0.25 and P(both) = 4/40 = 0.10 = 0.40 × 0.25, so they are independent. Overlapping does not rule out independence. Mutually exclusive events (which never happen together) are a different idea, and these events are not mutually exclusive."
    },
    {
        level: 3,
        question: "Two models' test scores across many training runs are both roughly normal (bell-shaped). Model A's have mean 80 and standard deviation 2. Model B's have mean 80 and standard deviation 10. You must stay above 75 almost every run. Which model do you pick?",
        options: ["B: its wider spread gives it more chances to score high", "A: 75 is 2.5 SDs below its mean, so it rarely falls that low", "B: 75 is only 0.5 SDs below its mean, so it is safer", "Either one: equal means make them equally reliable"],
        correct: 1,
        explanation: "For A, 75 is (80 - 75) / 2 = 2.5 standard deviations below the mean, and a normal score falls that low well under 1% of the time. For B, 75 is only 0.5 SDs below the mean, so about 3 runs in 10 fall under it. The mean alone hides this risk; the spread decides reliability."
    },
    {
        level: 3,
        question: "20% of emails are spam. The word 'prize' appears in 40% of spam emails and in 5% of other emails. An email contains 'prize'. What is the probability that it is spam?",
        options: ["About 0.67", "About 0.40", "About 0.89", "About 0.08"],
        correct: 0,
        explanation: "Bayes' theorem. P(prize and spam) = 0.40 × 0.20 = 0.08. P(prize and not spam) = 0.05 × 0.80 = 0.04. So P(spam | prize) = 0.08 / (0.08 + 0.04) = 2/3 ≈ 0.67. The figure 0.40 is P(prize | spam), which is the condition the wrong way round."
    },
    {
        level: 3,
        question: "A drone has three independent sensors, and each fails with probability 0.1. It can fly as long as at least one sensor works. What is the probability that it can fly?",
        options: ["0.900", "0.999", "0.729", "0.700"],
        correct: 1,
        explanation: "It is grounded only if all three fail: 0.1 × 0.1 × 0.1 = 0.001. So P(can fly) = 1 - 0.001 = 0.999. The value 0.729 is the chance that all three work, which is more than the drone needs. 'At least one' problems are almost always easiest through the complement."
    },
    {
        level: 3,
        question: "Plan A gives you 50 marks for certain. Plan B gives 80 marks with probability 0.5 and 30 marks otherwise. Which statement is right?",
        options: ["They have equal expected marks, 50 each", "A has the higher expected marks, as B averages 40", "B has the higher expected marks, 55, but varies more", "B has the higher expected marks, 80, its best case"],
        correct: 2,
        explanation: "E(B) = 0.5 × 80 + 0.5 × 30 = 55, which beats A's 50. But B's result swings between 30 and 80, while A never varies. Expected value tells you the long-run average; whether the risk is acceptable is a separate decision."
    },
    {
        level: 3,
        question: "A survey on a coding forum finds that 90% of the teenagers who answered enjoy coding. Why is 0.9 a poor estimate of the probability that a teenager enjoys coding?",
        options: ["The sample was not random: forum users like coding", "A survey can only ever measure conditional probabilities", "Forum answers are anonymous, so many of them may be false", "The sample was too small for any estimate to be reliable"],
        correct: 0,
        explanation: "The people who answered were found in a place that attracts coding fans, so they do not represent teenagers in general. What the survey really measures is closer to P(enjoys coding | uses a coding forum). A biased sample cannot be fixed by making it bigger."
    },
    {
        level: 3,
        question: "A and B are mutually exclusive, with P(A) = 0.3 and P(B) = 0.4. What is P(A and B), and are the two events independent?",
        options: ["P(A and B) = 0.7, and they are not independent", "P(A and B) = 0, and they are independent", "P(A and B) = 0.12, and they are independent", "P(A and B) = 0, and they are not independent"],
        correct: 3,
        explanation: "Mutually exclusive means they never happen together, so P(A and B) = 0. Independence would need P(A and B) = 0.3 × 0.4 = 0.12, which it is not. In fact the events are strongly linked: if A happens, you know for certain that B did not."
    },
    {
        level: 3,
        question: "About 90% of professional basketball players are over 1.9 m tall. Does it follow that about 90% of people over 1.9 m are professional basketball players?",
        options: ["Yes: a conditional probability can be read in either direction", "No: it must be about 10%, as the two shares add up to 100%", "No: P(tall | player) is not P(player | tall), and players are rare", "Yes: as long as the sample of players was large enough"],
        correct: 2,
        explanation: "The first figure looks only at players. The second would have to look at all tall people, and almost none of them play professionally. Swapping the two sides of a conditional probability is a common mistake, and Bayes' theorem is the tool that connects them correctly, using how rare players are."
    },
    {
        level: 4,
        question: "A fraud detector flags 99% of fraudulent payments and wrongly flags 1% of honest ones. Only 1 payment in 1,000 is fraud. Of all the payments it flags, roughly what share are really fraud?",
        options: ["About 99%", "About 9%", "About 1%", "About 50%"],
        correct: 1,
        explanation: "Take 100,000 payments: 100 are fraud, and 99 of them get flagged. Of the 99,900 honest ones, 1% (999) get flagged too. So 99 / (99 + 999) ≈ 9% of flags are real fraud. When the thing you are looking for is rare, even a '99% accurate' system produces mostly false alarms, so flags need a second check."
    },
    {
        level: 4,
        question: "A school finds that students who use an AI tutor app score higher in maths. Which study would best test whether the app causes the improvement?",
        options: ["Randomly assign students to use the app or not, then compare", "Compare this year's app users with last year's top scorers", "Check whether the correlation is stronger than 0.9", "Survey a larger group of students who already use the app"],
        correct: 0,
        explanation: "Students who choose the app may already be more motivated, so the correlation could come from that. Random assignment makes the two groups alike on average in everything except the app, so a difference in scores can be put down to it. A bigger survey or a stronger correlation still cannot separate cause from a hidden third factor."
    },
    {
        level: 4,
        question: "A factory's machine A makes 70% of its chips, and 2% of those are faulty. Machine B makes the other 30%, and 5% of those are faulty. A chip is found to be faulty. What is the probability that it came from machine B?",
        options: ["About 0.05", "About 0.30", "About 0.52", "About 0.71"],
        correct: 2,
        explanation: "P(faulty and A) = 0.70 × 0.02 = 0.014. P(faulty and B) = 0.30 × 0.05 = 0.015. So P(B | faulty) = 0.015 / (0.014 + 0.015) ≈ 0.52. Machine B makes fewer chips but slightly more of the faulty ones. This is Bayes' theorem on a factory floor instead of in a clinic."
    },
    {
        level: 4,
        question: "In a game, each loot box contains a rare item with probability 0.05, independently. Roughly how many boxes does it take on average to get one, and what share of players get none in 20 boxes? (0.95²⁰ ≈ 0.36)",
        options: ["About 20 boxes; almost nobody gets none in 20", "About 100 boxes; roughly 64% get none in 20", "About 10 boxes; roughly 5% get none in 20", "About 20 boxes; roughly 36% get none in 20"],
        correct: 3,
        explanation: "With a 1 in 20 chance each time, the average wait is 1 / 0.05 = 20 boxes. But an average is not a guarantee: the chance of 20 misses in a row is 0.95²⁰ ≈ 0.36, so over a third of players are still empty-handed. Probability explains why 'it should have happened by now' is a mistake."
    },
    {
        level: 4,
        question: "A weather app says '70% chance of rain' on 100 different days. If its probabilities are trustworthy, about how many of those days should be wet, and is the app wrong when one of them stays dry?",
        options: ["About 50; '70%' only means that rain is likely", "About 70; a single dry day does not make it wrong", "About 100; any dry day counts as an error", "About 70; but each dry day still counts as an error"],
        correct: 1,
        explanation: "A forecast of 70% means that, over many such days, about 70 in 100 are wet, so about 30 dry days are expected. You cannot judge one probability from one day; you check many forecasts against what happened. The same test, called calibration, is used on a classifier's confidence scores."
    }
];
