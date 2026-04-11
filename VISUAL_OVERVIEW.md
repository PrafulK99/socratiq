# Socratic Dialogue Engine - Visual Overview

## 📊 Complete System Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                    SOCRATIC DIALOGUE ENGINE                         │
│                    For Binary Search Learning                       │
└──────┬──────────────────────────────────────────────────────────┬──┘
       │                                                          │
       │  INPUT: Chat Message                                    │
       │  { sessionId, message, topic }                          │
       │                                                          │
       ▼                                                          │
┌─────────────────────────────────┐                              │
│  Session Initialization         │                              │
│  getOrCreateSession()           │                              │
│                                 │                              │
│  Creates: {                     │                              │
│    stage: "prerequisite",       │                              │
│    progress: 0                  │                              │
│  }                              │                              │
└────────────┬────────────────────┘                              │
             │                                                   │
             ▼                                                   │
    ┌────────────────────┐                                       │
    │ First message?     │                                       │
    └────┬───────────┬───┘                                       │
         │           │                                            │
        YES         NO                                            │
         │           │                                            │
         │           ▼                                            │
         │   ┌──────────────────────────┐                        │
         │   │ evaluateAndProgress()    │                        │
         │   │                          │                        │
         │   │ 1. Check keywords       │                        │
         │   │ 2. Match transition      │                        │
         │   │ 3. Update stage if match│                        │
         │   └────┬────────────┬────────┘                        │
         │        │            │                                  │
         │      YES            NO                                 │
         │        │            │                                  │
         ▼        ▼            ▼                                  │
    ┌─────────┐  ┌───────────┐ ┌────────────┐                    │
    │Transition│  │No Change │ │ Call Gemini│                    │
    │Detected  │  │ (Stay)   │ │ w/ Context │                    │
    │          │  │          │ │            │                    │
    │ Next     │  │ Call     │ │buildSocratic│                   │
    │Stage     │  │ Gemini   │ │Prompt()    │                   │
    │Prompt    │  │          │ │            │                    │
    └────┬─────┘  └────┬─────┘ │ Enforce:   │                   │
         │             │       │ - 1 Q only │                   │
         │             │       │ - 2-3 lines│                   │
         │             │       │ - Stage    │                   │
         │             │       │   aware    │                   │
         │             │       └────┬───────┘                    │
         │             │            │                            │
         │             └────┬───────┘                            │
         │                  │                                     │
         └────────┬─────────┘                                     │
                  │                                               │
                  ▼                                               │
         ┌────────────────────┐                                  │
         │   AI Response      │                                  │
         │  (Gemini Output)   │                                  │
         └────────┬───────────┘                                  │
                  │                                               │
                  ▼                                               │
         ┌────────────────────────────┐                          │
         │ Update Session State       │                          │
         │ (stage, progress)          │                          │
         └────────┬───────────────────┘                          │
                  │                                               │
                  ▼                                               │
         ┌────────────────────────────┐                          │
         │  Format Response:          │                          │
         │ {                          │                          │
         │   reply: string,           │                          │
         │   session: {               │                          │
         │     stage: ...,            │                          │
         │     progress: ...          │                          │
         │   },                       │                          │
         │   responseSource: ...      │                          │
         │ }                          │                          │
         └────────────┬───────────────┘                          │
                      │                                           │
                      │  OUTPUT: Chat Response                   │
                      └──────────────────────────────────────────┘
```

---

## 🎭 Stage Progression Flowchart

```
START
  │
  ├─→ Session Created: stage="prerequisite", progress=0
  │
  ├─→ User Message: "A sorted array has ordered elements"
  │   Keywords: ["sorted", "ordered"] detected ✓
  │
  ├─→ Stage: prerequisite → intuition, progress=0→20
  │
  ├─→ Next Message: "I'd go to middle and divide"
  │   Keywords: ["middle", "divide"] detected ✓
  │
  ├─→ Stage: intuition → problem, progress=20→40
  │
  ├─→ Next Message: "Compare middle with target"
  │   Keywords: ["middle", "compare"] detected ✓
  │
  ├─→ Stage: problem → concept, progress=40→60
  │   [System explains algorithm]
  │
  ├─→ Next Message: "If smaller, search right side"
  │   Keywords: ["smaller", "right"] detected ✓
  │
  ├─→ Stage: concept → reinforcement, progress=60→80
  │
  ├─→ Next Message: "Target > middle so search right"
  │   Keywords: ["target", "search", "right"] detected ✓
  │
  ├─→ Stage: reinforcement → assessment, progress=80→100
  │   [System asks assessment questions]
  │
  ├─→ Next Message: "Walk through [1,3,5,7,9,11] finding 7"
  │   Keywords: ["walk", "finding", "7"] detected ✓
  │
  └─→ MASTERY: Stage=assessment, progress=100 ✓

