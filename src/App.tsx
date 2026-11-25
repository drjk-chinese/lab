import { Navigate, Route, Routes, Outlet } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { LessonProvider } from './contexts/LessonContext'
import { AppHeader } from './components/AppHeader'
import { BottomTabBar } from './components/BottomTabBar'
import { LoginPage } from './pages/LoginPage'
import { VocabTab } from './pages/VocabTab/VocabTab'
import { ReadingTab } from './pages/ReadingTab/ReadingTab'
import { GrammarTab } from './pages/GrammarTab/GrammarTab'
import { QuizTab } from './pages/QuizTab/QuizTab'
import { AdminPage } from './pages/Admin/AdminPage'
import { TopdownPage } from './pages/Topdown/TopdownPage'
import { TopdownTeacherPage } from './pages/Topdown/TopdownTeacherPage'

function AppLayout() {
  return (
    <div className="mx-auto flex min-h-screen max-w-xl flex-col pb-16">
      <AppHeader />
      <main className="flex-1">
        <Outlet />
      </main>
      <BottomTabBar />
    </div>
  )
}

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="p-6 text-sm text-text-muted">불러오는 중…</div>
  if (!user) return <Navigate to="/login" replace />
  return <>{children}</>
}

function RequireAdmin({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()
  if (user?.role !== 'admin') return <Navigate to="/vocab" replace />
  return <>{children}</>
}

function RedirectIfAuthed() {
  const { user, loading } = useAuth()
  if (loading) return <div className="p-6 text-sm text-text-muted">불러오는 중…</div>
  if (user) return <Navigate to="/vocab" replace />
  return <LoginPage />
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<RedirectIfAuthed />} />
      {/*
        9과 탑다운 읽기 활동: 기존 챕터 흐름(AppLayout의 헤더/하단탭/과
        전환)과 완전히 분리된 전용 화면. LESSONS 레지스트리에도 올리지
        않고, 데이터도 l09_topdown_submissions 전용 테이블만 사용해
        연구 분석 대상 event_logs/quiz_results와 섞이지 않는다.
      */}
      <Route
        path="/l09"
        element={
          <RequireAuth>
            <TopdownPage />
          </RequireAuth>
        }
      />
      <Route
        path="/l09/teacher"
        element={
          <RequireAuth>
            <RequireAdmin>
              <TopdownTeacherPage />
            </RequireAdmin>
          </RequireAuth>
        }
      />
      <Route
        element={
          <RequireAuth>
            <AppLayout />
          </RequireAuth>
        }
      >
        <Route path="/vocab" element={<VocabTab />} />
        <Route path="/reading" element={<ReadingTab />} />
        <Route path="/grammar" element={<GrammarTab />} />
        <Route path="/quiz" element={<QuizTab />} />
        <Route
          path="/admin"
          element={
            <RequireAdmin>
              <AdminPage />
            </RequireAdmin>
          }
        />
        <Route path="*" element={<Navigate to="/vocab" replace />} />
      </Route>
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <LessonProvider>
        <AppRoutes />
      </LessonProvider>
    </AuthProvider>
  )
}
