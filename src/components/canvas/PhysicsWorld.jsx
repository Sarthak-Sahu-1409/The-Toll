// ─────────────────────────────────────────────────────────────
// PhysicsWorld — Rapier physics container with the ashtray
// ─────────────────────────────────────────────────────────────

import { useMemo } from "react";
import { Physics, RigidBody } from "@react-three/rapier";
import * as THREE from "three";
import CigaretteButt from "./CigaretteButt";
import useTollStore from "../../store/store";
import { GRAVITY_NORMAL } from "../../utils/constants";

/** djb2-style string hash → uint32 seed */
function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  }
  return h >>> 0;
}

/** mulberry32 — tiny seeded PRNG */
function mulberry32(seed) {
  return function () {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Stable pseudo-random spawn position for one history entry.
 * Seeded from the entry's index + timestamp, so each butt keeps its
 * position across increments, undo, and re-renders (no teleporting).
 * Spread is confined above the tray so every butt falls into it —
 * the tray sits in the gap between the counter button and the dashboard,
 * so neither the button nor its opacity is affected.
 */
function spawnFor(seedString) {
  const rand = mulberry32(hashSeed(seedString));
  const side = rand() < 0.5 ? -1 : 1;
  return [
    side * (0.15 + rand() * 1.1), // x: inside the tray (±1.45 inner)
    -0.8 + rand() * 1.6,          // y: above the tray rim (-2.6)
    -2.9 + rand() * 1.8,          // z: over the tray (-3.5..-0.5)
  ];
}

/** Tray geometry — floor and walls (absolute world units) */
const TRAY = { x: 1.5, z: 1.5, floorY: -3.0, wallH: 0.4, wallT: 0.08, pos: [0, -3.0, -2] };

/**
 * Spawns a CigaretteButt for each entry in the store's history.
 * Gravity is always downward: butts fall into the smoked-glass tray on
 * the table below the counter and pile up, spilling over the rim as the
 * count climbs.
 */
export default function PhysicsWorld() {
  const history = useTollStore((s) => s.history);

  // Smoked-glass material shared by the tray floor and walls
  const glassMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#26262b",
        metalness: 0.45,
        roughness: 0.3,
        transparent: true,
        opacity: 0.55,
      }),
    []
  );

  // Stable spawn positions, one per history entry
  const spawnPositions = useMemo(
    () => history.map((ts, i) => spawnFor(`${i}-${ts}`)),
    [history]
  );

  return (
    <Physics gravity={GRAVITY_NORMAL}>
      {/* Dark table the tray rests on */}
      <RigidBody type="fixed" position={[0, -3.3, 0]}>
        <mesh>
          <boxGeometry args={[40, 0.4, 40]} />
          <meshStandardMaterial color="#0d0d0d" roughness={0.6} metalness={0.15} />
        </mesh>
      </RigidBody>

      {/* Ashtray — smoked glass, fixed */}
      <RigidBody type="fixed" position={TRAY.pos}>
        {/* Floor */}
        <mesh material={glassMaterial}>
          <boxGeometry args={[TRAY.x * 2, 0.08, TRAY.z * 2]} />
        </mesh>
        {/* Walls */}
        <mesh position={[-TRAY.x, TRAY.wallH / 2, 0]} material={glassMaterial}>
          <boxGeometry args={[TRAY.wallT, TRAY.wallH, TRAY.z * 2]} />
        </mesh>
        <mesh position={[TRAY.x, TRAY.wallH / 2, 0]} material={glassMaterial}>
          <boxGeometry args={[TRAY.wallT, TRAY.wallH, TRAY.z * 2]} />
        </mesh>
        <mesh position={[0, TRAY.wallH / 2, -TRAY.z]} material={glassMaterial}>
          <boxGeometry args={[TRAY.x * 2, TRAY.wallH, TRAY.wallT]} />
        </mesh>
        <mesh position={[0, TRAY.wallH / 2, TRAY.z]} material={glassMaterial}>
          <boxGeometry args={[TRAY.x * 2, TRAY.wallH, TRAY.wallT]} />
        </mesh>
      </RigidBody>

      {/* Spawn a butt for each logged cigarette */}
      {spawnPositions.map((pos, i) => (
        <CigaretteButt key={`butt-${i}`} position={pos} />
      ))}
    </Physics>
  );
}
