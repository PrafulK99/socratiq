# Socratic AI Practice Coach - Architecture Overview

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND                                 │
│                   (React + Typescript)                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  CodingTestPage.tsx                                              │
│  ├─ State:                                                        │
│  │  ├─ hintLevel (number)                                        │
│  │  ├─ currentHint (object)                                      │
│  │  ├─ showHintModal (boolean)                                   │
│  │  └─ hintLevelMap (Dict[problemId → level])                    │
│  │                                                                │
│  ├─ UI Components:                                               │
│  │  ├─ Hint Button (Problem Sidebar)                             │
│  │  │  └─ "Need a hint? (1)" → "Need a hint? (2)" etc.           │
│  │  │                                                             │
│  │  └─ Hint Modal (Overlay)                                      │
│  │     ├─ Main hint question                                     │
│  │     ├─ Guidance text                                          │
│  │     ├─ Follow-up question                                     │
│  │     └─ "Got it, back to coding" button                        │
│  │                                                                │
│  └─ Function: handleRequestHint()                                │
│     └─ Calls: GET /api/hint?problemId=X&hintLevel=N              │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
                              ↓
                         HTTP REQUEST
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                         BACKEND                                  │
│                 (Node.js/Express/TypeScript)                     │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  Route: /api/hint  (GET)                                         │
│  ├─ Params: ?problemId=X&hintLevel=N&language=L                  │
│  └─ Handler: controllers/hint.controller.ts                      │
│                                                                   │
│     getHintHandler()                                             │
│     └─ Calls: getHint(hintRequest)                               │
│                    ↓                                              │
│        ┌──────────────────────────┐                              │
│        │   services/hint.service  │                              │
│        ├──────────────────────────┤                              │
│        │                          │                              │
│        │  HINT_PROGRESSIONS {     │                              │
│        │    binary-search: [      │                              │
│        │      ["Level 0 Q", ...], │                              │
│        │      ["Level 1 Q", ...], │  ← 5 levels per problem      │
│        │      ["Level 2 Q", ...],                                │
│        │      ["Level 3 Q", ...],                                │
│        │      ["Level 4 Q", ...]                                 │
│        │    ],                    │                              │
│        │    palindrome-check: [...],                             │
│        │    fibonacci: [...],                                    │
│        │    reverse-string: [...] │                              │
│        │  }                       │                              │
│        │                          │                              │
│        │  Functions:              │                              │
│        │  - getHint()             │   ← Returns progressive      │
│        │  - analyzeCodeForHints() │     Socratic questions       │
│        │  - generateSocraticFeedback()                           │
│        │                          │                              │
│        └──────────────────────────┘                              │
│                    ↓                                              │
│     Returns: HintResponse {                                      │
│       hint: "Socratic question",                                 │
│       hintLevel: 0,                                              │
│       guidance: "Encouraging text",                              │
│       nextQuestion?: "Follow-up question"                        │
│     }                                                             │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
                              ↓
                         HTTP RESPONSE
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND                                 │
│                 Updates UI with hint                             │
│                 Increments hintLevel                             │
│                 Shows Modal                                      │
└─────────────────────────────────────────────────────────────────┘
```

---

## 📊 Data Flow Diagram

```
User clicks "Need a hint?"
        ↓
  [Hint Button]
        ↓
handleRequestHint() triggered
        ↓
  Read: problem.id, currentLevel from hintLevelMap
        ↓
  API Call: GET /api/hint?problemId=binary-search&hintLevel=0
        ↓
  Backend processes hint request
        ↓
  getHint() looks up HINT_PROGRESSIONS["binary-search"][0]
        ↓
  Returns 5th generation Socratic question ("What do you notice?")
        ↓
  Frontend receives HintResponse
        ↓
  Update state:
    - currentHint = {...}
    - showHintModal = true
    - hintLevelMap[problemId] = 1 (increment)
        ↓
  Render Modal with hint + guidance
        ↓
