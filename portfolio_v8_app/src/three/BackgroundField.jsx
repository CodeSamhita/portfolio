import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { MeshDistortMaterial } from '@react-three/drei';

// Soft 3D colour field: big, slowly morphing pastel blobs at different depths.
// The canvas is rendered at low resolution and blurred with CSS, so it's cheap
// and reads as a living gradient; the camera drifts with scroll for depth.
const BLOBS = [
  { color: '#b8b0ff', pos: [-4.2, 2.4, -2], r: 2.6, speed: 1.1 },
  { color: '#9fe7dc', pos: [4.4, 0.6, -3], r: 2.4, speed: 0.9 },
  { color: '#ffb39c', pos: [0.6, -3.2, -1.5], r: 2.1, speed: 1.3 },
  { color: '#8cc8ff', pos: [3.2, 3.4, -4], r: 1.8, speed: 1.0 },
  { color: '#d6cfff', pos: [-3.4, -2.8, -3.5], r: 1.7, speed: 1.2 },
];

function Field({ onFrame }) {
  const group = useRef();
  const frames = useRef(0);
  useFrame((state) => {
    if (++frames.current === 3) onFrame(); // really drawing now
    const t = state.clock.elapsedTime;
    const scroll = window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const g = group.current;
    if (!g) return;
    g.rotation.z = Math.sin(t * 0.05) * 0.15;
    // parallax: the field slides and turns slightly as you scroll
    g.position.y += ((scroll * 4 - 2) - g.position.y) * 0.04;
    g.rotation.y += ((scroll - 0.5) * 0.5 - g.rotation.y) * 0.04;
    g.children.forEach((m, i) => {
      m.position.x = BLOBS[i].pos[0] + Math.sin(t * 0.18 + i) * 0.6;
      m.position.y = BLOBS[i].pos[1] + Math.cos(t * 0.15 + i * 1.7) * 0.5;
    });
  });
  return (
    <group ref={group}>
      {BLOBS.map((b) => (
        <mesh key={b.color} position={b.pos}>
          <sphereGeometry args={[b.r, 48, 48]} />
          <MeshDistortMaterial color={b.color} distort={0.38} speed={b.speed} roughness={0.9} transparent opacity={0.8} />
        </mesh>
      ))}
    </group>
  );
}

export default function BackgroundField({ onFrame }) {
  return (
    <Canvas
      dpr={0.5}
      camera={{ position: [0, 0, 8], fov: 55 }}
      gl={{ antialias: false, alpha: true, powerPreference: 'low-power' }}
      style={{ position: 'absolute', inset: 0, filter: 'blur(48px) saturate(1.15)' }}
      aria-hidden="true"
    >
      <ambientLight intensity={1.6} />
      <directionalLight position={[2, 4, 6]} intensity={0.8} />
      <Field onFrame={onFrame} />
    </Canvas>
  );
}
