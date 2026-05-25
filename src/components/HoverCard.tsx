"use client";

import { MutableRefObject, useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { gsap } from "gsap";

const CARD_ASPECT = 1.3; // card height / width

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  precision highp float;

  uniform sampler2D u_tex;
  uniform float     u_speed;
  uniform float     u_opacity;

  varying vec2 vUv;

  float sdRoundedBox(vec2 p, vec2 b, float r) {
    vec2 d = abs(p) - b + r;
    return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - r;
  }

  void main() {
    // RGB shift proportional to cursor speed
    float s = clamp(u_speed * 0.003, 0.0, 0.022);
    float r = texture2D(u_tex, vUv + vec2( s,  s * 0.45)).r;
    float g = texture2D(u_tex, vUv).g;
    float b = texture2D(u_tex, vUv - vec2( s,  s * 0.45)).b;

    // Rounded corners via SDF in aspect-correct UV space
    vec2 p    = (vUv * 2.0 - 1.0) * vec2(1.0, 1.30);
    float sdf  = sdRoundedBox(p, vec2(1.0, 1.30), 0.13);
    float mask = 1.0 - smoothstep(-0.008, 0.008, sdf);

    gl_FragColor = vec4(r, g, b, u_opacity * mask);
  }
`;

type Props = {
  mouseRef: MutableRefObject<{ x: number; y: number }>;
  isVisible: boolean;
};

export default function HoverCard({ mouseRef, isVisible }: Props) {
  const groupRef = useRef<THREE.Group>(null);
  const meshRef  = useRef<THREE.Mesh>(null);
  const lerpPos  = useRef({ x: 0, y: 0 });
  const { viewport } = useThree();

  // ─── Material created ONCE — imperative useMemo so R3F never replaces
  //     the uniforms object and GSAP always targets the live reference. ───
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms: {
          u_tex:     { value: null as THREE.Texture | null },
          u_speed:   { value: 0 },
          u_opacity: { value: 0 },
        },
        transparent: true,
      }),
    [],
  );

  // Video + texture — also stable
  const { video, texture } = useMemo(() => {
    const v = document.createElement("video");
    v.src         = "/hero-video.mp4";
    v.loop        = true;
    v.muted       = true;
    v.playsInline = true;
    v.crossOrigin = "anonymous";
    const t = new THREE.VideoTexture(v);
    t.colorSpace  = THREE.SRGBColorSpace;
    t.minFilter   = THREE.LinearFilter;
    t.magFilter   = THREE.LinearFilter;
    return { video: v, texture: t };
  }, []);

  // Wire texture into material once
  useEffect(() => {
    material.uniforms.u_tex.value = texture;
  }, [material, texture]);

  // Start hidden — GSAP animates in on hover
  useEffect(() => {
    if (groupRef.current) groupRef.current.scale.setScalar(0);
  }, []);

  // ─── GSAP entrance / exit ─────────────────────────────────────────────
  useEffect(() => {
    const g = groupRef.current;
    if (!g) return;

    // Kill any running tweens on these exact targets
    gsap.killTweensOf(g.scale);
    gsap.killTweensOf(material.uniforms.u_opacity);

    if (isVisible) {
      video.play().catch(() => {});
      gsap.fromTo(
        g.scale,
        { x: 0.65, y: 0.65, z: 0.65 },
        { x: 1, y: 1, z: 1, duration: 0.55, ease: "power3.out" },
      );
      gsap.to(material.uniforms.u_opacity, {
        value: 1,
        duration: 0.35,
        ease: "power2.out",
      });
    } else {
      gsap.to(g.scale, {
        x: 0.8,
        y: 0.8,
        z: 0.8,
        duration: 0.28,
        ease: "power3.in",
      });
      gsap.to(material.uniforms.u_opacity, {
        value: 0,
        duration: 0.22,
        ease: "power2.in",
      });
    }
  }, [isVisible, material, video]);

  // Cleanup on unmount
  useEffect(
    () => () => {
      video.pause();
      texture.dispose();
      material.dispose();
    },
    [material, video, texture],
  );

  // ─── Per-frame: position lag + velocity RGB-shift ─────────────────────
  useFrame(() => {
    const g    = groupRef.current;
    const mesh = meshRef.current;
    if (!g || !mesh) return;

    // Size the card relative to the viewport (auto-updates on resize)
    const cw = viewport.width  * 0.13;
    const ch = cw * CARD_ASPECT;
    mesh.scale.set(cw, ch, 1);

    // Target position — offset so cursor sits near the card's top-left
    const tx = mouseRef.current.x * viewport.width  * 0.5 + cw * 0.58;
    const ty = mouseRef.current.y * viewport.height * 0.5 - ch * 0.08;

    // Delta is used for both lag lerp and speed measurement
    const dx = tx - lerpPos.current.x;
    const dy = ty - lerpPos.current.y;

    lerpPos.current.x += dx * 0.082;
    lerpPos.current.y += dy * 0.082;

    g.position.x = lerpPos.current.x;
    g.position.y = lerpPos.current.y;

    // Subtle momentum tilt
    g.rotation.z += (-dx * 0.018 - g.rotation.z) * 0.09;
    g.rotation.x += ( dy * 0.012 - g.rotation.x) * 0.09;

    // Lerp RGB-shift toward current speed
    const speed = Math.hypot(dx, dy);
    material.uniforms.u_speed.value +=
      (speed * 3.8 - material.uniforms.u_speed.value) * 0.14;
  });

  return (
    <group ref={groupRef}>
      <mesh ref={meshRef}>
        <planeGeometry args={[1, 1]} />
        {/* attach="material" uses our stable imperative material instance */}
        <primitive object={material} attach="material" />
      </mesh>
    </group>
  );
}