```

---

## 🔄 Keyword Matching Logic

```
┌──────────────────────────────┐
│  Current Stage: "intuition"  │
│  User Message:               │
│  "I would divide the page    │
│   in half and check middle"  │
└──────────────────┬───────────┘
                   │
        ┌──────────▼──────────┐
        │ Normalize & Check   │
        │ Against Keywords    │
        └──────────┬──────────┘
                   │
    ┌──────┬───────┼───────┬──────┐
    │      │       │       │      │
    ▼      ▼       ▼       ▼      ▼
  "page" "in"   "divide"  "half" "check"
    │      │       │       ▼      │
    │      │       │      [✓ HIT]  │
    │      │       │      Used     │
    │      │       │      in       │
    │      │       │      Rules    │
    │      │       │      ✓        │
    │      │       └────────┬──────┘
    │      │                │
    └──────┴────────────────┘
             │
    ┌────────▼──────────────┐
    │ Check TRANSITION_RULES│
    │ for "intuition" stage │
    └────────┬──────────────┘
             │
    ┌────────▼──────────────────────────┐
    │ TRANSITION_RULES entry:           │
    │ {                                 │
    │   fromStage: "intuition",         │
    │   keywords: [...,"divide",...,    │
    │            "half",...]           │
    │   toStage: "problem",             │
    │   progressValue: 40               │
    │ }                                 │
    └────────┬──────────────────────────┘
             │
    ┌────────▼────────────────────┐
    │ ✓ KEYWORDS MATCH!           │
    │ Stage: intuition → problem  │
    │ Progress: 20 → 40           │
    │ Update Session State        │
    │ Return New Stage Prompt     │
    └────────────────────────────┘
```

---

## 📊 State Progression Timeline

```
Message 1: Initialize
├─ Time: t=0
├─ Action: Create session
├─ Session: { stage: "prerequisite", progress: 0 }
└─ Response: "Do you know what a sorted array is?"

Message 2: Prerequisite Understanding
├─ Time: t=1
├─ Input: "sorted...ordered...ascending"
├─ Trigger: Keywords match prerequisite→intuition rule
├─ Session: { stage: "intuition", progress: 20 } ← ADVANCED!
└─ Response: "Good! Now imagine a phone book..."

Message 3: Still in Intuition
├─ Time: t=2
├─ Input: "I don't understand efficient approaches"
├─ Trigger: No keywords detected (no transition)
├─ Session: { stage: "intuition", progress: 20 } ← STAYED SAME
└─ Response: (Gemini helps) "Let me explain differently..."

Message 4: Intuition to Problem
├─ Time: t=3
├─ Input: "divide space in half with comparison"
├─ Trigger: Keywords match intuition→problem rule
├─ Session: { stage: "problem", progress: 40 } ← ADVANCED!
└─ Response: "Right! How to eliminate with one check?"

Message 5: Problem to Concept
├─ Time: t=4
├─ Input: "Compare the middle element"
├─ Trigger: Keywords match problem→concept rule
├─ Session: { stage: "concept", progress: 60 } ← ADVANCED!
└─ Response: [Mini-explanation with example]

Message 6: Concept to Reinforcement
├─ Time: t=5
├─ Input: "If smaller, search right side"
├─ Trigger: Keywords match concept→reinforcement rule
├─ Session: { stage: "reinforcement", progress: 80 } ← ADVANCED!
└─ Response: "When do we search each side?"

Message 7: Reinforcement to Assessment
├─ Time: t=6
├─ Input: "Target > middle so search right"
├─ Trigger: Keywords match reinforcement→assessment rule
├─ Session: { stage: "assessment", progress: 100 } ← ADVANCED!
└─ Response: "Let's verify - trace [1,3,5,7,9,11] finding 7"

Message 8: Assessment (Final)
├─ Time: t=7
├─ Input: "Check 5 first, 7 > 5, search [7,9,11]..."
├─ Trigger: Assessment continues (final stage)
├─ Session: { stage: "assessment", progress: 100 } ← STAYS SAME
└─ Response: "Perfect! You've mastered Binary Search! ✓"

```

---

## 🎯 Keyword Filtering Logic

```
Raw User Message:
"I think we should divide the search space in half 
 and compare with the middle to eliminate possibilities"

↓ Normalize (lowercase)
"i think we should divide the search space in half 
 and compare with the middle to eliminate possibilities"

↓ Extract Keywords by Position
[divide] ✓ Found in transition rules
[space] - Common word, skip
[half] ✓ Found in transition rules  
[compare] ✓ Found in transition rules
[middle] ✓ Found in transition rules
[eliminate] ✓ Found in transition rules

