// src/pages/LoginPage.jsx
import { useState } from 'react';
import apiClient from '../api/axios';
import { useAuth } from '../context/auth-context';
import { useNavigate } from 'react-router-dom';

function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  // 客户端表单验证
  const validateForm = () => {
    setError('');
    
    // 检查邮箱
    if (!email.trim()) {
      setError('请输入邮箱');
      return false;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('请输入有效的邮箱地址');
      return false;
    }
    
    // 检查密码
    if (!password) {
      setError('请输入密码');
      return false;
    }
    
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // 客户端验证
    if (!validateForm()) {
      return;
    }
    
    setIsLoading(true);
    try {
      const response = await apiClient.post('/users/login', { email, password });
      login(response.data.token); // 调用Context的login函数来更新全局token
      navigate('/'); // 登录成功后跳转到主页
    } catch (err) {
      console.error('登录失败:', err?.response?.data || err?.message || err);
      setError(err?.response?.data?.msg || '无效的凭证');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '80vh',
      padding: '20px'
    }}>
      <h1 style={{ color: '#333', marginBottom: '30px' }}>账号登录</h1>
      
      <div style={{
        width: '100%',
        maxWidth: '400px',
        padding: '25px',
        backgroundColor: '#f9f9f9',
        borderRadius: '8px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '15px' }}>
            <label style={{ 
              display: 'block', 
              marginBottom: '5px', 
              color: '#555',
              fontWeight: '500'
            }}>邮箱</label>
            <input 
              type="email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '16px'
              }}
              placeholder="请输入邮箱"
            />
          </div>
          
          <div style={{ marginBottom: '20px' }}>
            <label style={{ 
              display: 'block', 
              marginBottom: '5px', 
              color: '#555',
              fontWeight: '500'
            }}>密码</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '16px'
              }}
              placeholder="请输入密码"
            />
          </div>
          
          <button 
            type="submit" 
            disabled={isLoading}
            style={{
              width: '100%',
              padding: '12px',
              backgroundColor: isLoading ? '#ccc' : '#2196F3',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              fontSize: '16px',
              fontWeight: '500',
              cursor: isLoading ? 'not-allowed' : 'pointer'
            }}
          >
            {isLoading ? '登录中...' : '登录'}
          </button>
        </form>
        
        {error && (
          <p style={{ 
            color: 'red', 
            marginTop: '15px',
            marginBottom: 0,
            textAlign: 'center'
          }}>
            {error}
          </p>
        )}
        
        <div style={{
          marginTop: '20px',
          textAlign: 'center',
          color: '#666'
        }}>
          没有账号？ <a href="/register" style={{ color: '#2196F3', textDecoration: 'none' }}>立即注册</a>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;