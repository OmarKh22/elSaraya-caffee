"use client";

import { Suspense, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  Sparkles,
  AdaptiveDpr,
  PerformanceMonitor,
} from "@react-three/drei";
import * as THREE from "three";
import { Dallah, SPOUT_TIP, LID_TOP } from "./Dallah";
import { CoffeeBeans } from "./CoffeeBeans";
import { Steam } from "./Steam";

/** كاميرا سينمائية تتنفس مع حركة الماوس */
function CameraRig() {
  useFrame((state, delta) => {
    const { camera, pointer } = state;
    const scroll = Math.min(1, window.scrollY / Math.max(1, window.innerHeight));
    camera.position.x = THREE.MathUtils.damp(camera.position.x, pointer.x * 0.6, 2.2, delta);
    camera.position.y = THREE.MathUtils.damp(
      camera.position.y,
      2.35 + pointer.y * 0.4 - scroll * 0.7,
      2.2,
      delta
    );
    camera.position.z = THREE.MathUtils.damp(camera.position.z, 7.1 + scroll * 0.9, 2.2, delta);
    camera.lookAt(0, 1.25, 0);
  });
  return null;
}

/** منصة العرض — أزرق ليلي بإطار ذهبي */
function Platform() {
  return (
    <group>
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <cylinderGeometry args={[1.9, 2.02, 0.1, 72]} />
        <meshStandardMaterial color="#151d52" metalness={0.55} roughness={0.32} />
      </mesh>
      <mesh position={[0, 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.82, 1.9, 72]} />
        <meshStandardMaterial
          color="#c5a04a"
          metalness={1}
          roughness={0.28}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0, 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.35, 2.39, 72]} />
        <meshStandardMaterial
          color="#2a3570"
          metalness={0.8}
          roughness={0.4}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

/** بيئة انعكاسات محلية بالكامل — بدون أي تحميل خارجي */
function LuxeEnvironment() {
  return (
    <Environment resolution={256} frames={1}>
      <color attach="background" args={["#0b1030"]} />
      {/* إضاءة ذهبية دافئة من الأعلى */}
      <Lightformer
        intensity={5}
        color="#ffe0a8"
        position={[0, 5, -9]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={[10, 10, 1]}
      />
      {/* أضواء ملكية زرقاء من الجانبين */}
      <Lightformer
        intensity={2.4}
        color="#5d74e8"
        position={[-6, 2, -2]}
        rotation={[0, Math.PI / 2, 0]}
        scale={[7, 3, 1]}
      />
      <Lightformer
        intensity={2}
        color="#4257c9"
        position={[6, 1, 2]}
        rotation={[0, -Math.PI / 2, 0]}
        scale={[7, 3, 1]}
      />
      {/* شرائط ذهبية رأسية لانعكاسات معدنية حادة */}
      <Lightformer
        intensity={3.2}
        color="#f6d488"
        position={[2.5, 3, 3]}
        rotation={[0, -Math.PI / 4, Math.PI / 6]}
        scale={[1.2, 5, 1]}
      />
      <Lightformer
        intensity={2.6}
        color="#f0c66e"
        position={[-3, 2.5, 3.5]}
        rotation={[0, Math.PI / 4, -Math.PI / 6]}
        scale={[1.2, 4.5, 1]}
      />
      {/* تعبئة خفيفة من الأمام */}
      <Lightformer
        intensity={1.4}
        color="#fdf6e8"
        position={[0, 1.5, 8]}
        scale={[6, 2.5, 1]}
      />
    </Environment>
  );
}

export default function HeroScene({ isMobile = false }: { isMobile?: boolean }) {
  const beanCount = isMobile ? 8 : 15;
  const steamCount = isMobile ? 7 : 12;
  const sparkleCount = isMobile ? 32 : 80;

  const fog = useMemo(() => new THREE.Fog("#101538", 8.5, 15), []);

  return (
    <Canvas
      dpr={[1, 1.8]}
      camera={{ position: [0, 2.35, 7.1], fov: 38, near: 0.1, far: 40 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      }}
      style={{ background: "transparent" }}
      onCreated={({ scene }) => {
        scene.fog = fog;
      }}
    >
      <PerformanceMonitor factor={1}>
        <AdaptiveDpr pixelated={false} />
        <Suspense fallback={null}>
          <CameraRig />
          <LuxeEnvironment />

          {/* الإضاءة السينمائية */}
          <ambientLight intensity={0.32} color="#33407f" />
          <directionalLight
            position={[4.5, 6.5, 3.5]}
            intensity={1.25}
            color="#ffd9a0"
            castShadow={!isMobile}
            shadow-mapSize={[1024, 1024]}
          />
          <spotLight
            position={[-5.5, 3.5, -4.5]}
            intensity={95}
            angle={0.5}
            penumbra={0.8}
            color="#5b74ff"
          />
          <pointLight position={[0.9, 2.9, 0.6]} intensity={2.4} color="#ffca7a" distance={6} />

          <Platform />

          <Dallah />
          <CoffeeBeans count={beanCount} />
          <Steam spoutTip={SPOUT_TIP} lidTop={LID_TOP} count={steamCount} />
          <Sparkles
            count={sparkleCount}
            scale={[9, 5.5, 9]}
            position={[0, 2.2, 0]}
            size={2.2}
            speed={0.32}
            opacity={0.5}
            color="#e3c884"
          />

          <ContactShadows
            position={[0, 0.01, 0]}
            opacity={0.62}
            scale={9}
            blur={2.7}
            far={4.5}
            color="#05081f"
            frames={isMobile ? 1 : undefined}
          />
        </Suspense>
      </PerformanceMonitor>
    </Canvas>
  );
}
