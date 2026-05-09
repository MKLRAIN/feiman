import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import apiClient from '../api/axios';

function KnowledgePointFormPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = !!id;

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [status, setStatus] = useState('to_quiz');
  
  const styles = {
    page: {
      padding: '24px',
      maxWidth: '960px',
      margin: '0 auto',
      background: '#f5f7fb'
    },
    card: {
      background: '#fff',
      borderRadius: '16px',
      padding: '24px',
      boxShadow: '0 16px 36px rgba(0,0,0,0.08)',
      border: '1px solid #e5e7eb'
    },
    header: { marginBottom: '16px' },
    title: { margin: 0, fontSize: '24px', fontWeight: 800, color: '#0f172a' },
    subTitle: { margin: '6px 0 0', color: '#6b7280' },
    formGroup: { marginBottom: '16px' },
    label: { display: 'block', marginBottom: '8px', fontWeight: 700, color: '#111827' },
    input: {
      width: '100%',
      padding: '10px 12px',
      borderRadius: '8px',
      border: '1px solid #d1d5db',
      outline: 'none'
    },
    textarea: {
      width: '100%',
      padding: '10px 12px',
      borderRadius: '8px',
      border: '1px solid #d1d5db',
      outline: 'none',
      minHeight: '90px'
    },
    form: { display: 'flex', flexDirection: 'column', gap: '14px' },
    quillWrapper: {
      border: '1px solid #d1d5db',
      borderRadius: '12px',
      overflow: 'hidden',
      background: '#fff',
      boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.04)'
    },
    quillEditor: {
      minHeight: '260px'
    },
    actions: { display: 'flex', gap: '10px', marginTop: '12px', flexWrap: 'wrap' },
    primaryBtn: {
      background: '#2563eb',
      color: '#fff',
      border: 'none',
      padding: '10px 16px',
      borderRadius: '10px',
      cursor: 'pointer',
      fontWeight: 600
    },
    secondaryBtn: {
      background: '#e5e7eb',
      border: 'none',
      padding: '10px 16px',
      borderRadius: '10px',
      cursor: 'pointer'
    },
    error: {
      background: '#fef2f2',
      color: '#b91c1c',
      padding: '10px 12px',
      borderRadius: '8px',
      border: '1px solid #fecaca',
      marginBottom: '12px'
    }
  };
  // 组件引用
  const editorRef = useRef(null);

  const statusOptions = [
    { value: 'to_quiz', label: '待测验' },
    { value: 'to_review', label: '待复习' },
    { value: 'reviewed', label: '已复习' },
  ];

  // 富文本编辑器的工具栏配置，增强支持Markdown相关功能
  const modules = {
    toolbar: {
      container: [
        [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
        ['bold', 'italic', 'underline', 'strike'],
        [{ 'list': 'ordered'}, { 'list': 'bullet' }],
        ['blockquote', 'code-block'],
        ['link', 'image'],
        [{ 'color': [] }, { 'background': [] }],
        [{ 'align': [] }],
        ['clean']
      ],
      handlers: {
        // 处理函数直接在组件内部定义
      }
    }
  };

  // 格式化选项
  const formats = [
    'header',
    'bold', 'italic', 'underline', 'strike',
    'blockquote', 'code-block',
    'list', 'bullet',
    'link', 'image',
    'color', 'background',
    'align',
    'formula' // 添加公式格式支持
  ];
  
  // 处理公式插入
  const handleFormulaInsert = (type) => {
    if (editorRef.current) {
      const quill = editorRef.current.getEditor();
      const range = quill.getSelection();
      
      // 获取当前选中的文本
      let selectedText = '';
      if (range) {
        selectedText = quill.getText(range.index, range.length);
      }
      
      // 根据选中的文本决定公式内容
      let formulaContent;
      if (selectedText) {
        formulaContent = selectedText;
      } else {
        // 默认公式示例
        formulaContent = type === 'inline' ? 'E=mc^2' : '\\int_a^b f(x) dx = F(b) - F(a)';
      }
      
      // 插入相应格式的公式
      const formulaMarkdown = type === 'inline' 
        ? `$${formulaContent}$`
        : `\n\n$$${formulaContent}$$\n\n`;
      
      // 在当前选区插入文本
      if (range) {
        quill.deleteText(range.index, range.length);
        quill.insertText(range.index, formulaMarkdown);
        // 将光标移动到插入文本的末尾
        quill.setSelection(range.index + formulaMarkdown.length);
      } else {
        // 如果没有选区，则追加到末尾
        quill.insertText(quill.getLength(), formulaMarkdown);
        quill.setSelection(quill.getLength());
      }
    }
  };
  
  // 初始化编辑器后，添加公式按钮
  useEffect(() => {
    if (editorRef.current) {
      try {
        const toolbarElement = editorRef.current.getEditor().ui.container.querySelector('.ql-toolbar');
        
        // 创建公式按钮容器
        const formulaContainer = document.createElement('span');
        formulaContainer.className = 'ql-formula-container';
        formulaContainer.innerHTML = `
          <span class="ql-formula-inline">行内公式</span>
          <span class="ql-formula-block">块级公式</span>
        `;
        
        // 将公式按钮添加到工具栏的适当位置
        const cleanButton = toolbarElement.querySelector('.ql-clean').parentElement;
        if (cleanButton) {
          toolbarElement.insertBefore(formulaContainer, cleanButton);
        } else {
          // 如果找不到clean按钮，则添加到工具栏末尾
          toolbarElement.appendChild(formulaContainer);
        }
        
        // 添加点击事件
        formulaContainer.querySelector('.ql-formula-inline').addEventListener('click', () => {
          handleFormulaInsert('inline');
        });
        
        formulaContainer.querySelector('.ql-formula-block').addEventListener('click', () => {
          handleFormulaInsert('block');
        });
      } catch (error) {
        console.error('添加公式按钮时出错:', error);
      }
    }
  }, []);

  // 加载现有知识点数据进行编辑
  useEffect(() => {
    if (isEditing) {
      const fetchKnowledgePoint = async () => {
        try {
          setLoading(true);
          const response = await apiClient.get(`/knowledge-points/${id}`);
          const data = response.data;
          setTitle(data.title);
          setContent(data.content);
        setStatus(data.status || 'to_quiz');
        } catch (err) {
          console.error('获取知识点详情失败:', err);
          setError('获取知识点详情失败');
        } finally {
          setLoading(false);
        }
      };

      fetchKnowledgePoint();
    }
  }, [id, isEditing]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null); // 清除之前的错误
    
    // 更详细的表单验证
    if (!title.trim()) {
      setError('请输入知识点标题');
      return;
    }
    if (!content.trim()) {
      setError('请输入知识点内容');
      return;
    }

    try {
      setLoading(true);
      const knowledgePointData = {
        title: title.trim(),
        content: content.trim(),
        status,
        reviewList: status === 'to_review'
      };

      console.log(`${isEditing ? '更新' : '创建'}知识点数据:`, knowledgePointData);

      let response;
      if (isEditing) {
        console.log('调用更新API，ID:', id);
        response = await apiClient.put(`/knowledge-points/${id}`, knowledgePointData);
        console.log('更新成功响应:', response.data);
      } else {
        console.log('调用创建API');
        response = await apiClient.post('/knowledge-points', knowledgePointData);
        console.log('创建成功响应:', response.data);
      }

      navigate('/dashboard');
    } catch (err) {
      console.error(isEditing ? '更新知识点失败:' : '创建知识点失败:', err);
      console.error('错误响应:', err.response?.data);
      
      // 提供更具体的错误信息
      const errorMsg = err.response?.data?.msg 
        || isEditing ? '更新知识点失败' : '创建知识点失败';
      setError(errorMsg);
      
    } finally {
      setLoading(false);
    }
  };

  if (loading && isEditing) {
    return <div>加载中...</div>;
  }

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.header}>
          <h1 style={styles.title}>{isEditing ? '编辑知识点' : '创建知识点'}</h1>
          <p style={styles.subTitle}>
            {isEditing ? '修改已有知识点的标题、描述与内容' : '仅需填写标题和内容即可创建'}
          </p>
        </div>
      
        {error && <div style={styles.error}>{error}</div>}
      
        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.formGroup}>
            <label htmlFor="title" style={styles.label}>标题 *</label>
          <input
            type="text"
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="请输入知识点标题"
              style={styles.input}
          />
        </div>

          <div style={styles.formGroup}>
            <label htmlFor="status" style={styles.label}>掌握状态</label>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              {statusOptions.map(opt => (
                <button
                  type="button"
                  key={opt.value}
                  onClick={() => setStatus(opt.value)}
                  style={{
                    padding: '10px 14px',
                    borderRadius: '10px',
                    border: status === opt.value ? '1px solid #2563eb' : '1px solid #e5e7eb',
                    background: status === opt.value ? '#eef2ff' : '#fff',
                    color: '#111827',
                    cursor: 'pointer',
                    boxShadow: status === opt.value ? '0 8px 16px rgba(37,99,235,0.18)' : 'none'
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
        </div>

          <div style={styles.formGroup}>
            <label htmlFor="content" style={styles.label}>内容 *</label>
            <div style={styles.quillWrapper}>
          <ReactQuill
            ref={editorRef}
            theme="snow"
            value={content}
            onChange={setContent}
            modules={modules}
            formats={formats}
                placeholder="请输入知识点详细内容（支持富文本、公式、Mermaid）"
            className="form-input react-quill-editor"
                style={styles.quillEditor}
          />
            </div>
        </div>

          <div style={styles.actions}>
          <button 
            type="button" 
            onClick={() => navigate('/dashboard')}
              style={styles.secondaryBtn}
          >
            取消
          </button>
          <button 
            type="submit" 
              style={styles.primaryBtn}
            disabled={loading}
          >
            {loading ? (isEditing ? '更新中...' : '创建中...') : (isEditing ? '更新' : '创建')}
          </button>
        </div>
      </form>
      </div>
    </div>
  );
}

export default KnowledgePointFormPage;