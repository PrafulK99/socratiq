import { BrowserRouter, Routes, Route, Link, Outlet } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { StudentDashboardPage } from './pages/StudentDashboardPage';
import { InstructorDashboardPage } from './pages/InstructorDashboardPage';
import { TopicsPage } from './pages/TopicsPage';
import { ChatPage } from './pages/ChatPage';
import { AssessmentPage } from './pages/AssessmentPage';
import { ResultsPage } from './pages/ResultsPage';
import { AssessmentLandingPage } from './pages/assessment/AssessmentLandingPage';
import { AssessmentTestPage } from './pages/assessment/AssessmentTestPage';
import { AssessmentResultPage } from './pages/assessment/AssessmentResultPage';

function AuthLayoutPage() {
  return (
    <div className="min-h-screen dark bg-surface-container-lowest text-on-surface">
      <nav className="flex items-center justify-between px-8 py-4 bg-surface-container border-b border-outline-variant/10">
        <Link to="/" className="font-bold text-xl text-white">Socratiq</Link>
      </nav>
      <Outlet />
    </div>
  );
}

function AppLayout() {
  useAuth();
  return (
    <div className="min-h-screen dark bg-black text-on-surface">
      <Outlet />
    </div>
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />

      <Route element={<AuthLayoutPage />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      <Route element={<AppLayout />}>
        <Route element={<ProtectedRoute role="student" />}>
          <Route path="/student" element={<StudentDashboardPage />} />
          <Route path="/topics" element={<TopicsPage />} />
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/assessment/:topicId" element={<AssessmentPage />} />
          <Route path="/results" element={<ResultsPage />} />
          <Route path="/assessments" element={<AssessmentLandingPage />} />
          <Route path="/assessments/:testId" element={<AssessmentTestPage />} />
          <Route path="/assessments/result" element={<AssessmentResultPage />} />
        </Route>

        <Route element={<ProtectedRoute role="instructor" />}>
          <Route path="/instructor" element={<InstructorDashboardPage />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
