import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import type * as THREE from 'three';
import { CAD_COLORS, type ChassisAnchors } from './mountGeometry';

/**
 * Machined mechanical mounting bracket & clevis servo hinge connecting
 * every front manipulator cleanly onto the chassis front bulkhead.
 */
function FrontMountHinge({
  width = 0.42,
  hingeZ = 0.06,
  yOffset = 0,
}: {
  width?: number;
  hingeZ?: number;
  yOffset?: number;
}) {
  const clevisSpan = width * 0.56;
  const boltX = width * 0.36;

  return (
    <group position={[0, yOffset, 0]}>
      {/* Brushed aluminum base flange bolting directly to chassis front face */}
      <RoundedBox
        args={[width, 0.13, 0.06]}
        radius={0.016}
        smoothness={3}
        position={[0, 0, 0.01]}
        castShadow
      >
        <meshStandardMaterial color={CAD_COLORS.silverMetal} roughness={0.28} metalness={0.78} envMapIntensity={1.0} />
      </RoundedBox>

      {/* 4 corner dark hex mounting bolts */}
      {([-boltX, boltX] as const).map((bx) =>
        ([-0.036, 0.036] as const).map((by) => (
          <mesh
            key={`${bx}-${by}`}
            position={[bx, by, 0.042]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <cylinderGeometry args={[0.016, 0.016, 0.01, 6]} />
            <meshStandardMaterial color={CAD_COLORS.steelDark} roughness={0.35} metalness={0.68} />
          </mesh>
        ))
      )}

      {/* Twin machined clevis ears extending to the hinge pin */}
      {([-clevisSpan / 2, clevisSpan / 2] as const).map((cx) => (
        <RoundedBox
          key={cx}
          args={[0.045, 0.095, hingeZ + 0.04]}
          radius={0.012}
          smoothness={3}
          position={[cx, 0, hingeZ / 2 + 0.01]}
          castShadow
        >
          <meshStandardMaterial color={CAD_COLORS.silverMetal} roughness={0.28} metalness={0.78} envMapIntensity={1.0} />
        </RoundedBox>
      ))}

      {/* Transverse brushed-steel hinge pin + dark servo barrel */}
      <mesh position={[0, 0, hingeZ]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.024, 0.024, clevisSpan + 0.09, 14]} />
        <meshStandardMaterial color={CAD_COLORS.silverMetal} roughness={0.28} metalness={0.78} envMapIntensity={1.0} />
      </mesh>
      <mesh position={[0, 0, hingeZ]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.038, 0.038, clevisSpan - 0.06, 16]} />
        <meshStandardMaterial color={CAD_COLORS.rubberDark} roughness={0.55} metalness={0.35} />
      </mesh>
    </group>
  );
}

