"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Edges, Environment, Lightformer, Sparkles } from "@react-three/drei";
import { preloaderBusy } from "@/lib/preloaderState";
import { currentTheme, themeTint } from "@/lib/season";
import {
  AdditiveBlending,
  BufferGeometry,
  DoubleSide,
  Float32BufferAttribute,
  LatheGeometry,
  MathUtils,
  MeshPhysicalMaterial,
  Vector3,
  Vector2,
  type Group,
  type Mesh,
  type ShaderMaterial,
} from "three";

type Tier = "high" | "low";
type Props = { tier: Tier; still: boolean };

/** Timantin pyörimisnopeus (rad/s); sama kuin kevyessä timanttikuvassa ennen 3D:tä */
export const GEM_SPIN = 0.32;

/** Tasainen aika sekunteina: ei nollaudu, kun 3D-näkymä pysähtyy ja jatkuu (toisin kuin näkymän kello) */
const T0 = typeof performance !== "undefined" ? performance.now() : 0;
const now = () => (performance.now() - T0) / 1000;

/** Hiiren sijainti -1…1 ja sivun vieritys suhteessa näytön korkeuteen. */
function useInput() {
  const p = useRef({ x: 0, y: 0, scroll: 0 });
  useEffect(() => {
    const move = (e: PointerEvent) => {
      p.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      p.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    const scroll = () =>
      (p.current.scroll = Math.min(1.5, window.scrollY / window.innerHeight));
    scroll();
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", scroll);
    };
  }, []);
  return p;
}

/** Pehmeä valohehku (additiivinen säteittäinen liukuma). */
const glowShader = {
  uniforms: { uOpacity: { value: 0 } },
  vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
  fragmentShader: /* glsl */ `varying vec2 vUv; uniform float uOpacity;
    void main(){ float d = length(vUv - .5) * 2.; float a = pow(max(0., 1. - d), 2.6); gl_FragColor = vec4(vec3(1.), a * uOpacity); }`,
};

/** Ohut valojuova (tähtivälähdyksen säde): kirkas keskeltä, häipyy päistä ja reunoista. */
const rayShader = {
  uniforms: { uOpacity: { value: 0 } },
  vertexShader: glowShader.vertexShader,
  fragmentShader: /* glsl */ `varying vec2 vUv; uniform float uOpacity;
    void main(){ float x = 1. - abs(vUv.x - .5) * 2.; float y = 1. - abs(vUv.y - .5) * 2.;
      float a = pow(x, 6.) * pow(y, 1.6); gl_FragColor = vec4(vec3(1.), a * uOpacity); }`,
};

export function Glow({
  size,
  z,
  base,
  pulse,
}: {
  size: number;
  z: number;
  base: number;
  pulse: number;
}) {
  const mat = useRef<ShaderMaterial>(null);
  const uniforms = useMemo(() => ({ uOpacity: { value: 0 } }), []);
  useFrame(() => {
    if (mat.current)
      mat.current.uniforms.uOpacity.value =
        base + Math.sin(now() * 0.9) * pulse;
  });
  return (
    <mesh position={[0, 0, z]}>
      <planeGeometry args={[size, size]} />
      <shaderMaterial
        ref={mat}
        args={[{ ...glowShader, uniforms }]}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </mesh>
  );
}

