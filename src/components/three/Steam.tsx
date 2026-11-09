"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface Wisp {
  origin: [number, number, number];
  phase: number;
  speed: number;
  rise: number;
  sway: number;
  baseScale: number;
}

function makeSteamTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  // بقعة ناعمة بيضاوية عمودية — تشبه خيط البخار
  ctx.translate(size / 2, size / 2);
  ctx.scale(1, 1.6);
  const grad = ctx.createRadialGradient(0, 0, 4, 0, 0, size / 2 - 6);
  grad.addColorStop(0, "rgba(248,243,230,0.85)");
  grad.addColorStop(0.35, "rgba(248,243,230,0.32)");
  grad.addColorStop(1, "rgba(248,243,230,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(-size / 2, -size / 2, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/** بخار القهوة يتصاعد من البزبوز وقمة الغطاء بحركة مستمرة */
export function Steam({
  spoutTip = new THREE.Vector3(0.72, 2.34, 0),
  lidTop = new THREE.Vector3(0, 2.78, 0),
  count = 10,
}: {
  spoutTip?: THREE.Vector3;
  lidTop?: THREE.Vector3;
  count?: number;
}) {
  const texture = useMemo(makeSteamTexture, []);
  const sprites = useRef<(THREE.Sprite | null)[]>([]);

  const wisps = useMemo<Wisp[]>(() => {
    const list: Wisp[] = [];
    const spoutCount = Math.max(4, Math.round(count * 0.6));
    const lidCount = count - spoutCount;
    for (let i = 0; i < spoutCount; i++) {
      list.push({
        origin: [spoutTip.x, spoutTip.y + 0.08, spoutTip.z],
        phase: Math.random(),
        speed: 0.14 + Math.random() * 0.08,
        rise: 1.35 + Math.random() * 0.5,
        sway: 0.06 + Math.random() * 0.07,
        baseScale: 0.5 + Math.random() * 0.24,
      });
    }
    for (let i = 0; i < lidCount; i++) {
      list.push({
        origin: [lidTop.x + (Math.random() - 0.5) * 0.1, lidTop.y, lidTop.z],
        phase: Math.random(),
        speed: 0.13 + Math.random() * 0.07,
        rise: 1.1 + Math.random() * 0.45,
        sway: 0.05 + Math.random() * 0.05,
        baseScale: 0.46 + Math.random() * 0.22,
      });
    }
    return list;
  }, [count, spoutTip, lidTop]);

  const materials = useMemo(
    () =>
      wisps.map(
        () =>
          new THREE.SpriteMaterial({
            map: texture,
            transparent: true,
            opacity: 0,
            depthWrite: false,
          })
      ),
    [wisps, texture]
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    sprites.current.forEach((sprite, i) => {
      if (!sprite) return;
      const w = wisps[i];
      const progress = (t * w.speed + w.phase) % 1;
      sprite.position.set(
        w.origin[0] + Math.sin(t * 1.1 + i * 1.7) * w.sway * (1 + progress * 2.2),
        w.origin[1] + progress * w.rise,
        w.origin[2] + Math.cos(t * 0.8 + i * 2.3) * w.sway * (1 + progress)
      );
      const fade = Math.sin(progress * Math.PI);
      materials[i].opacity = fade * 0.62;
      // فتيل بخار عمودي يتنامى عرضاً قليلاً مع الصعود
      const s = w.baseScale + progress * 0.8;
      sprite.scale.set(s * 0.85, s * 1.35, 1);
    });
  });

  return (
    <group>
      {wisps.map((w, i) => (
        <sprite
          key={i}
          ref={(el) => {
            sprites.current[i] = el;
          }}
          material={materials[i]}
          position={w.origin}
        />
      ))}
    </group>
  );
}