User sees question, thinks about answer
        ↓
User clicks "Got it, back to coding"
        ↓
dismiss Modal, focus back to code editor
        ↓
Next time user clicks hint → level 1 hint appears
```

---

## 🔧 Component Integration

### Backend Stack
```
index.ts
  └─ Imports: hintRoutes
     └─ Registers: app.use("/api/hint", hintRoutes)
        └─ routes/hint.routes.ts
           ├─ GET /  →  getHintHandler()
           │         └─ controllers/hint.controller.ts
           │            └─ getHint(request)
           │               └─ services/hint.service.ts
           │
           └─ POST /analyze  →  analyzeCodeHandler()
              └─ controllers/hint.controller.ts
                 └─ generateSocraticFeedback()
                    └─ services/hint.service.ts
```

### Frontend Stack
```
App.tsx (routing)
  └─ Routes
     └─ CodingTestPage.tsx (MODIFIED)
        ├─ useState: hintLevel, currentHint, showHintModal
        ├─ useState: hintLevelMap (Dict)
        ├─ handleRequestHint() function
        ├─ UI: Hint Button
        │  └─ onClick → handleRequestHint()
        │     └─ apiFetch("/api/hint?...")
        │        └─ setCurrentHint(), setShowHintModal()
        │
        └─ UI: Hint Modal
           └─ Conditional render {showHintModal && currentHint}
              ├─ Display hint + guidance
              ├─ "Got it" button
              └─ setShowHintModal(false)
```

---

## 🗂️ File Structure

```
Backend:
├── src/
│   ├── index.ts (MODIFIED)
│   │   └─ Imports + registers hint routes
│   │
│   ├── types/
│   │   └── assessment.types.ts (MODIFIED)
│   │       └─ HintRequest, HintResponse, AssessmentMode
│   │
│   ├── services/
│   │   └── hint.service.ts (NEW)
│   │       ├─ getHint()
│   │       ├─ analyzeCodeForHints()
│   │       └─ generateSocraticFeedback()
│   │
│   ├── controllers/
│   │   └── hint.controller.ts (NEW)
│   │       ├─ getHintHandler()
│   │       └─ analyzeCodeHandler()
│   │
│   └── routes/
│       └── hint.routes.ts (NEW)
│           ├─ router.get("/")
│           └─ router.post("/analyze")

Frontend:
└── src/pages/
    └── CodingTestPage.tsx (MODIFIED)
        ├─ Hint state
        ├─ handleRequestHint() function
        ├─ Hint button UI
        └─ Hint modal UI
```

---

## 🎯 State Management

### Frontend State
```typescript
interface CodingTestPageState {
  // Existing
  currentProblemIdx: number;
  language: string;
  code: string;
  solutions: Record<string, string>;
  
  // NEW: Hint system
  hintLevel: number;                    // Current level (0-5)
  currentHint: {                         // Latest hint from API
    hint: string;
    guidance: string;
    nextQuestion?: string;
  } | null;
  showHintModal: boolean;                // Show/hide modal
  loadingHint: boolean;                  // API call state
  hintLevelMap: Record<string, number>; // Per-problem levels
}
```

---

## 🔄 State Transitions

```
Initial State:
├─ hintLevel: 0
├─ currentHint: null
├─ showHintModal: false
├─ hintLevelMap: {}

Action: User clicks hint button
└─ API Call with currentLevel (hintLevelMap[problemId] || 0)
   ├─ loadingHint: true
   ├─ API response received
   ├─ loadingHint: false
   ├─ currentHint: {...}
   ├─ showHintModal: true
   ├─ hintLevelMap[problemId] = newLevel

Action: User clicks "Got it, back to coding"
└─ showHintModal: false
   ├─ currentHint: stays as is (for reference)
   
Action: User clicks hint again on same problem
└─ hintLevelMap already has level, increments in API
   ├─ Next level hint appears

