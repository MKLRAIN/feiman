// src/App.jsx
import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import KnowledgePointFormPage from './pages/KnowledgePointFormPage';
import DebugPage from './pages/DebugPage';

import FeynmanRecordPage from './pages/FeynmanRecordPage';
import KnowledgePointDetailPage from './pages/KnowledgePointDetailPage';
import QuizPage from './pages/QuizPage';
import AgentPage from './pages/AgentPage';
import GraphPage from './pages/GraphPage';
import ThreeJSPage from './pages/ThreeJSPage';
import Layout from './components/Layout'; // 引入Layout
import { useAuth } from './context/AuthContext'; // 引入认证钩子

// 受保护的路由组件
function ProtectedRoute({ element }) {
  const { isAuthenticated, isLoading } = useAuth();
  
  // 如果正在加载，返回null或加载指示器
  if (isLoading) {
    return null;
  }
  
  // 如果已认证，渲染组件；否则重定向到登录页面
  return isAuthenticated ? element : <Navigate to="/login" replace />;
}

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {/* 公开路由 */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        
        {/* 调试路由 */}
        <Route path="/debug" element={<DebugPage />} />

        
        {/* 受保护的路由 */}
        <Route path="/" element={<ProtectedRoute element={<DashboardPage />} />} />
        <Route path="/dashboard" element={<ProtectedRoute element={<DashboardPage />} />} />
        <Route path="/knowledge-points/new" element={<ProtectedRoute element={<KnowledgePointFormPage />} />} />
        <Route path="/knowledge-points/edit/:id" element={<ProtectedRoute element={<KnowledgePointFormPage />} />} />

        <Route path="/knowledge-points/:id" element={<ProtectedRoute element={<KnowledgePointDetailPage />} />} />

        <Route path="/feynman/:id" element={<ProtectedRoute element={<FeynmanRecordPage />} />} />
        <Route path="/quiz/:id" element={<ProtectedRoute element={<QuizPage />} />} />
        {/* 知识图谱 */}
        <Route path="/graph" element={<ProtectedRoute element={<GraphPage />} />} />
        {/* 3D 视界 */}
        <Route path="/3d-world" element={<ProtectedRoute element={<ThreeJSPage />} />} />
        <Route path="/agent" element={<ProtectedRoute element={<AgentPage />} />} />
        
      </Route>
    </Routes>
  );
}
export default App;