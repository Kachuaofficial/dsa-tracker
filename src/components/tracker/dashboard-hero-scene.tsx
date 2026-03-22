"use client";

import { OrbitControls, Sparkles } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { Suspense, useMemo, useRef } from "react";
import * as THREE from "three";

function CoreCluster() {
  const group = useRef<THREE.Group>(null);
  const nodes = useMemo(
    () =>
      Array.from({ length: 16 }, (_, index) => {
        const angle = (index / 16) * Math.PI * 2;
        const radius = 1.6 + (index % 3) * 0.4;
        const y = ((index % 5) - 2) * 0.35;
        return {
          position: [
            Math.cos(angle) * radius,
            y,
            Math.sin(angle) * radius,
          ] as [number, number, number],
          scale: 0.1 + (index % 4) * 0.05,
          color: index % 2 === 0 ? "#6ee7f9" : "#7c3aed",
        };
      }),
    [],
  );

  useFrame((state, delta) => {
    if (!group.current) {
      return;
    }

    group.current.rotation.y += delta * 0.18;
    group.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.35) * 0.18;
    group.current.position.y = Math.sin(state.clock.elapsedTime * 0.6) * 0.08;
  });

  return (
    <group ref={group}>
      <mesh>
        <icosahedronGeometry args={[1.35, 8]} />
        <meshPhysicalMaterial
          color="#54d2ff"
          emissive="#1d4ed8"
          emissiveIntensity={1.4}
          roughness={0.1}
          metalness={0.3}
          clearcoat={1}
          clearcoatRoughness={0.08}
          transparent
          opacity={0.9}
        />
      </mesh>

      <mesh rotation={[Math.PI / 3, 0, 0]}>
        <torusGeometry args={[2.6, 0.05, 16, 120]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.45} />
      </mesh>

      <mesh rotation={[-Math.PI / 4, Math.PI / 6, 0]}>
        <torusGeometry args={[3.15, 0.04, 16, 120]} />
        <meshBasicMaterial color="#8b5cf6" transparent opacity={0.35} />
      </mesh>

      {nodes.map((node) => (
        <mesh key={node.position.join("-")} position={node.position} scale={node.scale}>
          <sphereGeometry args={[1, 24, 24]} />
          <meshStandardMaterial
            color={node.color}
            emissive={node.color}
            emissiveIntensity={0.9}
            roughness={0.2}
            metalness={0.4}
          />
        </mesh>
      ))}
    </group>
  );
}

export default function DashboardHeroScene() {
  return (
    <div className="relative h-[340px] w-full overflow-hidden rounded-[32px] border border-white/10 bg-[radial-gradient(circle_at_top,#60a5fa22,transparent_40%),radial-gradient(circle_at_bottom,#8b5cf622,transparent_35%),linear-gradient(180deg,#08101f_0%,#050816_100%)]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.08),transparent_55%)]" />
      <Canvas camera={{ position: [0, 0, 7], fov: 42 }} dpr={[1, 1.5]}>
        <Suspense fallback={null}>
          <color attach="background" args={["#050816"]} />
          <fog attach="fog" args={["#050816", 7, 12]} />
          <ambientLight intensity={0.55} />
          <directionalLight position={[4, 5, 3]} intensity={1.8} color="#dbeafe" />
          <pointLight position={[-4, -2, -1]} intensity={3.5} color="#8b5cf6" />
          <pointLight position={[3, 2, 4]} intensity={3.2} color="#22d3ee" />
          <Sparkles
            count={60}
            scale={[9, 6, 6]}
            speed={0.45}
            opacity={0.7}
            color="#dbeafe"
            size={2.2}
          />
          <CoreCluster />
          <OrbitControls
            enablePan={false}
            enableZoom={false}
            autoRotate
            autoRotateSpeed={0.45}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}
