# Socratiq Dialogue Engine for Binary Search - Implementation Guide

## 📋 Overview

The Socratiq Dialogue Engine guides students through learning Binary Search using structured, staged questioning. Instead of dumping the full algorithm at once, it gradually builds understanding through guided exploration.

**Learning Flow:**
```
prerequisite → intuition → problem → concept → reinforcement → assessment
```

## 🏗️ Architecture

### Modified Files

#### 1. **types/chat.types.ts**
Updated SessionStage type:
```typescript
export type SessionStage = "prerequisite" | "intuition" | "problem" | "concept" | "reinforcement" | "assessment";
```

#### 2. **services/session.service.ts**
- **STAGE_PROMPTS:** Binary Search-specific guiding questions per stage
- **TRANSITION_RULES:** Keyword detection for understanding (no ML)
- **Default Stage:** Changed from "start" → "prerequisite"

**Keyword Transitions:**
```
prerequisite → intuition : keywords like "sorted", "order", "sequence"
intuition → problem : keywords like "half", "skip", "efficient"
problem → concept : keywords like "middle", "compare"
concept → reinforcement : keywords like "left", "right", "direction"
reinforcement → assessment : keywords like "smaller", "larger", "condition"
assessment → stays : end stage
```

#### 3. **services/gemini.service.ts**
Updated STAGE_CONTEXT with Binary Search-specific guidance for Gemini at each stage.

### New File

#### 4. **services/Socratiq.service.ts** ⭐
Core Socratiq dialogue orchestration:

**Key Functions:**

1. **`buildSocratiqPrompt(stage, userMessage, history)`**
   - Generates stage-specific prompts for Gemini
   - Ensures ONE question at a time, 2-3 lines max
   - Prevents answer dumping

2. **`detectUnderstanding(stage, message)`**
   - Keyword-based understanding detection
   - Simple, deterministic (no ML)

3. **`getStagePrimer(stage)`**
   - One-liner to introduce a stage

4. **`evaluateProgress(stage, message)`**
   - Determines if student is ready to advance
   - Returns: shouldAdvance, nextStage, feedback

5. **`explainCoreAlgorithm()`**
   - Mini-explanation given when transitioning to concept stage

## 🎯 Stage Breakdown

### Stage 1: Prerequisite
**Prompt:** "Do you know what a sorted array is? Why might that be important for searching?"

**Goal:** Establish foundational knowledge
- Sorted = prerequisite for binary search
- Student must articulate "why" sorting matters

**Advance Keywords:** sorted, order, ordered, ascending, sequence
**Next Stage:** intuition

---

### Stage 2: Intuition
**Prompt:** "Imagine you have a phone book. Would you check every single page?"

**Goal:** Build intuition for efficient search
- Linear search is slow
- Smarter approach exists (halving)

**Advance Keywords:** half, halve, skip, smart, faster, efficient, divide
**Next Stage:** problem

---

### Stage 3: Problem
**Prompt:** "Can we eliminate half the search space with just one comparison? How?"

**Goal:** Identify the core insight (dividing)
- Using ONE comparison to eliminate large portion
- Middle element as comparison point

**Advance Keywords:** middle, compare, division, half, eliminate
**Next Stage:** concept

---

### Stage 4: Concept
**Format:** Explanation + ONE question

**Content:**
```
"Excellent insight! Here's the pattern:
1. Pick the middle element
2. Compare with target
3. Eliminate the half where it can't be

For example: searching [1,3,5,7,9] for 7
- Middle is 5
- 7 > 5, so search right
- Continue with [7,9]

Now, how do you decide LEFT vs RIGHT?"
```

**Goal:** Deliver core algorithm simply
- Concrete example
- Clear explanation
- One follow-up question

**Advance Keywords:** left, right, side, smaller, larger, direction
**Next Stage:** reinforcement

---

### Stage 5: Reinforcement
**Prompt:** "If the middle element is SMALLER than your target, which side do you search next? Why?"

**Goal:** Practice directional logic
- Pointer movement understanding
- Comparison-based decision making

**Advance Keywords:** left, right, condition, smaller, larger, direction
**Next Stage:** assessment

---

### Stage 6: Assessment
**Prompt:** "Let's test your full understanding. Find 7 in [1,3,5,7,9,11]. Walk me through step-by-step. What's the first middle value you'd check?"

**Goal:** Demonstrate end-to-end understanding
- Can apply algorithm to new examples
- Traces through full logic

**Advance Keywords:** array, example, walk, trace, step, check
**Next Stage:** (final, assessment-only prompts continue)

---

## 💡 Key Design Principles

### 1. One Question at a Time
- **Why:** Reduces cognitive load, maintains Socratiq method
- **How:** Stage prompts are singular; Gemini instructed to ask exactly 1 follow-up

### 2. No Direct Answers Early
- **Why:** Preserves learning autonomy
- **How:** Stages force progressive understanding before concept reveal

### 3. Keyword-Based Transitions
- **Why:** Deterministic, fast, simple
- **How:** User message checked against keyword lists per stage
- **Trade-off:** Less nuanced than NLP, but reliable for demo

### 4. In-Memory Sessions
- **Why:** No DB schema changes, lightweight
- **How:** `Map<sessionId, SessionState>` in memory
- **Note:** Resets on server restart (acceptable for demo)

### 5. Structured Prompts
- **Why:** Consistency across interactions
- **How:** Fixed prompt templates per stage
- **Benefit:** Reproducible, controlled demo experience

## 🔄 Integration with Chat Flow

