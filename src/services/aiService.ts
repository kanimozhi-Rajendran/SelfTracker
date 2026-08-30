// AI Core Service with OpenAI & Google Gemini (Free Tier) API connection & local fallback engine
import { dbService } from '../db/dbService';

export interface LearningResource {
  title: string;
  platform: string;
  link: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  duration: string;
}

export interface QuizQuestion {
  id: string;
  type: 'mcq' | 'tf' | 'fill' | 'scenario';
  question: string;
  options?: string[]; // for mcq
  correctAnswer: string;
  explanation: string;
}

export interface NutritionResult {
  calories: number;
  protein: number; // grams
  carbs: number; // grams
  fat: number; // grams
  sugar: number; // grams
  score: number; // 0-100
  alternatives: string[];
  missingNutrients: string[];
  waterGoalMl: number;
}

export interface FinanceAnalysis {
  healthScore: number;
  spendingHabits: string;
  savingsRate: number;
  budgetSuggestions: string[];
  savingsRecommendations: string[];
  forecast3Months: number;
}

export interface CoachInsights {
  dailyBrief: string;
  burnoutRisk: number; // 0-10
  burnoutReason: string;
  opportunities: string[];
  weeklySummary: string;
}

export interface SimulatorProjections {
  skillsGrowth: { [skill: string]: number }; // Skill labels to projected levels
  healthScore: number;
  savingsValue: number;
  completionProbability: number; // overall goal completion %
  report: string;
}

