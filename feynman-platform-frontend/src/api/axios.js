// src/api/axios.js
import axios from 'axios';

const apiClient = axios.create({
    baseURL: '/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

// 添加一个请求拦截器
apiClient.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token'); // 从localStorage获取token
        console.log('请求拦截器 - Token存在:', !!token);
        console.log('请求拦截器 - 请求URL:', config.url);
        if (token) {
            config.headers['x-auth-token'] = token; // 将token添加到请求头
            config.headers['Authorization'] = `Bearer ${token}`; // 同时添加Bearer格式
        }
        return config;
    },
    (error) => {
        console.error('请求拦截器错误:', error);
        return Promise.reject(error);
    }
);

// 添加响应拦截器
apiClient.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        console.error('响应拦截器错误 - 状态码:', error.response?.status);
        console.error('响应拦截器错误 - 数据:', error.response?.data);
        return Promise.reject(error);
    }
);

export default apiClient;