/** Tähtimäinen välähdys timantin kärjessä muutaman sekunnin välein. */
/** age = sekunteja intron alusta (oma ajanlasku: 3D-näkymän kello nollautuu, kun näkymä pysähtyy ja jatkuu) */
export function Glint({
  age,
  still,
  position = [0, 1.12 * 1.22, 0.2],
}: {
  age: React.RefObject<number>;
  still: boolean;
  position?: [number, number, number];
}) {
  const g = useRef<Group>(null);
  const mats = useRef<(ShaderMaterial | null)[]>([]);
  const uniforms = useMemo(
    () => [0, 1, 2].map(() => ({ uOpacity: { value: 0 } })),
    [],
  );
  useFrame(() => {
    const t = age.current ?? 0;
    // Ensimmäinen välähdys heti intron jälkeen, sitten 5,5 s välein
    const cycle = t < 2.2 ? -1 : (t - 2.2) % 5.5;
    const k = still
      ? 0
      : cycle < 0
        ? 0
        : cycle < 0.25
          ? cycle / 0.25
          : Math.max(0, 1 - (cycle - 0.25) / 0.9);
    const a = k * k;
    if (g.current) {
      g.current.scale.setScalar(0.4 + a * 0.9);
      g.current.rotation.z = t * 0.4;
    }
    mats.current.forEach(
      (m, i) => m && (m.uniforms.uOpacity.value = a * (i === 2 ? 0.9 : 0.75)),
    );
  });
  return (
    <group ref={g} position={position}>
      {[0, Math.PI / 2].map((r, i) => (
        <mesh key={i} rotation-z={r}>
          <planeGeometry args={[0.07, 2.6]} />
          <shaderMaterial
            ref={(m) => {
              mats.current[i] = m;
            }}
            args={[{ ...rayShader, uniforms: uniforms[i] }]}
            transparent
            depthWrite={false}
            blending={AdditiveBlending}
          />
        </mesh>
      ))}
      <mesh>
        <planeGeometry args={[0.7, 0.7]} />
        <shaderMaterial
          ref={(m) => {
            mats.current[2] = m;
          }}
          args={[{ ...glowShader, uniforms: uniforms[2] }]}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </mesh>
    </group>
  );
}

/** Ohut kiertorata ja sitä pitkin kulkeva valopiste häntineen. */
export function Orbit({
  radius,
  tilt,
  speed,
  phase,
  ring = false,
}: {
  radius: number;
  tilt: [number, number, number];
  speed: number;
  phase: number;
  ring?: boolean;
}) {
  const dots = useRef<(Mesh | null)[]>([]);
  const TAIL = 14;
  useFrame(() => {
    const a0 = now() * speed + phase;
    dots.current.forEach((m, i) => {
      if (!m) return;
      const a = a0 - i * 0.045;
      m.position.set(Math.cos(a) * radius, Math.sin(a) * radius, 0);
    });
  });
  return (
    <group rotation={tilt}>
      <mesh visible={ring}>
        <torusGeometry args={[radius, 0.0035, 6, 220]} />
        <meshBasicMaterial
          color="#ffffff"
          transparent
          opacity={0.16}
          depthWrite={false}
        />
      </mesh>
      {Array.from({ length: TAIL }, (_, i) => (
        <mesh
          key={i}
          ref={(m) => {
            dots.current[i] = m;
          }}
          scale={(1 - i / TAIL) * (i === 0 ? 1.3 : 1)}
        >
          <sphereGeometry args={[0.022, 10, 10]} />
          <meshBasicMaterial
            color="#ffffff"
            transparent
            opacity={(1 - i / TAIL) ** 1.6}
            depthWrite={false}
            blending={AdditiveBlending}
          />
        </mesh>
      ))}
    </group>
  );
}

/** Pienet lasisirpaleet, jotka kiertävät timanttia eri etäisyyksillä ja nopeuksilla. */
export function Shards({ count, gem }: { count: number; gem: BufferGeometry }) {
  const items = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const r = 1.55 + ((i * 0.37) % 1) * 0.65;
        return {
          r,
          y: (((i * 0.61) % 1) - 0.5) * 1.9,
          a: (i / count) * Math.PI * 2,
          speed: (0.12 + ((i * 0.23) % 1) * 0.16) * (i % 3 === 0 ? -1 : 1),
          s: 0.06 + ((i * 0.41) % 1) * 0.08,
          spin: 0.6 + ((i * 0.17) % 1) * 1.4,
        };
      }),
    [count],
  );
  const refs = useRef<(Mesh | null)[]>([]);
  useFrame(() => {
    const t = now();
    items.forEach((it, i) => {
      const m = refs.current[i];
      if (!m) return;
      const a = it.a + t * it.speed;
      m.position.set(
        Math.cos(a) * it.r,
        it.y + Math.sin(t * 0.6 + i) * 0.08,
        Math.sin(a) * it.r * 0.55,
      );
      m.rotation.set(t * it.spin, t * it.spin * 0.7, 0);
    });
  });
  return (
    <>
      {items.map((it, i) => (
        <mesh
          key={i}
          geometry={gem}
          scale={it.s}
          ref={(m) => {
            refs.current[i] = m;
          }}
        >
          <meshPhysicalMaterial
            metalness={1}
            roughness={0.1}
            clearcoat={1}
            color="#ffffff"
          />
        </mesh>
      ))}
    </>
  );
}

