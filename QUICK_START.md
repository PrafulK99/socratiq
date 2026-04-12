# Socratiq Dialogue Engine - Quick Start Guide

## 🚀 Get Started in 2 Minutes

### Step 1: Start the Backend
```bash
cd backend
npm run dev
```

Server starts at `http://localhost:5000`

### Step 2: Test Basic Flow

Use **curl**, **Postman**, or **any HTTP client**.

#### Message 1: Initialize (Prerequisite Stage)
```bash
curl -X POST http://localhost:5000/api/chat \
  -H "Content-Type: application/json" \
  -H "Cookie: auth_token=demo_token" \
  -d '{
    "sessionId": "demo-session-001",
    "message": "I want to learn binary search",
    "topic": "binary-search"
  }'
```

**Expected Response:**
```json
{
  "reply": "Do you know what a sorted array is? Why might that be important for searching?",
  "hintLevel": 0,
  "nextDifficulty": "easy",
  "responseSource": "session_stage",
  "session": {
    "sessionId": "demo-session-001",
    "topic": "binary-search",
    "stage": "prerequisite",
    "progress": 0
  }
}
```

---

#### Message 2: Show Understanding (Trigger Transition)
```bash
curl -X POST http://localhost:5000/api/chat \
  -H "Content-Type: application/json" \
  -H "Cookie: auth_token=demo_token" \
  -d '{
    "sessionId": "demo-session-001",
    "message": "A sorted array means elements are in ascending order"
  }'
```

**Expected Response:** (Stage advances to "intuition", progress becomes 20)
```json
{
  "reply": "Good! Now imagine you have a phone book with names in alphabetical order. How would you find a specific person — would you check every page one by one?",
  "hintLevel": 0,
  "nextDifficulty": "easy",
  "responseSource": "session_stage",
  "session": {
    "sessionId": "demo-session-001",
    "topic": "binary-search",
    "stage": "intuition",
    "progress": 20
  }
}
```

---

#### Message 3: Continue Learning
```bash
curl -X POST http://localhost:5000/api/chat \
  -H "Content-Type: application/json" \
  -H "Cookie: auth_token=demo_token" \
  -d '{
    "sessionId": "demo-session-001",
    "message": "I would not check every page. I would go to the middle and then divide the search space"
  }'
```

**Expected Response:** (triggers keywords "middle" and "divide" - multiple keywords!)
```json
{
  "reply": "Right! So a smarter approach exists. Can you think of a way to eliminate half the search space with just one comparison?",
  "hintLevel": 0,
  "nextDifficulty": "easy",
  "responseSource": "session_stage",
  "session": {
    "sessionId": "demo-session-001",
    "topic": "binary-search",
    "stage": "problem",
    "progress": 40
  }
}
```

---

#### Message 4: Continue to Concept
```bash
curl -X POST http://localhost:5000/api/chat \
  -H "Content-Type: application/json" \
  -H "Cookie: auth_token=demo_token" \
  -d '{
    "sessionId": "demo-session-001",
    "message": "I compare the middle element with my target"
  }'
```

**Expected Response:** (Stage: concept, progress: 60)
```json
{
  "reply": "Excellent insight! We split the array in half and eliminate one half. Can you explain what happens when we find the middle element?",
  "hintLevel": 0,
  "nextDifficulty": "easy",
  "responseSource": "session_stage",
  "session": {
    "sessionId": "demo-session-001",
    "topic": "binary-search",
    "stage": "concept",
    "progress": 60
  }
}
```

---

#### Message 5: Continue to Reinforcement
```bash
curl -X POST http://localhost:5000/api/chat \
  -H "Content-Type: application/json" \
  -H "Cookie: auth_token=demo_token" \
  -d '{
    "sessionId": "demo-session-001",
    "message": "If the middle is smaller than the target, I search the right side"
  }'
```

**Expected Response:** (Stage: reinforcement, progress: 80)
```json
{
  "reply": "Great! Now, if the middle element is smaller than our target, which half do we search next — left or right? Why?",
  "hintLevel": 0,
  "nextDifficulty": "easy",
  "responseSource": "session_stage",
  "session": {
    "sessionId": "demo-session-001",
    "topic": "binary-search",
    "stage": "reinforcement",
    "progress": 80
  }
}
```

