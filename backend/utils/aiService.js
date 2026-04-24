/**
 * AI Service Utility
 * Interfaces with Anthropic Claude API for:
 * - Generating interview questions
 * - Evaluating user answers
 * - Providing comprehensive feedback
 */

const fetch = require('node-fetch');

const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages';
const MODEL = 'claude-sonnet-4-20250514';

/**
 * Core function to call Anthropic API
 */
const callAnthropicAPI = async (systemPrompt, userMessage, maxTokens = 1500) => {
  const response = await fetch(ANTHROPIC_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: maxTokens,
      system: systemPrompt,
      messages: [{ role: 'user', content: userMessage }],
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Anthropic API Error: ${error.error?.message || 'Unknown error'}`);
  }

  const data = await response.json();
  return data.content[0].text;
};

/**
 * DOMAIN CONFIGURATIONS
 * Maps interview types to their sub-topics for targeted question generation
 */
const DOMAIN_TOPICS = {
  DSA: [
    'Arrays and Strings', 'Linked Lists', 'Stacks and Queues', 'Trees and Binary Search Trees',
    'Graphs and BFS/DFS', 'Dynamic Programming', 'Sorting and Searching', 'Hashing',
    'Heaps and Priority Queues', 'Recursion and Backtracking', 'Tries', 'Time & Space Complexity',
  ],
  'Full Stack': [
    'React.js and Hooks', 'Node.js and Express', 'RESTful API Design', 'MongoDB and Mongoose',
    'Authentication and JWT', 'SQL vs NoSQL', 'State Management (Redux/Context)', 'HTTP and Web Protocols',
    'CSS and Responsive Design', 'Testing (Jest, Cypress)', 'Docker and Deployment', 'GraphQL',
    'WebSockets', 'Caching strategies', 'CI/CD pipelines',
  ],
  'Compiler Design': [
    'Lexical Analysis and Tokens', 'Syntax Analysis and Parsing', 'Context-Free Grammars',
    'Top-Down and Bottom-Up Parsing', 'Semantic Analysis', 'Intermediate Code Generation',
    'Code Optimization Techniques', 'Code Generation', 'Symbol Tables', 'Error Recovery',
    'LL(1) and LR parsers', 'Regular Expressions and Automata',
  ],
  'Core CS': [
    'Operating Systems (Processes, Threads)', 'Memory Management and Virtual Memory',
    'CPU Scheduling Algorithms', 'Deadlock Detection and Prevention',
    'Computer Networks (TCP/IP, OSI Model)', 'Database Management Systems',
    'ACID Properties and Transactions', 'Indexing and Query Optimization',
    'Object-Oriented Programming Principles', 'Design Patterns', 'System Design basics',
    'Concurrency and Synchronization',
  ],
  General: [
    'Problem-solving approach', 'System design basics', 'Team collaboration',
    'Project experience', 'Debugging techniques',
  ],
};

/**
 * Generate the next interview question using AI
 * @param {string} domain - Question domain
 * @param {string} difficulty - easy/medium/hard
 * @param {Array} previousQuestions - Array of previously asked questions (avoid duplicates)
 * @param {string|null} resumeContext - Optional resume text for personalization
 */
const generateQuestion = async (domain, difficulty, previousQuestions = [], resumeContext = null) => {
  const topics = DOMAIN_TOPICS[domain] || DOMAIN_TOPICS['General'];
  const randomTopic = topics[Math.floor(Math.random() * topics.length)];

  const prevQuestionsText = previousQuestions.length > 0
    ? `\n\nPreviously asked questions (do NOT repeat similar questions):\n${previousQuestions.map((q, i) => `${i + 1}. ${q}`).join('\n')}`
    : '';

  const resumeContextText = resumeContext
    ? `\n\nCandidate resume context (tailor question to their experience if relevant):\n${resumeContext.substring(0, 500)}`
    : '';

  const systemPrompt = `You are an expert technical interviewer at a top tech company. 
Your job is to ask clear, precise technical interview questions that assess a candidate's knowledge depth.

Rules:
- Ask ONE question only
- The question should be ${difficulty} difficulty level
- Focus on the topic: ${randomTopic} within the ${domain} domain
- Questions should test conceptual understanding, not just memorization
- Mix theoretical and practical questions
- For DSA: sometimes ask to explain an algorithm, sometimes ask time complexity, sometimes ask when to use a data structure
- Make questions open-ended to allow candidates to demonstrate depth
- Do NOT include the answer in the question
- Do NOT number the question
- Keep the question concise (1-4 sentences max)
${prevQuestionsText}${resumeContextText}`;

  const userMessage = `Generate one ${difficulty} ${domain} interview question focused on ${randomTopic}. Return ONLY the question text, nothing else.`;

  const question = await callAnthropicAPI(systemPrompt, userMessage, 300);
  return {
    content: question.trim(),
    domain,
    difficulty,
    category: randomTopic,
  };
};

/**
 * Evaluate a user's answer to an interview question
 * @param {string} question - The interview question
 * @param {string} answer - The user's answer
 * @param {string} domain - Question domain
 * @param {string} difficulty - easy/medium/hard
 */
const evaluateAnswer = async (question, answer, domain, difficulty) => {
  const systemPrompt = `You are an expert technical interviewer evaluating a candidate's answer.

Evaluate the answer strictly and fairly based on:
1. CORRECTNESS (0-10): Is the answer technically accurate? Are key concepts right?
2. CLARITY (0-10): Is the explanation clear and well-structured?
3. DEPTH (0-10): Does the answer show deep understanding? Does it cover edge cases, trade-offs, examples?

Then provide:
- Brief specific feedback (2-3 sentences on what was good and what was missed)
- Keywords/concepts that were covered correctly
- Keywords/concepts that were missed or incorrect
- A sample ideal answer (2-4 sentences, concise)

Difficulty adjustment: For ${difficulty} questions, adjust expectations accordingly.
Domain: ${domain}

IMPORTANT: Return ONLY valid JSON in this exact format:
{
  "scores": {
    "correctness": <0-10>,
    "clarity": <0-10>,
    "depth": <0-10>
  },
  "feedback": "<specific feedback string>",
  "keywordsHit": ["<keyword1>", "<keyword2>"],
  "keywordsMissed": ["<keyword1>", "<keyword2>"],
  "idealAnswer": "<concise ideal answer>"
}`;

  const userMessage = `Question: ${question}\n\nCandidate's Answer: ${answer || 'No answer provided (skipped)'}`;

  const responseText = await callAnthropicAPI(systemPrompt, userMessage, 800);

  // Parse JSON response
  const jsonMatch = responseText.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error('AI returned invalid evaluation format');
  }

  const evaluation = JSON.parse(jsonMatch[0]);

  // Calculate total score (weighted average)
  const total = Math.round(
    (evaluation.scores.correctness * 0.5 +
      evaluation.scores.clarity * 0.25 +
      evaluation.scores.depth * 0.25)
  );

  return {
    scores: {
      ...evaluation.scores,
      total,
    },
    feedback: evaluation.feedback,
    keywordsHit: evaluation.keywordsHit || [],
    keywordsMissed: evaluation.keywordsMissed || [],
    idealAnswer: evaluation.idealAnswer,
  };
};