/** Easter egg: timantti särkyy kolmesta napautuksesta sirpaleiksi ja kokoaa itsensä takaisin. */
const SHATTER = { out: 0.55, hold: 1.5, back: 2.6 };
const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
const easeInOut = (x: number) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

function useFragments(gem: BufferGeometry) {
  return useMemo(() => {
    const pos = gem.getAttribute("position");
    const out: {
      geo: BufferGeometry;
      c: Vector3;
      dir: Vector3;
      dist: number;
      axis: Vector3;
      spin: number;
    }[] = [];
    const a = new Vector3();
    const b = new Vector3();
    const c = new Vector3();
    for (let i = 0; i < pos.count; i += 3) {
      a.fromBufferAttribute(pos, i);
      b.fromBufferAttribute(pos, i + 1);
      c.fromBufferAttribute(pos, i + 2);
      // Ohitetaan napojen kohdalle syntyvät litteät kolmiot
      const area = new Vector3()
        .subVectors(b, a)
        .cross(new Vector3().subVectors(c, a))
        .length();
      if (area < 1e-4) continue;
      // Jokainen tahko pilkotaan neljäksi pienemmäksi sirpaleeksi
      const ab = a.clone().lerp(b, 0.5);
      const bc = b.clone().lerp(c, 0.5);
      const ca = c.clone().lerp(a, 0.5);
      for (const [p, q, r] of [
        [a, ab, ca],
        [ab, b, bc],
        [ca, bc, c],
        [ab, bc, ca],
      ]) {
        const mid = p.clone().add(q).add(r).divideScalar(3);
        const geo = new BufferGeometry();
        geo.setAttribute(
          "position",
          new Float32BufferAttribute(
            [
              ...p.clone().sub(mid).toArray(),
              ...q.clone().sub(mid).toArray(),
              ...r.clone().sub(mid).toArray(),
            ],
            3,
          ),
        );
        geo.computeVertexNormals();
        const k = out.length;
        const dir = mid
          .clone()
          .normalize()
          .add(
            new Vector3(
              Math.sin(k * 12.9) * 0.35,
              Math.sin(k * 7.3) * 0.35,
              Math.sin(k * 4.1) * 0.35,
            ),
          )
          .multiply(new Vector3(1, 1, 0.35)) // ei kohti kameraa: sirpaleet leviävät timantin ympärille eivätkä paisu ruudun kokoisiksi
          .normalize();
        out.push({
          geo,
          c: mid,
          dir,
          dist: 0.75 + ((k * 0.618) % 1) * 0.6,
          axis: new Vector3(
            Math.sin(k * 3.7),
            Math.cos(k * 5.1),
            Math.sin(k * 9.3),
          ).normalize(),
          spin: (2 + ((k * 0.37) % 1) * 3) * (k % 2 ? 1 : -1),
        });
      }
    }
    return out;
  }, [gem]);
}

