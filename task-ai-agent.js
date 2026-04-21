import OpenAI from "openai";
import dotenv from "dotenv";

dotenv.config();

// ✅ OpenRouter client setup
const client = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.openRouter_api_key, // ⚠️ make sure env name is correct
  defaultHeaders: {
    "HTTP-Referer": "http://localhost:3000", // change in production
    "X-OpenRouter-Title": "Agent Test App",
  },
});



const analyzeGoal = async ({ userMessage }) => {
  try {
    // ✅ validation
    if (!userMessage) {
      throw new Error("userMessage is required");
    }

    const completion = await client.chat.completions.create({
      model: "nvidia/nemotron-3-super-120b-a12b:free",

      messages: [
        {
          role: "system",
          content: `
You are a professional AI assistant.

Rules:
- NEVER show internal thinking
- ALWAYS complete the full answer
- Do not stop in the middle
- Provide structured and user-friendly output

          `,
        },
        {
          role: "user",
          content: userMessage,
        },
      ],

      temperature: 0.7,
      max_tokens: 3000,
    });

    const response = completion.choices?.[0]?.message?.content?.trim() || "";

    return {
      success: true,
      data: response.replace(/Okay,.*?\n/, ""),
    };
  } catch (error) {
    console.error("AnalyzeGoal Error:", error?.message);

    return {
      success: false,
      error: error?.message || "Unknown error",
    };
  }
};

// ✅ test runner
const runTest = async () => {
  const result = await analyzeGoal({
    userMessage: "Give me Proper plan for , How to learn Python , in 7 days?",
  });

  console.log("AI Result:", result);
};

// ✅ execute
runTest();