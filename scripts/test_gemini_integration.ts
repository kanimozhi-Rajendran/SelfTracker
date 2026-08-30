import { dbService } from '../src/db/dbService';
import { aiService } from '../src/services/aiService';

// Ensure mock localStorage exists in Node environment
if (typeof globalThis.localStorage === 'undefined') {
  let store: Record<string, string> = {};
  (globalThis as any).localStorage = {
    getItem: (k: string) => store[k] ?? null,
    setItem: (k: string, v: string) => { store[k] = v; },
    removeItem: (k: string) => { delete store[k]; },
    clear: () => { store = {}; }
  };
}

async function runTests() {
  console.log("=== RUNNING GEMINI AI INTEGRATION TESTS ===\n");

  // 1. Setup mock user account
  const testEmail = 'student.gemini@test.com';
  await dbService.signUp(testEmail, 'Gemini Student', 'password123');
  await dbService.login(testEmail, 'password123');

  // Verify default AI provider
  console.log("1. Testing AI Provider Defaults & Storage...");
  const defaultProvider = dbService.getAiProvider();
  console.log(`- Default AI provider: ${defaultProvider} (Expected: gemini)`);
  if (defaultProvider !== 'gemini') throw new Error("Default provider should be gemini");

  // Set Gemini Key
  dbService.setGeminiKey('AIzaSy_FAKE_TEST_KEY_12345');
  const retrievedGeminiKey = dbService.getGeminiKey();
  console.log(`- Saved & retrieved Gemini key: ${retrievedGeminiKey}`);
  if (retrievedGeminiKey !== 'AIzaSy_FAKE_TEST_KEY_12345') throw new Error("Gemini key storage mismatch");

  // Verify getActiveAiConfig
  const activeConfig1 = dbService.getActiveAiConfig();
  console.log(`- Active AI config: provider=${activeConfig1.provider}, key=${activeConfig1.key}`);
  if (activeConfig1.provider !== 'gemini' || activeConfig1.key !== 'AIzaSy_FAKE_TEST_KEY_12345') {
    throw new Error("Active AI config mismatch for Gemini");
  }

  // Switch to OpenAI
  console.log("\n2. Testing OpenAI Provider Switching & Coexistence...");
  dbService.setOpenAiKey('sk-TEST-OPENAI-KEY-67890');
  dbService.setAiProvider('openai');
  const activeConfig2 = dbService.getActiveAiConfig();
  console.log(`- Switched to OpenAI: provider=${activeConfig2.provider}, key=${activeConfig2.key}`);
  if (activeConfig2.provider !== 'openai' || activeConfig2.key !== 'sk-TEST-OPENAI-KEY-67890') {
    throw new Error("Active AI config mismatch for OpenAI");
  }

  // Switch back to Gemini
  dbService.setAiProvider('gemini');
  const activeConfig3 = dbService.getActiveAiConfig();
  console.log(`- Switched back to Gemini: provider=${activeConfig3.provider}, key=${activeConfig3.key}`);
  if (activeConfig3.provider !== 'gemini' || activeConfig3.key !== 'AIzaSy_FAKE_TEST_KEY_12345') {
    throw new Error("Failed switching back to Gemini");
  }

  // Verify OpenAI key is preserved
  const preservedOpenAiKey = dbService.getOpenAiKey();
  console.log(`- Preserved OpenAI key while Gemini active: ${preservedOpenAiKey}`);
  if (preservedOpenAiKey !== 'sk-TEST-OPENAI-KEY-67890') {
    throw new Error("OpenAI key was lost when switching providers");
  }

  // 3. Testing stripMarkdownJson utility
  console.log("\n3. Testing stripMarkdownJson Helper...");
  const rawWithFences = '```json\n{\n  "test": "value"\n}\n```';
  const stripped = aiService.stripMarkdownJson(rawWithFences);
  console.log(`- Stripped: ${stripped}`);
  const parsed = JSON.parse(stripped);
  if (parsed.test !== 'value') throw new Error("Markdown stripping failed");

  // 4. Testing Gemini Call with Mock Fetch for Request/Response shape validation
  console.log("\n4. Testing Gemini Endpoint & Request Payload Shape...");
  const originalFetch = globalThis.fetch;
  let capturedUrl = '';
  let capturedMethod = '';
  let capturedBody: any = null;

  (globalThis as any).fetch = async (url: string, init: any) => {
    capturedUrl = url;
    capturedMethod = init?.method;
    capturedBody = JSON.parse(init?.body || '{}');

    // Return mock successful Gemini 2.5 Flash response
    return {
      ok: true,
      status: 200,
      json: async () => ({
        candidates: [
          {
            content: {
              parts: [
                {
                  text: JSON.stringify({
                    summary: "Chemistry is the scientific study of the properties and behavior of matter.",
                    keyConcepts: ["Atomic Structure & Electron Configuration", "Chemical Bonding & Electronegativity", "Thermodynamics & Equilibrium"],
                    studyTips: ["Practice balancing redox equations daily", "Use periodic table trend mnemonics"]
                  })
                }
              ]
            }
          }
        ]
      })
    };
  };

  const chemistryGuide = await aiService.generateStudyGuide("Organic Chemistry", {
    provider: 'gemini',
    key: 'AIzaSy_TEST_VALID_MOCK'
  });

  console.log(`- Endpoint URL called: ${capturedUrl}`);
  if (!capturedUrl.includes('generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=')) {
    throw new Error(`Endpoint URL mismatch: ${capturedUrl}`);
  }
  console.log(`- Request Method: ${capturedMethod}`);
  if (capturedMethod !== 'POST') throw new Error("Expected POST method");
  console.log(`- Temperature Configured: ${capturedBody?.generationConfig?.temperature}`);
  if (capturedBody?.generationConfig?.temperature !== 0.7) throw new Error("GenerationConfig temperature mismatch");

  console.log(`- Generated Study Guide Summary: "${chemistryGuide.summary.substring(0, 50)}..."`);
  console.log(`- Generated Key Concepts Count: ${chemistryGuide.keyConcepts.length}`);
  if (chemistryGuide.keyConcepts.length === 0) throw new Error("Expected key concepts in study guide");

  // 5. Testing Subject Quiz generation via Gemini
  console.log("\n5. Testing Subject Quiz Generation via Gemini 2.5 Flash...");
  (globalThis as any).fetch = async (url: string, init: any) => {
    return {
      ok: true,
      status: 200,
      json: async () => ({
        candidates: [
          {
            content: {
              parts: [
                {
                  text: JSON.stringify([
                    {
                      id: "q1",
                      type: "mcq",
                      question: "Which functional group is characterized by a carbonyl group bonded to a hydroxyl group?",
                      options: ["Carboxylic Acid", "Ester", "Ketone", "Aldehyde"],
                      correctAnswer: "Carboxylic Acid",
                      explanation: "A carboxylic acid consists of a carbonyl group (-C=O) attached directly to a hydroxyl group (-OH)."
                    },
                    {
                      id: "q2",
                      type: "mcq",
                      question: "What is the hybridization of carbon atoms in benzene (C6H6)?",
                      options: ["sp2", "sp3", "sp", "dsp2"],
                      correctAnswer: "sp2",
                      explanation: "Each carbon in benzene forms three sigma bonds in a planar geometry, resulting in sp2 hybridization."
                    }
                  ])
                }
              ]
            }
          }
        ]
      })
    };
  };

  const quizQuestions = await aiService.generateSubjectQuiz("Organic Chemistry", 2, {
    provider: 'gemini',
    key: 'AIzaSy_TEST_VALID_MOCK'
  });

  console.log(`- Quiz Questions Received: ${quizQuestions.length}`);
  console.log(`- Sample Question 1: "${quizQuestions[0].question}"`);
  console.log(`  Options: ${JSON.stringify(quizQuestions[0].options)}`);
  console.log(`  Correct: ${quizQuestions[0].correctAnswer}`);
  console.log(`  Explanation: ${quizQuestions[0].explanation}`);

  if (quizQuestions.length !== 2) throw new Error("Expected exactly 2 questions");
  if (quizQuestions[0].correctAnswer !== "Carboxylic Acid") throw new Error("Correct answer mismatch");

  // 6. Testing Rate Limit Error (HTTP 429)
  console.log("\n6. Testing HTTP 429 Rate Limit Handling...");
  (globalThis as any).fetch = async () => ({
    ok: false,
    status: 429,
    statusText: 'Too Many Requests'
  });

  let caughtRateLimit = false;
  try {
    await aiService.callGemini("System prompt", "User prompt", "AIzaSy_RATE_LIMIT_KEY");
  } catch (err: any) {
    if (err.message.includes('RATE_LIMIT') && err.message.includes('Gemini free-tier rate limit reached')) {
      caughtRateLimit = true;
      console.log(`- Correctly caught rate limit error: "${err.message}"`);
    } else {
      throw new Error(`Unexpected error message for 429: ${err.message}`);
    }
  }
  if (!caughtRateLimit) throw new Error("Failed to catch HTTP 429 rate limit error");

  // 7. Testing Invalid Key Error (HTTP 400 / 403)
  console.log("\n7. Testing HTTP 400/403 Invalid Key Handling...");
  (globalThis as any).fetch = async () => ({
    ok: false,
    status: 400,
    statusText: 'API_KEY_INVALID'
  });

  let caughtAuthError = false;
  try {
    await aiService.callGemini("System prompt", "User prompt", "INVALID_KEY");
  } catch (err: any) {
    if (err.message.includes('AUTH_ERROR') && err.message.includes('Invalid Gemini API key')) {
      caughtAuthError = true;
      console.log(`- Correctly caught auth error: "${err.message}"`);
    } else {
      throw new Error(`Unexpected error message for invalid key: ${err.message}`);
    }
  }
  if (!caughtAuthError) throw new Error("Failed to catch invalid key error");

  // Restore fetch
  globalThis.fetch = originalFetch;

  console.log("\n✅ ALL GEMINI INTEGRATION TESTS PASSED PERFECTLY!");
}

runTests().catch(err => {
  console.error("❌ Test failed:", err);
  process.exit(1);
});
