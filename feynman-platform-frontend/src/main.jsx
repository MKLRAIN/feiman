// src/main.jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import { BrowserRouter } from 'react-router-dom'; // 1. 引入
import { AuthProvider } from './context/AuthContext'; // 引入AuthProvider

// 只创建一个root并渲染一次
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter> {/* 2. 用BrowserRouter包裹App */}
      <AuthProvider> {/* 3. 用AuthProvider包裹App提供认证上下文 */}
        <App />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
);