/**
 * Generate comprehensive interview feedback and analysis
 * @param {Array} questionResults - Array of evaluated question results
 * @param {Object} interviewMeta - Interview metadata (type, difficulty, duration)
 */
const generateOverallFeedback = async (questionResults, interviewMeta) => {
  const summaryData = questionResults.map((qr, i) => ({
    questionNumber: i + 1,
    domain: qr.domain,
    score: qr.scores.total,
    question: qr.question.substring(0, 100),
    keywordsHit: qr.keywordsHit,
    keywordsMissed: qr.keywordsMissed,
    skipped: qr.skipped,
  }));

  const avgScore = Math.round(
    questionResults.reduce((sum, qr) => sum + qr.scores.total, 0) / questionResults.length
  );

  const systemPrompt = `You are a senior technical recruiter providing post-interview feedback.
Based on the interview performance data, generate actionable, encouraging, and honest feedback.

Return ONLY valid JSON in this exact format:
{
  "summary": "<2-3 sentence overall performance summary>",
  "strengths": ["<strength 1>", "<strength 2>", "<strength 3>"],
  "weaknesses": ["<weakness 1>", "<weakness 2>", "<weakness 3>"],
  "improvementSuggestions": ["<suggestion 1>", "<suggestion 2>", "<suggestion 3>", "<suggestion 4>"],
  "recommendedTopics": ["<topic 1>", "<topic 2>", "<topic 3>", "<topic 4>", "<topic 5>"],
  "detailedAnalysis": "<3-4 sentences of detailed analysis mentioning specific domains and patterns observed>"
}`;

  const userMessage = `Interview Performance Data:
- Interview Type: ${interviewMeta.type}
- Difficulty: ${interviewMeta.difficulty}
- Total Questions: ${questionResults.length}
- Average Score: ${avgScore}/10
- Duration: ${Math.round((interviewMeta.duration || 0) / 60)} minutes

Question-by-question breakdown:
${JSON.stringify(summaryData, null, 2)}`;

  const responseText = await callAnthropicAPI(systemPrompt, userMessage, 1200);

  const jsonMatch = responseText.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error('AI returned invalid feedback format');
  }

  return JSON.parse(jsonMatch[0]);
};

/**
 * Get a follow-up or clarification question based on candidate's answer
 */
const generateFollowUp = async (originalQuestion, userAnswer, domain) => {
  const systemPrompt = `You are a technical interviewer. Based on the candidate's answer, 
ask ONE brief follow-up question to probe deeper or clarify a weak point.
Return ONLY the follow-up question, nothing else. Keep it under 2 sentences.`;

  const userMessage = `Original Question: ${originalQuestion}\nCandidate's Answer: ${userAnswer}`;

  return await callAnthropicAPI(systemPrompt, userMessage, 150);
};

module.exports = {
  generateQuestion,
  evaluateAnswer,
  generateOverallFeedback,
  generateFollowUp,
  DOMAIN_TOPICS,
};
