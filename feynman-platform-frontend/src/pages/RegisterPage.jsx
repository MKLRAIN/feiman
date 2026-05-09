// src/pages/RegisterPage.jsx
import { useState } from 'react';
import apiClient from '../api/axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/auth-context.js';

function RegisterPage() {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // 客户端表单验证
  const validateForm = () => {
    // 清空之前的错误
    setError('');
    
    // 检查用户名
    if (!formData.username.trim()) {
      setError('请输入用户名');
      return false;
    }
    
    // 检查邮箱格式
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError('请输入有效的邮箱地址');
      return false;
    }
    
    // 检查密码长度
    if (formData.password.length < 6) {
      setError('密码至少需要6个字符');
      return false;
    }
    
    // 检查密码是否匹配
    if (formData.password !== formData.confirmPassword) {
      setError('两次输入的密码不一致');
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
      // 发送注册请求
      const response = await apiClient.post('/users/register', {
        username: formData.username,
        email: formData.email,
        password: formData.password
      });
      
      console.log('注册成功:', response.data);
      
      // 注册成功后自动登录并跳转到主页
      login(response.data.token);
      navigate('/'); // 直接跳转到主页
    } catch (err) {
      console.error('注册失败:', err.response?.data || err);
      setError(err.response?.data?.msg || '注册失败，请稍后再试');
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
      <h1 style={{ color: '#333', marginBottom: '30px' }}>创建账号</h1>
      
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
            <input 
              name="username" 
              type="text" 
              value={formData.username} 
              onChange={handleChange} 
              placeholder="用户名" 
              required 
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '16px'
              }}
            />
          </div>
          
          <div style={{ marginBottom: '15px' }}>
            <input 
              name="email" 
              type="email" 
              value={formData.email} 
              onChange={handleChange} 
              placeholder="邮箱" 
              required 
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '16px'
              }}
            />
          </div>
          
          <div style={{ marginBottom: '15px' }}>
            <input 
              name="password" 
              type="password" 
              value={formData.password} 
              onChange={handleChange} 
              placeholder="密码" 
              required 
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '16px'
              }}
            />
          </div>
          
          <div style={{ marginBottom: '20px' }}>
            <input 
              name="confirmPassword" 
              type="password" 
              value={formData.confirmPassword} 
              onChange={handleChange} 
              placeholder="确认密码" 
              required 
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '16px'
              }}
            />
          </div>
          
          <button 
            type="submit" 
            disabled={isLoading}
            style={{
              width: '100%',
              padding: '12px',
              backgroundColor: isLoading ? '#ccc' : '#4CAF50',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              fontSize: '16px',
              cursor: isLoading ? 'not-allowed' : 'pointer'
            }}
          >
            {isLoading ? '注册中...' : '注册'}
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
          已有账号？ <a href="/login" style={{ color: '#4CAF50', textDecoration: 'none' }}>登录</a>
        </div>
      </div>
    </div>
  );
}
export default RegisterPage;