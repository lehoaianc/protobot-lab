import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { ManipulatorId } from '../../engine';
import {
  CAD_COLORS,
  computeColorSensorHeadOffset,
  type ChassisAnchors,
} from './mountGeometry';

function UltrasonicHead({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Main rounded clearcoat violet sensor housing */}
      <RoundedBox args={[0.42, 0.18, 0.16]} radius={0.045} smoothness={4} castShadow>
        <meshPhysicalMaterial
          color={CAD_COLORS.sensorViolet}
          roughness={0.28}
          metalness={0.05}
          clearcoat={0.35}
          clearcoatRoughness={0.25}
          envMapIntensity={0.85}
        />
      </RoundedBox>
      {/* Crisp white front faceplate */}
      <RoundedBox
        args={[0.36, 0.13, 0.03]}
        radius={0.02}
        smoothness={3}
        position={[0, 0, 0.075]}
      >
        <meshStandardMaterial color={CAD_COLORS.chassisWhite} roughness={0.32} />
      </RoundedBox>
      {/* Twin brushed-aluminum transducer eyes */}
      {([-0.1, 0.1] as const).map((ex, idx) => (
        <group key={idx} position={[ex, 0, 0.09]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.056, 0.056, 0.04, 22]} />
            <meshStandardMaterial color={CAD_COLORS.silverMetal} roughness={0.28} metalness={0.78} envMapIntensity={1.0} />
          </mesh>
          <mesh position={[0, 0, 0.018]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.036, 0.036, 0.012, 16]} />
            <meshStandardMaterial color={CAD_COLORS.rubberTread} roughness={0.86} metalness={0.02} envMapIntensity={0.55} />
          </mesh>
          {/* Glowing cyan sensor ring */}
          <mesh position={[0, 0, 0.022]}>
            <torusGeometry args={[0.048, 0.007, 10, 24]} />
            <meshStandardMaterial
              color={CAD_COLORS.sensorCyan}
              emissive={CAD_COLORS.sensorCyan}
              emissiveIntensity={0.45}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Downward-facing optical color module with a straight-down floor aperture.
 */
function OpticalModule({ position }: { position: [number, number, number] }) {
  const ringRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame(({ clock }) => {
    if (ringRef.current) {
      ringRef.current.emissiveIntensity = 0.55 + Math.sin(clock.getElapsedTime() * 3.0) * 0.2;
    }
  });

  return (
    <group position={position}>
      {/* Top brushed collar connecting cleanly into the cantilever drop strut */}
      <mesh position={[0, 0.066, 0]}>
        <cylinderGeometry args={[0.042, 0.048, 0.024, 16]} />
        <meshStandardMaterial color={CAD_COLORS.silverMetal} roughness={0.28} metalness={0.78} envMapIntensity={1.0} />
      </mesh>
      <RoundedBox args={[0.22, 0.11, 0.2]} radius={0.035} smoothness={4} castShadow>
        <meshPhysicalMaterial
          color={CAD_COLORS.sensorViolet}
          roughness={0.28}
          metalness={0.05}
          clearcoat={0.35}
          clearcoatRoughness={0.25}
          envMapIntensity={0.85}
        />
      </RoundedBox>
      {/* Bottom white lens bezel pointing straight toward the floor */}
      <mesh position={[0, -0.058, 0]} castShadow>
        <cylinderGeometry args={[0.068, 0.068, 0.02, 20]} />
        <meshStandardMaterial color={CAD_COLORS.chassisWhite} roughness={0.3} />
      </mesh>
      {/* Glowing optical ring */}
      <mesh position={[0, -0.07, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.044, 0.011, 10, 24]} />
        <meshStandardMaterial
          ref={ringRef}
          color={CAD_COLORS.sensorCyan}
          emissive={CAD_COLORS.sensorCyan}
          emissiveIntensity={0.6}
        />
      </mesh>
      {/* Center dark lens */}
      <mesh position={[0, -0.068, 0]}>
        <cylinderGeometry args={[0.025, 0.025, 0.01, 14]} />
        <meshStandardMaterial color="#0F172A" roughness={0.2} metalness={0.5} />
      </mesh>
    </group>
  );
}

/**
 * Sleek articulated strut connecting two local 3D points cleanly.
 */
function BoomSegment({
  start,
  end,
  radius = 0.024,
  color = CAD_COLORS.silverMetal,
  metalness = 0.78,
  roughness = 0.28,
}: {
  start: readonly [number, number, number];
  end: readonly [number, number, number];
  radius?: number;
  color?: string;
  metalness?: number;
  roughness?: number;
}) {
  const { mid, length, quaternion } = useMemo(() => {
    const a = new THREE.Vector3(start[0], start[1], start[2]);
    const b = new THREE.Vector3(end[0], end[1], end[2]);
    const dir = new THREE.Vector3().subVectors(b, a);
    const len = dir.length();
    const center = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
    const quat = new THREE.Quaternion();
    if (len > 0.0001) {
      quat.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    }
    return { mid: center, length: len, quaternion: quat };
  }, [start, end]);

  if (length < 0.002) return null;

  return (
    <mesh position={mid} quaternion={quaternion} castShadow>
      <cylinderGeometry args={[radius, radius, length, 14]} />
      <meshStandardMaterial color={color} roughness={roughness} metalness={metalness} />
    </mesh>
  );
}

/**
 * Adaptive cantilevered mounting boom routing the Color Optical module cleanly
 * past the chassis edge and clear of any mounted front manipulator.
 */
function CantileverSensorBoom({
  origin,
  target,
}: {
  origin: readonly [number, number, number];
  target: { readonly x: number; readonly y: number; readonly z: number };
}) {
  const elbowY = Math.max(origin[1] + 0.025, target.y + 0.095);
  const elbow: readonly [number, number, number] = [target.x, elbowY, target.z];
  const dropEnd: readonly [number, number, number] = [target.x, target.y + 0.06, target.z];

  return (
    <group>
      {/* Machined dark-slate pivot knuckle on base plate */}
      <mesh position={[origin[0], origin[1], origin[2]]} castShadow>
        <sphereGeometry args={[0.036, 14, 12]} />
        <meshStandardMaterial color={CAD_COLORS.anodizedSlate} roughness={0.38} metalness={0.48} />
      </mesh>

      {/* Brushed aluminum cantilevered boom arm */}
      <BoomSegment start={origin} end={elbow} radius={0.023} />

      {/* Machined elbow collar */}
      <mesh position={[elbow[0], elbow[1], elbow[2]]} castShadow>
        <sphereGeometry args={[0.032, 14, 12]} />
        <meshStandardMaterial color={CAD_COLORS.anodizedSlate} roughness={0.38} metalness={0.48} />
      </mesh>

      {/* Vertical drop strut down to OpticalModule */}
      <BoomSegment
        start={elbow}
        end={dropEnd}
        radius={0.021}
        color={CAD_COLORS.sensorLight}
        metalness={0.18}
        roughness={0.34}
      />

      <OpticalModule position={[target.x, target.y, target.z]} />
    </group>
  );
}

export function UltrasonicSensorMesh({ anchors }: { anchors: ChassisAnchors }) {
  return (
    <group position={[0, anchors.sensorY, anchors.sensorZ]}>
      {/* Base mount plate seated flush on top of deck + 2 metallic mounting bolts */}
      <RoundedBox args={[0.22, 0.04, 0.16]} radius={0.016} smoothness={3} position={[0, 0.02, 0]} castShadow>
        <meshStandardMaterial color={CAD_COLORS.sensorViolet} roughness={0.32} />
      </RoundedBox>
      {([-0.075, 0.075] as const).map((bx) => (
        <mesh key={bx} position={[bx, 0.044, 0]}>
          <cylinderGeometry args={[0.016, 0.016, 0.012, 6]} />
          <meshStandardMaterial color={CAD_COLORS.silverMetal} roughness={0.28} metalness={0.78} envMapIntensity={1.0} />
        </mesh>
      ))}
      {/* Vertical mast */}
      <RoundedBox args={[0.1, 0.22, 0.1]} radius={0.025} smoothness={3} position={[0, 0.14, 0]} castShadow>
        <meshStandardMaterial color={CAD_COLORS.sensorLight} roughness={0.34} />
      </RoundedBox>
      {/* Twin-eye head */}
      <UltrasonicHead position={[0, 0.28, 0.02]} />
    </group>
  );
}

export function ColorOpticalSensorMesh({
  anchors,
  manipulator = null,
}: {
  anchors: ChassisAnchors;
  manipulator?: ManipulatorId | null;
}) {
  const headOffset = computeColorSensorHeadOffset(anchors, manipulator);

  return (
    <group position={[0, anchors.sensorY, anchors.sensorZ]}>
      {/* Base clip seated flush on top deck + 2 metallic mounting bolts */}
      <RoundedBox args={[0.22, 0.04, 0.16]} radius={0.016} smoothness={3} position={[0, 0.02, 0]} castShadow>
        <meshStandardMaterial color={CAD_COLORS.sensorViolet} roughness={0.32} />
      </RoundedBox>
      {([-0.075, 0.075] as const).map((bx) => (
        <mesh key={bx} position={[bx, 0.044, -0.025]}>
          <cylinderGeometry args={[0.016, 0.016, 0.012, 6]} />
          <meshStandardMaterial color={CAD_COLORS.silverMetal} roughness={0.28} metalness={0.78} envMapIntensity={1.0} />
        </mesh>
      ))}
      {/* Adaptive cantilevered boom reaching cleanly over chassis/manipulator */}
      <CantileverSensorBoom origin={[0, 0.05, 0.03]} target={headOffset} />
    </group>
  );
}

export function DualArraySensorMesh({
  anchors,
  manipulator = null,
}: {
  anchors: ChassisAnchors;
  manipulator?: ManipulatorId | null;
}) {
  const headOffset = computeColorSensorHeadOffset(anchors, manipulator);

  return (
    <group position={[0, anchors.sensorY, anchors.sensorZ]}>
      {/* Wide rack base seated flush on top deck + 2 metallic mounting bolts */}
      <RoundedBox args={[0.36, 0.04, 0.16]} radius={0.016} smoothness={3} position={[0, 0.02, 0]} castShadow>
        <meshStandardMaterial color={CAD_COLORS.sensorViolet} roughness={0.32} />
      </RoundedBox>
      {([-0.14, 0.14] as const).map((bx) => (
        <mesh key={bx} position={[bx, 0.044, 0]}>
          <cylinderGeometry args={[0.016, 0.016, 0.012, 6]} />
          <meshStandardMaterial color={CAD_COLORS.silverMetal} roughness={0.28} metalness={0.78} envMapIntensity={1.0} />
        </mesh>
      ))}
      {/* Twin upright rack posts */}
      {([-0.11, 0.11] as const).map((px, idx) => (
        <RoundedBox
          key={idx}
          args={[0.065, 0.26, 0.08]}
          radius={0.02}
          smoothness={3}
          position={[px, 0.16, 0]}
          castShadow
        >
          <meshStandardMaterial color={CAD_COLORS.sensorLight} roughness={0.35} />
        </RoundedBox>
      ))}
      {/* Adaptive lower cantilevered color sensor module */}
      <CantileverSensorBoom origin={[0, 0.055, 0.04]} target={headOffset} />
      {/* Upper distance twin-eye head */}
      <UltrasonicHead position={[0, 0.32, 0.02]} />
    </group>
  );
}
