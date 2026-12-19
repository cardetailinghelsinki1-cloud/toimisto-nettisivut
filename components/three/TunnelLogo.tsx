"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { sampleLogo } from "./logoSample";
import { TUNNEL, smooth } from "@/lib/tunnel";
import type { Tier, TunnelState } from "./TunnelScene";

const COUNT = { high: 5200, low: 2000 };
const SIZE = { high: 0.03, low: 0.04 };
/** Logo skaalataan mahtumaan hehkuvan renkaan sisään */
const LOGO_SCALE = 0.52;

type Sim = {
  home: Float32Array;
  pos: Float32Array;
  vel: Float32Array;
  scatter: Float32Array;
  seeds: Float32Array;
};

function createSim(count: number): Sim {
  const home = sampleLogo(count);
  const pos = new Float32Array(count * 3);
  const vel = new Float32Array(count * 3);
  const scatter = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    // Hajallaan renkaan ympärillä ja edessä leijuvana pölynä
    const r = 4.5 + Math.random() * 7;
    const th = Math.random() * Math.PI * 2;
    const ph = Math.acos(2 * Math.random() - 1);
    scatter[i * 3] = r * Math.sin(ph) * Math.cos(th);
    scatter[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th);
    scatter[i * 3 + 2] = r * Math.cos(ph) * 0.8 + 3;
    pos[i * 3] = scatter[i * 3];
    pos[i * 3 + 1] = scatter[i * 3 + 1];
    pos[i * 3 + 2] = scatter[i * 3 + 2];
  }
  return { home, pos, vel, scatter, seeds: Float32Array.from({ length: count }, () => Math.random()) };
}

/**
 * Tunnelin pohjalla renkaan sisään muodostuva Northglass-partikkelilogo.
 * Muodostuminen, kasvu ja himmeneminen seuraavat skrollia; hiiri hajottaa
 * partikkelit ja vetämällä logoa voi pyörittää.
 */
