import express from "express";
import { generateResponse } from "../services/gemini.service";

const router = express.Router();

router.post("/", async (req, res) => {
  const { message } = req.body;

  const prompt = `
  You are an AI tutor.
  Never give direct answers.
  Guide with questions.

  User: ${message}
  `;

  const response = await generateResponse(prompt);

  res.json({ reply: response });
});

export default router;