export function PrecisionClawMesh({ anchors }: { anchors: ChassisAnchors }) {
  const leftFingerRef = useRef<THREE.Group>(null);
  const rightFingerRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const pinch = Math.sin(clock.getElapsedTime() * 2.1) * 0.07;
    if (leftFingerRef.current) leftFingerRef.current.rotation.y = 0.14 + pinch;
    if (rightFingerRef.current) rightFingerRef.current.rotation.y = -0.14 - pinch;
  });

  return (
    <group position={[0, anchors.frontY, anchors.frontZ]}>
      <FrontMountHinge width={0.4} hingeZ={0.07} />

      {/* Clearcoat orange ABS servo gearbox housing */}
      <RoundedBox
        args={[0.3, 0.15, 0.24]}
        radius={0.04}
        smoothness={4}
        position={[0, 0.015, 0.18]}
        castShadow
      >
        <meshPhysicalMaterial
          color={CAD_COLORS.manipulatorOrange}
          roughness={0.28}
          metalness={0.05}
          clearcoat={0.35}
          clearcoatRoughness={0.25}
          envMapIntensity={0.85}
        />
      </RoundedBox>

      {/* Top brushed steel servo spline boss */}
      <mesh position={[0, 0.1, 0.2]} castShadow>
        <cylinderGeometry args={[0.07, 0.07, 0.028, 18]} />
        <meshStandardMaterial color={CAD_COLORS.silverMetal} roughness={0.28} metalness={0.78} envMapIntensity={1.0} />
      </mesh>
      <mesh position={[0, 0.116, 0.2]}>
        <cylinderGeometry args={[0.028, 0.028, 0.012, 6]} />
        <meshStandardMaterial color={CAD_COLORS.steelDark} roughness={0.35} metalness={0.65} />
      </mesh>

      {/* Left articulated claw finger + pivot screw */}
      <group ref={leftFingerRef} position={[-0.12, 0, 0.26]}>
        <mesh position={[0, 0.055, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.02, 6]} />
          <meshStandardMaterial color={CAD_COLORS.silverMetal} roughness={0.28} metalness={0.78} envMapIntensity={1.0} />
        </mesh>
        <RoundedBox
          args={[0.08, 0.1, 0.34]}
          radius={0.025}
          smoothness={3}
          position={[-0.08, 0, 0.16]}
          rotation={[0, -0.22, 0]}
          castShadow
        >
          <meshPhysicalMaterial
            color={CAD_COLORS.manipulatorOrange}
            roughness={0.28}
            metalness={0.05}
            clearcoat={0.35}
            clearcoatRoughness={0.25}
            envMapIntensity={0.85}
          />
        </RoundedBox>
        {/* Matte dark rubber grip pad */}
        <RoundedBox
          args={[0.07, 0.11, 0.18]}
          radius={0.02}
          smoothness={3}
          position={[-0.02, 0, 0.36]}
          rotation={[0, 0.45, 0]}
          castShadow
        >
          <meshStandardMaterial color={CAD_COLORS.rubberDark} roughness={0.86} metalness={0.02} envMapIntensity={0.55} />
        </RoundedBox>
      </group>

      {/* Right articulated claw finger + pivot screw */}
      <group ref={rightFingerRef} position={[0.12, 0, 0.26]}>
        <mesh position={[0, 0.055, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.02, 6]} />
          <meshStandardMaterial color={CAD_COLORS.silverMetal} roughness={0.28} metalness={0.78} envMapIntensity={1.0} />
        </mesh>
        <RoundedBox
          args={[0.08, 0.1, 0.34]}
          radius={0.025}
          smoothness={3}
          position={[0.08, 0, 0.16]}
          rotation={[0, 0.22, 0]}
          castShadow
        >
          <meshPhysicalMaterial
            color={CAD_COLORS.manipulatorOrange}
            roughness={0.28}
            metalness={0.05}
            clearcoat={0.35}
            clearcoatRoughness={0.25}
            envMapIntensity={0.85}
          />
        </RoundedBox>
        <RoundedBox
          args={[0.07, 0.11, 0.18]}
          radius={0.02}
          smoothness={3}
          position={[0.02, 0, 0.36]}
          rotation={[0, -0.45, 0]}
          castShadow
        >
          <meshStandardMaterial color={CAD_COLORS.rubberDark} roughness={0.86} metalness={0.02} envMapIntensity={0.55} />
        </RoundedBox>
      </group>
    </group>
  );
}

const FIN_ANGLES = Array.from({ length: 6 }, (_, i) => (i / 6) * Math.PI * 2);