Action: User navigates to different problem
└─ hintLevelMap[newProblemId] used instead
   ├─ Shows (1) if first hint on new problem
```

---

## 🚀 Request/Response Flow

### Request: GET /api/hint
```
Frontend:
  apiFetch('/api/hint?problemId=binary-search&hintLevel=0&language=javascript')

URL: http://localhost:5000/api/hint
Query: 
  - problemId: "binary-search"
  - hintLevel: 0
  - language: "javascript"
  - code: (optional)
```

### Response: GET /api/hint
```json
{
  "success": true,
  "hint": "What do you notice about the structure of the input array? Is it ordered in any way?",
  "hintLevel": 0,
  "guidance": "Start by understanding the problem carefully.",
  "nextQuestion": "Understanding the structure of your input is the first step."
}
```

---

## 🎨 UI/UX Flow

```
                    CodingTestPage Render
                             ↓
            ┌────────────────────────────────┐
            │   Problem Description Sidebar   │
            ├────────────────────────────────┤
            │                                │
            │  Problem: Binary Search        │
            │  Difficulty: Medium 🟨         │
            │                                │
            │  [Hint Button] ← NEW           │
            │  "Need a hint? (1)"            │
            │                                │
            └────────────────────────────────┘
                             ↓
                   User clicks button
                             ↓
            ┌────────────────────────────────┐
            │       Modal (Overlay)          │
            ├────────────────────────────────┤
            │  💡 Next Step                 │
            │  Level 1 of 5                 │
            │                                │
            │  What do you notice about     │
            │  the structure of the input?  │
            │                                │
            │  Follow-up:                   │
            │  Is it ordered?               │
            │                                │
            │  [Got it, back to coding]     │
            │                                │
            └────────────────────────────────┘
                             ↓
                   User dismisses modal
                             ↓
                 Button now shows "(2)"
                   Next click → Level 2
```

---

## 🔐 Error Handling

```
API Call
  ├─ Invalid problemId
  │  └─ Use default hints
  ├─ Missing hintLevel
  │  └─ Set to 0
  ├─ Network error
  │  └─ Catch error, log to console
  ├─ Invalid response
  │  └─ Check response.ok before JSON.parse()
  └─ Frontend error
     └─ Try-catch in handleRequestHint()
```

---

## 🎓 Pedagogical Design

```
Problem Difficulty: MEDIUM ← Fibonacci
Level 0: Understanding Phase
  └─ "What is the Fibonacci sequence?"
     └─ Student understands the problem

Level 1: Approach Phase
  └─ "Do you need all previous numbers?"
     └─ Student thinks about optimization

Level 2: Strategy Phase
  └─ "Are you recalculating the same values?"
     └─ Student considers memoization

Level 3: Direction Phase
  └─ "Can you build up instead of break down?"
     └─ Student considers iteration vs recursion

Level 4: Implementation Phase
  └─ "What's your base case?"
     └─ Student implements correctly
```

Each level builds on the previous, but never gives the answer away!

---

## ✨ Key Design Principles

1. **Separation of Concerns**
   - Backend: Hint progressions, API logic
   - Frontend: UI, state management, UX

2. **Reusability**
   - Service can be called from multiple components
   - Hints are problem-agnostic (function works for all)

3. **Simplicity**
   - No complex state machines
   - No LLM/AI required
   - Hardcoded progressions = deterministic

4. **Scalability**
   - Add new problem → Add 5-level progression to HINT_PROGRESSIONS
   - No schema changes needed

---

## 🔍 Testing Points

1. **Unit**: Test getHint() returns correct progression level
2. **Integration**: Test API endpoint returns proper response
3. **E2E**: Test button click → modal display → state updates
4. **UX**: Test modal appearance, button states, dismiss workflow

---

This architecture ensures a clean, maintainable, and scalable Socratic hint system!