---

#### Message 6: Assessment Stage
```bash
curl -X POST http://localhost:5000/api/chat \
  -H "Content-Type: application/json" \
  -H "Cookie: auth_token=demo_token" \
  -d '{
    "sessionId": "demo-session-001",
    "message": "Because the target must be larger than the middle, so it has to be on the right side"
  }'
```

**Expected Response:** (Stage: assessment, progress: 100)
```json
{
  "reply": "Perfect! Let's verify your understanding. If we're searching for 7 in the array [1, 3, 5, 7, 9, 11], what would be our first middle value check?",
  "hintLevel": 0,
  "nextDifficulty": "easy",
  "responseSource": "session_stage",
  "session": {
    "sessionId": "demo-session-001",
    "topic": "binary-search",
    "stage": "assessment",
    "progress": 100
  }
}
```

---

## 🧪 Full Demo Conversation

### Copy-Paste All at Once (for easy testing)

```bash
# Run this entire block in your terminal

BASE_URL="http://localhost:5000"
SESSION="demo-session-$(date +%s)"
AUTH_HEADER="Cookie: auth_token=demo_token"

echo "=== Message 1: Start ==="
curl -s -X POST $BASE_URL/api/chat \
  -H "Content-Type: application/json" \
  -H "$AUTH_HEADER" \
  -d '{"sessionId":"'$SESSION'","message":"I want to learn binary search","topic":"binary-search"}' | jq '.session.stage, .reply'

echo -e "\n=== Message 2: Understand prerequisites ==="
curl -s -X POST $BASE_URL/api/chat \
  -H "Content-Type: application/json" \
  -H "$AUTH_HEADER" \
  -d '{"sessionId":"'$SESSION'","message":"A sorted array means elements are in ascending order"}' | jq '.session.stage, .reply'

echo -e "\n=== Message 3: Intuition about dividing ==="
curl -s -X POST $BASE_URL/api/chat \
  -H "Content-Type: application/json" \
  -H "$AUTH_HEADER" \
  -d '{"sessionId":"'$SESSION'","message":"I would go to the middle and divide the search space"}' | jq '.session.stage, .reply'

echo -e "\n=== Message 4: Concept - compare middle ==="
curl -s -X POST $BASE_URL/api/chat \
  -H "Content-Type: application/json" \
  -H "$AUTH_HEADER" \
  -d '{"sessionId":"'$SESSION'","message":"I compare the middle element with my target"}' | jq '.session.stage, .reply'

echo -e "\n=== Message 5: Reinforcement - directional ==="
curl -s -X POST $BASE_URL/api/chat \
  -H "Content-Type: application/json" \
  -H "$AUTH_HEADER" \
  -d '{"sessionId":"'$SESSION'","message":"If middle is smaller, search right side"}' | jq '.session.stage, .reply'

echo -e "\n=== Message 6: Assessment ==="
curl -s -X POST $BASE_URL/api/chat \
  -H "Content-Type: application/json" \
  -H "$AUTH_HEADER" \
  -d '{"sessionId":"'$SESSION'","message":"Because target must be larger, it is on right side"}' | jq '.session.stage, .reply'

echo -e "\n✅ Done! Full conversation completed all 6 stages."
```

---

## 📊 Watch Stage Progression

**Same session ID = same student journey**

Notice how the `stage` field changes:
1. prerequisite (progress: 0)
2. intuition (progress: 20)
3. problem (progress: 40)
4. concept (progress: 60)
5. reinforcement (progress: 80)
6. assessment (progress: 100)

Each stage only advances when student demonstrates understanding!

---

## 🎨 Response Fields Explained

Every response includes:

```json
{
  "reply": "String",              // Tutor's response
  "hintLevel": 0-3,               // How much confusion detected
  "nextDifficulty": "easy/medium/hard",  // For problem difficulty
  "responseSource": "session_stage/gemini/database_file/fallback",
  "session": {
    "sessionId": "String",
    "topic": "String",
    "stage": "SessionStage enum", // ← Key field! Shows current stage
    "progress": 0-100             // ← Shows learning progress
  }
}
```

### Key Observations

- **`responseSource: "session_stage"`** = Automatic stage prompt (no AI call)
- **`responseSource: "gemini"`** = AI responded (stage-aware)
- **`stage` field** = Current learning stage
- **`progress` field** = 0-100 progress indicator