↓ Check Current Stage Rules
Stage: "intuition"
Rule: intuition → problem
Keywords: ["half", "halve", "middle", "skip", ...]

↓ Match Check
"divide" NOT in intuition→problem keywords
"half" IN intuition→problem keywords ✓ MATCH!
"compare" NOT in intuition→problem keywords
"middle" NOT in intuition→problem keywords
"eliminate" NOT in intuition→problem keywords

↓ Result: First match found!
Transition: intuition → problem
Stop checking (only one per session)
```

---

## 💾 Session State Evolution

```
Initial:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
{
  sessionId: "user-123",
  topic: "binary-search",
  stage: "prerequisite",
  progress: 0
}

After Message 2:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
{
  sessionId: "user-123",
  topic: "binary-search",
  stage: "intuition",         ← CHANGED
  progress: 20                ← CHANGED
}

After Message 4:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
{
  sessionId: "user-123",
  topic: "binary-search",
  stage: "problem",           ← CHANGED
  progress: 40                ← CHANGED
}

After Message 7:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
{
  sessionId: "user-123",
  topic: "binary-search",
  stage: "assessment",        ← CHANGED
  progress: 100               ← CHANGED
}

Final:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
{
  sessionId: "user-123",
  topic: "binary-search",
  stage: "assessment",
  progress: 100,
  completedAt: "2024-04-12"
}
```

---

## 🔗 Component Integration

```
┌────────────────────────────────────────────────────────────┐
│                    Chat Endpoint                           │
│              POST /api/chat                                │
└─────────────┬──────────────────────────────────────────────┘
              │
              ▼
┌────────────────────────────────────────┐
│   Chat Controller                      │
│   chatHandler()                        │
└─────────────┬──────────────────────────┘
              │
              ▼
┌────────────────────────────────────────┐
│   Chat Service                         │
│   handleChat()                         │
└──┬────────────────┬────────────────────┘
   │                │
   ▼                ▼
┌──────────────────┐  ┌──────────────────┐
│ Session Service  │  │ Socratic Service │
│                  │  │                  │
│getOrCreateSess() │  │buildSocraticPrpt│
│evaluateProgress()│  │detectUnderstand()│
│getStagePrompt()  │  │evaluateProgress()│
└──────────────────┘  └──────────────────┘
   │                         │
   └─────────────┬───────────┘
                 │
                 ▼
         ┌───────────────┐
         │Gemini Service │
         │               │
         │generateTutor()│
         │(w/ stage ctx) │
         └───────────────┘
                 │
        ┌────────▼────────┐
        │  Response with  │
        │  Session State  │
        └─────────────────┘
```

---

## 🎓 Learning Journey Map

```
START: "I want to learn binary search"
  │
  ├─ [PREREQUISITE] Sorted Arrays
  │  └─ Q: "What is a sorted array?"
  │     Keywords: sorted, order, sequence
  │     ✓ Move to next
  │
  ├─ [INTUITION] Efficient Search
  │  └─ Q: "How to search phone book smartly?"
  │     Keywords: half, skip, efficient, divide
  │     ✓ Move to next
  │
  ├─ [PROBLEM] Divide Strategy
  │  └─ Q: "Eliminate half with one comparison?"
  │     Keywords: middle, compare, eliminate
  │     ✓ Move to next
  │
  ├─ [CONCEPT] Algorithm Explanation
  │  └─ "Here's Binary Search: [explanation + example]"
  │     Keywords: left, right, direction
  │     ✓ Move to next
  │
  ├─ [REINFORCEMENT] Pointer Logic
  │  └─ Q: "If middle < target, which side?"
  │     Keywords: smaller, larger, condition
  │     ✓ Move to next
  │
  ├─ [ASSESSMENT] Mastery Check
  │  └─ Q: "Trace through: find 7 in [1,3,5,7,9,11]"
  │     Keywords: array, example, trace, walk
  │     ✓ Demonstrate mastery
  │
  └─ END: ✓ BINARY SEARCH MASTERED! 🎓
```

---

## 📈 Progress Bar Evolution

```
Message 1: [==________] 0% - Initialize
Message 2: [====______] 20% - Prerequisite ✓
Message 3: [====______] 20% - Still intuition (no advance)
Message 4: [========__] 40% - Problem ✓
Message 5: [===........] 60% - Concept ✓
Message 6: [============] 80% - Reinforcement ✓
Message 7: [==============] 100% - Assessment ✓ COMPLETE!
```

---

This visual overview covers:
✅ System Architecture
✅ Stage Progression
✅ Keyword Matching
✅ State Evolution
✅ Component Integration
✅ Learning Journey
✅ Progress Tracking
