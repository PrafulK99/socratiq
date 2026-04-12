# Socratic AI Practice Coach - Testing Guide

## 🎯 Overview
The Practice Coach adds level-based Socratic hints to the coding assessment system. Students get guided questions instead of direct answers.

---

## ⚡ Quick Start

### 1. **Start Backend**
```bash
cd backend
npm install  # if needed
npm run dev
```
Backend will run on `http://localhost:5000`

### 2. **Start Frontend**
```bash
cd frontend
npm install  # if needed
npm run dev
```
Frontend will run on `http://localhost:5173`

---

## 🧪 Testing the Hint Flow

### Test Scenario 1: Basic Hint Request

**Steps:**
1. Navigate to CodingTestPage (coding assessment)
2. Locate the problem on the right sidebar
3. Click "Need a hint? (1)" button
4. Observe the hint modal appears with:
   - Main Socratic question
   - Guidance message
   - Follow-up question
   - "Got it, back to coding" button

**Expected Behavior:**
- Modal appears smoothly
- Hint is a question, NOT an answer
- No code solutions provided
- Button dismisses modal and returns focus to code editor

---

### Test Scenario 2: Progressive Hint Levels

**Steps:**
1. On same problem, click "Need a hint?" again
2. Button now shows "(2)"
3. Observe a MORE ADVANCED hint appears (not the same one)
4. Repeat up to 5 times

**Hint Progression Example (Binary Search):**
- Level 1: "What do you notice about the structure of the input?"
- Level 2: "Why would checking every element be inefficient?"
- Level 3: "What if you could eliminate half the remaining elements?"
- Level 4: "After comparing, which half do you focus on next?"
- Level 5: "What conditions determine when to stop searching?"

**Expected:**
- Each level is progressively more guiding
- Hints build on previous understanding
- Level counter increments correctly

---

### Test Scenario 3: Per-Problem Tracking

**Steps:**
1. On Problem 1, click hint twice → button shows "(3)"
2. Navigate to Problem 2 (using "Next" or problem map)
3. Observe hint button now shows "(1)" on Problem 2
4. Go back to Problem 1
5. Button should show "(3)" again (tracking is maintained)

**Expected:**
- Each problem tracks its own hint level independently
- Switching problems doesn't lose hint progress
- hintLevelMap persists across navigation

---

### Test Scenario 4: Problem-Specific Hints

**Binary Search Problem:**
- Request hints and observe focus on: sorted arrays → binary division → pointer logic

**Palindrome Check:**
- Hints should guide toward: character comparison → inward movement Check

**Fibonacci:**
- Hints focus on: sequence pattern → optimization → iteration

**Reverse String:**
- Hints guide toward: character access → pointer swapping

---

## 🔌 API Testing (curl/Postman)

### Get a Hint
```bash
curl "http://localhost:5000/api/hint?problemId=binary-search&hintLevel=0&language=javascript" \
  -H "Authorization: Bearer TOKEN"
```

**Response:**
```json
{
  "success": true,
  "hint": "What do you notice about the structure of the input array?...",
  "hintLevel": 0,
  "guidance": "Start by understanding the problem carefully.",
  "nextQuestion": "Understanding the structure of your input is the first step."
}
```

### Analyze Code (Optional)
```bash
curl -X POST "http://localhost:5000/api/hint/analyze" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{
    "problemId": "binary-search",
    "code": "function search(arr, target) { /*...*/ }",
    "hintLevel": 0,
    "language": "javascript"
  }'
```

---

## 🎨 UI/UX Checklist

- [ ] Hint button visible in problem description sidebar
- [ ] Button shows current hint count (e.g., "Need a hint? (1)")
- [ ] Button has lightbulb icon
- [ ] Modal appears centered with blur backdrop
- [ ] Modal displays hint text legibly
- [ ] "Got it, back to coding" button dismisses modal
- [ ] Modal background blur effect works
- [ ] Hint count persists when switching problems
- [ ] Loading state shows while fetching hint

---

## 🚀 Implementation Files Modified

### Backend
- `src/types/assessment.types.ts` - Added HintRequest, HintResponse
- `src/services/hint.service.ts` - Core hint generation logic
- `src/controllers/hint.controller.ts` - API controllers
- `src/routes/hint.routes.ts` - Route definitions
- `src/index.ts` - Route registration

### Frontend
- `src/pages/CodingTestPage.tsx` - UI button + modal + state management

---

## 📋 Hint Progressions

Each problem has 5 levels of hints that guide thinking:

1. **Level 0:** Clarify problem understanding
2. **Level 1-2:** Guide toward approach
3. **Level 3:** Suggest strategy
4. **Level 4-5:** Implementation techniques

**All hints are questions** - No direct answers to maintain Socratic method.

---

## ✅ Success Criteria

- ✅ Hints appear without syntax errors
- ✅ Each hint is a guiding question, not an answer
- ✅ Hint level increments correctly
- ✅ Per-problem tracking works
- ✅ Modal has clean UX
- ✅ Backend API responds properly
- ✅ Frontend fetches and displays hints
- ✅ No direct code solutions provided

---

## 🔧 Troubleshooting

### Hint button doesn't appear
- Check CodingTestPage.tsx renders correctly
- Verify TypeScript compilation passes
- Check browser console for errors

### Hints not loading from API
- Check backend runs on :5000
- Verify /api/hint endpoint is registered
- Check Authorization header if required
- Look at browser Network tab for 401/403/404 errors

### Same hint appears twice
- Check hintLevelMap updates correctly
- Verify hint progression array has 5+ levels
- Check hintLevel calculation logic

### Hints appear for wrong problem
- Verify problemId is passed correctly from UI
- Check HINT_PROGRESSIONS object has correct keys
- Verify hintLevelMap uses problem.id as key

---

## 📚 Hint Content Examples

### Binary Search
- Level 0: "What do you notice about the structure of the input array?"
- Level 3: "What if you could eliminate half the remaining elements with just one comparison?"

### Palindrome Check
- Level 0: "What is a palindrome? Can you think of some examples?"
- Level 2: "Do you need to check every single character pair, or can you stop early?"

### Fibonacci
- Level 0: "What is the Fibonacci sequence? What's the pattern?"
- Level 2: "Are you recalculating the same values? What if you saved them?"

---

## 🎓 Pedagogical Notes

The Practice Coach reinforces the **Socratic Method**:
1. Students think through problems
2. They don't receive solutions
3. Guidance leads to breakthroughs
4. Learning is deeper and more lasting

This builds critical thinking instead of memorization.
