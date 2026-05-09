import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import apiClient from '../api/axios';
import DOMPurify from 'dompurify';
import mermaid from 'mermaid';
import katex from 'katex';
import 'katex/dist/katex.min.css';

mermaid.initialize({
  startOnLoad: false,
  securityLevel: 'loose',
  theme: 'default',
  flowchart: {
    htmlLabels: true,
    useMaxWidth: true
  }
});

function KnowledgePointDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [knowledgePoint, setKnowledgePoint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusUpdating, setStatusUpdating] = useState(false);

  const styles = {
    page: {
      padding: '24px',
      maxWidth: '960px',
      margin: '0 auto',
      background: '#f5f7fb'
    },
    card: {
      background: '#fff',
      borderRadius: '12px',
      padding: '20px',
      boxShadow: '0 10px 30px rgba(0,0,0,0.08)',
      border: '1px solid #e5e7eb',
      lineHeight: '1.7'
    },
    headerRow: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: '12px',
      flexWrap: 'wrap'
    },
    backLink: {
      display: 'inline-block',
      marginBottom: '16px',
      textDecoration: 'none',
      color: '#2563eb',
      fontWeight: 600
    },
    title: { 
        margin: '0 0 16px',
        fontSize: '24px',
        fontWeight: 700,
        color: '#111827',
        borderBottom: '1px solid #e5e7eb',
        paddingBottom: '12px'
    },
    badgeRow: { display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '4px', marginBottom: '8px' },
    statusPill: {
      padding: '6px 10px',
      borderRadius: '999px',
      fontSize: '12px',
      fontWeight: 600,
      border: '1px solid transparent'
    },
    actionRow: { display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '12px' },
    secondaryBtn: {
      background: '#e5e7eb',
      border: 'none',
      padding: '8px 12px',
      borderRadius: '8px',
      cursor: 'pointer'
    },
    primaryBtn: {
      background: '#2563eb',
      color: '#fff',
      border: 'none',
      padding: '10px 16px',
      borderRadius: '10px',
      cursor: 'pointer',
      fontWeight: 600
    },
    divider: { border: 'none', borderTop: '1px solid #e5e7eb', margin: '12px 0' }
  };

  // --- Rendering logic copied from DashboardPage --- 

  const decodeAllEntities = (text) => {
    if (!text) return '';
    let str = String(text);
    const textarea = document.createElement('textarea');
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
      return decodeAllEntities(html);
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

  const MermaidComponent = ({ code }) => {
    const containerRef = useRef(null);
    useEffect(() => {
      const renderMermaid = async () => {
        if (!code || !code.trim() || !containerRef.current) return;
        try {
          const chartId = `mermaid-chart-${Date.now()}-${Math.floor(Math.random() * 1000000)}`;
          let renderCode = cleanMermaidCode(code);
          if (!/^\s*(graph|flowchart)/i.test(renderCode)) {
            renderCode = `graph TD\n${renderCode}`;
          }
          mermaid.parse(renderCode);
          const { svg } = await mermaid.render(chartId, renderCode);
          if (containerRef.current) {
            containerRef.current.innerHTML = DOMPurify.sanitize(svg, {
                USE_PROFILES: { svg: true, svgFilters: true },
                ADD_TAGS: ['style', 'foreignObject'],
                ADD_ATTR: ['style', 'class', 'id', 'font-family', 'font-size', 'fill', 'stroke', 'text-anchor', 'dominant-baseline', 'xlink:href']
            });
          }
        } catch (err) {
          if (containerRef.current) {
            containerRef.current.innerHTML = `<div style="color: red">Mermaid render error: ${err.message}</div>`;
          }
        }
      };
      renderMermaid();
    }, [code]);
    return <div ref={containerRef} style={{ marginBottom: '12px' }}></div>;
  };

  const renderTextWithBreaks = (text, keyPrefix) => {
    const parts = String(text || '').split('\n');
    return parts.map((part, idx) => (
      <React.Fragment key={`${keyPrefix}-br-${idx}`}>
        {part}
        {idx < parts.length - 1 && <br />}
      </React.Fragment>
    ));
  };

  const MathComponent = ({ formula, displayMode = false }) => {
    const containerRef = useRef(null);
    useEffect(() => {
      try {
        if (containerRef.current) {
          katex.render(String(formula).trim(), containerRef.current, { throwOnError: false, displayMode });
        }
      } catch (e) {
        if (containerRef.current) containerRef.current.textContent = `Render failed`;
      }
    }, [formula, displayMode]);
    return <div ref={containerRef} style={{ display: displayMode ? 'block' : 'inline', margin: displayMode ? '10px 0' : '0 4px' }} />;
  };

  const MathRenderer = ({ content }) => {
    const [processed, setProcessed] = useState([]);
    useEffect(() => {
        const decoded = decodeAllEntities(content);
        const normalized = decoded.replace(/<\s*br\s*\/?>/gi, '\n').replace(/<\/p>/gi, '\n');
        const text = extractTextFromHtml(normalized);
        const result = [];
        const pushInlines = (segment) => {
            const inlineRegex = /\$([^$\n]+?)\$/g;
            let last = 0, m;
            while ((m = inlineRegex.exec(segment)) !== null) {
                if (m.index > last) result.push({ type: 'text', content: segment.slice(last, m.index) });
                result.push({ type: 'math-inline', formula: m[1].trim() });
                last = m.index + m[0].length;
            }
            if (last < segment.length) result.push({ type: 'text', content: segment.slice(last) });
        };
        const blockRegex = /\$\$([\s\S]*?)\$\$/g;
        let lastIndex = 0, match;
        while ((match = blockRegex.exec(text)) !== null) {
            if (match.index > lastIndex) pushInlines(text.slice(lastIndex, match.index));
            result.push({ type: 'math-block', formula: match[1].trim() });
            lastIndex = match.index + match[0].length;
        }
        if (lastIndex < text.length) pushInlines(text.slice(lastIndex));
        setProcessed(result);
    }, [content]);

    return (
        <div style={{ whiteSpace: 'pre-wrap' }}>
            {processed.map((item, index) => {
                if (item.type === 'text') return renderTextWithBreaks(item.content, `t-${index}`);
                if (item.type === 'math-block') return <MathComponent key={`mb-${index}`} formula={item.formula} displayMode />;
                if (item.type === 'math-inline') return <MathComponent key={`mi-${index}`} formula={item.formula} />;
                return null;
            })}
        </div>
    );
  };

  const renderContent = (content) => {
    if (!content) return null;
    const decoded = decodeAllEntities(content);
    const normalized = decoded.replace(/<\s*br\s*\/?>/gi, '\n').replace(/<\/p>/gi, '\n').replace(/<\s*p[^>]*>/gi, '\n');
    let segments = [];
    const mermaidRegex = /```\s*mermaid\s*([\s\S]*?)```/gi;
    let lastIndex = 0;
    let match;
    while ((match = mermaidRegex.exec(normalized)) !== null) {
        if (match.index > lastIndex) segments.push({ type: 'text', value: normalized.slice(lastIndex, match.index) });
        segments.push({ type: 'mermaid', value: match[1] });
        lastIndex = match.index + match[0].length;
    }
    if (lastIndex < normalized.length) segments.push({ type: 'text', value: normalized.slice(lastIndex) });

    return (
        <div>
            {segments.map((seg, idx) => {
                if (seg.type === 'text') return <MathRenderer key={`txt-${idx}`} content={seg.value} />;
                if (seg.type === 'mermaid') return <MermaidComponent key={`m-${idx}`} code={seg.value} />;
                return null;
            })}
        </div>
    );
  };

  // --- End of rendering logic ---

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

  const refreshData = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get(`/knowledge-points/${id}`);
      setKnowledgePoint(response.data);
    } catch (err) {
      setError('获取知识点失败');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (status) => {
    try {
      setStatusUpdating(true);
      const reviewList = status === 'to_review';
      await apiClient.put(`/knowledge-points/${id}`, { status, reviewList });
      await refreshData();
    } catch (err) {
      console.error('更新状态失败:', err);
      alert('更新状态失败，请稍后再试');
    } finally {
      setStatusUpdating(false);
    }
  };

  useEffect(() => {
    const fetchKnowledgePoint = async () => {
      try {
        setLoading(true);
        const response = await apiClient.get(`/knowledge-points/${id}`);
        setKnowledgePoint(response.data);
      } catch (err) {
        setError('获取知识点失败');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchKnowledgePoint();
  }, [id]);

  if (loading) return <div style={{ padding: '24px' }}>加载中...</div>;
  if (error) return <div style={{ padding: '24px', color: 'red' }}>错误: {error}</div>;
  if (!knowledgePoint) return <div style={{ padding: '24px' }}>知识点未找到</div>;

  return (
    <div style={styles.page}>
      <Link to="/dashboard" style={styles.backLink}>&larr; 返回仪表盘</Link>
      <div style={styles.card}>
        <div style={styles.headerRow}>
          <h1 style={styles.title}>{knowledgePoint.title}</h1>
          <div style={styles.badgeRow}>
            <span style={{ ...styles.statusPill, ...getStatusStyle(knowledgePoint.status) }}>
              {getStatusLabel(knowledgePoint.status)}
            </span>
          </div>
        </div>
        <div style={styles.actionRow}>
          <button
            style={styles.secondaryBtn}
            onClick={() => updateStatus('to_quiz')}
            disabled={statusUpdating}
          >
            标记待测验
          </button>
          <button
            style={styles.secondaryBtn}
            onClick={() => updateStatus('to_review')}
            disabled={statusUpdating}
          >
            加入待复习
          </button>
          <button
            style={styles.secondaryBtn}
            onClick={() => updateStatus('reviewed')}
            disabled={statusUpdating}
          >
            设为已复习
          </button>
          <button
            style={styles.primaryBtn}
            onClick={() => navigate(`/knowledge-points/edit/${id}`)}
          >
            编辑
          </button>
        </div>
        <hr style={styles.divider} />
        <div>
          {renderContent(knowledgePoint.content)}
        </div>
      </div>
    </div>
  );
}

export default KnowledgePointDetailPage;

