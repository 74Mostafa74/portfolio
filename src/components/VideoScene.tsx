"use client";

import { MutableRefObject, Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import HoverCard from "./HoverCard";

type Props = {
  mouseRef: MutableRefObject<{ x: number; y: number }>;
  isVisible: boolean;
};

export default function VideoScene({ mouseRef, isVisible }: Props) {
  return (
    <div className="absolute inset-0 pointer-events-none z-10">
      <Canvas
        camera={{ fov: 50, near: 0.1, far: 100, position: [0, 0, 5] }}
        gl={{ alpha: true, antialias: false }}
        dpr={[1, 1.5]}
        onCreated={({ gl }) => {
          gl.domElement.style.pointerEvents = "none";
        }}
      >
        <Suspense fallback={null}>
          <HoverCard mouseRef={mouseRef} isVisible={isVisible} />
        </Suspense>
      </Canvas>
    </div>
  );
}