### The Full Pipeline

```typescript
// Inside handleChat()

// 1. Get/create session with stage tracking
const session = getOrCreateSession(sessionId, topic);

// 2. First message? Return opening stage prompt
if (isFirstMessage(sessionId, history.length)) {
  reply = getStagePrompt(session.stage); // prerequisite question
  responseSource = "session_stage";
}

// 3. Evaluate user message for stage transitions
const { transitioned, stagePrompt } = evaluateAndProgress(sessionId, message);

if (transitioned && stagePrompt) {
  // User advanced! Return new stage prompt
  reply = stagePrompt;
  responseSource = "session_stage";
} else {
  // No transition. Check QnA or call Gemini with stage context
  reply = await generateTutorReply({
    message,
    topic,
    history,
    stage: session.stage, // Gemini gets stage awareness
  });
}

// 4. Save and return with stage info
return {
  reply,
  hintLevel,
  nextDifficulty,
  responseSource,
  session: { stage: session.stage, progress: session.progress },
};
```

## 📝 Example Conversation

```
User: "I want to learn binary search"
  → isFirstMessage() = true
  → returns STAGE_PROMPT["prerequisite"]

System: "Do you know what a sorted array is? Why might that be important for searching?"

User: "A sorted array is one where data is ordered, like 1,2,3,4,5"
  → keyword "ordered" detected
  → evaluateAndProgress() → transitioned: true, nextStage: intuition
  → returns STAGE_PROMPT["intuition"]

System: "Good! Now imagine a phone book with names in order. Would you check every single page?"

User: "No, I'd probably open to the middle and go left or right from there"
  → keywords "middle" and "left/right" detected (too early)
  → no transition yet
  → calls Gemini with stage=intuition
  → Gemini response with reinforcement

System: (Gemini response about halving strategy)

User: "So I'm dividing the search space in half each time"
  → keywords "dividing", "half" detected
  → evaluateAndProgress() → transitioned: true, nextStage: problem
  → returns STAGE_PROMPT["problem"]

System: "Exactly! Now describe HOW you'd decide which half to search next"

... continues through stages ...
```

## 🧪 Testing the Implementation

### Quick Verification

1. Verify types compile:
   ```bash
   npm run build
   ```

2. Test chat endpoint:
   ```bash
   POST /api/chat
   {
     "sessionId": "test-session-123",
     "message": "I want to learn binary search",
     "topic": "binary-search"
   }
   ```

   Expected response:
   ```json
   {
     "reply": "Do you know what a sorted array is? Why might that be important for searching?",
     "session": {
       "stage": "prerequisite",
       "progress": 0
     },
     "responseSource": "session_stage"
   }
   ```

3. Continue conversation to trigger transitions:
   ```bash
   POST /api/chat
   {
     "sessionId": "test-session-123",
     "message": "Yes, a sorted array means the data is in order"
   }
   ```

   Should now be in "intuition" stage.

## 📊 Response Shape

```typescript
{
  reply: string;                    // Tutor's response
  hintLevel: number;                // 0-3
  nextDifficulty: "easy" | "medium" | "hard";
  responseSource: "session_stage" | "gemini" | "database_file" | "fallback";
  session: {
    sessionId: string;
    topic: string;
    stage: SessionStage;             // Current stage
    progress: number;                // 0-100
  };
}
```

## 🚀 Future Enhancements

1. **Persistence:** Migrate session state to Supabase
2. **Multi-topic:** Extend prompts for other DSA topics (sorting, trees, etc.)
3. **Adaptive Keywords:** ML-based keyword extraction instead of hardcoded lists
4. **Progress Tracking:** Save stage transitions to analytics
5. **Custom Topics:** User-provided topics with dynamic prompt generation
6. **Assessment Scoring:** Formal evaluation at assessment stage

## ⚙️ Configuration

### Adjusting Keywords

Edit `TRANSITION_RULES` in `services/session.service.ts`:

```typescript
const TRANSITION_RULES = [
  {
    keywords: ["your", "new", "keywords"],  // Add/remove here
    fromStage: "prerequisite",
    toStage: "intuition",
    progressValue: 20,
  },
  // ...
];
```

### Adjusting Stage Prompts

Edit `STAGE_PROMPTS` in `services/session.service.ts`:

```typescript
const STAGE_PROMPTS: Record<SessionStage, string> = {
  prerequisite: "Your custom prompt here",
  // ...
};
```

### Adjusting Gemini Guidance

Edit `STAGE_CONTEXT` in `services/gemini.service.ts`:

```typescript
const STAGE_CONTEXT: Record<SessionStage, string> = {
  prerequisite: "Your custom guidance for Gemini",
  // ...
};
```

## 📚 Files Summary

| File | Change | Purpose |
|------|--------|---------|
| `types/chat.types.ts` | Updated SessionStage type | Define new stage enum |
| `services/session.service.ts` | Updated prompts, transitions, default stage | Core stage management |
| `services/gemini.service.ts` | Updated STAGE_CONTEXT | Provide stage-aware AI guidance |
| `services/Socratiq.service.ts` | ✨ New (created) | Socratiq dialogue orchestration |
| `services/chat.service.ts` | ✅ No changes needed | Already integrated |

## ✅ Verification Checklist

- [x] Types compile without errors
- [x] Session service exports all functions
- [x] Socratiq service created with all functions
- [x] Gemini service updated with new stages
- [x] Chat service already uses stage system
- [x] No breaking changes to existing APIs
- [x] No new database schema required
- [x] Implementation is simple and demo-ready
