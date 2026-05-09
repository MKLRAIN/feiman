import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ReactECharts from 'echarts-for-react';
import apiClient from '../api/axios';

function GraphPage() {
  const [option, setOption] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isEmpty, setIsEmpty] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await apiClient.get('/graph/knowledge-map');
        const graphData = res.data || { nodes: [], links: [] };

        if (!graphData.nodes || graphData.nodes.length === 0) {
          setIsEmpty(true);
          setOption(null);
          return;
        }

        const chartOption = {
          backgroundColor: 'transparent',
          tooltip: {
            formatter: (params) => {
              if (params.dataType === 'node') {
                const value = params.data.value || '';
                return `<b>${params.data.name}</b><br/>${value}`;
              }
              return '';
            },
          },
          animationDuration: 800,
          animationEasing: 'quadraticOut',
          series: [
            {
              type: 'graph',
              layout: 'force',
              data: graphData.nodes.map((node) => ({
                ...node,
                itemStyle: {
                  color:
                    node.status === 'mastered'
                      ? '#4CAF50'
                      : node.reviewList
                        ? '#FF9800'
                        : '#5B8FF9',
                },
              })),
              links: graphData.links,
              roam: true,
              label: {
                show: true,
                position: 'right',
                formatter: '{b}',
              },
              force: {
                repulsion: 180,
                edgeLength: 120,
              },
              emphasis: {
                focus: 'adjacency',
                lineStyle: {
                  width: 4,
                },
              },
            },
          ],
        };

        setOption(chartOption);
      } catch (e) {
        console.error('获取图谱数据失败', e);
        setError('获取图谱数据失败，请稍后重试。');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const onChartClick = (params) => {
    if (params.componentType === 'series' && params.dataType === 'node') {
      const nodeId = params.data.id;
      navigate(`/knowledge-points/${nodeId}`);
    }
  };

  const renderContent = () => {
    if (loading) {
      return (
        <div
          style={{
            height: '780px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#888',
          }}
        >
          正在生成知识图谱，请稍候...
        </div>
      );
    }

    if (error) {
      return (
        <div
          style={{
            height: '780px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'red',
          }}
        >
          {error}
        </div>
      );
    }

    if (isEmpty) {
      return (
        <div
          style={{
            height: '780px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#999',
          }}
        >
          <div style={{ fontSize: 18, marginBottom: 8 }}>暂无可展示的知识图谱</div>
          <div>请先创建几个互相引用的知识点，或在内容中提到其他知识点的标题。</div>
        </div>
      );
    }

    return (
      <ReactECharts
        option={option}
        style={{ height: '780px', width: '100%' }}
        onEvents={{ click: onChartClick }}
      />
    );
  };

  return (
    <div
      style={{
        background: 'linear-gradient(135deg, #E3F2FD 0%, #F3E5F5 50%, #FFF 100%)',
        borderRadius: '18px',
        padding: '24px 28px',
        boxShadow: '0 10px 30px rgba(0,0,0,0.08)',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 12,
        }}
      >
        <div>
          <h2 style={{ margin: 0, fontSize: 22 }}>知识图谱</h2>
          <p style={{ margin: '6px 0 0', color: '#555', fontSize: 14 }}>
            以图谱方式展示知识点之间的引用关系。拖拽节点、滚轮缩放，点击节点可跳转到对应知识点详情页。
          </p>
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            background: 'rgba(255,255,255,0.9)',
            borderRadius: 999,
            padding: '6px 14px',
            fontSize: 12,
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: '50%',
                background: '#4CAF50',
              }}
            />
            已掌握
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: '50%',
                background: '#FF9800',
              }}
            />
            复习中
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: '50%',
                background: '#5B8FF9',
              }}
            />
            其他
          </span>
        </div>
      </div>

      <div
        style={{
          marginTop: 8,
          background: 'rgba(255,255,255,0.95)',
          borderRadius: 16,
          overflow: 'hidden',
        }}
      >
        {renderContent()}
      </div>
    </div>
  );
}

export default GraphPage;


