"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { ServiceIcon } from "@/lib/site";
import { iconPoints } from "./iconShapes";

/** Tasainen aika (3D-näkymän kello nollautuu, kun näkymä pysähtyy ja jatkuu) */
const T0 = typeof performance !== "undefined" ? performance.now() : 0;

const vertex = /* glsl */ `
  uniform float uTime;
  uniform float uSpread;
  uniform float uPixelRatio;
  uniform float uSize;
  attribute float aSeed;
  attribute vec3 aDir;
  varying float vAlpha;
  void main() {
    vec3 p = position + aDir * uSpread * (0.4 + aSeed);
    p += 0.015 * vec3(sin(uTime * 1.3 + aSeed * 40.0), cos(uTime * 1.1 + aSeed * 30.0), sin(uTime + aSeed * 20.0));
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * (0.85 + aSeed * 0.3) * uPixelRatio * (4.0 / -mv.z);
    vAlpha = 0.45 + 0.55 * smoothstep(-1.2, 1.2, p.z);
  }
`;
const fragment = /* glsl */ `
  varying float vAlpha;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    if (d > 0.5) discard;
    // Pieni "3D-pallo": valo ylävasemmalta
    float shade = 0.55 + 0.45 * clamp(dot(normalize(vec3(c * vec2(1.0, -1.0), 0.35)), normalize(vec3(-0.4, 0.5, 0.8))), 0.0, 1.0);
    float a = smoothstep(0.5, 0.38, d);
    gl_FragColor = vec4(vec3(shade), a * vAlpha);
  }
`;

type Props = {
  icon: ServiceIcon;
  count: number;
  /** Viittaus kortin hover-tilaan (DOMista) */
  hovered: React.RefObject<boolean>;
  still?: boolean;
};

/** Palvelua kuvaava ikoni pienistä 3D-partikkeleista. Kortin hover hajottaa ja pyörittää. */
export default function ParticleIcon({ icon, count, hovered, still }: Props) {
  const group = useRef<THREE.Group>(null);
  const { gl } = useThree();
  const spread = useRef(0);

  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = iconPoints(icon, count);
    const seed = new Float32Array(count);
    const dir = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      seed[i] = Math.random();
      const v = new THREE.Vector3(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]);
      if (v.lengthSq() < 1e-4) v.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5);
      v.normalize();
      dir.set([v.x, v.y, v.z], i * 3);
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    g.setAttribute("aDir", new THREE.BufferAttribute(dir, 3));
    return g;
  }, [icon, count]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uSpread: { value: 0 },
          uPixelRatio: { value: Math.min(gl.getPixelRatio(), 2) },
          uSize: { value: 3.1 },
        },
        vertexShader: vertex,
        fragmentShader: fragment,
        transparent: true,
        depthWrite: false,
      }),
    [gl],
  );

  useFrame((_, dt) => {
    const t = (performance.now() - T0) / 1000;
    const g = group.current;
    if (!g) return;
    const h = hovered.current ? 1 : 0;
    spread.current += (h * 0.35 - spread.current) * Math.min(1, dt * 5);
    material.uniforms.uTime.value = still ? 0 : t;
    material.uniforms.uSpread.value = spread.current;
    if (!still) {
      g.rotation.y += dt * (0.35 + h * 1.6);
      g.rotation.x = Math.sin(t * 0.4) * 0.18;
    } else {
      g.rotation.set(0.25, -0.5, 0);
    }
  });

  return (
    <group ref={group}>
      <points geometry={geometry} material={material} frustumCulled={false} />
    </group>
  );
}