function Scene({
  tier,
  still,
  go,
  shatter,
  lift,
  spinFrom,
}: Props & {
  spinFrom?: React.RefObject<number | null>;
  go: React.RefObject<boolean>;
  shatter: React.RefObject<(() => void) | null>;
  lift: React.RefObject<number>;
}) {
  const root = useRef<Group>(null);
  const tilt = useRef<Group>(null);
  const spin = useRef<Group>(null);
  const age = useRef(0);
  const input = useInput();
  const tint = useMemo(() => themeTint(currentTheme()), []);
  // Sama materiaali timantille ja sen sirpaleille: särkyminen ei vaadi uusien varjostimien kääntämistä
  const mat = useMemo(
    () =>
      new MeshPhysicalMaterial({
        metalness: 1,
        roughness: 0.12,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
        color: tint.gem,
        side: DoubleSide,
      }),
    [tint],
  );
  const whole = useRef<Mesh>(null);
  const pieces = useRef<Group>(null);
  const shatterT = useRef(-1);
  const synced = useRef(false);

  // Logon timantti 3D:nä: kahdeksan fasettia kruunussa ja paviljongissa (litteä varjostus)
  const gem = useMemo(() => {
    const g = new LatheGeometry(
      [new Vector2(0, -1.12), new Vector2(0.86, 0), new Vector2(0, 1.12)],
      8,
    ).toNonIndexed();
    g.computeVertexNormals();
    return g;
  }, []);

  const frags = useFragments(gem);
  useEffect(() => {
    shatter.current = () => {
      if (shatterT.current < 0 && !still) shatterT.current = 0;
    };
    return () => {
      shatter.current = null;
    };
  }, [shatter, still]);

  useFrame((_, dt) => {
    const r = root.current;
    const t = tilt.current;
    const s = spin.current;
    if (!r || !t || !s) return;
    const d = Math.min(dt, 0.05);
    // Intro alkaa vasta, kun latausruutu on kokonaan poistunut. Aika lasketaan itse ruutujen kestoista,
    // joten se ei ala alusta, kun hero poistuu näkyvistä ja palaa (3D-näkymän kello nollautuu silloin)
    age.current = preloaderBusy() || !go.current ? 0 : age.current + d;
    if (still) {
      r.scale.setScalar(1);
      return;
    }
    const life = age.current;
    const { x, y, scroll } = input.current;

    // Timantti on aina täysikokoinen ja pyörii tasaista, rauhallista vauhtia (ei kasvavaa eikä
    // nopeaa alkupyörähdystä). Esiin tulo hoidetaan pelkällä häivytyksellä kääreessä.
    r.scale.setScalar(1);
    // Ensimmäisessä näkyvässä ruudussa timantti jatkaa kevyen timanttikuvan asennosta
    if (go.current && !synced.current) {
      synced.current = true;
      const from = spinFrom?.current;
      if (from != null) s.rotation.y = 0.6 + ((performance.now() - from) / 1000) * GEM_SPIN;
    }
    s.rotation.y += d * (GEM_SPIN + scroll * 1.4);

    // Vieritys nostaa timanttia ja kallistaa sitä; hiiri kallistaa kevyesti
    r.position.y = MathUtils.damp(
      r.position.y,
      scroll * 1.1 + Math.sin(life * 0.8) * 0.06,
      4,
      d,
    );
    t.rotation.x = MathUtils.damp(
      t.rotation.x,
      y * 0.25 + scroll * 0.5,
      2.5,
      d,
    );
    t.rotation.z = MathUtils.damp(t.rotation.z, -x * 0.16, 2.5, d);
    lift.current = r.position.y;

    // Särkyminen: sirpaleet lentävät ulos, leijuvat hetken ja palaavat paikalleen
    const st = shatterT.current;
    const g = pieces.current;
    if (whole.current) whole.current.visible = st < 0;
    if (g) g.visible = st >= 0;
    if (st >= 0 && g) {
      shatterT.current = st + d;
      const k =
        st < SHATTER.out
          ? easeOut(st / SHATTER.out)
          : st < SHATTER.hold
            ? 1 +
              Math.sin(
                ((st - SHATTER.out) / (SHATTER.hold - SHATTER.out)) * Math.PI,
              ) *
                0.06
            : 1 -
              easeInOut(
                Math.min(
                  1,
                  (st - SHATTER.hold) / (SHATTER.back - SHATTER.hold),
                ),
              );
      g.children.forEach((m, i) => {
        const f = frags[i];
        m.position.copy(f.c).addScaledVector(f.dir, f.dist * k);
        m.setRotationFromAxisAngle(f.axis, f.spin * k);
      });
      if (st + d >= SHATTER.back) shatterT.current = -1;
    }
  });

  return (
    <group ref={root}>
      <Glow size={5.2} z={-1.4} base={0.2} pulse={0.05} />
      <group ref={tilt}>
        <group ref={spin} rotation={[0, 0.6, 0]} scale={1.22}>
          <mesh ref={whole} geometry={gem} material={mat}>
            <Edges threshold={20} color="#ffffff" transparent opacity={0.6} />
          </mesh>
          <group ref={pieces} visible={false}>
            {frags.map((f, i) => (
              <mesh key={i} geometry={f.geo} material={mat} position={f.c} />
            ))}
          </group>
        </group>
        <Glint age={age} still={still} />
      </group>
      <Orbit radius={1.85} tilt={[1.25, 0.2, 0.35]} speed={0.55} phase={0} />
      <Orbit radius={2.1} tilt={[1.4, -0.35, -0.5]} speed={-0.38} phase={2.4} />
      {tier === "high" && (
        <Orbit radius={1.6} tilt={[0.9, 0.6, 1.2]} speed={0.7} phase={4.1} />
      )}
      <Shards count={tier === "high" ? 12 : 7} gem={gem} />
      <Sparkles
        count={tier === "high" ? 90 : 40}
        scale={[4.4, 4.4, 2.5]}
        size={2.2}
        speed={0.25}
        opacity={0.55}
        noise={0.6}
        color={tint.spark}
      />
    </group>
  );
}

