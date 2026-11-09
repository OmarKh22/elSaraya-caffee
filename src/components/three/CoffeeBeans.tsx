"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface BeanParams {
  angle: number;
  radius: number;
  baseY: number;
  scale: number;
  phase: number;
  speed: number;
  rotSpeed: [number, number, number];
  colorIndex: number;
  beanRotation: number;
}

/** حبوب بن تطفو حول الدلة بحركة طبيعية */
export function CoffeeBeans({ count = 14 }: { count?: number }) {
  const group = useRef<THREE.Group>(null);
  const beanRefs = useRef<(THREE.Group | null)[]>([]);

  const params = useMemo<BeanParams[]>(() => {
    return Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.7;
      return {
        angle,
        radius: 1.75 + Math.random() * 1.35,
        baseY: 0.35 + Math.random() * 2.15,
        scale: 0.85 + Math.random() * 0.55,
        phase: Math.random() * Math.PI * 2,
        speed: 0.5 + Math.random() * 0.55,
        rotSpeed: [
          (Math.random() - 0.5) * 0.55,
          (Math.random() - 0.5) * 0.55,
          (Math.random() - 0.5) * 0.55,
        ],
        colorIndex: i % 3,
        beanRotation: Math.random() * Math.PI,
      };
    });
  }, [count]);

  const geos = useMemo(
    () => ({
      bean: new THREE.SphereGeometry(1, 18, 14),
      crease: new THREE.BoxGeometry(0.085, 0.013, 0.02),
    }),
    []
  );
  geos.bean.scale(0.105, 0.075, 0.056);

  const materials = useMemo(
    () =>
      ["#5a3820", "#6b4526", "#7d5330"].map(
        (c) =>
          new THREE.MeshStandardMaterial({
            color: new THREE.Color(c),
            roughness: 0.48,
            metalness: 0.08,
          })
      ),
    []
  );

  const creaseMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({ color: new THREE.Color("#2e1c10"), roughness: 0.7 }),
    []
  );

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    beanRefs.current.forEach((bean, i) => {
      if (!bean) return;
      const p = params[i];
      bean.position.y = p.baseY + Math.sin(t * p.speed + p.phase) * 0.2;
      bean.rotation.x += delta * p.rotSpeed[0];
      bean.rotation.y += delta * p.rotSpeed[1];
      bean.rotation.z += delta * p.rotSpeed[2];
    });
    if (group.current) {
      // مدار بطيء + بارالاكس عكسي للعمق
      group.current.rotation.y = t * 0.045;
      group.current.position.x = THREE.MathUtils.damp(
        group.current.position.x,
        -state.pointer.x * 0.35,
        2,
        delta
      );
    }
  });

  return (
    <group ref={group}>
      {params.map((p, i) => (
        <group
          key={i}
          ref={(el) => {
            beanRefs.current[i] = el;
          }}
          position={[
            Math.cos(p.angle) * p.radius,
            p.baseY,
            Math.sin(p.angle) * p.radius,
          ]}
          rotation={[p.beanRotation, p.beanRotation * 1.4, p.beanRotation * 0.6]}
          scale={p.scale}
        >
          <mesh geometry={geos.bean} material={materials[p.colorIndex]} castShadow />
          <mesh geometry={geos.crease} material={creaseMat} position={[0, 0, 0.045]} />
        </group>
      ))}
    </group>
  );
}
