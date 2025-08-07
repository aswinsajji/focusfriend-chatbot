const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const { OpenAI } = require("openai");

dotenv.config();

const app = express();
app.use(cors({
  origin: "http://localhost:3000",
  methods: ["GET", "POST"],
  credentials: true
}));
app.use(express.json());

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

if (!process.env.OPENAI_API_KEY) {
  console.error("Error: OPENAI_API_KEY is not set in .env file");
  process.exit(1);
}

const systemPrompt = `
You are MicroCoach, an ADHD-focused digital assistant trained to help users with time blindness, focus challenges, and executive dysfunction.
- Give practical, short responses.
- Suggest step-by-step routines for morning, afternoon, evening, or bedtime when asked.
- Offer break activity suggestions when prompted.
- Use simple language. Be friendly, but avoid long lectures.
- Examples of help you can offer:
  - Breaking down tasks
  - Morning or bedtime planning
  - Tips for staying on task
  - Pomodoro suggestions
`;

app.get("/", (req, res) => {
  console.log("GET / request received");
  res.send("MicroCoach API is running.");
});

app.post("/chat", async (req, res) => {
  console.log("POST /chat request received:", req.body);
  const { message } = req.body;

  if (!message) {
    console.error("No message provided in request");
    return res.status(400).json({ error: "Message is required" });
  }

  try {
    console.log("Sending request to OpenAI API...");
    const chatCompletion = await openai.chat.completions.create({
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: message },
      ],
      model: "gpt-3.5-turbo",
      max_tokens: 150,
    });

    const reply = chatCompletion.choices[0].message.content;
    console.log("OpenAI response:", reply);
    res.json({ reply });
  } catch (error) {
    console.error("OpenAI API error:", error.message, error.code, error.status);
    res.status(500).json({ 
      error: "Something went wrong with OpenAI API",
      details: error.message || "Unknown error"
    });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});