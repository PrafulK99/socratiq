import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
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

function AppShell({ children }: { children: React.ReactNode }) {
  const { signOut, session } = useAuth();
  return (
    <div className="min-h-screen">
      <nav className="flex items-center justify-between px-8 py-4 bg-white border-b">
        <Link to="/" className="font-bold text-xl">Socratiq</Link>
        <div className="flex gap-3 items-center">
          {session && (
            <button className="text-sm border px-3 py-2 rounded-lg" onClick={() => signOut()}>
              Logout
            </button>
          )}
        </div>
      </nav>
      {children}
    </div>
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route element={<ProtectedRoute role="student" />}>
        <Route path="/student" element={<StudentDashboardPage />} />
        <Route path="/topics" element={<TopicsPage />} />
        <Route path="/chat/:topicId" element={<ChatPage />} />
        <Route path="/assessment/:topicId" element={<AssessmentPage />} />
        <Route path="/results" element={<ResultsPage />} />
      </Route>

      <Route element={<ProtectedRoute role="instructor" />}>
        <Route path="/instructor" element={<InstructorDashboardPage />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppShell>
          <AppRoutes />
        </AppShell>
      </BrowserRouter>
    </AuthProvider>
  );
}