/** Studiovalot heijastuksiin: kehä kapeita valojuovia mustaa taustaa vasten, jotta pyörivät pinnat välähtelevät. */
export function Lights() {
  const strips = Array.from({ length: 8 }, (_, i) => (i / 8) * Math.PI * 2);
  return (
    // Heijastukset lasketaan muutamassa ensimmäisessä ruudussa (yksi ruutu jäi joskus puhelimella tyhjäksi -> musta timantti)
    <Environment resolution={256} frames={3}>
      {strips.map((a, i) => (
        <Lightformer
          key={i}
          form="rect"
          intensity={i % 2 ? 1.6 : 3}
          position={[Math.sin(a) * 6, (i % 3) - 1, Math.cos(a) * 6]}
          rotation-y={a + Math.PI}
          scale={[0.18 + (i % 3) * 0.08, 9, 1]}
        />
      ))}
      <Lightformer
        form="rect"
        intensity={2.5}
        position={[0, 5, 0]}
        rotation-x={Math.PI / 2}
        scale={[10, 0.3, 1]}
      />
      <Lightformer
        form="ring"
        intensity={1.2}
        position={[-2, 2, 6]}
        scale={1.4}
      />
      <Lightformer
        form="rect"
        intensity={0.12}
        position={[0, 0, -8]}
        scale={[30, 30, 1]}
      />
    </Environment>
  );
}

