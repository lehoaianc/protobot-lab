import { useEffect, useRef, type ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import type * as THREE from 'three';

export interface SnapInGroupProps {
  triggerKey: number;
  position?: [number, number, number];
  children: ReactNode;
}

/**
 * Wraps a mounted 3D sub-assembly and applies a tactile damped spring
 * "snap-in" scale pop whenever `triggerKey` increments.
 */
export function SnapInGroup({
  triggerKey,
  position = [0, 0, 0],
  children,
}: SnapInGroupProps) {
  const groupRef = useRef<THREE.Group>(null);
  const animRef = useRef({ scale: 1, velocity: 0, initialized: false });

  useEffect(() => {
    if (!animRef.current.initialized) {
      animRef.current.initialized = true;
      return;
    }
    if (triggerKey > 0) {
      animRef.current.scale = 0.88;
      animRef.current.velocity = 2.6;
    }
  }, [triggerKey]);

  useFrame((_, rawDelta) => {
    const group = groupRef.current;
    if (!group) return;

    const anim = animRef.current;
    if (Math.abs(1 - anim.scale) < 0.001 && Math.abs(anim.velocity) < 0.001) {
      if (group.scale.x !== 1) {
        group.scale.setScalar(1);
      }
      return;
    }

    const dt = Math.min(rawDelta, 0.05);
    const stiffness = 380;
    const damping = 26;
    const force = (1 - anim.scale) * stiffness;
    anim.velocity = (anim.velocity + force * dt) * Math.exp(-damping * dt);
    anim.scale += anim.velocity * dt;

    group.scale.setScalar(anim.scale);
  });

  return (
    <group ref={groupRef} position={position}>
      {children}
    </group>
  );
}