export default function TunnelLogo({ tier, z, state }: { tier: Tier; z: number; state: React.RefObject<TunnelState> }) {
  const count = COUNT[tier];
  const root = useRef<THREE.Group>(null);
  const group = useRef<THREE.Group>(null);
  const mesh = useRef<THREE.InstancedMesh>(null);
  const material = useRef<THREE.MeshStandardMaterial>(null);
  const sim = useRef<Sim | null>(null);
  const keyLight = useRef<THREE.DirectionalLight>(null);
  const fillLight = useRef<THREE.DirectionalLight>(null);
  const loading = useRef(false);
  const { camera, gl } = useThree();

  const pointer = useRef({ x: 9999, y: 9999 });
  const drag = useRef({ down: false, lastX: 0, lastY: 0, vx: 0, vy: 0, rotY: 0, rotX: 0 });
  const live = useRef(false);

  // Suunnatut valot osoittavat logoon (oletuskohde olisi maailman origo)
  useEffect(() => {
    if (keyLight.current && group.current) keyLight.current.target = group.current;
    if (fillLight.current && group.current) fillLight.current.target = group.current;
  }, []);

  // Osoitin ja vetäminen: toimivat vain, kun logo on muodostunut
  useEffect(() => {
    const el = gl.domElement;
    const ndc = new THREE.Vector2();
    const ray = new THREE.Raycaster();
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const hit = new THREE.Vector3();
    const inv = new THREE.Matrix4();

    const toLocal = (e: PointerEvent) => {
      if (!group.current) return;
      const r = el.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      inv.copy(group.current.matrixWorld).invert();
      const local = ray.ray.clone().applyMatrix4(inv);
      if (local.intersectPlane(plane, hit)) {
        pointer.current.x = hit.x;
        pointer.current.y = hit.y;
      }
    };
    const release = () => {
      pointer.current.x = pointer.current.y = 9999;
    };
    const move = (e: PointerEvent) => {
      if (!live.current) return;
      toLocal(e);
      const d = drag.current;
      if (d.down) {
        d.vx = (e.clientX - d.lastX) * 0.006;
        d.vy = (e.clientY - d.lastY) * 0.003;
        d.rotY += d.vx;
        d.rotX = THREE.MathUtils.clamp(d.rotX + d.vy, -0.6, 0.6);
        d.lastX = e.clientX;
        d.lastY = e.clientY;
      }
    };
    const down = (e: PointerEvent) => {
      if (!live.current) return;
      toLocal(e);
      const d = drag.current;
      d.down = true;
      d.lastX = e.clientX;
      d.lastY = e.clientY;
      el.setPointerCapture(e.pointerId);
      el.style.cursor = "grabbing";
    };
    const up = (e: PointerEvent) => {
      drag.current.down = false;
      if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
      if (live.current) el.style.cursor = "grab";
      if (e.pointerType !== "mouse") release();
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("pointerleave", release);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("pointerleave", release);
      el.style.cursor = "";
      el.style.touchAction = "";
    };
  }, [camera, gl]);

  // Sävyerot: hopeasta valkoiseen
  const colorize = (s: Sim) => {
    const m = mesh.current;
    if (!m) return;
    const c = new THREE.Color();
    for (let i = 0; i < count; i++) {
      const v = 0.62 + s.seeds[i] * 0.38;
      c.setRGB(v, v, v * 1.02);
      m.setColorAt(i, c);
    }
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  };

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame(({ clock }, dtRaw) => {
    const p = state.current?.progress ?? 0;
    const r = root.current;
    const g = group.current;
    const m = mesh.current;
    if (!r || !g || !m) return;

    // Partikkelit luodaan vasta, kun tunnelissa on edetty (fontti on silloin varmasti ladattu)
    if (!sim.current) {
      r.visible = false;
      if (p >= TUNNEL.logoMount && !loading.current) {
        loading.current = true;
        document.fonts.ready.then(() => {
          sim.current = createSim(count);
          colorize(sim.current);
        });
      }
      return;
    }
    // Kaukana alussa logoa ei tarvitse simuloida
    if (p < TUNNEL.logoMount - 0.05) {
      r.visible = false;
      return;
    }
    r.visible = true;

    // Vuorovaikutus päälle/pois skrollin mukaan
    const el = gl.domElement;
    const interactive = p >= TUNNEL.interactive[0] && p <= TUNNEL.interactive[1];
    if (interactive !== live.current) {
      live.current = interactive;
      el.style.cursor = interactive ? "grab" : "";
      el.style.touchAction = interactive ? "pan-y" : "";
      if (!interactive) {
        pointer.current.x = pointer.current.y = 9999;
        drag.current.down = false;
      }
    }

    const dt = Math.min(dtRaw, 1 / 30);
    const t = clock.elapsedTime;
    const { home, pos, vel, scatter, seeds } = sim.current;
    const formed = p >= TUNNEL.form;
    const px = pointer.current.x;
    const py = pointer.current.y;
    const radius = tier === "high" ? 1.1 : 1.3;
    const r2 = radius * radius;
    const stiffness = formed ? 6 : 2;
    const damping = Math.exp(-dt * 5.5);
    // Hajallaan oleva pöly kiertää hitaasti renkaan ympäri
    const swirl = t * 0.08;
    const cs = Math.cos(swirl);
    const sn = Math.sin(swirl);

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      let tx: number, ty: number;
      if (formed) {
        tx = home[i3];
        ty = home[i3 + 1];
      } else {
        tx = scatter[i3] * cs - scatter[i3 + 1] * sn;
        ty = scatter[i3] * sn + scatter[i3 + 1] * cs;
      }
      const tz = formed ? home[i3 + 2] : scatter[i3 + 2];
      let fx = (tx - pos[i3]) * stiffness;
      let fy = (ty - pos[i3 + 1]) * stiffness;
      let fz = (tz - pos[i3 + 2]) * stiffness;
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

      const breathe = Math.sin(t * 1.3 + seeds[i] * 20) * 0.02;
      dummy.position.set(pos[i3], pos[i3 + 1] + breathe, pos[i3 + 2]);
      dummy.scale.setScalar(0.65 + seeds[i] * 0.7);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    }
    m.instanceMatrix.needsUpdate = true;

    // Pyöritys: vetämällä + inertia, muuten hidas keinunta
    const d = drag.current;
    if (!d.down) {
      d.vx *= 0.94;
      d.vy *= 0.94;
      d.rotY += d.vx;
      d.rotX = THREE.MathUtils.clamp(d.rotX + d.vy, -0.6, 0.6);
      d.rotY += (0 - d.rotY) * 0.012;
      d.rotX += (0 - d.rotX) * 0.02;
    }
    g.rotation.y = d.rotY + Math.sin(t * 0.35) * 0.22;
    g.rotation.x = d.rotX + Math.sin(t * 0.27) * 0.06;

    // Lopetus: logo kasvaa kohti katsojaa ja himmenee mustaan
    const o = smooth(TUNNEL.outro[0], TUNNEL.outro[1], p);
    r.scale.setScalar(LOGO_SCALE * (1 + o * o * 2.2));
    r.position.z = z + o * 3;
    if (material.current) {
      material.current.opacity = 1 - o;
      material.current.color.setScalar(1 - o * 0.6);
    }
  });

  return (
    <group ref={root} position={[0, 0, z]} scale={LOGO_SCALE} visible={false}>
      <ambientLight intensity={0.55} />
      <directionalLight ref={keyLight} position={[4, 6, 8]} intensity={2.4} />
      <directionalLight ref={fillLight} position={[-6, -2, 4]} intensity={0.8} color="#c9d2e6" />
      <pointLight position={[0, 0, 4]} intensity={6} distance={12} />
      <group ref={group}>
        <instancedMesh ref={mesh} args={[undefined, undefined, count]} frustumCulled={false}>
          <sphereGeometry args={[SIZE[tier], tier === "high" ? 10 : 6, tier === "high" ? 8 : 5]} />
          <meshStandardMaterial ref={material} color="#ffffff" metalness={0.35} roughness={0.28} transparent />
        </instancedMesh>
      </group>
    </group>
  );
}
