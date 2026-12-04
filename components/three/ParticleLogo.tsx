"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { Tier } from "./TunnelScene";

type Props = {
  tier: Tier;
  /** Kun true, partikkelit kerääntyvät logoksi */
  formed: boolean;
  active: boolean;
  still?: boolean;
};

const COUNT = { high: 5200, low: 2000 };
const SIZE = { high: 0.026, low: 0.034 };

/**
 * Piirtää logon (lasisärö + Northglass-sanamerkki) piilotettuun 2D-canvasiin
 * ja poimii pikseleistä partikkeleiden kotipaikat.
 */
function sampleLogo(count: number): Float32Array {
  const W = 1000;
  const H = 840;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, W, H);

  // Tunnusmerkki (timantti / lasisärö), fasetit eri tiheyksillä
  const cx = W / 2;
  const top = 20;
  const s = 13.5; // 32 px viewBox → ~480 px
  const P = (x: number, y: number) => [cx + (x - 16) * s, top + y * s] as const;
  const poly = (pts: (readonly [number, number])[], alpha: number) => {
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    ctx.fillStyle = `rgba(255,255,255,${alpha})`;
    ctx.fill();
  };
  poly([P(16, 2), P(27, 16), P(16, 16)], 0.9);
  poly([P(16, 16), P(5, 16), P(16, 30)], 0.38);
  poly([P(16, 2), P(16, 16), P(5, 16)], 0.14);
  poly([P(27, 16), P(16, 30), P(16, 16)], 0.14);
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 7;
  ctx.beginPath();
  [P(16, 2), P(27, 16), P(16, 30), P(5, 16)].forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.stroke();

  // Sanamerkki sivuston serif-fontilla
  const family =
    getComputedStyle(document.documentElement).getPropertyValue("--font-instrument-serif").trim() || "serif";
  ctx.fillStyle = "#fff";
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.font = `236px ${family}`;
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#fff";
  ctx.fillText("Northglass", cx, 780);
  ctx.strokeText("Northglass", cx, 780);

  const data = ctx.getImageData(0, 0, W, H).data;
  const candidates: number[] = [];
  for (let y = 0; y < H; y += 2) {
    for (let x = 0; x < W; x += 2) {
      const a = data[(y * W + x) * 4] / 255;
      if (a > 0.05 && Math.random() < a) candidates.push(x, y);
    }
  }
  const out = new Float32Array(count * 3);
  const n = candidates.length / 2;
  const scale = 7.4 / W;
  for (let i = 0; i < count; i++) {
    const k = Math.floor(Math.random() * n) * 2;
    out[i * 3] = (candidates[k] - W / 2 + (Math.random() - 0.5) * 2) * scale;
    out[i * 3 + 1] = -(candidates[k + 1] - H / 2 + (Math.random() - 0.5) * 2) * scale;
    out[i * 3 + 2] = (Math.random() - 0.5) * 0.16;
  }
  return out;
}