/** Alasivujen heron 3D-lasitimantti kiertoratoineen. Piirretään vain, kun hero on näkyvissä. */
export default function HeroGlass({
  tier,
  still,
  onReady,
  onShown,
  spinFrom,
}: Props & { onReady?: () => void; onShown?: () => void; spinFrom?: React.RefObject<number | null> }) {
  const box = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [shown, setShown] = useState(false);
  // Jos puhelin nollaa 3D-näkymän muistin vähyyden vuoksi, näkymä luodaan kokonaan uudelleen (heijastukset mukaan lukien)
  const [gen, setGen] = useState(0);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Puhelimella timantti lämmitetään näkymättömänä: näkymä käynnistetään kerran uudelleen (sama kuin vieritys
  // alas ja takaisin, joka poisti nykimisen), ja timantti tulee esiin vasta, kun ruudut kulkevat tasaisesti.
  // Intro alkaa vasta silloin. Koneella timantti näytetään heti kuten ennenkin.
  const go = useRef(false);
  const shatter = useRef<(() => void) | null>(null);
  const lift = useRef(0);

  // Easter egg: kolme nopeaa napautusta timantin kohdalle särkee sen. Kuunnellaan koko sivua, koska
  // timantti on tekstin alla eikä ota itse vastaan painalluksia. Linkit ja painikkeet ohitetaan.
  useEffect(() => {
    let down = { x: 0, y: 0, t: 0 };
    let taps: number[] = [];
    const onDown = (e: PointerEvent) =>
      (down = { x: e.clientX, y: e.clientY, t: performance.now() });
    const onUp = (e: PointerEvent) => {
      const el = box.current;
      if (!el || !shatter.current) return;
      const now = performance.now();
      if (
        now - down.t > 400 ||
        Math.hypot(e.clientX - down.x, e.clientY - down.y) > 12
      )
        return;
      if (
        (e.target as Element | null)?.closest?.(
          "a,button,input,textarea,select,label,[role=button]",
        )
      )
        return;
      const r = el.getBoundingClientRect();
      // Kamera näkee keskitasolla ±2,4 yksikköä pystysuunnassa; timantin säde on noin 1,4
      const half = r.height / 2;
      const cx = r.left + r.width / 2;
      const cy = r.top + half - (lift.current / 2.4) * half;
      if (Math.hypot(e.clientX - cx, e.clientY - cy) > (1.6 / 2.4) * half) {
        taps = [];
        return;
      }
      taps = [...taps.filter((t) => now - t < 900), now];
      if (taps.length >= 3) {
        taps = [];
        shatter.current();
      }
    };
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
    };
  }, []);
  const [restart, setRestart] = useState(false);
  const timers = useRef<number[]>([]);
  useEffect(
    () => () =>
      timers.current.forEach((t) => (clearTimeout(t), cancelAnimationFrame(t))),
    [],
  );
  const reveal = () => {
    go.current = true;
    setShown(true);
    onShown?.();
  };
  const warmUp = () => {
    const T = timers.current;
    T.push(
      window.setTimeout(() => {
        setRestart(true);
        T.push(
          requestAnimationFrame(() =>
            requestAnimationFrame(() => {
              setRestart(false);
              // Tasaisuus: 20 peräkkäistä ruutua alle 22 ms (enintään 3 s odotus)
              const until = performance.now() + 3000;
              let prev = performance.now();
              let calm = 0;
              const check = (now: number) => {
                calm = now - prev < 22 ? calm + 1 : 0;
                prev = now;
                if (calm >= 20 || now > until) reveal();
                else T.push(requestAnimationFrame(check));
              };
              T.push(requestAnimationFrame(check));
            }),
          ),
        );
      }, 700),
    );
  };

  return (
    <div
      ref={box}
      className={`absolute inset-0 transition-opacity duration-700 ease-out ${shown ? "opacity-100" : "opacity-0"}`}
    >
      <Canvas
        key={gen}
        dpr={tier === "high" ? [1, 1.75] : [1, 1.25]}
        frameloop={still ? "demand" : visible && !restart ? "always" : "never"}
        camera={{ position: [0, 0, 7.6], fov: 35 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        }}
        style={{ pointerEvents: "none" }}
        onCreated={({ gl, scene, camera }) => {
          const cv = gl.domElement;
          cv.addEventListener("webglcontextlost", (e) => e.preventDefault());
          cv.addEventListener(
            "webglcontextrestored",
            () => setGen((g) => g + 1),
            { once: true },
          );
          requestAnimationFrame(() => {
            const phone =
              window.matchMedia("(max-width: 767px)").matches && !go.current;
            if (!phone) reveal();
            // Varjostimet käännetään taustalla (selain ei pysähdy odottamaan niitä); puhelimella timantti
            // tulee esiin vasta, kun ne ovat valmiit ja ruudut kulkevat tasaisesti
            gl.compileAsync(scene, camera)
              .catch(() => {})
              .finally(() => {
                if (phone) warmUp();
              });
            setTimeout(() => onReady?.(), 350);
          });
        }}
        aria-hidden
      >
        <Lights />
        <Scene
          tier={tier}
          still={still}
          go={go}
          shatter={shatter}
          lift={lift}
          spinFrom={spinFrom}
        />
      </Canvas>
    </div>
  );
}
