# 🧪 Multi-Chat Session System - Testing Guide

## ✅ Test Checklist

### Phase 1: UI Elements Visible
- [ ] "+ New Chat" button visible in sidebar (top)
- [ ] Button has clear styling/icon
- [ ] "+ New Chat" button is clickable

### Phase 2: Topic Dropdown
- [ ] Click "+ New Chat" opens dropdown menu
- [ ] Dropdown shows DSA topics (Binary Search, Two Pointers, etc.)
- [ ] Dropdown shows Aptitude topics
- [ ] Each topic has an icon/label
- [ ] Dropdown closes after selecting

### Phase 3: New Session Creation
- [ ] Selecting a topic creates new session
- [ ] New session becomes immediately active
- [ ] Browser console shows no errors
- [ ] New session appears in sidebar
- [ ] Chat area shows "Welcome to [Topic]..." message

### Phase 4: Session Switching
- [ ] Click different session in sidebar
- [ ] Chat area updates to show that session's messages
- [ ] Active session is visually highlighted
- [ ] Messages from previous session don't show

### Phase 5: Message Persistence
- [ ] Type a message in new chat
- [ ] Message appears in chat area
- [ ] Auto-title generates from first message
- [ ] Switch to different chat
- [ ] Switch back - message still there
- [ ] No "Lost message" warnings

### Phase 6: Multi-Session State
- [ ] Create 3 different sessions (e.g., Binary Search, Two Pointers, Arrays)
- [ ] Add 5 messages to Binary Search
- [ ] Add 3 messages to Two Pointers
- [ ] Add 2 messages to Arrays
- [ ] Click each session - verify correct messages appear
- [ ] Sidebar shows all 3 sessions

### Phase 7: localStorage Persistence
- [ ] Open DevTools → Application → localStorage
- [ ] Find key: `socratiq_chat_sessions`
- [ ] Value shows JSON array with all sessions
- [ ] Each session has id, topic, title, messages

### Phase 8: Browser Refresh
- [ ] Create 2-3 sessions with messages
- [ ] Press F5 to refresh browser
- [ ] Wait for page to load
- [ ] All sessions should still be visible in sidebar
- [ ] Click each session - messages should be intact
- [ ] No "Loading..." or errors

### Phase 9: Auto-Titling
- [ ] Create new Binary Search chat
- [ ] Note initial title: "New Binary Search Chat"
- [ ] Send first user message: "What is the time complexity?"
- [ ] Title should update to: "What is the time complexity" (truncated)
- [ ] Create another chat and verify same behavior

### Phase 10: Session Isolation
- [ ] Create "Chat A" with 5 messages
- [ ] Create "Chat B" with 3 messages
- [ ] Send new message in "Chat A"
- [ ] Switch to "Chat B" - should still only have 3 messages
- [ ] Switch to "Chat A" - should have 6 messages
- [ ] Send message in "Chat B"
- [ ] Switch to "Chat A" - still 6 messages (not affected)

---

## 🐛 Common Issues & Fixes

### Issue: "+ New Chat" button not appearing
**Fix:**
1. Clear browser cache (Ctrl+Shift+Delete)
2. Hard refresh (Ctrl+Shift+R)
3. Check console for errors
4. Restart dev server: `npm run dev`

### Issue: Dropdown menu not opening
**Fix:**
1. Check browser console for errors
2. Verify ChatPage passes `onNewChat` prop:
   ```tsx
   <ChatSidebar onNewChat={handleCreateNewChat} ... />
   ```
3. Verify ChatSidebar has `showNewChatMenu` state

### Issue: New session not created
**Fix:**
1. Check backend is running: `npm run dev` in backend/
2. Verify `createSession()` function in chatSession.ts exists
3. Check localStorage in DevTools → Application
4. Look for JavaScript errors in console

### Issue: Messages lost after refresh
**Fix:**
1. Check localStorage isn't disabled
2. Verify localStorage key: `socratiq_chat_sessions`
3. Check DevTools → Application → localStorage for data
4. Verify `getSessions()` is called on page load

### Issue: Active session not highlighted
**Fix:**
1. Verify `activeSessionId` state is being set
2. Check ChatSidebar receives `activeSessionId` prop
3. Verify CSS highlighting active session:
   ```tsx
   className={session.id === activeSessionId ? 'bg-light' : ''}
   ```

