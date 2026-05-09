import React, { useState, useEffect, useMemo, useCallback, memo } from 'react';
import { Link } from 'react-router-dom';
import DOMPurify from 'dompurify';
import mermaid from 'mermaid';
import apiClient from '../api/axios';
import katex from 'katex';
import 'katex/dist/katex.min.css';

// Mermaid 初始化（与列表页保持一致，保留文字）
mermaid.initialize({
  startOnLoad: false,
  securityLevel: 'loose',
  theme: 'default',
  flowchart: {
    htmlLabels: true,
    useMaxWidth: true
  }
});

// 样式对象移到组件外部，避免每次渲染都重新创建
const styles = {
  page: {
    padding: '24px',
    maxWidth: '1200px',
    margin: '0 auto',
    background: '#f5f7fb'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
    gap: '12px'
  },
  title: { margin: 0, fontSize: '24px', fontWeight: 700, color: '#1f2937' },
  subTitle: { margin: '6px 0 0', color: '#6b7280' },
  searchBarContainer: {
    marginBottom: '20px',
  },
  searchInput: {
    width: '100%',
    padding: '12px 16px',
    fontSize: '1rem',
    borderRadius: '8px',
    border: '1px solid #e5e7eb',
    boxShadow: 'var(--shadow-sm)',
  },
  filterGroup: {
    display: 'flex',
    gap: '10px',
    marginBottom: '16px',
    flexWrap: 'wrap'
  },
  filterBtn: {
    padding: '8px 12px',
    borderRadius: '999px',
    border: '1px solid #e5e7eb',
    background: '#fff',
    cursor: 'pointer',
    fontSize: '14px',
    color: '#374151'
  },
  filterBtnActive: {
    background: '#2563eb',
    color: '#fff',
    borderColor: '#2563eb',
    boxShadow: '0 8px 16px rgba(37,99,235,0.2)'
  },
  primaryBtn: {
    background: '#2563eb',
    color: '#fff',
    border: 'none',
    padding: '10px 16px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: 600,
    boxShadow: '0 8px 18px rgba(37,99,235,0.25)'
  },
  statsBar: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '12px',
    marginBottom: '20px'
  },
  statCard: {
    background: '#fff',
    borderRadius: '10px',
    padding: '14px 16px',
    boxShadow: '0 6px 18px rgba(31,41,55,0.08)',
    border: '1px solid #e5e7eb'
  },
  statLabel: { fontSize: '13px', color: '#6b7280', marginBottom: 4 },
  statValue: { fontSize: '20px', fontWeight: 700, color: '#111827' },
  listWrapper: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '16px',
    marginTop: '8px'
  },
  item: {
    background: '#fff',
    border: '1px solid #e5e7eb',
    borderRadius: '12px',
    padding: '16px',
    boxShadow: '0 8px 20px rgba(0,0,0,0.06)',
    display: 'flex',
    flexDirection: 'column'
  },
  itemHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '12px'
  },
  itemTitle: { 
    margin: 0, 
    color: '#111827',
    whiteSpace: 'nowrap',
    overflow: 'auto',
    textOverflow: 'ellipsis'
  },
  itemDesc: { margin: '6px 0 0', color: '#4b5563' },
  badgeRow: { display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '8px' },
  badge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    padding: '6px 10px',
    borderRadius: '999px',
    fontSize: '12px',
    background: '#f3f4f6',
    color: '#374151',
    border: '1px solid #e5e7eb'
  },
  statusPill: {
    padding: '6px 10px',
    borderRadius: '999px',
    fontSize: '12px',
    fontWeight: 600,
    border: '1px solid transparent'
  },
  contentBox: {
    marginTop: '12px',
    background: '#f9fafb',
    borderRadius: '8px',
    border: '1px dashed #e5e7eb',
    height: '100px',
    overflow: 'auto'
  },
  meta: {
    marginTop: '12px',
    fontSize: '13px',
    color: '#6b7280',
    display: 'flex',
    gap: '16px',
    flexWrap: 'wrap'
  },
  actions: { display: 'flex', gap: '8px', flexWrap: 'wrap' },
  secondaryBtn: {
    background: '#e5e7eb',
    border: 'none',
    padding: '8px 12px',
    borderRadius: '8px',
    cursor: 'pointer'
  },
  dangerBtn: {
    background: '#ef4444',
    color: '#fff',
    border: 'none',
    padding: '8px 12px',
    borderRadius: '8px',
    cursor: 'pointer'
  },
  empty: {
    background: '#fff',
    border: '1px dashed #d1d5db',
    padding: '20px',
    borderRadius: '12px',
    color: '#6b7280',
    textAlign: 'center'
  },
  contextMenu: {
    position: 'fixed',
    background: '#fff',
    border: '1px solid #e5e7eb',
    borderRadius: '8px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
    padding: '4px 0',
    zIndex: 1000,
    minWidth: '160px'
  },
  contextMenuItem: {
    padding: '10px 16px',
    cursor: 'pointer',
    fontSize: '14px',
    color: '#374151',
    transition: 'background-color 0.2s'
  },
  contextMenuItemHover: {
    background: '#f3f4f6'
  },
  contextMenuDivider: {
    height: '1px',
    background: '#e5e7eb',
    margin: '4px 0'
  }
};