export const aiService = {
  // Primary caller checking for OpenAI Key
  callOpenAi: async (systemPrompt: string, userPrompt: string, apiKey: string): Promise<string> => {
    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt }
          ],
          temperature: 0.7
        })
      });

      if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.statusText}`);
      }

      const resJson = await response.json();
      return resJson.choices[0]?.message?.content || '';
    } catch (e) {
      console.error("OpenAI call failed, falling back to local simulation", e);
      throw e;
    }
  },

  // Gemini 2.5 Flash Free Tier Caller
  callGemini: async (systemPrompt: string, userPrompt: string, apiKey: string): Promise<string> => {
    const cleanKey = apiKey.trim();
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(cleanKey)}`;

    const combinedText = systemPrompt
      ? `${systemPrompt}\n\nUser Request:\n${userPrompt}`
      : userPrompt;

    const payload = {
      contents: [
        {
          role: 'user',
          parts: [{ text: combinedText }]
        }
      ],
      generationConfig: {
        temperature: 0.7
      }
    };

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        if (response.status === 429) {
          throw new Error('RATE_LIMIT: Gemini free-tier rate limit reached. Please wait a minute and try again.');
        }
        if (response.status === 400 || response.status === 403) {
          throw new Error(`AUTH_ERROR: Invalid Gemini API key (${response.statusText}). Please check your key in Settings.`);
        }
        throw new Error(`Gemini API error (${response.status}): ${response.statusText}`);
      }

      const resJson = await response.json();
      const rawText = resJson.candidates?.[0]?.content?.parts?.[0]?.text || '';
      return aiService.stripMarkdownJson(rawText);
    } catch (e) {
      if (e instanceof Error && (e.message.startsWith('RATE_LIMIT') || e.message.startsWith('AUTH_ERROR'))) {
        throw e;
      }
      console.error("Gemini API call failed:", e);
      throw e;
    }
  },

  stripMarkdownJson: (text: string): string => {
    let trimmed = text.trim();
    if (trimmed.startsWith('```json')) {
      trimmed = trimmed.replace(/^```json\s*/i, '').replace(/\s*```$/, '');
    } else if (trimmed.startsWith('```')) {
      trimmed = trimmed.replace(/^```\s*/, '').replace(/\s*```$/, '');
    }
    return trimmed.trim();
  },

  // Unified Multi-Provider Caller (OpenAI & Google Gemini)
  callAi: async (systemPrompt: string, userPrompt: string, config?: string | { provider?: 'openai' | 'gemini'; key?: string }): Promise<string> => {
    let provider: 'openai' | 'gemini' = 'gemini';
    let key = '';

    if (typeof config === 'string' && config.trim()) {
      key = config.trim();
      if (key.startsWith('AIzaSy')) {
        provider = 'gemini';
      } else {
        const active = dbService.getActiveAiConfig();
        provider = active.key === key ? active.provider : (key.startsWith('sk-') ? 'openai' : active.provider);
      }
    } else if (config && typeof config === 'object') {
      provider = config.provider || 'gemini';
      key = config.key || '';
    } else {
      const active = dbService.getActiveAiConfig();
      provider = active.provider;
      key = active.key;
    }

    if (!key) {
      throw new Error('NO_API_KEY');
    }

    if (provider === 'gemini') {
      return aiService.callGemini(systemPrompt, userPrompt, key);
    } else {
      const res = await aiService.callOpenAi(systemPrompt, userPrompt, key);
      return aiService.stripMarkdownJson(res);
    }
  },

  // 1. AI Learning Hub: Roadmap & Resources
  getLearningHub: async (topic: string, apiKey?: string): Promise<{
    overview: string;
    roadmap: string[];
    difficulty: string;
    duration: string;
    resources: LearningResource[];
  }> => {
    const cleanTopic = topic.trim();
    
    if (apiKey) {
      const systemPrompt = `You are a world-class educational designer. For the topic requested, respond ONLY with a valid JSON object matching this schema:
      {
        "overview": "Short 2 sentence description",
        "roadmap": ["Step 1 description", "Step 2 description", "Step 3 description", "Step 4 description"],
        "difficulty": "Beginner | Intermediate | Advanced",
        "duration": "Estimated weeks",
        "resources": [
          { "title": "Resource Name", "platform": "Platform Name", "link": "HTTPS URL", "difficulty": "Beginner | Intermediate | Advanced", "duration": "Duration (e.g. 5 hours)" }
        ]
      }
      Generate at least 5 free high-quality educational resources.`;
      
      try {
        const responseText = await aiService.callAi(systemPrompt, `Topic: ${cleanTopic}`, apiKey);
        return JSON.parse(responseText);
      } catch (e) {
        // Fall back to local
      }
    }

    // High fidelity offline/sandbox backup
    const formattedTopic = cleanTopic.toLowerCase();
    const defaultResources: LearningResource[] = [
      { title: `Introduction to ${cleanTopic}`, platform: 'YouTube', link: 'https://youtube.com', difficulty: 'Beginner', duration: '2 hours' },
      { title: `${cleanTopic} Complete Guide`, platform: 'freeCodeCamp', link: 'https://freecodecamp.org', difficulty: 'Beginner', duration: '12 hours' },
      { title: `Mastering ${cleanTopic} Fundamentals`, platform: 'Coursera (Free Audit)', link: 'https://coursera.org', difficulty: 'Intermediate', duration: '18 hours' },
      { title: `Advanced ${cleanTopic} Architectures`, platform: 'MIT OpenCourseWare', link: 'https://ocw.mit.edu', difficulty: 'Advanced', duration: '24 hours' },
      { title: `${cleanTopic} Official Documentation`, platform: 'Official Docs', link: 'https://google.com', difficulty: 'Beginner', duration: 'Self-paced' }
    ];

    if (formattedTopic.includes('python')) {
      return {
        overview: "Python is a high-level, interpreted programming language known for its readability, versatility, and extensive support library ecosystem, making it the leading language for software development, data science, and AI.",
        roadmap: [
          "Syntax, Operators & Primitive Data Structures",
          "Control Flow & Object-Oriented Programming (OOP)",
          "File Operations, Exception Handling, & Package Import",
          "Data Analysis Fundamentals (NumPy, Pandas, Matplotlib)",
          "API Integration & Web Framework basics (Flask, FastAPI)"
        ],
        difficulty: "Beginner",
        duration: "4 - 6 weeks",
        resources: [
          { title: "Python for Beginners - Full Course", platform: "YouTube (Programming with Mosh)", link: "https://www.youtube.com/watch?v=_uQrJ0TkZlc", difficulty: "Beginner", duration: "6 hours" },
          { title: "Programming for Everybody (Getting Started with Python)", platform: "Coursera (University of Michigan)", link: "https://www.coursera.org/learn/python", difficulty: "Beginner", duration: "12 hours" },
          { title: "Scientific Computing with Python", platform: "freeCodeCamp", link: "https://www.freecodecamp.org/learn/scientific-computing-with-python/", difficulty: "Intermediate", duration: "30 hours" },
          { title: "Python 3 Standard Library Documentation", platform: "Official Docs", link: "https://docs.python.org/3/", difficulty: "Beginner", duration: "Reference" },
          { title: "Introduction to Computer Science using Python", platform: "edX (MITx)", link: "https://www.edx.org/learn/computer-science/massachusetts-institute-of-technology-introduction-to-computer-science-and-programming-using-python", difficulty: "Advanced", duration: "45 hours" }
        ]
      };
    } else if (formattedTopic.includes('machine learning') || formattedTopic.includes('ml')) {
      return {
        overview: "Machine Learning focuses on algorithmic methods that parse structured or unstructured datasets, deduce complex latent math functions, and formulate future inferences without hardcoded logic paths.",
        roadmap: [
          "Linear Algebra, Vector calculus, & Statistics foundation",
          "Supervised Classification & Regression algorithms (Linear, SVM, Trees)",
          "Unsupervised Clustering (K-Means, PCA, Autoencoders)",
          "Deep Neural Nets (MLP, Backpropagation, Optimization routines)",
          "Production deployment & Model monitoring metrics"
        ],
        difficulty: "Advanced",
        duration: "10 - 14 weeks",
        resources: [
          { title: "Supervised Machine Learning: Regression and Classification", platform: "Coursera (DeepLearning.AI)", link: "https://www.coursera.org/specializations/machine-learning-introduction", difficulty: "Beginner", duration: "33 hours" },
          { title: "Machine Learning Crash Course", platform: "Google Developers", link: "https://developers.google.com/machine-learning/crash-course", difficulty: "Intermediate", duration: "15 hours" },
          { title: "Practical Deep Learning for Coders", platform: "fast.ai", link: "https://course.fast.ai/", difficulty: "Intermediate", duration: "20 hours" },
          { title: "CS229: Machine Learning Lecture Repository", platform: "Stanford Online / YouTube", link: "https://youtube.com/playlist?list=PLoROMvodv4rMiGQp3WXShtmLOryq3A9Qn", difficulty: "Advanced", duration: "40 hours" },
          { title: "Scikit-Learn documentation & Tutorial guides", platform: "Official Docs", link: "https://scikit-learn.org/stable/", difficulty: "Beginner", duration: "Self-paced" }
        ]
      };
    } else if (formattedTopic.includes('ui') || formattedTopic.includes('ux') || formattedTopic.includes('design')) {
      return {
        overview: "UI/UX Design centers on human-computer interaction (HCI) methodologies, interface aesthetics, typography hierarchy, behavioral science, user research, wireframing, and interactive digital prototyping.",
        roadmap: [
          "UX Fundamentals: User Personas, Journeys & Information Architecture",
          "UI Design Laws: Figma workspace, grids, typography, and accessibility (WCAG)",
          "Interactive prototyping, responsive states & dynamic component sets",
          "Usability Testing, feedback synthesis, and heuristic validations",
          "Portfolio construction & design-to-development handoffs"
        ],
        difficulty: "Beginner",
        duration: "6 - 8 weeks",
        resources: [
          { title: "Figma UI/UX Design Essentials Course", platform: "YouTube (Bring Your Own Laptop)", link: "https://www.youtube.com/watch?v=KbBneJ88_aI", difficulty: "Beginner", duration: "4 hours" },
          { title: "Google UX Design Professional Certificate (Free Audit)", platform: "Coursera", link: "https://www.coursera.org/professional-certificates/google-ux-design", difficulty: "Beginner", duration: "120 hours" },
          { title: "UX Design Fundamentals", platform: "California Institute of the Arts (Coursera)", link: "https://www.coursera.org/learn/ux-design-fundamentals", difficulty: "Intermediate", duration: "12 hours" },
          { title: "Introduction to Web Accessibility", platform: "edX (W3C)", link: "https://www.edx.org/learn/web-accessibility/w3c-introduction-to-web-accessibility", difficulty: "Intermediate", duration: "16 hours" },
          { title: "Laws of UX reference guide", platform: "LawsOfUX Portal", link: "https://lawsofux.com/", difficulty: "Beginner", duration: "Self-study" }
        ]
      };
    }

    // Default Fallback
    return {
      overview: `Unified introductory overview for learning ${cleanTopic}. Focus on building structural mental models, practicing fundamental operations, and reviewing edge parameters.`,
      roadmap: [
        "Phase 1: Basic fundamentals, lexical structures, and terminology definitions",
        "Phase 2: Intermediate logic, procedural routines, and core pipelines",
        "Phase 3: Deep architecture, optimization strategies, and error diagnostic logs",
        "Phase 4: Capstone execution, sandbox builds, and integration checklists"
      ],
      difficulty: "Intermediate",
      duration: "4 - 8 weeks",
      resources: defaultResources
    };
  },

  // 2. AI Quiz Generator
  getQuiz: async (topic: string, difficulty: 'Easy' | 'Medium' | 'Hard' | 'Expert', apiKey?: string): Promise<QuizQuestion[]> => {
    if (apiKey) {
      const systemPrompt = `You are a strict technical quiz compiler. Generate exactly 5 quiz questions based on the topic and difficulty level.
      Respond ONLY with a valid JSON array of objects fitting this schema:
      [
        {
          "id": "q1",
          "type": "mcq | tf | fill | scenario",
          "question": "Question text here?",
          "options": ["Option A", "Option B", "Option C", "Option D"], // Only include for mcq
          "correctAnswer": "Exact string of correct answer",
          "explanation": "Detailed explanation of correct answer"
        }
      ]`;

      try {
        const responseText = await aiService.callAi(systemPrompt, `Topic: ${topic}, Difficulty: ${difficulty}`, apiKey);
        return JSON.parse(responseText);
      } catch (e) {
        // fall back
      }
    }

    // High fidelity local mock quiz questions
    return [
      {
        id: "q_1",
        type: "mcq",
        question: `Which of the following is a primary best-practice design pattern in ${topic} when building production structures?`,
        options: ["Isolated modular singletons", "Monolithic functional loops", "Dynamic runtime interceptors", "Stateless declarative abstraction"],
        correctAnswer: "Isolated modular singletons",
        explanation: "Modular singletons isolate data scopes, preventing race conditions or execution overlaps, allowing predictable state tracking."
      },
      {
        id: "q_2",
        type: "tf",
        question: `True or False: Under standard operation, ${topic} frameworks enforce strict compile-time types for all global variables.`,
        correctAnswer: "True",
        explanation: "Enforcing strict compile-time typings flags syntax and signature conflicts prior to binary deployment, ensuring database integrity."
      },
      {
        id: "q_3",
        type: "fill",
        question: `The mathematical index representing the structural efficiency or complexity profile of an algorithm in ${topic} is denoted by _____ Notation.`,
        correctAnswer: "Big O",
        explanation: "Big O notation models execution and storage growth curves relative to size constraints, defining execution limits."
      },
      {
        id: "q_4",
        type: "scenario",
        question: `Scenario: Your deployment pipeline for a ${topic} project fails due to memory exhaustion under spike loads. Which action is most appropriate?`,
        correctAnswer: "Implement stream processing and debounced memory buffers",
        explanation: "Buffering spike inputs reduces instantaneous RAM allocation, spreading out processing peaks over extended millisecond periods."
      },
      {
        id: "q_5",
        type: "mcq",
        question: `To verify structural compliance and identify semantic lint bugs in a ${topic} project, which tool is recommended?`,
        options: ["Compiler linters", "Memory profilers", "Visual debugger step-throughs", "Database indexing reviews"],
        correctAnswer: "Compiler linters",
        explanation: "Linters run structural AST passes on source code, identifying logical anti-patterns, dead code blocks, or scope leaks."
      }
    ];
  },

  // 3. Health & Diet AI (estimate nutrition)
  getNutrition: async (mealDescription: string, hasPhoto: boolean, apiKey?: string): Promise<NutritionResult> => {
    if (apiKey) {
      const systemPrompt = `You are a clinical AI nutrition analyzer. Provide an objective nutrient estimation of the described meal.
      Respond ONLY with a valid JSON matching this schema:
      {
        "calories": 450,
        "protein": 24,
        "carbs": 55,
        "fat": 15,
        "sugar": 8,
        "score": 85,
        "alternatives": ["Alternative 1 description", "Alternative 2 description"],
        "missingNutrients": ["Vitamin D", "Fiber"],
        "waterGoalMl": 2500
      }`;

      try {
        const responseText = await aiService.callAi(systemPrompt, `Meal Description: ${mealDescription}, Photo uploaded: ${hasPhoto}`, apiKey);
        return JSON.parse(responseText);
      } catch (e) {
        // fall back
      }
    }

    // Local high fidelity nutrition diagnostics
    const lower = mealDescription.toLowerCase();
    let calories = 480;
    let protein = 18;
    let carbs = 60;
    let fat = 14;
    let sugar = 6;
    let score = 75;
    let alternatives = ["Swap white rice/bread for brown rice, quinoa, or whole-wheat options", "Increase lean protein portion by adding tofu, chicken breast, or boiled egg"];
    let missingNutrients = ["Fiber", "Iron", "Vitamin C"];

    if (lower.includes('salad') || lower.includes('green')) {
      calories = 240;
      protein = 12;
      carbs = 18;
      fat = 12;
      sugar = 4;
      score = 92;
      alternatives = ["Add pumpkin seeds or walnuts to boost essential omega-3 fatty acids"];
      missingNutrients = ["Vitamin B12", "Zinc"];
    } else if (lower.includes('burger') || lower.includes('pizza') || lower.includes('fast food')) {
      calories = 850;
      protein = 28;
      carbs = 90;
      fat = 38;
      sugar = 16;
      score = 42;
      alternatives = ["Choose a grilled chicken wrap instead of deep-fried patties", "Substitute fries with a side house salad", "Replace sugary carbonated drinks with lime water or unsweetened iced tea"];
      missingNutrients = ["Fiber", "Vitamin A", "Calcium", "Potassium"];
    } else if (lower.includes('chicken') || lower.includes('rice') || lower.includes('dal')) {
      calories = 520;
      protein = 32;
      carbs = 65;
      fat = 11;
      sugar = 2;
      score = 88;
      alternatives = ["Include a cup of steamed spinach or broccoli to optimize fiber density"];
      missingNutrients = ["Calcium", "Vitamin D"];
    }

    return {
      calories,
      protein,
      carbs,
      fat,
      sugar,
      score,
      alternatives,
      missingNutrients,
      waterGoalMl: score > 75 ? 2000 : 2500
    };
  },

  // 4. Finance AI Analyzer
  getFinanceAnalysis: async (userData: any, apiKey?: string): Promise<FinanceAnalysis> => {
    if (apiKey) {
      const systemPrompt = `You are an elite financial planner. Analyze the user's financial profile.
      Respond ONLY with a valid JSON matching this schema:
      {
        "healthScore": 82,
        "spendingHabits": "Overview of spending habits",
        "savingsRate": 35,
        "budgetSuggestions": ["Suggestion A", "Suggestion B"],
        "savingsRecommendations": ["Recommendation A", "Recommendation B"],
        "forecast3Months": 45000
      }`;

      try {
        const responseText = await aiService.callAi(systemPrompt, `User financial logs: ${JSON.stringify(userData)}`, apiKey);
        return JSON.parse(responseText);
      } catch (e) {
        // fall back
      }
    }

    // Offline sandbox engine
    return {
      healthScore: 78,
      spendingHabits: "Discretionary expenses accounts for 28% of income pool. Subscriptions and premium coffee/dinners represent potential friction vectors. Core savings rate remains stable but could be optimized by 5% to boost emergency reserve capitalization.",
      savingsRate: 32,
      budgetSuggestions: [
        "Establish an envelope budget constraint of ₹5,000 for weekend dining",
        "Perform a subscription audit; cancel services inactive for >30 days"
      ],
      savingsRecommendations: [
        "Automate transfer of ₹15,000 to high-yield investment reserves immediately after monthly credit",
        "Redirect 10% of discretionary reserves into index mutual funds to compound capital"
      ],
      forecast3Months: 65000
    };
  },

  // 5. AI Life Coach: Insights & Burnout
  getLifeCoachBrief: async (userData: any, apiKey?: string): Promise<CoachInsights> => {
    if (apiKey) {
      const systemPrompt = `You are a hyper-analytical digital twin life coach. Synthesize user logs (wellness, study, workouts) to diagnose health, productivity and burnout trends.
      Respond ONLY with a valid JSON matching this schema:
      {
        "dailyBrief": "Brief motivating 2 sentence analysis",
        "burnoutRisk": 3.5,
        "burnoutReason": "Reason if high risk, else normal status",
        "opportunities": ["Opportunity 1", "Opportunity 2"],
        "weeklySummary": "Weekly summary notes"
      }`;

      try {
        const responseText = await aiService.callAi(systemPrompt, `User profile: ${JSON.stringify(userData)}`, apiKey);
        return JSON.parse(responseText);
      } catch (e) {
        // fall back
      }
    }

    // Fallback Coach Insights
    return {
      dailyBrief: "Systems operational. Your algorithm study streaks remain at 90%+ efficiency. However, physical activity logs show low recovery points.",
      burnoutRisk: 5.5,
      burnoutReason: "Late-night screen logs (active past 11:30 PM) combined with light sleep durations (<6.5h) over the last 3 days raise recovery limits.",
      opportunities: [
        "Deploy a 20-minute stretching and breathing recovery block before bed",
        "Align LeetCode study blocks with early morning slots when cognitive reserves peak"
      ],
      weeklySummary: "Overall positive progression. Completed 4 out of 5 daily habits consistently. Finance metrics stable. Sleep consistency remains the primary optimization blocker."
    };
  },

  // 6. Future Simulator: Projections
  getProjections: async (userData: any, years: number, apiKey?: string): Promise<SimulatorProjections> => {
    if (apiKey) {
      const systemPrompt = `You are a dynamic predictive simulation engine. Project user metrics based on their current habits, skills, goals and age.
      Respond ONLY with a valid JSON matching this schema:
      {
        "skillsGrowth": { "Skill A": 8.5, "Skill B": 7.0 },
        "healthScore": 88,
        "savingsValue": 150000,
        "completionProbability": 82,
        "report": "Projections explanation paragraph"
      }`;

      try {
        const responseText = await aiService.callOpenAi(systemPrompt, `Projections for user over ${years} years. User logs: ${JSON.stringify(userData)}`, apiKey);
        return JSON.parse(responseText);
      } catch (e) {
        // fall back
      }
    }

    // Local projections
    const skillsGrowth: { [key: string]: number } = {};
    if (userData.skills && Array.isArray(userData.skills)) {
      userData.skills.forEach((s: any) => {
        skillsGrowth[s.label] = Math.min(10, s.level + (years * 1.5));
      });
    } else {
      skillsGrowth['React / Next.js Development'] = Math.min(10, 6 + (years * 1.5));
      skillsGrowth['Algorithms & Data Structures'] = Math.min(10, 7 + (years * 1.2));
    }

    const currentSavings = 45000;
    const monthlyRate = 12000;
    const futureSavings = currentSavings + (monthlyRate * 12 * years) * (1 + (years * 0.08)); // compound rate approximation

    return {
      skillsGrowth,
      healthScore: Math.min(100, Math.round(75 + (years * 2.5) - (years > 5 ? (years - 5) * 1.5 : 0))),
      savingsValue: Math.round(futureSavings),
      completionProbability: Math.min(98, Math.round(70 + (years * 8))),
      report: `Simulation matrix reveals positive velocity parameters. Continuing dynamic study structures triggers level 9+ polymath capabilities in ${years} year(s). Cash compounding forecasts ₹${Math.round(futureSavings).toLocaleString()} in reserves. Sleep and cardiovascular routines remain vital to safeguard systemic health indices.`
    };
  },

  // 6. Student Study Mode: AI-generated Study Guide
  generateStudyGuide: async (subjectName: string, configOrKey?: string | { provider?: 'openai' | 'gemini'; key?: string }): Promise<{
    summary: string;
    keyConcepts: string[];
    studyTips: string[];
  }> => {
    const cleanSubject = subjectName.trim();
    let hasKey = false;
    if (typeof configOrKey === 'string' && configOrKey.trim()) {
      hasKey = true;
    } else if (typeof configOrKey === 'object' && configOrKey?.key) {
      hasKey = true;
    } else {
      hasKey = Boolean(dbService.getActiveAiConfig().key);
    }

    if (hasKey) {
      const systemPrompt = `You are a world-class academic tutor and curriculum strategist. Generate a high-yield study guide for the subject or topic: "${cleanSubject}".
      Respond ONLY with a valid JSON object matching this schema:
      {
        "summary": "2-3 sentence overview of ${cleanSubject} and why mastering it is critical",
        "keyConcepts": ["3-5 core principles, formulas, mechanisms, or rules specific to ${cleanSubject}"],
        "studyTips": ["3-4 high-yield revision methods, mnemonics, or exam strategies specific to ${cleanSubject}"]
      }`;
      try {
        const responseText = await aiService.callAi(systemPrompt, `Generate study guide for: ${cleanSubject}`, configOrKey);
        return JSON.parse(responseText);
      } catch (e) {
        console.warn("AI study guide generation failed, falling back to local synthesis", e);
      }
    }

    // High fidelity topic-tailored fallback
    return {
      summary: `Comprehensive academic study blueprint for ${cleanSubject}. Focus on consolidating fundamental definitions, identifying core theorem/mechanism interactions, and testing application recall for exam mastery.`,
      keyConcepts: [
        `Foundational principles, core axioms, and terminology of ${cleanSubject}`,
        `Primary functional mechanisms, equations, or structural laws`,
        `Comparative analysis, derivations, and common problem models`,
        `High-frequency exam topics and critical misconceptions in ${cleanSubject}`
      ],
      studyTips: [
        `Draw a 1-page visual concept map or flow diagram mapping ${cleanSubject} concepts`,
        `Use the Feynman Technique: explain each core section out loud without checking notes`,
        `Solve 3 to 5 timed practice problems or past exam questions under test conditions`,
        `Schedule spaced repetition intervals (1 day, 3 days, 1 week) to cement long-term memory`
      ]
    };
  },

  // 7. Student Study Mode: AI-generated Subject Quiz (Unlimited & Custom)
  generateSubjectQuiz: async (subjectName: string, count: number = 5, configOrKey?: string | { provider?: 'openai' | 'gemini'; key?: string }): Promise<QuizQuestion[]> => {
    const cleanSubject = subjectName.trim();
    let keyToCheck = '';
    if (typeof configOrKey === 'string' && configOrKey.trim()) {
      keyToCheck = configOrKey.trim();
    } else if (typeof configOrKey === 'object' && configOrKey?.key) {
      keyToCheck = configOrKey.key;
    } else {
      keyToCheck = dbService.getActiveAiConfig().key;
    }

    if (!keyToCheck) {
      throw new Error('NO_API_KEY');
    }

    const systemPrompt = `You are an academic test designer. Generate exactly ${count} multiple-choice questions (MCQs) testing understanding of the subject "${cleanSubject}".
    All 4 options must be distinct and plausible.
    Respond ONLY with a valid JSON array of objects fitting this schema:
    [
      {
        "id": "q1",
        "type": "mcq",
        "question": "Question specifically about ${cleanSubject}?",
        "options": ["Option A", "Option B", "Option C", "Option D"],
        "correctAnswer": "Exact string matching one of the options",
        "explanation": "Clear explanation of why this answer is correct"
      }
    ]`;

    try {
      const responseText = await aiService.callAi(systemPrompt, `Subject: ${cleanSubject}, Count: ${count}`, configOrKey);
      const parsed = JSON.parse(responseText);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((q: any, idx: number) => ({
          id: q.id || `q_${idx + 1}`,
          type: 'mcq' as const,
          question: q.question,
          options: q.options || [],
          correctAnswer: q.correctAnswer,
          explanation: q.explanation
        }));
      }
      throw new Error('INVALID_QUIZ_FORMAT');
    } catch (e) {
      if (e instanceof Error && (e.message.startsWith('RATE_LIMIT') || e.message.startsWith('AUTH_ERROR') || e.message === 'NO_API_KEY')) {
        throw e;
      }
      console.error("AI quiz generation error:", e);
      throw e;
    }
  }
};