export function RollerIntakeMesh({ anchors }: { anchors: ChassisAnchors }) {
  const drumRef = useRef<THREE.Group>(null);
  const spanWidth = anchors.bodyW * 0.78;
  const armX = spanWidth / 2 + 0.04;

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    if (drumRef.current) {
      drumRef.current.rotation.x -= dt * 3.2;
    }
  });

  return (
    <group position={[0, anchors.frontY + 0.02, anchors.frontZ]}>
      {/* Central chassis bulkhead hinge */}
      <FrontMountHinge width={0.46} hingeZ={0.06} />

      {/* Full-width machined aluminum crossbar linking hinge cleanly to both intake arms */}
      <RoundedBox
        args={[spanWidth + 0.16, 0.075, 0.07]}
        radius={0.02}
        smoothness={3}
        position={[0, 0, 0.06]}
        castShadow
      >
        <meshStandardMaterial color={CAD_COLORS.silverMetal} roughness={0.28} metalness={0.78} envMapIntensity={1.0} />
      </RoundedBox>

      {/* Twin clearcoat orange intake support arms */}
      {([-1, 1] as const).map((side) => (
        <group key={side} position={[side * armX, 0, 0.22]}>
          <RoundedBox args={[0.08, 0.12, 0.44]} radius={0.028} smoothness={3} castShadow>
            <meshPhysicalMaterial
              color={CAD_COLORS.manipulatorOrange}
              roughness={0.28}
              metalness={0.05}
              clearcoat={0.35}
              clearcoatRoughness={0.25}
              envMapIntensity={0.85}
            />
          </RoundedBox>
          {/* Side bearing collar + bolt */}
          <mesh position={[side * 0.042, 0, 0.14]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.05, 0.05, 0.026, 16]} />
            <meshStandardMaterial color={CAD_COLORS.silverMetal} roughness={0.28} metalness={0.78} envMapIntensity={1.0} />
          </mesh>
          <mesh position={[side * 0.056, 0, 0.14]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.02, 0.02, 0.01, 6]} />
            <meshStandardMaterial color={CAD_COLORS.steelDark} roughness={0.35} metalness={0.65} />
          </mesh>
        </group>
      ))}

      {/* Rear guide tray bar */}
      <RoundedBox
        args={[spanWidth, 0.05, 0.18]}
        radius={0.02}
        smoothness={2}
        position={[0, -0.07, 0.14]}
        castShadow
      >
        <meshStandardMaterial color={CAD_COLORS.chassisWhite} roughness={0.34} />
      </RoundedBox>

      {/* Spinning brushed-steel intake drum + flexible paddles */}
      <group ref={drumRef} position={[0, 0, 0.36]}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.07, 0.07, spanWidth, 16]} />
          <meshStandardMaterial color={CAD_COLORS.steelDark} roughness={0.28} metalness={0.78} />
        </mesh>
        {FIN_ANGLES.map((angle, idx) => (
          <mesh
            key={idx}
            position={[0, Math.cos(angle) * 0.1, Math.sin(angle) * 0.1]}
            rotation={[angle, 0, 0]}
            castShadow
          >
            <boxGeometry args={[spanWidth - 0.04, 0.11, 0.026]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? CAD_COLORS.manipulatorOrange : CAD_COLORS.sunnyYellow}
              roughness={0.42}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export function DozerPlowMesh({ anchors }: { anchors: ChassisAnchors }) {
  const bladeWidth = anchors.bodyW + 0.32;

  return (
    <group position={[0, anchors.frontY, anchors.frontZ]}>
      {/* Chassis bulkhead clevis hinge */}
      <FrontMountHinge width={0.54} hingeZ={0.06} />

      {/* Twin heavy brushed-steel push struts extending down to the angled blade */}
      {([-0.24, 0.24] as const).map((sx, idx) => (
        <group key={idx} position={[sx, -0.035, 0.13]} rotation={[0.32, 0, 0]}>
          <RoundedBox args={[0.08, 0.085, 0.24]} radius={0.02} smoothness={2} castShadow>
            <meshStandardMaterial color={CAD_COLORS.silverMetal} roughness={0.28} metalness={0.78} envMapIntensity={1.0} />
          </RoundedBox>
          {/* Rear blade gusset bolt */}
          <mesh position={[0, 0, 0.12]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.022, 0.022, 0.018, 6]} />
            <meshStandardMaterial color={CAD_COLORS.steelDark} roughness={0.35} metalness={0.68} />
          </mesh>
        </group>
      ))}

      {/* Angled Dozer Blade Assembly */}
      <group position={[0, -0.08, 0.14]}>
        {/* Main angled clearcoat orange dozer blade */}
        <RoundedBox
          args={[bladeWidth, 0.34, 0.09]}
          radius={0.03}
          smoothness={4}
          position={[0, 0.02, 0.08]}
          rotation={[-0.22, 0, 0]}
          castShadow
          receiveShadow
        >
          <meshPhysicalMaterial
            color={CAD_COLORS.manipulatorOrange}
            roughness={0.28}
            metalness={0.05}
            clearcoat={0.35}
            clearcoatRoughness={0.25}
            envMapIntensity={0.85}
          />
        </RoundedBox>

        {/* Sunny yellow top safety trim */}
        <RoundedBox
          args={[bladeWidth - 0.06, 0.065, 0.1]}
          radius={0.02}
          smoothness={3}
          position={[0, 0.17, 0.045]}
          rotation={[-0.22, 0, 0]}
          castShadow
        >
          <meshStandardMaterial color={CAD_COLORS.sunnyYellow} roughness={0.34} />
        </RoundedBox>

        {/* Brushed metallic bottom scraper edge */}
        <RoundedBox
          args={[bladeWidth + 0.02, 0.055, 0.11]}
          radius={0.015}
          smoothness={2}
          position={[0, -0.13, 0.12]}
          rotation={[-0.22, 0, 0]}
          castShadow
        >
          <meshStandardMaterial color={CAD_COLORS.silverMetal} roughness={0.28} metalness={0.78} envMapIntensity={1.0} />
        </RoundedBox>

        {/* Angled side containment wings */}
        {([-1, 1] as const).map((side) => (
          <RoundedBox
            key={side}
            args={[0.07, 0.3, 0.22]}
            radius={0.02}
            smoothness={3}
            position={[side * (bladeWidth / 2 - 0.02), 0.01, 0.16]}
            rotation={[0, -side * 0.35, 0]}
            castShadow
          >
            <meshPhysicalMaterial
              color={CAD_COLORS.manipulatorOrange}
              roughness={0.28}
              metalness={0.04}
              clearcoat={0.35}
              clearcoatRoughness={0.25}
              envMapIntensity={0.85}
            />
          </RoundedBox>
        ))}
      </group>
    </group>
  );
}
