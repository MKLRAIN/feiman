import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import apiClient from '../api/axios';

function ThreeJSPage() {
  const mountRef = useRef(null);
  const [graphData, setGraphData] = useState({ nodes: [], links: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // 获取知识图谱数据
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await apiClient.get('/graph/knowledge-map');
        const data = res.data || { nodes: [], links: [] };
        setGraphData(data);
      } catch (e) {
        console.error('获取知识图谱数据失败', e);
        setError('获取知识图谱数据失败，请稍后重试。');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Three.js 场景
  useEffect(() => {
    if (!mountRef.current) return;

    const container = mountRef.current;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b1120);

    const width = container.clientWidth;
    const height = container.clientHeight;

    const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 1000);
    camera.position.set(0, 0, 8);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.zoomSpeed = 1.5;
    controls.minDistance = 2;
    controls.maxDistance = 50;

    // 灯光
    scene.add(new THREE.AmbientLight(0xffffff, 0.5));
    const pointLight = new THREE.PointLight(0xffffff, 1.2);
    pointLight.position.set(5, 5, 5);
    scene.add(pointLight);

    const objects = [];

    if (!error && graphData.nodes && graphData.nodes.length > 0) {
      // 用知识图谱数据构建 3D 星球+连线
      const nodeMap = new Map();
      // 将星球半径从 0.4 略微缩小到 0.3，使整体更精致
      const sphereGeo = new THREE.SphereGeometry(0.3, 32, 32);

      graphData.nodes.forEach((node, index) => {
        const material = new THREE.MeshStandardMaterial({
          color: 0x3b82f6,
          emissive: 0x111827,
          metalness: 0.2,
          roughness: 0.4,
        });
        const sphere = new THREE.Mesh(sphereGeo, material);

        // 简单球壳分布
        const phi = Math.acos(2 * (index / (graphData.nodes.length + 1)) - 1);
        const theta = Math.PI * (1 + Math.sqrt(5)) * index;
        const radius = 4;
        sphere.position.set(
          radius * Math.cos(theta) * Math.sin(phi),
          radius * Math.sin(theta) * Math.sin(phi),
          radius * Math.cos(phi),
        );

        scene.add(sphere);
        objects.push(sphere);
        nodeMap.set(node.id, sphere);
      });

      const lineMaterial = new THREE.LineBasicMaterial({
        color: 0x64748b,
        transparent: true,
        opacity: 0.6,
      });

      (graphData.links || []).forEach((link) => {
        const s = nodeMap.get(link.source);
        const t = nodeMap.get(link.target);
        if (!s || !t) return;
        const geometry = new THREE.BufferGeometry().setFromPoints([
          s.position,
          t.position,
        ]);
        const line = new THREE.Line(geometry, lineMaterial);
        scene.add(line);
        objects.push(line);
      });
    } else {
      // 没有图谱数据时：渲染一个基础旋转立方体
      const geometry = new THREE.BoxGeometry(1, 1, 1);
      const material = new THREE.MeshBasicMaterial({ color: 0x22c55e });
      const cube = new THREE.Mesh(geometry, material);
      scene.add(cube);
      objects.push(cube);

      let rotationSpeedX = 0.01;
      let rotationSpeedY = 0.01;

      // 把速度挂到 cube 上，方便在动画里更新
      cube.userData.rotationSpeedX = rotationSpeedX;
      cube.userData.rotationSpeedY = rotationSpeedY;
    }

    let frameId;
    const animate = () => {
      frameId = requestAnimationFrame(animate);

      // 简单旋转效果
      objects.forEach((obj) => {
        if (obj.geometry instanceof THREE.BoxGeometry) {
          obj.rotation.x += obj.userData.rotationSpeedX || 0.01;
          obj.rotation.y += obj.userData.rotationSpeedY || 0.01;
        }
      });

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(frameId);
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement && renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement);
      }
    };
  }, [graphData, error]);

  return (
    <div
      style={{
        background: 'radial-gradient(circle at top, #1e293b 0%, #020617 40%)',
        borderRadius: 18,
        padding: 24,
        boxShadow: '0 10px 30px rgba(15,23,42,0.5)',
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
          <h2 style={{ 
            margin: 0, 
            marginBottom: 4,
            color: '#FFFFFF',
            fontSize: '28px',
            fontWeight: 700,
            textShadow: '0 2px 8px rgba(59, 130, 246, 0.5)',
            letterSpacing: '0.5px'
          }}>3D 知识宇宙</h2>
          <p style={{ margin: 0, color: '#9CA3AF', fontSize: 13 }}>
            使用 Three.js 将知识点映射为 3D 星球与星际航线，拖拽旋转、滚轮缩放，探索你的知识宇宙。
          </p>
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            background: 'rgba(15,23,42,0.85)',
            borderRadius: 999,
            padding: '6px 12px',
            fontSize: 11,
            color: '#E5E7EB',
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                background: '#3B82F6',
              }}
            />
            知识点
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <span
              style={{
                width: 16,
                height: 2,
                borderRadius: 999,
                background: '#64748B',
              }}
            />
            关联关系
          </span>
        </div>
      </div>

      {loading || error ? (
        <div
          style={{
            width: '100%',
            height: '70vh',
            borderRadius: 16,
            background: '#020617',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: error ? '#FCA5A5' : '#9CA3AF',
            fontSize: 14,
          }}
        >
          {error ? error : '正在加载 3D 知识宇宙...'}
        </div>
      ) : (
      <div
        ref={mountRef}
        style={{
          width: '100%',
          height: '70vh',
          borderRadius: 16,
          overflow: 'hidden',
        }}
      />
      )}
    </div>
  );
}

export default ThreeJSPage;


