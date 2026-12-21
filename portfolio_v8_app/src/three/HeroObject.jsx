import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Float, Lightformer, PresentationControls, RoundedBox } from '@react-three/drei';
import { useInView } from './use3D.js';

const IRIS = '#5b4cff';
const LAGOON = '#1fb5a5';
const PEACH = '#ffb39c';
const SKY = '#8cc8ff';

// A little glossy "chip core": a faceted gem wrapped in a wireframe shell,
// with two tiny components orbiting it — robotics meets electronics.
function Core({ lite }) {
  const shell = useRef();
  const orbit = useRef();
  useFrame((_, dt) => {
    if (shell.current) { shell.current.rotation.y += dt * 0.25; shell.current.rotation.x += dt * 0.12; }
    if (orbit.current) orbit.current.rotation.z += dt * 0.6;
  });
  const detail = lite ? 1 : 2;
  return (
    <group>
      <mesh castShadow>
        <icosahedronGeometry args={[0.95, 0]} />
        <meshPhysicalMaterial color={IRIS} roughness={0.12} metalness={0.15} clearcoat={1} clearcoatRoughness={0.08} iridescence={1} iridescenceIOR={1.4} flatShading />
      </mesh>
      <mesh ref={shell} scale={1.42}>
        <icosahedronGeometry args={[1, detail]} />
        <meshBasicMaterial color={LAGOON} wireframe transparent opacity={0.55} />
      </mesh>
      <group ref={orbit} rotation={[1.1, 0.3, 0]}>
        <RoundedBox args={[0.34, 0.34, 0.12]} radius={0.05} position={[1.9, 0, 0]}>
          <meshPhysicalMaterial color={PEACH} roughness={0.25} clearcoat={1} />
        </RoundedBox>
        <mesh position={[-1.9, 0, 0]}>
          <sphereGeometry args={[0.16, 24, 24]} />
          <meshPhysicalMaterial color={SKY} roughness={0.2} clearcoat={1} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.9, 0.008, 8, 96]} />
          <meshBasicMaterial color={IRIS} transparent opacity={0.35} />
        </mesh>
      </group>
    </group>
  );
}

export default function HeroObject({ lite = false }) {
  const wrap = useRef(null);
  const inView = useInView(wrap);
  return (
    <div ref={wrap} className="size-full" style={{ touchAction: 'pan-y' }}>
      <Canvas
        frameloop={inView ? 'always' : 'never'}
        dpr={lite ? [1, 1.5] : [1, 2]}
        camera={{ position: [0, 0, 6], fov: 38 }}
        gl={{ antialias: !lite, alpha: true, powerPreference: 'low-power' }}
        aria-hidden="true"
      >
        <ambientLight intensity={0.7} />
        <directionalLight position={[3, 4, 5]} intensity={1.6} />
        {/* local studio light — no network HDR download */}
        <Environment resolution={lite ? 64 : 256}>
          <Lightformer intensity={2.2} position={[0, 3, 4]} scale={[6, 2, 1]} color="#ffffff" />
          <Lightformer intensity={1.6} position={[-4, 0, 2]} scale={[2, 6, 1]} color={SKY} />
          <Lightformer intensity={1.4} position={[4, -1, 2]} scale={[2, 6, 1]} color={PEACH} />
        </Environment>
        {lite ? (
          <Float speed={1.6} rotationIntensity={0.8} floatIntensity={0.9}><Core lite /></Float>
        ) : (
          <PresentationControls global={false} cursor snap rotation={[0.1, -0.3, 0]} polar={[-0.6, 0.6]} azimuth={[-1, 1]} config={{ mass: 1, tension: 170, friction: 22 }}>
            <Float speed={1.6} rotationIntensity={0.8} floatIntensity={0.9}><Core /></Float>
          </PresentationControls>
        )}
      </Canvas>
    </div>
  );
}
