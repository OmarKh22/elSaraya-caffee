"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/**
 * الدلة المصرية التقليدية — مبنية إجرائياً (Lathe / Tube)
 * بمواد ذهبية عتيقة وانعكاسات واقعية.
 */

const bodyProfile: [number, number][] = [
  [0.0, 0.02],
  [0.22, 0.02],
  [0.34, 0.05],
  [0.42, 0.12],
  [0.5, 0.26],
  [0.6, 0.46],
  [0.68, 0.7],
  [0.72, 0.92],
  [0.7, 1.1],
  [0.62, 1.3],
  [0.48, 1.46],
  [0.36, 1.58],
  [0.31, 1.66],
  [0.32, 1.74],
  [0.4, 1.86],
  [0.49, 1.98],
  [0.52, 2.06],
  [0.5, 2.1],
  [0.44, 2.12],
  [0.41, 2.06],
  [0.4, 2.0],
];

const lidProfile: [number, number][] = [
  [0.46, 2.1],
  [0.5, 2.16],
  [0.46, 2.24],
  [0.36, 2.34],
  [0.22, 2.43],
  [0.1, 2.49],
  [0.0, 2.52],
];

const finialProfile: [number, number][] = [
  [0.0, 2.5],
  [0.05, 2.54],
  [0.075, 2.6],
  [0.062, 2.66],
  [0.028, 2.72],
  [0.0, 2.76],
];

function lathe(points: [number, number][], segments = 72): THREE.BufferGeometry {
  return new THREE.LatheGeometry(
    points.map(([x, y]) => new THREE.Vector2(x, y)),
    segments
  );
}

export const SPOUT_TIP = new THREE.Vector3(0.72, 2.34, 0);
export const LID_TOP = new THREE.Vector3(0, 2.78, 0);

export function Dallah() {
  const group = useRef<THREE.Group>(null);

  const geos = useMemo(() => {
    const spoutCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.22, 1.42, 0),
      new THREE.Vector3(0.46, 1.5, 0),
      new THREE.Vector3(0.68, 1.76, 0),
      new THREE.Vector3(0.78, 2.06, 0),
      new THREE.Vector3(0.72, 2.32, 0),
    ]);
    const handleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.25, 0.76, 0),
      new THREE.Vector3(-0.64, 0.86, 0),
      new THREE.Vector3(-0.8, 1.2, 0),
      new THREE.Vector3(-0.66, 1.56, 0),
      new THREE.Vector3(-0.31, 1.73, 0),
    ]);
    return {
      body: lathe(bodyProfile),
      lid: lathe(lidProfile),
      finial: lathe(finialProfile, 48),
      spout: new THREE.TubeGeometry(spoutCurve, 28, 0.055, 14, false),
      spoutJoint: new THREE.SphereGeometry(0.095, 20, 16),
      spoutTip: new THREE.CylinderGeometry(0.03, 0.058, 0.1, 14),
      handle: new THREE.TubeGeometry(handleCurve, 28, 0.05, 14, false),
      handleJoint: new THREE.SphereGeometry(0.075, 18, 14),
      band: (r: number) => new THREE.TorusGeometry(r, 0.016, 10, 72),
    };
  }, []);

  const gold = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#d9b35d"),
        metalness: 1,
        roughness: 0.23,
        envMapIntensity: 1.4,
      }),
    []
  );

  const goldDark = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#a87e33"),
        metalness: 1,
        roughness: 0.34,
        envMapIntensity: 1.15,
      }),
    []
  );

  useFrame((state, delta) => {
    if (!group.current) return;
    const t = state.clock.elapsedTime;
    const scroll = Math.min(1, window.scrollY / Math.max(1, window.innerHeight));
    const g = group.current;
    // دوران هادئ + استجابة للماوس + حركة تمرير سينمائية
    g.rotation.y = t * 0.16 + scroll * 1.1;
    const targetZ = -state.pointer.x * 0.07;
    const targetX = state.pointer.y * 0.05;
    g.rotation.z = THREE.MathUtils.damp(g.rotation.z, targetZ, 3, delta);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, targetX, 3, delta);
    g.position.y = Math.sin(t * 0.8) * 0.045 + scroll * 0.35;
  });

  return (
    <group ref={group} position={[0, 0, 0]}>
      {/* الجسم */}
      <mesh geometry={geos.body} material={gold} castShadow />
      {/* الغطاء والقمة */}
      <mesh geometry={geos.lid} material={gold} castShadow />
      <mesh geometry={geos.finial} material={gold} castShadow />
      {/* البزبوز */}
      <mesh geometry={geos.spout} material={gold} castShadow />
      <mesh geometry={geos.spoutJoint} material={gold} position={[0.22, 1.42, 0]} />
      <mesh
        geometry={geos.spoutTip}
        material={gold}
        position={[0.72, 2.35, 0]}
        rotation={[0, 0, -0.18]}
      />
      {/* اليد */}
      <mesh geometry={geos.handle} material={gold} castShadow />
      <mesh geometry={geos.handleJoint} material={gold} position={[-0.25, 0.76, 0]} />
      <mesh geometry={geos.handleJoint} material={gold} position={[-0.31, 1.73, 0]} />
      {/* حليات النقش الذهبية */}
      <mesh geometry={geos.band(0.695)} material={goldDark} position={[0, 1.16, 0]} rotation={[Math.PI / 2, 0, 0]} />
      <mesh geometry={geos.band(0.335)} material={goldDark} position={[0, 1.7, 0]} rotation={[Math.PI / 2, 0, 0]} />
      <mesh geometry={geos.band(0.462)} material={goldDark} position={[0, 1.92, 0]} rotation={[Math.PI / 2, 0, 0]} />
      <mesh geometry={geos.band(0.435)} material={goldDark} position={[0, 0.11, 0]} rotation={[Math.PI / 2, 0, 0]} />
    </group>
  );
}