// 工具函数移到组件外部，避免每次渲染都重新创建
const decodeHtmlEntities = (text) => {
  if (!text) return '';
  return String(text)
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&le;/g, '≤')
    .replace(/&ge;/g, '≥')
    .replace(/&times;/g, '×')
    .replace(/&divide;/g, '÷')
    .replace(/&ne;/g, '≠');
};

// 优化：使用单例 textarea 元素，避免频繁创建 DOM
let textareaCache = null;
const getTextarea = () => {
  if (!textareaCache) {
    textareaCache = document.createElement('textarea');
  }
  return textareaCache;
};

const decodeAllEntities = (text) => {
  if (!text) return '';
  let str = String(text);
  const textarea = getTextarea();
  textarea.innerHTML = str;
  str = textarea.value;
  return str
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&#x22;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
};

const extractTextFromHtml = (html) => {
  if (!html) return '';
  try {
    const clean = DOMPurify.sanitize(html);
    const div = document.createElement('div');
    div.innerHTML = clean;
    return div.innerText || div.textContent || '';
  } catch {
    return decodeHtmlEntities(html);
  }
};

const cleanMermaidCode = (code) => {
  if (!code) return '';
  
  let cleaned = decodeAllEntities(code);
  cleaned = cleaned.replace(/<[^>]+>/g, '\n');
  cleaned = cleaned.replace(/^```mermaid\s*|\s*```$/gi, '');
  cleaned = cleaned.replace(/;\s+(?=[A-Za-z0-9[{(]|\u4e00-\u9fa5)/g, '\n');
  cleaned = cleaned.replace(/--+>/g, '-->');
  
  cleaned = cleaned
    .split('\n')
    .map(line => {
      let trimmed = line.trim();
      if (!trimmed.includes('[') && !trimmed.includes('{') && !trimmed.includes('(')) {
        trimmed = trimmed.replace(/;+$/, '');
      }
      return trimmed;
    })
    .filter(line => line.length > 0)
    .join('\n')
    .trim();
  
  return cleaned;
};

const normalizeStatus = (status) => {
  if (status === 'to_review' || status === 'reviewed' || status === 'to_quiz') return status;
  if (status === 'mastered') return 'reviewed';
  if (status === 'in_progress') return 'to_quiz';
  return 'to_quiz';
};

const getStatusLabel = (status) => {
  const normalized = normalizeStatus(status);
  if (normalized === 'to_review') return '待复习';
  if (normalized === 'reviewed') return '已复习';
  return '待测验';
};

const getStatusStyle = (status) => {
  const normalized = normalizeStatus(status);
  if (normalized === 'to_review') {
    return { background: '#fef3c7', color: '#92400e', borderColor: '#fbbf24' };
  }
  if (normalized === 'reviewed') {
    return { background: '#ecfdf3', color: '#065f46', borderColor: '#6ee7b7' };
  }
  return { background: '#e0f2fe', color: '#1d4ed8', borderColor: '#93c5fd' };
};

const statusOptions = [
  { value: 'all', label: '全部' },
  { value: 'to_quiz', label: '待测验' },
  { value: 'to_review', label: '待复习' },
  { value: 'reviewed', label: '已复习' },
];

function DashboardPage() {
  const [knowledgePoints, setKnowledgePoints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [contextMenu, setContextMenu] = useState(null);

  useEffect(() => {
    const fetchKnowledgePoints = async () => {
      try {
        setLoading(true);
        const response = await apiClient.get('/knowledge-points');
        setKnowledgePoints(response.data);
      } catch (err) {
        console.error('获取知识点失败:', err);
        setError('获取知识点失败，请稍后再试');
      } finally {
        setLoading(false);
      }
    };

    fetchKnowledgePoints();
  }, []);

  // 当知识点列表变化时，重新渲染mermaid图表
  useEffect(() => {
    if (!loading && knowledgePoints.length > 0) {
      setTimeout(() => {
        mermaid.contentLoaded();
      }, 100);
    }
  }, [knowledgePoints, loading]);

  // 关闭右键菜单
  useEffect(() => {
    const handleClickOutside = () => {
      setContextMenu(null);
    };
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        setContextMenu(null);
      }
    };
    if (contextMenu) {
      document.addEventListener('click', handleClickOutside);
      document.addEventListener('keydown', handleEscape);
      return () => {
        document.removeEventListener('click', handleClickOutside);
        document.removeEventListener('keydown', handleEscape);
      };
    }
  }, [contextMenu]);

  const handleDelete = useCallback(async (id) => {
    if (window.confirm('确定要删除这个知识点吗？此操作不可撤销。')) {
      try {
        console.log('尝试删除知识点，ID:', id);
        const response = await apiClient.delete(`/knowledge-points/${id}`);
        console.log('删除响应:', response.data);
        
        // 使用函数式更新，避免依赖 knowledgePoints
        setKnowledgePoints(prev => prev.filter(point => point._id !== id));
        alert(response.data.msg || '知识点删除成功');
      } catch (err) {
        console.error('删除知识点失败:', err);
        console.error('错误响应:', err.response?.data);
        
        // 提供更具体的错误信息
        const errorMessage = err.response?.data?.msg 
          || '删除知识点失败，请稍后再试';
        alert(errorMessage);
      }
    }
  }, []);

  const updateStatus = useCallback(async (id, status) => {
    try {
      const reviewList = status === 'to_review';
      await apiClient.put(`/knowledge-points/${id}`, { status, reviewList });
      setKnowledgePoints((prev) =>
        prev.map((point) =>
          point._id === id ? { ...point, status, reviewList } : point
        )
      );
      setContextMenu(null); // 关闭右键菜单
    } catch (err) {
      console.error('更新状态失败:', err);
      alert('更新状态失败，请稍后再试');
    }
  }, []);

  // 处理右键菜单
  const handleContextMenu = useCallback((e, knowledgePointId) => {
    e.preventDefault();
    e.stopPropagation();
    setContextMenu({
      x: e.clientX,
      y: e.clientY,
      knowledgePointId
    });
  }, []);

  // 解析mermaid代码块（支持内容被 HTML 包裹且实体被转义的场景）
  const parseMermaidBlocks = useCallback((content) => {
    if (!content) return [];
    
    const decoded = decodeHtmlEntities(content);
    const text = extractTextFromHtml(decoded);
    const blocks = [];
    
    // 1. 尝试找标准 markdown 代码块：```mermaid...```
    const mermaidRegex = /```\s*mermaid\s*([\s\S]*?)```/gi;
    let match;

    while ((match = mermaidRegex.exec(text)) !== null) {
      const cleaned = cleanMermaidCode(match[1]);
      if (cleaned) {
        blocks.push(cleaned);
      }
    }

    // 2. mermaidgraph/flowchart 无空格格式
    if (blocks.length === 0) {
      const mermaidInlineRegex = /mermaid\s*((?:graph|flowchart|sequenceDiagram|classDiagram)[^\n]*(?:\n[^\n]*)*?)(?=\nmermaid|$)/gi;
      let inlineMatch;
      while ((inlineMatch = mermaidInlineRegex.exec(text)) !== null) {
        const code = inlineMatch[1];
        const cleaned = cleanMermaidCode(code);
        if (cleaned) {
          blocks.push(cleaned);
          break;
        }
      }
    }

    // 3. 行内 graph/flowchart
    if (blocks.length === 0) {
      const graphRegex = /(graph|flowchart)\s+(TD|LR|RL|TB)?[\s\S]*?(?=\n|$)/gi;
      let graphMatch;
      while ((graphMatch = graphRegex.exec(text)) !== null) {
        const cleaned = cleanMermaidCode(graphMatch[0]);
        if (cleaned) {
          blocks.push(cleaned);
        }
      }
    }

    // 4. 如果整体像 mermaid 代码
    if (blocks.length === 0 && /(graph|flowchart|sequenceDiagram|classDiagram)/i.test(text)) {
      const cleaned = cleanMermaidCode(text);
      if (cleaned) {
        blocks.push(cleaned);
      }
    }

    return blocks;
  }, []);
    
  // 数学公式现在通过ReactMarkdown和rehype-katex统一渲染
  
  const renderTextWithBreaks = (text, keyPrefix) => {
    const parts = String(text || '').split('\n');
    return parts.map((part, idx) => (
      <React.Fragment key={`${keyPrefix}-br-${idx}`}>
        {part}
        {idx < parts.length - 1 && <br />}
      </React.Fragment>
    ));
  };

  // 数学公式渲染（KaTeX）- 使用 memo 优化
  const MathComponent = memo(({ formula, displayMode = false }) => {
    const containerRef = React.useRef(null);
    
    useEffect(() => {
      try {
        if (containerRef.current) {
          const cleaned = String(formula).trim();
          katex.render(cleaned, containerRef.current, {
            throwOnError: false,
            displayMode
          });
        }
      } catch {
        if (containerRef.current) {
          containerRef.current.textContent = `渲染失败: ${String(formula).slice(0, 200)}`;
          containerRef.current.style.color = 'red';
        }
      }
    }, [formula, displayMode]);
    
    return (
      <div 
        ref={containerRef}
        style={{ display: displayMode ? 'block' : 'inline', margin: displayMode ? '10px 0' : '0 4px' }}
      />
    );
  });

  // 渲染文本/行内/块级公式并保留换行 - 使用 memo 优化
  const MathRenderer = memo(({ content }) => {
    const [processedContent, setProcessedContent] = useState([]);
    
    useEffect(() => {
      const processContent = () => {
        const decoded = decodeAllEntities(content);
        const normalized = decoded
          .replace(/<\s*br\s*\/?>/gi, '\n')
          .replace(/<\/p>/gi, '\n');
        const text = extractTextFromHtml(normalized);
        const result = [];

        const pushInlineSegments = (segmentText) => {
          const inlineRegex = /\$([^$\n]+?)\$/g;
          let inlineLast = 0;
          let m;
          while ((m = inlineRegex.exec(segmentText)) !== null) {
            if (m.index > inlineLast) {
              result.push({ type: 'text', content: segmentText.slice(inlineLast, m.index) });
            }
            result.push({ type: 'math-inline', formula: m[1].trim() });
            inlineLast = m.index + m[0].length;
          }
          if (inlineLast < segmentText.length) {
            result.push({ type: 'text', content: segmentText.slice(inlineLast) });
          }
        };

        const blockRegex = /\$\$([\s\S]*?)\$\$/g;
        let lastIndex = 0;
        let match;

        while ((match = blockRegex.exec(text)) !== null) {
          if (match.index > lastIndex) {
            pushInlineSegments(text.slice(lastIndex, match.index));
          }
          result.push({ type: 'math-block', formula: match[1].trim() });
          lastIndex = match.index + match[0].length;
        }

        if (lastIndex < text.length) {
          pushInlineSegments(text.slice(lastIndex));
        }

        setProcessedContent(result);
      };

      processContent();
    }, [content]);
    
    return (
      <div style={{ whiteSpace: 'pre-wrap' }}>
        {processedContent.map((item, index) => {
          if (item.type === 'text') {
            return renderTextWithBreaks(item.content, `text-${index}`);
          } else if (item.type === 'math-block') {
            return <MathComponent key={`math-block-${index}`} formula={item.formula} displayMode />;
          } else if (item.type === 'math-inline') {
            return <MathComponent key={`math-inline-${index}`} formula={item.formula} displayMode={false} />;
          }
          return null;
        })}
      </div>
    );
  });

  // 将文本与 mermaid 按顺序混排渲染
  const renderContent = (content) => {
    if (!content) return null;
    
    const decoded = decodeAllEntities(content);
    const normalized = decoded
      .replace(/<\s*br\s*\/?>/gi, '\n')
      .replace(/<\/p>/gi, '\n')
      .replace(/<\s*p[^>]*>/gi, '\n');

    let segments = [];
    const mermaidRegex = /```\s*mermaid\s*([\s\S]*?)```/gi;
    let lastIndex = 0;
    let match;

    while ((match = mermaidRegex.exec(normalized)) !== null) {
      if (match.index > lastIndex) {
        segments.push({ type: 'text', value: normalized.slice(lastIndex, match.index) });
      }
      segments.push({ type: 'mermaid', value: match[1] });
      lastIndex = match.index + match[0].length;
    }
    if (lastIndex < normalized.length) {
      segments.push({ type: 'text', value: normalized.slice(lastIndex) });
    }

    // 若未找到代码块，尝试行内 graph/flowchart
    if (segments.length === 0) {
      const inlineBlocks = parseMermaidBlocks(normalized);
      if (inlineBlocks.length > 0) {
        segments.push({ type: 'text', value: normalized });
        segments.push(...inlineBlocks.map(code => ({ type: 'mermaid', value: code })));
      } else {
        segments.push({ type: 'text', value: normalized });
      }
    }

    // 如果未找到位置，但能解析到 mermaid，则剥离原始代码后再追加图表
    if (
      segments.length === 1 &&
      segments[0].type === 'text'
    ) {
      const fallbackBlocks = parseMermaidBlocks(normalized);
      if (fallbackBlocks.length > 0) {
        const stripped = normalized.replace(/```\s*mermaid[\s\S]*?```/gi, '');
        segments = [{ type: 'text', value: stripped }];
        fallbackBlocks.forEach((b) => segments.push({ type: 'mermaid', value: b }));
      }
    }

    return (
      <div>
        {segments.map((seg, idx) => {
          if (seg.type === 'text') {
            return <MathRenderer key={`txt-${idx}`} content={seg.value} />;
            }
          if (seg.type === 'mermaid') {
            return (
              <div key={`m-${idx}`} style={{ margin: '12px 0' }}>
                <MermaidComponent code={seg.value} />
              </div>
            );
          }
          return null;
        })}
      </div>
    );
  };

  // 优化的Mermaid图表渲染组件 - 使用 memo 优化
  const MermaidComponent = memo(({ code }) => {
    const [error, setError] = useState(null);
    const [svgContent, setSvgContent] = useState('');
    const [loading, setLoading] = useState(false);
    
    useEffect(() => {
      let mounted = true;
      
      // 重置状态
      setError(null);
      setSvgContent('');
      setLoading(true);
      
      const renderMermaid = async () => {
        if (!code || !code.trim()) {
          setLoading(false);
          return;
        }
        
        try {
          // 生成唯一ID
          const chartId = `mermaid-chart-${Date.now()}`;
          
          // 先全面清理 mermaid 代码
          let renderCode = cleanMermaidCode(code);
          console.log(`🧹 DashboardPage: 清理后的mermaid代码:`, renderCode);
          
          // 基础语法修复 - 只保留必要的修复
          renderCode = renderCode
            .replace(/([A-Za-z0-9_]+):([^;\n]+)/g, '$1: $2')
            .replace(/\s*-->\s*/g, ' --> ')
            .trim();
            
          // 确保图表类型声明正确
          if (!/^\s*(graph|flowchart)\s+(TD|LR|RL|TB)/i.test(renderCode)) {
            if (/^\s*(graph|flowchart)/i.test(renderCode)) {
              renderCode = renderCode.replace(/(graph|flowchart)\s*/i, '$1 TD ');
            } else {
              // 如果没有图表类型声明，默认为graph TD
              renderCode = `graph TD\n${renderCode}`;
            }
          }
          
          // 语法检查
          try {
            mermaid.parse(renderCode);
          } catch (parseErr) {
            console.error('Mermaid parse error:', parseErr?.message || parseErr);
            if (mounted) {
              setError('Mermaid 语法错误: ' + (parseErr?.message || '未知错误'));
            }
            return;
          }
          
          // 渲染图表
          const result = await mermaid.render(chartId, renderCode);
          const svg = (typeof result === 'string') ? result : (result?.svg || '');

          if (mounted) {
            setSvgContent(svg);
          }
        } catch (err) {
          if (mounted) {
            setError(err.message || '图表渲染失败，请检查语法');
          }
        } finally {
          if (mounted) {
            setLoading(false);
          }
        }
      };
      
      renderMermaid();
      
      return () => {
        mounted = false;
      };
    }, [code]);
    
    if (error) {
      return (
        <div className="mermaid-error" style={{ 
          color: 'red', 
          padding: '10px', 
          border: '1px solid red', 
          borderRadius: '4px', 
          margin: '10px 0' 
        }}>
          <strong>图表渲染错误:</strong> {error}
          <details style={{ marginTop: '10px' }}>
            <summary>查看原始代码</summary>
            <pre style={{ 
              background: '#f5f5f5', 
              padding: '10px', 
              borderRadius: '4px', 
              overflowX: 'auto' 
            }}>
              {code}
            </pre>
          </details>
        </div>
      );
    }
    
    if (loading) {
      return (
        <div className="mermaid-loading" style={{ 
          margin: '20px 0', 
          padding: '20px', 
          textAlign: 'center', 
          background: '#f5f5f5', 
          borderRadius: '4px' 
        }}>
          正在渲染图表...
        </div>
      );
    }
    
    return (
      <div className="mermaid-container" style={{ 
        margin: '20px 0', 
        background: '#ffffff', 
        borderRadius: '6px',
        border: '1px solid #e0e0e0',
        overflowX: 'auto'
      }}>
        <div 
          className="mermaid"
          style={{ 
            width: '100%', 
            padding: '15px 0'
          }}
          dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(svgContent, {
            USE_PROFILES: { svg: true, svgFilters: true },
            ADD_TAGS: ['style', 'foreignObject'],
            ADD_ATTR: [
              'style', 'class', 'id', 'font-family', 'font-size',
              'fill', 'stroke', 'text-anchor', 'dominant-baseline', 'xlink:href'
            ]
          }) }}
        />
      </div>
    );
  });

  // 使用 useMemo 优化过滤逻辑，避免每次渲染都重新计算
  const filteredKnowledgePoints = useMemo(() => {
    let filtered = knowledgePoints;
    
    // 先按状态过滤
    if (filterStatus !== 'all') {
      filtered = filtered.filter(point => 
        normalizeStatus(point.status) === filterStatus
      );
    }
    
    // 再按搜索词过滤
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(point => {
        const titleMatch = point.title.toLowerCase().includes(term);
        const contentMatch = (point.content || '').toLowerCase().includes(term);
        return titleMatch || contentMatch;
      });
    }
    
    return filtered;
  }, [knowledgePoints, filterStatus, searchTerm]);

  // 使用 useMemo 优化最新更新时间计算
  const latestUpdated = useMemo(() => {
    return knowledgePoints[0]?.updatedAt
      ? new Date(knowledgePoints[0].updatedAt).toLocaleString()
      : '--';
  }, [knowledgePoints]);

  if (loading) {
    return <div style={{ padding: '32px', textAlign: 'center', color: '#374151' }}>正在加载...</div>;
  }

  if (error) {
    return <div style={{ padding: '20px', textAlign: 'center', color: 'red' }}>错误: {error}</div>;
  }

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>仪表盘 · 知识点管理</h1>
          <p style={styles.subTitle}>快速概览、编辑、删除知识点，并渲染公式与图表</p>
        </div>
        <Link to="/knowledge-points/new">
          <button style={styles.primaryBtn}>+ 添加知识点</button>
        </Link>
      </div>

      <div style={styles.searchBarContainer}>
        <input
          type="text"
          placeholder="搜索知识点标题或内容..."
          style={styles.searchInput}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div style={styles.filterGroup}>
        {statusOptions.map((opt) => (
          <button
            key={opt.value}
            style={{ 
              ...styles.filterBtn, 
              ...(filterStatus === opt.value ? styles.filterBtnActive : {}) 
            }}
            onClick={() => setFilterStatus(opt.value)}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div style={styles.statsBar}>
        <div style={styles.statCard}>
          <div style={styles.statLabel}>知识点总数</div>
          <div style={styles.statValue}>{knowledgePoints.length}</div>
        </div>

        <div style={styles.statCard}>
          <div style={styles.statLabel}>最近更新时间</div>
          <div style={styles.statValue}>{latestUpdated}</div>
        </div>
      </div>

      <div style={styles.listWrapper}>
        {filteredKnowledgePoints.length === 0 ? (
          <div style={styles.empty}>{searchTerm ? `没有找到包含 "${searchTerm}" 的知识点` : '暂无知识点，请先添加'}</div>
        ) : (
          filteredKnowledgePoints.map((point) => (
            <div 
              key={point._id} 
              style={styles.item}
              onContextMenu={(e) => handleContextMenu(e, point._id)}
            >
              <h3 style={styles.itemTitle}>{point.title}</h3>

              <div style={styles.badgeRow}>
                <span style={styles.badge}>包含公式：{(/\$[^$]+\$|\$\$[\s\S]+?\$\$/).test(point.content || '') ? '是' : '否'}</span>
                <span style={styles.badge}>字数约：{(point.content || '').length}</span>
                <span style={{ ...styles.statusPill, ...getStatusStyle(point.status) }}>
                  {getStatusLabel(point.status)}
                </span>
              </div>

              <div style={styles.contentBox}>
                {renderContent(point.content)}
              </div>

              <div style={{...styles.actions, marginTop: 'auto', paddingTop: '12px'}}>
                    <Link to={`/knowledge-points/${point._id}`}>
                  <button style={styles.secondaryBtn}>查看详情</button>
                </Link>
                    <Link to={`/knowledge-points/edit/${point._id}`}>
                  <button style={styles.secondaryBtn}>编辑</button>
                </Link>
                <Link to={`/feynman/${point._id}`}>
                  <button style={styles.secondaryBtn}>开始复述</button>
                </Link>
                <Link to={`/quiz/${point._id}`}>
                  <button style={styles.secondaryBtn}>开始测评</button>
                    </Link>
                    <button 
                  style={styles.dangerBtn}
                      onClick={() => handleDelete(point._id)}
                    >
                      删除
                    </button>
                  </div>
                </div>
          ))
        )}
      </div>

      {/* 右键菜单 */}
      {contextMenu && (() => {
        const currentPoint = knowledgePoints.find(p => p._id === contextMenu.knowledgePointId);
        const currentStatus = normalizeStatus(currentPoint?.status);
        return (
          <div
            style={{
              ...styles.contextMenu,
              left: `${contextMenu.x}px`,
              top: `${contextMenu.y}px`
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                ...styles.contextMenuItem,
                ...(currentStatus === 'to_quiz' ? { background: '#e0f2fe', color: '#1d4ed8' } : {})
              }}
              onClick={() => updateStatus(contextMenu.knowledgePointId, 'to_quiz')}
              onMouseEnter={(e) => {
                if (currentStatus !== 'to_quiz') {
                  e.target.style.background = '#f3f4f6';
                }
              }}
              onMouseLeave={(e) => {
                if (currentStatus !== 'to_quiz') {
                  e.target.style.background = 'transparent';
                }
              }}
            >
              {currentStatus === 'to_quiz' ? '✓ ' : ''}标记为待测验
            </div>
            <div
              style={{
                ...styles.contextMenuItem,
                ...(currentStatus === 'to_review' ? { background: '#fef3c7', color: '#92400e' } : {})
              }}
              onClick={() => updateStatus(contextMenu.knowledgePointId, 'to_review')}
              onMouseEnter={(e) => {
                if (currentStatus !== 'to_review') {
                  e.target.style.background = '#f3f4f6';
                }
              }}
              onMouseLeave={(e) => {
                if (currentStatus !== 'to_review') {
                  e.target.style.background = 'transparent';
                }
              }}
            >
              {currentStatus === 'to_review' ? '✓ ' : ''}标记为待复习
            </div>
            <div
              style={{
                ...styles.contextMenuItem,
                ...(currentStatus === 'reviewed' ? { background: '#ecfdf3', color: '#065f46' } : {})
              }}
              onClick={() => updateStatus(contextMenu.knowledgePointId, 'reviewed')}
              onMouseEnter={(e) => {
                if (currentStatus !== 'reviewed') {
                  e.target.style.background = '#f3f4f6';
                }
              }}
              onMouseLeave={(e) => {
                if (currentStatus !== 'reviewed') {
                  e.target.style.background = 'transparent';
                }
              }}
            >
              {currentStatus === 'reviewed' ? '✓ ' : ''}标记为已复习
                  </div>
                </div>
        );
      })()}
    </div>
  );
}

export default DashboardPage;