# QnA Dataset Format

This folder stores the Socratiq QnA knowledge base used by the hybrid chat resolver.

## File
- qna.json

## Entry format
Each entry is a JSON object with:
- id: unique string
- mode: "dsa" | "aptitude"
- topic: topic name (e.g., Binary Search)
- question: canonical question
- answer: canonical answer
- keywords: array of keywords for matching
- aliases: alternative phrasings
- difficulty: "easy" | "medium" | "hard"
- type: label such as definition, formula, code, example, etc.
- followUpQuestion: short Socratiq follow-up (optional)

## Editing
You can add new entries at the end of the array. Keep the file valid JSON.
