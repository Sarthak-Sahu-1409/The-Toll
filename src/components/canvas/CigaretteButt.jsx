// ─────────────────────────────────────────────────────────────
// CigaretteButt — 3D cigarette butt mesh with Rapier RigidBody
// ─────────────────────────────────────────────────────────────

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { RigidBody } from "@react-three/rapier";
import * as THREE from "three";

/**
 * A chunky 3D cigarette butt: beige paper tube, orange filter,
 * grey ash and a glowing, flickering ember tip.
 * Wrapped in a RigidBody so it falls (or floats) in the physics world.
 *
 * @param {{ position: [number, number, number] }} props
 */
export default function CigaretteButt({ position = [0, 5, 0] }) {
  const glowRef = useRef();

  // Slight random rotation so butts don't stack uniformly
  const rotation = useMemo(
    () => [
      Math.random() * Math.PI,
      Math.random() * Math.PI,
      Math.random() * Math.PI,
    ],
    []
  );

  // Unique flicker phase per butt so embers don't pulse in sync
  const flickerPhase = useMemo(() => Math.random() * Math.PI * 2, []);

  // Materials (memoized — shared across all instances would be ideal,
  // but keeping it simple for now)
  const paperMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#d4c5a0", // dirty beige
        roughness: 0.9,
        metalness: 0.0,
      }),
    []
  );

  const filterMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#c4723a", // burnt orange filter
        roughness: 0.8,
        metalness: 0.05,
      }),
    []
  );

  const ashMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#b0b0b0", // spent ash
        roughness: 1.0,
        metalness: 0.0,
      }),
    []
  );

  const emberMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#2a0a00",
        emissive: "#ff4400",
        emissiveIntensity: 0.9,
        roughness: 0.6,
        metalness: 0,
      }),
    []
  );

  // Additive glow halo around the lit tip (cheap stand-in for bloom)
  const glowMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: "#ff6622",
        transparent: true,
        opacity: 0.14,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    []
  );

  // Flicker the ember and pulse its glow so the tip reads as "lit"
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    emberMaterial.emissiveIntensity =
      0.55 +
      Math.sin(t * 9 + flickerPhase) * 0.25 +
      Math.sin(t * 23 + flickerPhase * 2) * 0.15;
    if (glowRef.current) {
      glowRef.current.scale.setScalar(1 + Math.sin(t * 7 + flickerPhase) * 0.2);
    }
  });

  // Dimensions — scaled up so butts are clearly visible on screen
  const radius = 0.15;
  const paperLength = 0.85;
  const filterLength = 0.4;
  const ashLength = 0.1;
  const emberLength = 0.15;
  // Ember center: -(paper/2 + ash + ember/2) from the group origin
  const emberZ = -(paperLength + 2 * ashLength + emberLength) / 2;

  return (
    <RigidBody
      position={position}
      rotation={rotation}
      colliders="cuboid"
      restitution={0.2}
      friction={0.8}
      linearDamping={0.5}
      angularDamping={0.3}
      mass={0.12}
    >
      <group>
        {/* Paper tube (main body) */}
        <mesh
          position={[0, 0, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          material={paperMaterial}
        >
          <cylinderGeometry args={[radius, radius, paperLength, 10]} />
        </mesh>

        {/* Filter tip */}
        <mesh
          position={[0, 0, (paperLength + filterLength) / 2]}
          rotation={[Math.PI / 2, 0, 0]}
          material={filterMaterial}
        >
          <cylinderGeometry args={[radius * 1.02, radius * 1.02, filterLength, 10]} />
        </mesh>

        {/* Ash — grey, crumbly end between paper and ember */}
        <mesh
          position={[0, 0, -(paperLength + ashLength) / 2]}
          rotation={[Math.PI / 2, 0, 0]}
          material={ashMaterial}
        >
          <cylinderGeometry args={[radius * 0.9, radius * 0.85, ashLength, 10]} />
        </mesh>

        {/* Ember — the lit tip, tapering towards the burn line */}
        <mesh position={[0, 0, emberZ]} rotation={[Math.PI / 2, 0, 0]} material={emberMaterial}>
          <cylinderGeometry args={[radius * 0.85, radius * 0.55, emberLength, 10]} />
        </mesh>

        {/* Additive glow halo around the ember */}
        <mesh ref={glowRef} position={[0, 0, emberZ]} material={glowMaterial}>
          <sphereGeometry args={[radius * 2.2, 8, 8]} />
        </mesh>
      </group>
    </RigidBody>
  );
}
