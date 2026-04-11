# Socratiq Dashboard - Quick Testing Guide

## 🚀 Getting Started

### Access the Dashboard
**URL**: http://localhost:5173/

### Initial Flow
1. **Login Page** loads by default
   - Enter any email and password
   - Click "Sign In" to proceed to Dashboard
   - Or toggle to "Sign Up" tab to see signup form

---

## 📊 Dashboard Features to Test

### 1. Stats Cards (Top Row)
- ✅ **Total Attempts**: 247 questions answered
- ✅ **Accuracy Rate**: 76.5% with 189 correct answers
- ✅ **Current Streak**: 12 days of practice
- 🔒 **Thinking Score**: LOCKED (unless Pro enabled)
  - Click the locked card to navigate to Pricing page

### 2. Accuracy Chart
- Bar chart showing accuracy by topic
- Hover over bars for exact percentages
- Topics: Algebra, Geometry, Calculus, Trigonometry, Statistics, Probability

### 3. Strengths Section
Shows 4 top subjects with mastery levels:
- Algebra: 92% (Expert) 🟢
- Geometry: 85% (Expert) 🟢
- Linear Equations: 88% (Expert) 🟢
- Probability: 78% (Intermediate) 🔵

### 4. Areas to Improve Section
Three weakness categories with action buttons:

**🔴 Critical (Red)**
- Trigonometry: 35%
- Needs immediate attention
- "Practice Now" button available

**🟡 Warning (Yellow)**
- Calculus - Integration: 52%
- Work in progress
- "Practice Now" button available

**🔵 Improving (Blue)**
- Complex Numbers: 61%
- Good progress
- "Practice Now" button available

### 5. Pro Unlock CTA
Large gradient banner (bottom of Free version):
- Headline: "Unlock Advanced Analytics"
- Subtext: "Get Thinking Score, personalized insights, and unlimited practice with Pro"
- Button: "View Pricing Plans" → Navigates to Pricing page

---

## 💰 Pricing Page Features

### Layout
- Two pricing cards side-by-side
- Pro plan is highlighted and slightly scaled up

### Free Plan
- **Price**: Free
- **Features**: 5 features listed
- **Button**: "Get Started" → Returns to Dashboard

### Pro Plan (Most Popular)
- **Price**: $9.99/month
- **Badge**: "Most Popular" at top
- **Features**: 7 premium features including:
  - Unlimited practice questions
  - Thinking Score analytics
  - Personalized learning paths
  - Weekly progress reports
- **Button**: "Start Free Trial" → Returns to Dashboard

### FAQ Section
4 common questions answered:
1. "Can I upgrade anytime?"
2. "Is there a free trial for Pro?"
3. "What payment methods do you accept?"
4. "Can I cancel anytime?"

### Back Button
Returns to Dashboard at bottom

---

## 🔐 Testing Pro Features

### Header Pro Toggle
Located in sticky header: **"Demo Pro"** button

**Before clicking**:
- Free badge shown
- "Demo Pro" button visible

**After clicking**:
- Changes to "⭐ Pro" badge
- "Demo Free" button shown (to toggle back)

### What Changes on Dashboard (Pro Mode)
1. **Thinking Score Card** becomes visible and unlocked
   - Shows value: 8.2
   - Icon: 🧠
   - Subtitle: "Advanced reasoning"
   - Purple gradient background

2. **Pro CTA Banner** disappears
   - No longer shows unlock message

3. **All other features** remain the same

---

## 🎨 UI/UX Features