---

## 🧩 Customization Examples

### Trigger Transition Early

If you want to test later stages without answering all prerequisite questions, send messages with the trigger keywords:

```bash
# Jump to "problem" stage
curl -X POST http://localhost:5000/api/chat \
  -H "Content-Type: application/json" \
  -H "Cookie: auth_token=demo_token" \
  -d '{
    "sessionId": "custom-session",
    "message": "We need to find a way to eliminate half the search space"
  }'
# Keywords "eliminate" + "half" trigger problem stage transition
```

### Test No-Transition Cases

```bash
# Say something that doesn't trigger advancement
curl -X POST http://localhost:5000/api/chat \
  -H "Content-Type: application/json" \
  -H "Cookie: auth_token=demo_token" \
  -d '{
    "sessionId": "custom-session2",
    "message": "I am confused about this concept"
  }'
# No keywords detected → stage stays same
# System calls Gemini for gentle re-explanation
```

---

## 🔍 Debug: Check Session State

The session state is in-memory and tracked by `sessionId`. To verify:

1. Use same `sessionId` across messages → same student journey
2. Use different `sessionId` → fresh session starting at "prerequisite"
3. Watch `stage` and `progress` fields change
4. Observe `responseSource` to see if automatic or AI-generated

---

## 📝 Common Test Scenarios

### Scenario 1: Full Happy Path
Student answers everything correctly and progresses through all stages ✅ (see Full Demo above)

### Scenario 2: Stuck at Stage
```bash
# User struggles at "intuition" stage
Message: "I'm not sure what efficient means"

# System responds with:
- stage: "intuition" (no advancement)
- responseSource: "gemini" (AI helps)
- hintLevel: 1 (detected "not sure")
```

### Scenario 3: Skip Stages
```bash
# User jumps ahead with keywords from later stage
Message: "What about the left and right pointers?"

# Keywords "left" and "right" detected at "intuition" stage
# but those belong to "concept" stage
# System: no advancement (keywords don't match current stage rules)
```

### Scenario 4: Rambling Answer
```bash
# User gives long answer with mixed keywords
Message: "So we order the data, then split it in half, 
          check the middle element, and decide left or right..."

# Keywords from multiple stages detected
# System: transitions only once (first matching rule)
# Result: likely concept → reinforcement
```

---

## ✨ What Makes It Special

1. **One Question at a Time** ← Prevents info overload
2. **Stage Gates** ← Must prove understanding to advance
3. **Progress Tracking** ← Clear indication of learning
4. **Automatic Progression** ← No manual "next" button needed
5. **Keyword-Based** ← Fast, deterministic, no ML needed

---

## 🚨 Troubleshooting

### "Session not found" error?
- Make sure `sessionId` is provided
- Use same `sessionId` for continued conversation

### Stage not advancing?
- Check keywords in your message against `TRANSITION_RULES` in `services/session.service.ts`
- Keywords are checked as **substrings** (case-insensitive)
- Example: "The array is sorted" contains "sorted" ✓

### Response too short/long?
- Stage prompts are fixed (in `STAGE_PROMPTS`)
- Gemini responses limited by `buildSocratiqPrompt()` instruction
- Edit prompts in `services/session.service.ts` to adjust

### Wrong stage?
- Check that you're using correct `sessionId`
- Each different `sessionId` = different student journey
- Session state resets on server restart

---

## 🎓 Learning Outcomes by Stage

| Stage | Target | Keywords |
|-------|--------|----------|
| prerequisite | Know sorted arrays matter | "sorted", "order" |
| intuition | Realize linear search is slow | "half", "skip", "efficient" |
| problem | Identify divide strategy | "middle", "compare", "eliminate" |
| concept | Learn the algorithm | "left", "right", "direction" |
| reinforcement | Practice pointer logic | "smaller", "larger", "condition" |
| assessment | Demonstrate mastery | "array", "example", "walk", "trace" |

---

## 📚 Next Steps

1. ✅ Run the demo above
2. ✅ Observe stage progression
3. ✅ Tweak keywords/prompts as needed
4. ✅ Test with real students
5. ✅ Collect feedback and iterate

---

**Happy learning! 🎓**
