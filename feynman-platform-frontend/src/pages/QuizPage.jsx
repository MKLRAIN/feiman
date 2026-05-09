// src/pages/QuizPage.jsx
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import apiClient from '../api/axios';

export default function QuizPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [knowledgePoint, setKnowledgePoint] = useState(null);
    const [question, setQuestion] = useState(null);
    const [selectedOption, setSelectedOption] = useState('');
    const [studentAnswer, setStudentAnswer] = useState(''); // 新增：用于简答题
    const [result, setResult] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [selectedDifficulty, setSelectedDifficulty] = useState('');

    // 样式对象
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
      header: { marginBottom: '16px' },
      title: { margin: 0, fontSize: '22px', fontWeight: 700, color: '#111827' },
      difficultySelector: { display: 'flex', gap: '10px', margin: '10px 0' },
      difficultyBtn: {
        padding: '8px 14px',
        border: '1px solid #d1d5db',
        borderRadius: '8px',
        background: '#fff',
        cursor: 'pointer'
      },
      activeBtn: {
        background: '#2563eb',
        color: '#fff',
        borderColor: '#2563eb'
      },
      questionCard: { marginTop: '16px' },
      questionText: { fontSize: '18px', marginBottom: '12px' },
      optionsContainer: { display: 'flex', flexDirection: 'column', gap: '10px' },
      optionLabel: {
        display: 'flex',
        alignItems: 'center',
        padding: '12px',
        border: '1px solid #e5e7eb',
        borderRadius: '8px',
        cursor: 'pointer'
      },
      resultCard: {
        marginTop: '16px',
        padding: '16px',
        borderRadius: '10px',
        border: '1px solid',
      },
      primaryBtn: {
        background: '#2563eb',
        color: '#fff',
        border: 'none',
        padding: '10px 16px',
        borderRadius: '10px',
        cursor: 'pointer',
        fontWeight: 600,
        marginTop: '16px'
      },
      secondaryBtn: {
        background: '#e5e7eb',
        border: 'none',
        padding: '10px 16px',
        borderRadius: '10px',
        cursor: 'pointer',
        marginLeft: '10px'
      }
    };

    // 加载知识点内容
    useEffect(() => {
        const fetchKp = async () => {
            try {
                const response = await apiClient.get(`/knowledge-points/${id}`);
                setKnowledgePoint(response.data);
            } catch (error) {
                console.error(error);
            }
        };
        fetchKp();
    }, [id]);

    // 获取题目 (增加了type参数)
    const fetchQuestion = async (difficulty, type = 'single-choice') => {
        if (!knowledgePoint) return;
        setIsLoading(true);
        setQuestion(null);
        setResult(null);
        setSelectedOption('');
        setStudentAnswer('');
        setSelectedDifficulty(difficulty);
        try {
            const response = await apiClient.post('/ai/generate-question', {
                knowledgePointContent: knowledgePoint.content,
                difficulty: difficulty,
                type: type, // 传递题目类型
            });
            setQuestion(response.data);
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };
    
    // 提交答案 (区分不同题型)
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (question.type === 'single-choice') {
            if (!selectedOption) return alert('请选择一个答案！');
            const isCorrect = selectedOption === question.answer;
            setResult({ isCorrect, explanation: question.explanation });
            if (!isCorrect) updateReviewStatus(true);
        } else if (question.type === 'short-answer') {
            if (!studentAnswer.trim()) return alert('请输入你的答案！');
            setIsLoading(true);
            try {
                const response = await apiClient.post('/ai/grade-answer', {
                    question: question.question,
                    answerKeyPoints: question.answer_key_points,
                    studentAnswer: studentAnswer,
                });
                setResult(response.data); // AI返回的结果直接就是 { isCorrect, explanation }
                if (!response.data.isCorrect) updateReviewStatus(true);
            } catch (error) {
                console.error('AI评分失败', error);
                alert('AI评分失败，请稍后重试。');
            } finally {
                setIsLoading(false);
            }
        }
    };

    const updateReviewStatus = async (needsReview) => {
        try {
            const status = needsReview ? 'to_review' : 'reviewed';
            await apiClient.put(`/knowledge-points/${id}`, { status, reviewList: needsReview });
        } catch (error) {
            console.error("更新复习状态失败", error);
        }
    };

    if (!knowledgePoint) return <p>加载知识点信息...</p>;

    // JSX 结构保持美化后的样式，但增加简答题的渲染逻辑
    return (
        <div style={styles.page}>
            <div style={styles.card}>
                <div style={styles.header}>
                    <h1 style={styles.title}>知识点测评: {knowledgePoint.title}</h1>
                </div>
                <div>
                    <p>选择难度和题型:</p>
                    <div style={styles.difficultySelector}>
                        {['基础', '中等', '困难'].map(d => (
                            <button key={d} onClick={() => fetchQuestion(d, 'single-choice')} style={{...styles.difficultyBtn, ...(selectedDifficulty === d && question?.type === 'single-choice' ? styles.activeBtn : {})}}>{d}选择题</button>
                        ))}
                        {['基础', '中等', '困难'].map(d => (
                            <button key={`${d}-sa`} onClick={() => fetchQuestion(d, 'short-answer')} style={{...styles.difficultyBtn, ...(selectedDifficulty === d && question?.type === 'short-answer' ? styles.activeBtn : {})}}>{d}简答题</button>
                        ))}
                    </div>
                </div>

                <hr style={{ border: 'none', borderTop: '1px solid #e5e7eb', margin: '16px 0' }} />

                {isLoading && <p>AI正在出题中...</p>}

                {question && !result && (
                    <form onSubmit={handleSubmit} style={styles.questionCard}>
                        <h3 style={styles.questionText}>{question.question}</h3>
                        {question.type === 'single-choice' ? (
                            <div style={styles.optionsContainer}>
                                {Object.entries(question.options).map(([key, value]) => (
                                    <label key={key} style={styles.optionLabel}>
                                        <input type="radio" name="option" value={key} checked={selectedOption === key} onChange={(e) => setSelectedOption(e.target.value)} style={{ marginRight: '10px' }} />
                                        {value}
                                    </label>
                                ))}
                            </div>
                        ) : (
                            <textarea 
                                value={studentAnswer} 
                                onChange={(e) => setStudentAnswer(e.target.value)} 
                                placeholder="在此输入你的答案..." 
                                style={{ width: '100%', minHeight: '120px', padding: '10px', borderRadius: '8px', border: '1px solid #d1d5db' }}
                            />
                        )}
                        <button type="submit" style={styles.primaryBtn} disabled={isLoading}>{isLoading ? '处理中...' : '提交答案'}</button>
                    </form>
                )}

                {result && (
                    <div style={{...styles.resultCard, borderColor: result.isCorrect ? '#10b981' : '#ef4444', background: result.isCorrect ? '#f0fdf4' : '#fef2f2'}}>
                        <h2 style={{ color: result.isCorrect ? '#059669' : '#dc2626' }}>{result.isCorrect ? '回答正确！' : '回答错误！'}</h2>
                        {question.type === 'single-choice' && <p><strong>正确答案是: {question.answer}</strong></p>}
                        <p><strong>解释:</strong> {result.explanation}</p>
                        {!result.isCorrect && <p style={{color: '#f97316'}}>该知识点已加入你的复习列表。</p>}
                        <div>
                            <button onClick={() => fetchQuestion(question.difficulty, question.type)} style={styles.primaryBtn}>再来一题</button>
                            <button onClick={() => navigate('/')} style={styles.secondaryBtn}>返回主页</button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}