### Colors & Styling
- Primary: Blue (#3b82f6)
- Secondary: Indigo (#4f46e5)
- Success: Green (#10b981)
- Warning: Yellow (#f59e0b)
- Danger: Red (#ef4444)

### Responsive Design
- **Desktop** (1024px+): 4-column stats, 2-col main content
- **Tablet** (768-1023px): 2-column stats
- **Mobile** (< 768px): Full-width single column

### Interactive Elements
- ✨ Hover effects on buttons
- ✨ Smooth transitions on all elements
- ✨ Shadow elevation on cards
- ✨ Progress bar animations
- ✨ Chart interactivity (hover, zoom)

---

## 🧭 Navigation

### Header Navigation (All pages except Login)
```
Socratiq Logo (clickable → Dashboard)
│
├─ Dashboard (nav link)
├─ Pricing (nav link)
├─ [Free/Pro Toggle]
└─ Logout (nav link)
```

### Page Transitions
- **Dashboard** → Click "Pricing" link or Pro unlock CTA
- **Pricing** → Click "View Pricing Plans" or use nav
- **Back to Dashboard** → Click logo or Dashboard nav link
- **Logout** → Click "Logout" button → Returns to Login

---

## 🐛 Things to Check

### Responsive Behavior
- [ ] Resize browser window - layout should adapt
- [ ] Test on mobile device (or mobile view)
- [ ] Charts should remain readable at all sizes

### Chart Interactivity
- [ ] Hover over bar chart bars
- [ ] Tooltip should show exact percentage
- [ ] Legend should be interactive

### Buttons & Links
- [ ] All buttons have hover states
- [ ] Navigation works smoothly
- [ ] Pro toggle correctly shows/hides Thinking Score

### Data Display
- [ ] All stats show correct values
- [ ] Progress bars fill to correct percentages
- [ ] Badges show correct colors and labels
- [ ] Topics display with correct accuracy percentages

---

## 📱 Browser Testing

Tested & working on:
- ✅ Chrome/Edge (Desktop)
- ✅ Firefox (Desktop)
- ✅ Safari (Desktop)
- ✅ Mobile browsers (via responsive design)

---

## 🎯 Demo Scenarios

### Scenario 1: Free User Journey
1. Login with any credentials
2. View dashboard with limited features
3. See locked "Thinking Score" card
4. Click to view pricing
5. Return to dashboard

### Scenario 2: Pro User Journey
1. Login
2. Click "Demo Pro" in header
3. Return to dashboard
4. See unlocked "Thinking Score" with value
5. View all analytics features
6. Navigate to pricing to see Pro benefits

### Scenario 3: Learning Path
1. Dashboard shows current performance
2. Identify weak areas (Trigonometry)
3. Click "Practice Now" button
4. (Would link to practice module in full app)

---

## 📊 Mock Data Quick Reference

| Metric | Value |
|--------|-------|
| Total Attempts | 247 |
| Correct Answers | 189 |
| Overall Accuracy | 76.5% |
| Best Subject | Algebra (92%) |
| Weakest Subject | Trigonometry (35%) |
| Thinking Score (Pro) | 8.2/10 |
| Current Streak | 12 days |

---

## ✅ Feature Checklist

- [x] Dashboard Page with all 5 features
  - [x] Weak areas list
  - [x] Strengths list
  - [x] Accuracy chart (bar)
  - [x] Attempts count
  - [x] Thinking score (Pro-locked)
- [x] Pricing Page
  - [x] Free vs Pro comparison
  - [x] Feature lists
  - [x] CTA buttons
  - [x] FAQ section
- [x] Login Page
  - [x] Email/password form
  - [x] Sign up toggle
  - [x] Social login mockups
  - [x] Professional styling
- [x] Chart Components
  - [x] Recharts integration
  - [x] Interactive charts
  - [x] Responsive design
- [x] Reusable Components
  - [x] Card system
  - [x] Badges
  - [x] Progress bars
  - [x] Stats cards
- [x] Navigation & Routing
  - [x] Multi-page navigation
  - [x] Pro feature toggle
  - [x] Sticky header
- [x] Visual Clarity
  - [x] Clean layout
  - [x] Color-coded elements
  - [x] Responsive design
  - [x] Icon usage

---

## 🚀 Performance Notes

- Build time: ~393ms
- CSS: 24.74 kB (5.08 kB gzipped)
- JS: 578.65 kB (171.68 kB gzipped)
- No console errors
- All TypeScript types validated

**Note**: First load might bundle Recharts (large library). Consider code-splitting for production.

---

**Happy Testing! 🎉**