### Issue: Topics not showing in dropdown
**Fix:**
1. Verify `getAllTopics()` returns array
2. Check DSA_TOPICS and APTITUDE_TOPICS are defined
3. Look for console errors in topic filtering

---

## 📊 Test Scenarios

### Scenario A: Basic Flow (5 min)
```
1. Start frontend: npm run dev
2. Open http://localhost:5173
3. Click "+ New Chat"
4. Select "Binary Search"
5. Type "What is binary search?"
6. Verify message appears
7. Refresh browser
8. Verify message persists
✅ PASS if all steps succeed
```

### Scenario B: Multi-Session (10 min)
```
1. Create chat for "Binary Search"
2. Add 3 messages
3. Click "+ New Chat"
4. Select "Two Pointers"
5. Add 2 messages
6. Click "Binary Search" in sidebar
7. Verify 3 messages still there
8. Click "Two Pointers"
9. Verify 2 messages still there
✅ PASS if message counts stay consistent
```

### Scenario C: Data Persistence (5 min)
```
1. Create 2 chats with 5 messages each
2. Open DevTools → Application → localStorage
3. Find socratiq_chat_sessions
4. Verify JSON structure is valid
5. Browser hard refresh (Ctrl+Shift+R)
6. Verify both chats load
7. Verify all 10 messages present
✅ PASS if all messages restored
```

### Scenario D: Edge Cases (5 min)
```
1. Create chat 1
2. Create chat 2 immediately (fast clicking)
3. Both should exist
4. Send message in chat 1
5. Create chat 3
6. All 3 should exist with correct messages
7. Rapid switching between all 3 chats
✅ PASS if no errors or message loss
```

---

## 🔍 Debugging Commands

### In Browser Console:

**View all sessions:**
```javascript
JSON.parse(localStorage.getItem('socratiq_chat_sessions'))
```

**Clear all sessions:**
```javascript
localStorage.removeItem('socratiq_chat_sessions')
```

**View active session ID:**
```javascript
// Check React state (if using React DevTools)
// Look for activeSessionId value
```

**Check if create session works:**
```javascript
// Type in console while app is open
// Go to console and check localStorage after clicking "+ New Chat"
```

---

## 📈 Performance Metrics

| Metric | Target | Check |
|--------|--------|-------|
| Session creation | < 100ms | Time from click to appear |
| Session switch | < 50ms | Time to show messages |
| Message send | < 200ms | Time to display locally |
| Browser refresh | < 2s | Time to restore all chats |
| localStorage write | < 50ms | Time to persist |

---

## ✅ Sign-Off Checklist

Before marking as "Complete", verify:

- [ ] All 10 test phases pass
- [ ] No console errors
- [ ] No TypeScript errors
- [ ] Multiple sessions work independently
- [ ] Message history persists
- [ ] Browser refresh restores data
- [ ] UI is responsive
- [ ] Auto-titling works
- [ ] Active session highlighted
- [ ] Dropdown menu intuitive

---

## 📝 Notes for Testers

### What to Watch For:
1. **Message duplication** - Same message appearing twice
2. **Lost messages** - Messages disappearing after session switch
3. **Wrong title** - Title showing from different session
4. **Memory leak** - Browser getting slower after many sessions
5. **localStorage errors** - "QuotaExceededError" in console

### Expected Behavior:
- Sessions are independent
- Messages are never lost
- Switching is instant
- localStorage updates silently
- No popups or alerts
- Smooth transitions

### Not Expected:
- Sync with other devices (localStorage is local-only)
- Real-time sync with backend (not implemented yet)
- Auto-delete of old sessions (manual only)
- Cloud backup (not in scope)

---

## 🎯 Success Criteria

✅ **PASS** if:
- Create multiple sessions
- Switch between any session
- All messages persists
- Refresh browser and data returns
- No errors in console
- UI is intuitive

❌ **FAIL** if:
- Any messages lost
- Sessions interfere with each other
- Data not persisting after refresh
- Errors in console
- UI is confusing

---

## 📞 Support

If tests fail, check:
1. Browser console for errors
2. DevTools → Network tab for API failures
3. Backend running: `curl localhost:5000` should return content
4. localStorage enabled in browser settings
5. No extensions blocking storage

---

**Ready? Let's test! 🚀**
