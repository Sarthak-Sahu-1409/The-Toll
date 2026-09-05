// ─────────────────────────────────────────────────────────────
// Scene — React Three Fiber Canvas wrapper
// ─────────────────────────────────────────────────────────────

import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";
import PhysicsWorld from "./PhysicsWorld";
import { SCENE_BACKGROUND } from "../../utils/constants";

/**
 * Full-screen 3D canvas that sits behind the UI overlay.
 * Contains lighting, camera defaults, and the physics world.
 */
export default function Scene() {
  return (
    <Canvas
      camera={{ position: [0, 4, 10], fov: 50 }}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100dvh",
        zIndex: 0,
      }}
      gl={{ antialias: true, alpha: true }}
    >
      {/* Dark, moody lighting — clinical feel */}
      <color attach="background" args={[SCENE_BACKGROUND]} />
      <fog attach="fog" args={[SCENE_BACKGROUND, 8, 28]} />

      <ambientLight intensity={0.3} color="#404050" />
      <directionalLight
        position={[5, 8, 5]}
        intensity={0.6}
        color="#c0c0d0"
        castShadow
      />
      <pointLight position={[-3, 5, -3]} intensity={0.3} color="#ff2200" />

      <Suspense fallback={null}>
        <PhysicsWorld />
      </Suspense>
    </Canvas>
  );
}
