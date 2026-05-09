import React, { useState, useEffect } from 'react';

function DebugPage() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try { 
        console.log('🚀 开始获取数据...');
        console.log('🔍 直接使用fetch调用API');
        console.log('🔑 当前token:', localStorage.getItem('token'));
        
        const response = await fetch('http://localhost:3000/api/knowledge-points');
        console.log('📡 响应状态:', response.status);
        
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        console.log('✅ 获取数据成功:', data);
        console.log('📊 数据类型:', typeof data);
        console.log('📈 数据长度:', data?.length);
        
        setData(data);
        setError(null);
      } catch (err) {
        console.error('❌ 获取数据失败:', err);
        console.error('📝 错误详情:', {
          message: err.message,
          name: err.name,
          stack: err.stack
        });
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) return <div>加载中...</div>;
  if (error) return <div>错误: {error}</div>;

  return (
    <div style={{ padding: '20px' }}>
      <h1>调试页面</h1>
      <p>获取到的数据数量: {data.length}</p>
      
      {data.map((item) => (
        <div key={item._id} style={{ 
          border: '1px solid #ccc', 
          margin: '10px 0', 
          padding: '15px',
          backgroundColor: '#f9f9f9'
        }}>
          <h3>{item.title}</h3>
          <p><strong>描述:</strong> {item.description}</p>
          <div>
            <strong>原始内容:</strong>
            <pre style={{ 
              background: '#fff', 
              padding: '10px', 
              borderRadius: '4px',
              overflow: 'auto',
              maxHeight: '200px'
            }}>
              {item.content}
            </pre>
          </div>
          
          <div>
            <strong>包含mermaid代码块:</strong> {item.content.includes('```mermaid') ? '是' : '否'}
          </div>
          <div>
            <strong>包含流程图语法:</strong> {item.content.includes('graph TD') ? '是' : '否'}
          </div>
          <div>
            <strong>包含数学公式:</strong> {item.content.includes('$$') ? '是' : '否'}
          </div>
          
          <div>
            <strong>长度:</strong> {item.content.length} 字符
          </div>
        </div>
      ))}
    </div>
  );
}

export default DebugPage;