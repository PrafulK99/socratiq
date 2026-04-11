import { BrowserRouter, Routes, Route, Link, Outlet, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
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
import { CodingTestPage } from './pages/CodingTestPage';
import { ResultsPage } from './pages/ResultsPage';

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
  const { session, signOut } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen dark bg-black text-on-surface">
      {session && (
        <div className="fixed top-4 right-4 z-50">
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white text-black text-xs font-bold uppercase tracking-widest shadow-lg hover:scale-[1.02] active:scale-[0.98]"
          >
            <span className="material-symbols-outlined text-sm">logout</span>
            Logout
          </button>
        </div>
      )}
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
          <Route path="/coding-test/:topicId" element={<CodingTestPage />} />
          <Route path="/results" element={<ResultsPage />} />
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