function Particles({ tier, formed, still }: Omit<Props, "active">) {
  const count = COUNT[tier];
  const mesh = useRef<THREE.InstancedMesh>(null);
  const group = useRef<THREE.Group>(null);
  const { camera, gl, size } = useThree();

  const sim = useMemo(() => {
    const home = sampleLogo(count);
    const pos = new Float32Array(count * 3);
    const vel = new Float32Array(count * 3);
    const scatter = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      // Aloituspaikat: hajallaan suuressa pallossa
      const r = 6 + Math.random() * 8;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      scatter[i * 3] = r * Math.sin(ph) * Math.cos(th);
      scatter[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th);
      scatter[i * 3 + 2] = r * Math.cos(ph) - 4;
      pos.set(still ? home.subarray(i * 3, i * 3 + 3) : scatter.subarray(i * 3, i * 3 + 3), i * 3);
    }
    return { home, pos, vel, scatter, seeds: Float32Array.from({ length: count }, () => Math.random()) };
  }, [count, still]);

  // Sävyerot: hopeasta valkoiseen
  useEffect(() => {
    const m = mesh.current;
    if (!m) return;
    const c = new THREE.Color();
    for (let i = 0; i < count; i++) {
      const v = 0.62 + sim.seeds[i] * 0.38;
      c.setRGB(v, v, v * 1.02);
      m.setColorAt(i, c);
    }
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [count, sim]);

  // Osoitin ja vetäminen
  const pointer = useRef({ x: 9999, y: 9999, inside: false });
  const drag = useRef({ down: false, lastX: 0, lastY: 0, vx: 0, vy: 0, rotY: 0, rotX: 0 });
  useEffect(() => {
    const el = gl.domElement;
    const ndc = new THREE.Vector2();
    const ray = new THREE.Raycaster();
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const hit = new THREE.Vector3();
    const inv = new THREE.Matrix4();

    const toLocal = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      if (!group.current) return;
      inv.copy(group.current.matrixWorld).invert();
      const localRay = ray.ray.clone().applyMatrix4(inv);
      if (localRay.intersectPlane(plane, hit)) {
        pointer.current.x = hit.x;
        pointer.current.y = hit.y;
        pointer.current.inside = true;
      }
    };
    const move = (e: PointerEvent) => {
      toLocal(e);
      const d = drag.current;
      if (d.down) {
        const dx = e.clientX - d.lastX;
        const dy = e.clientY - d.lastY;
        d.vx = dx * 0.006;
        d.vy = dy * 0.003;
        d.rotY += d.vx;
        d.rotX = THREE.MathUtils.clamp(d.rotX + d.vy, -0.6, 0.6);
        d.lastX = e.clientX;
        d.lastY = e.clientY;
      }
    };
    const down = (e: PointerEvent) => {
      drag.current.down = true;
      drag.current.lastX = e.clientX;
      drag.current.lastY = e.clientY;
      el.setPointerCapture(e.pointerId);
      el.style.cursor = "grabbing";
    };
    const up = (e: PointerEvent) => {
      drag.current.down = false;
      if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
      el.style.cursor = "grab";
    };
    const leave = () => {
      pointer.current.inside = false;
      pointer.current.x = pointer.current.y = 9999;
    };
    el.style.cursor = "grab";
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("pointerleave", leave);
    };
  }, [camera, gl]);

  // Kamera sovitetaan niin, että logo mahtuu myös kapealle näytölle
  useEffect(() => {
    const aspect = size.width / size.height;
    const cam = camera as THREE.PerspectiveCamera;
    const needW = 8.4;
    const needH = 7.6;
    const fov = (cam.fov * Math.PI) / 180;
    const distH = needH / 2 / Math.tan(fov / 2);
    const distW = needW / 2 / (Math.tan(fov / 2) * aspect);
    cam.position.set(0, 0, Math.max(distH, distW));
    cam.lookAt(0, 0, 0);
  }, [size, camera]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame(({ clock }, dtRaw) => {
    const m = mesh.current;
    const g = group.current;
    if (!m || !g) return;
    const dt = Math.min(dtRaw, 1 / 30);
    const t = clock.elapsedTime;
    const { home, pos, vel, scatter, seeds } = sim;
    const target = formed || still ? home : scatter;
    const px = pointer.current.x;
    const py = pointer.current.y;
    const radius = tier === "high" ? 1.1 : 1.3;
    const r2 = radius * radius;
    const stiffness = formed ? 7 : 2.5;
    const damping = Math.exp(-dt * 5.5);

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      let fx = (target[i3] - pos[i3]) * stiffness;
      let fy = (target[i3 + 1] - pos[i3 + 1]) * stiffness;
      let fz = (target[i3 + 2] - pos[i3 + 2]) * stiffness;
      // Hajotus osoittimen ympäriltä
      const dx = pos[i3] - px;
      const dy = pos[i3 + 1] - py;
      const d2 = dx * dx + dy * dy;
      if (d2 < r2) {
        const d = Math.sqrt(d2) + 1e-4;
        const f = (1 - d / radius) * 120;
        fx += (dx / d) * f;
        fy += (dy / d) * f;
        fz += (seeds[i] - 0.35) * f * 1.4;
      }
      vel[i3] = (vel[i3] + fx * dt) * damping;
      vel[i3 + 1] = (vel[i3 + 1] + fy * dt) * damping;
      vel[i3 + 2] = (vel[i3 + 2] + fz * dt) * damping;
      pos[i3] += vel[i3] * dt;
      pos[i3 + 1] += vel[i3 + 1] * dt;
      pos[i3 + 2] += vel[i3 + 2] * dt;

      const breathe = still ? 0 : Math.sin(t * 1.3 + seeds[i] * 20) * 0.02;
      dummy.position.set(pos[i3], pos[i3 + 1] + breathe, pos[i3 + 2]);
      dummy.scale.setScalar(0.65 + seeds[i] * 0.7);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    }
    m.instanceMatrix.needsUpdate = true;

    // Pyöritys: vetämällä + inertia, muuten hidas keinunta
    const d = drag.current;
    if (!d.down && !still) {
      d.vx *= 0.94;
      d.vy *= 0.94;
      d.rotY += d.vx;
      d.rotX = THREE.MathUtils.clamp(d.rotX + d.vy, -0.6, 0.6);
      d.rotY += (0 - d.rotY) * 0.012;
      d.rotX += (0 - d.rotX) * 0.02;
    }
    g.rotation.y = d.rotY + (still ? 0 : Math.sin(t * 0.35) * 0.22);
    g.rotation.x = d.rotX + (still ? 0 : Math.sin(t * 0.27) * 0.06);
  });

  return (
    <group ref={group}>
      <instancedMesh ref={mesh} args={[undefined, undefined, count]} frustumCulled={false}>
        <sphereGeometry args={[SIZE[tier], tier === "high" ? 10 : 6, tier === "high" ? 8 : 5]} />
        <meshStandardMaterial color="#ffffff" metalness={0.35} roughness={0.28} />
      </instancedMesh>
    </group>
  );
}

export default function ParticleLogo({ tier, formed, active, still }: Props) {
  return (
    <Canvas
      dpr={tier === "high" ? [1, 1.75] : [1, 1.25]}
      frameloop={active ? "always" : "never"}
      camera={{ fov: 40, near: 0.1, far: 100, position: [0, 0, 14] }}
      gl={{ antialias: tier === "high", powerPreference: "high-performance", alpha: true }}
      style={{ touchAction: "pan-y" }}
    >
      <ambientLight intensity={0.55} />
      <directionalLight position={[4, 6, 8]} intensity={2.4} />
      <directionalLight position={[-6, -2, 4]} intensity={0.8} color="#c9d2e6" />
      <pointLight position={[0, 0, 4]} intensity={6} distance={12} />
      <Particles tier={tier} formed={formed} still={still} />
    </Canvas>
  );
}
