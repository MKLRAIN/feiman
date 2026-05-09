// src/pages/FeynmanRecordPage.jsx
import { useReactMediaRecorder } from 'react-media-recorder';
import { useParams } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';
import apiClient from '../api/axios';

function FeynmanRecordPage() {
  const { id } = useParams(); // 知识点ID
  const [kpTitle, setKpTitle] = useState('');
  const [transcribedText, setTranscribedText] = useState('');
  const [speechSupported, setSpeechSupported] = useState(true);
  const recognitionRef = useRef(null);
  const latestTextRef = useRef('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState(null);
  const [aiError, setAiError] = useState(null);
  const [saveLoading, setSaveLoading] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');

  const styles = {
    page: {
      maxWidth: '960px',
      margin: '0 auto',
      padding: '24px',
      background: '#f5f7fb'
    },
    card: {
      background: '#fff',
      borderRadius: '12px',
      padding: '20px',
      boxShadow: '0 10px 30px rgba(0,0,0,0.08)',
      border: '1px solid #e5e7eb'
    },
    header: { marginBottom: '12px' },
    title: { margin: 0, fontSize: '22px', fontWeight: 700, color: '#111827' },
    subTitle: { margin: '6px 0 0', color: '#6b7280' },
    status: { margin: '10px 0', color: '#374151' },
    actions: { display: 'flex', gap: '10px', margin: '10px 0 16px' },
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
    audioBox: {
      margin: '10px 0 16px',
      padding: '12px',
      border: '1px solid #e5e7eb',
      borderRadius: '10px',
      background: '#f9fafb'
    },
    transcriptCard: {
      marginTop: '12px',
      padding: '12px',
      border: '1px dashed #d1d5db',
      borderRadius: '10px',
      minHeight: '120px',
      background: '#fcfcfd'
    },
    uploading: { color: '#2563eb', marginBottom: '6px' }
  };

  useEffect(() => {
    const fetchKpTitle = async () => {
      try {
        const response = await apiClient.get(`/knowledge-points/${id}`);
        setKpTitle(response.data.title || '');
      } catch (e) {
        setKpTitle('');
        console.error('获取知识点标题失败', e);
      }
    };
    fetchKpTitle();
  }, [id]);

  // 初始化浏览器语音识别（前端直接识别）
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechSupported(false);
      return;
    }
    const recog = new SpeechRecognition();
    recog.continuous = true;
    recog.interimResults = false;
    recog.lang = 'zh-CN';
    recog.onresult = (event) => {
      const results = Array.from(event.results)
        .map(r => r[0].transcript)
        .join('\n');
      setTranscribedText(results);
      latestTextRef.current = results;
    };
    recog.onerror = (e) => {
      console.error('语音识别错误', e);
    };
    recognitionRef.current = recog;
    return () => {
      recog.onresult = null;
      recog.onerror = null;
      recog.stop();
    };
  }, []);

  // 使用单一的 recorder，仅供本地回放，不再上传
  const { status, startRecording, stopRecording, mediaBlobUrl } = useReactMediaRecorder({ 
    audio: true,
    onStart: () => {
      if (recognitionRef.current) {
        try { recognitionRef.current.start(); } catch (e) { console.error('语音识别启动失败', e); }
      }
      setTranscribedText('');
      latestTextRef.current = '';
      setAiResult(null);
      setAiError(null);
    },
    onStop: () => {
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch (e) { console.error('语音识别停止失败', e); }
      }
      const text = latestTextRef.current.trim();
      if (text) {
        triggerAiReview(text);
      }
    }
  });

  const triggerAiReview = async (text) => {
    setAiLoading(true);
    setAiResult(null);
    setAiError(null);
    setSaveMsg('');
    try {
      const resp = await apiClient.post('/ai/review', {
        transcription: text,
        title: kpTitle
      });
      setAiResult(resp.data);
    } catch (error) {
      console.error('AI 批阅失败', error);
      setAiError('AI 批阅失败，请稍后再试');
    } finally {
      setAiLoading(false);
    }
  };

  const appendPolishToKnowledgePoint = async () => {
    if (!aiResult?.polish) {
      setSaveMsg('暂无可保存的润色内容');
      return;
    }
    setSaveLoading(true);
    setSaveMsg('');
    try {
      // 获取当前知识点内容
      const kpResp = await apiClient.get(`/knowledge-points/${id}`);
      const original = kpResp.data?.content || '';
      const appended = `${original}\n\n${aiResult.polish}`;

      await apiClient.put(`/knowledge-points/${id}`, {
        title: kpResp.data?.title || '',
        description: kpResp.data?.description || '',
        content: appended
      });
      setSaveMsg('已将润色内容追加到知识点');
    } catch (error) {
      console.error('保存润色内容失败', error);
      setSaveMsg('保存润色内容失败，请稍后再试');
    } finally {
      setSaveLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.header}>
          <h1 style={styles.title}>复述知识点</h1>
          <p style={styles.subTitle}>{kpTitle || '加载中...'}</p>
        </div>

        <div style={styles.status}>录音状态: {status}</div>
        
        <div style={styles.actions}>
          <button
            onClick={startRecording}
            disabled={status === 'recording'}
            style={styles.primaryBtn}
          >
            开始录音
          </button>
          <button
            onClick={stopRecording}
            disabled={status !== 'recording'}
            style={styles.secondaryBtn}
          >
            停止录音
          </button>
        </div>

        {mediaBlobUrl && (
          <div style={styles.audioBox}>
            <strong>本次录音：</strong>
            <audio src={mediaBlobUrl} controls style={{ width: '100%', marginTop: '8px' }} />
          </div>
        )}

        <h2 style={{ marginTop: '16px', color: '#111827' }}>转录文本</h2>
        <div style={styles.transcriptCard}>
          {!speechSupported && '当前浏览器不支持 Web Speech API，请更换 Chrome 等支持的浏览器。'}
          {speechSupported && (transcribedText || '暂无结果')}
        </div>

        <h2 style={{ marginTop: '16px', color: '#111827' }}>AI 教练批阅</h2>
        {aiLoading && <div style={styles.uploading}>AI教练正在批阅...</div>}
        {aiError && <div style={{ color: 'red', marginBottom: '8px' }}>{aiError}</div>}
        {aiResult && (
          <div style={{ ...styles.transcriptCard, lineHeight: '1.6' }}>
            <div><strong>润色：</strong>{aiResult.polish || '—'}</div>
            <div style={{ marginTop: '8px' }}><strong>评价：</strong>{aiResult.comment || '—'}</div>
            <div style={{ marginTop: '8px' }}><strong>分数：</strong>{aiResult.score ?? '—'}</div>
            <div style={{ marginTop: '12px' }}>
              <button
                onClick={appendPolishToKnowledgePoint}
                disabled={saveLoading}
                style={{ ...styles.primaryBtn, padding: '8px 14px' }}
              >
                {saveLoading ? '保存中...' : '追加到知识点'}
              </button>
              {saveMsg && <span style={{ marginLeft: '10px', color: saveMsg.includes('失败') ? 'red' : '#2563eb' }}>{saveMsg}</span>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default FeynmanRecordPage;
