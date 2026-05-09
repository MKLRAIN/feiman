// src/components/ProtectedRoute.jsx
import { useAuth } from '../context/auth-context';
import { Navigate, Outlet } from 'react-router-dom';

function ProtectedRoute() {
    const { token, isLoading } = useAuth();

    // 处理加载状态，避免白屏或闪烁
    if (isLoading) {
        return (
            <div style={{ 
                display: 'flex', 
                justifyContent: 'center', 
                alignItems: 'center', 
                height: '100vh',
                fontSize: '18px',
                color: '#666'
            }}>
                验证登录状态中...
            </div>
        );
    }

    // 如果没有token，重定向到登录页
    if (!token) {
        return <Navigate to="/login" replace />; 
        // replace: 替换当前历史记录，用户点后退不会回到受保护的页面
    }

    // 如果有token，正常渲染子路由（通过Outlet）
    return <Outlet />;
}
export default ProtectedRoute;