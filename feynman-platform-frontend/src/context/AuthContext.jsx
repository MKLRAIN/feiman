// src/context/AuthContext.jsx
import { useState, useEffect } from 'react';
import { AuthContext, useAuth } from './auth-context';

export { AuthContext, useAuth };

export function AuthProvider({ children }) {
    const [token, setToken] = useState(localStorage.getItem('token')); // 从localStorage初始化token
    const [user, setUser] = useState(null); // 保存解码后的用户信息
    const [isLoading, setIsLoading] = useState(true); // 加载状态

    // 从token解码用户信息
    const decodeToken = (token) => {
        try {
            // 简单解码JWT的payload部分（不验证签名，因为我们信任自己签发的token）
            const base64Url = token.split('.')[1];
            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
            const jsonPayload = decodeURIComponent(
                window.atob(base64)
                    .split('')
                    .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
                    .join('')
            );
            return JSON.parse(jsonPayload);
        } catch (error) {
            console.error('Token解码错误:', error);
            return null;
        }
    };

    // 当token变化时，更新localStorage和用户信息
    useEffect(() => {
        if (token) {
            localStorage.setItem('token', token);
            // 解码token获取用户信息
            const decoded = decodeToken(token);
            if (decoded) {
                setUser({
                    id: decoded.user?.id,
                    // 后端可能在token中包含更多用户信息
                });
            }
        } else {
            localStorage.removeItem('token');
            setUser(null);
        }
        setIsLoading(false);
    }, [token]);

    const login = (newToken) => {
        setToken(newToken);
    };

    const logout = () => {
        setToken(null);
        setUser(null);
    };

    // 提供登录状态、用户信息和操作方法
    const value = { token, user, isAuthenticated: !!token, isLoading, login, logout };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// 导出AuthProvider，供应用使用