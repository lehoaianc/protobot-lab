import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import type * as THREE from 'three';
import type { TopToolId } from '../../engine';
import { CAD_COLORS, type ChassisAnchors } from './mountGeometry';

const LED_OFFSETS = [-0.1, -0.05, 0, 0.05, 0.1] as const;

export interface ChassisMeshProps {
  readonly anchors: ChassisAnchors;
  readonly hasRollerIntake?: boolean;
  readonly topTool?: TopToolId | 'none';
}

function ProgrammableHub({
  position,
  scale = 1,
}: {
  position: [number, number, number];
  scale?: number;
}) {
  const statusLedRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame(({ clock }) => {
    if (statusLedRef.current) {
      statusLedRef.current.emissiveIntensity =
        0.75 + Math.sin(clock.getElapsedTime() * 2.4) * 0.25;
    }
  });

  return (
    <group position={position} scale={scale}>
      <RoundedBox args={[0.56, 0.12, 0.62]} radius={0.045} smoothness={4} castShadow receiveShadow>
        <meshPhysicalMaterial
          color={CAD_COLORS.chassisWhite}
          roughness={0.28}
          metalness={0.03}
          clearcoat={0.35}
          clearcoatRoughness={0.25}
          envMapIntensity={0.85}
        />
      </RoundedBox>
      <RoundedBox
        args={[0.45, 0.022, 0.47]}
        radius={0.018}
        smoothness={3}
        position={[0, 0.052, 0.02]}
      >
        <meshStandardMaterial color={CAD_COLORS.anodizedSlate} roughness={0.38} metalness={0.45} />
      </RoundedBox>
      <RoundedBox
        args={[0.41, 0.03, 0.43]}
        radius={0.015}
        smoothness={3}
        position={[0, 0.056, 0.02]}
      >
        <meshStandardMaterial color={CAD_COLORS.chassisDeepTeal} roughness={0.42} metalness={0.12} />
      </RoundedBox>
      {LED_OFFSETS.map((lx, ix) =>
        LED_OFFSETS.map((lz, iz) => {
          const isLit =
            (ix === 1 && iz === 1) ||
            (ix === 3 && iz === 1) ||
            (iz === 3 && ix >= 1 && ix <= 3) ||
            (iz === 2 && (ix === 0 || ix === 4));
          return (
            <mesh key={`${ix}-${iz}`} position={[lx, 0.073, lz + 0.02]}>
              <cylinderGeometry args={[0.015, 0.015, 0.01, 10]} />
              <meshStandardMaterial
                color={isLit ? CAD_COLORS.sunnyYellow : '#1E4E4A'}
                emissive={isLit ? CAD_COLORS.sunnyYellow : '#000000'}
                emissiveIntensity={isLit ? 0.55 : 0}
                roughness={0.3}
              />
            </mesh>
          );
        })
      )}
      <mesh position={[0, 0.068, -0.22]} castShadow>
        <cylinderGeometry args={[0.045, 0.045, 0.022, 16]} />
        <meshStandardMaterial color={CAD_COLORS.chassisTeal} roughness={0.28} metalness={0.12} />
      </mesh>
      <group position={[0.2, 0.064, -0.22]}>
        <mesh>
          <cylinderGeometry args={[0.024, 0.026, 0.012, 16]} />
          <meshStandardMaterial color={CAD_COLORS.silverMetal} roughness={0.28} metalness={0.78} envMapIntensity={1.0} />
        </mesh>
        <mesh position={[0, 0.008, 0]}>
          <sphereGeometry args={[0.015, 14, 10]} />
          <meshStandardMaterial
            ref={statusLedRef}
            color={CAD_COLORS.ledGreen}
            emissive={CAD_COLORS.ledGreen}
            emissiveIntensity={0.85}
            roughness={0.2}
          />
        </mesh>
      </group>
    </group>
  );
}

function SideControllerBadge({ position }: { position: [number, number, number] }) {
  const statusLedRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame(({ clock }) => {
    if (statusLedRef.current) {
      statusLedRef.current.emissiveIntensity =
        0.7 + Math.sin(clock.getElapsedTime() * 2.4) * 0.25;
    }
  });

  return (
    <group position={position}>
      <RoundedBox args={[0.12, 0.036, 0.22]} radius={0.012} smoothness={3} castShadow>
        <meshPhysicalMaterial
          color={CAD_COLORS.chassisWhite}
          roughness={0.28}
          clearcoat={0.35}
          clearcoatRoughness={0.25}
        />
      </RoundedBox>
      <RoundedBox
        args={[0.088, 0.018, 0.17]}
        radius={0.008}
        smoothness={2}
        position={[0, 0.016, 0]}
      >
        <meshStandardMaterial color={CAD_COLORS.chassisDeepTeal} roughness={0.4} metalness={0.14} />
      </RoundedBox>
      <mesh position={[0, 0.028, -0.05]}>
        <sphereGeometry args={[0.013, 12, 10]} />
        <meshStandardMaterial
          ref={statusLedRef}
          color={CAD_COLORS.ledGreen}
          emissive={CAD_COLORS.ledGreen}
          emissiveIntensity={0.8}
          roughness={0.2}
        />
      </mesh>
      <mesh position={[0, 0.026, 0.025]}>
        <boxGeometry args={[0.044, 0.008, 0.065]} />
        <meshStandardMaterial
          color={CAD_COLORS.sunnyYellow}
          emissive={CAD_COLORS.sunnyYellow}
          emissiveIntensity={0.45}
          roughness={0.3}
        />
      </mesh>
    </group>
  );
}

/**
 * Split front-center pocket shell used when Catapult Launcher is mounted so the
 * gentle ~28 deg feeder ramp passes through cleanly without clipping the white hull.
 */
function CatapultPocketShell({
  bodyW,
  bodyH,
  bodyL,
  channelW,
}: {
  bodyW: number;
  bodyH: number;
  bodyL: number;
  channelW: number;
}) {
  const openW = channelW + 0.08;
  const podW = (bodyW - openW) / 2;
  const rearEnd = -bodyL / 2;
  const bridgeFront = 0.16;
  const deckLen = bridgeFront - rearEnd;
  const deckCenterZ = (bridgeFront + rearEnd) / 2;

  return (
    <group>
      {/* Left & Right full-height outer hull pods framing the open ramp pocket */}
      {([-1, 1] as const).map((side) => (
        <RoundedBox
          key={side}
          args={[podW, bodyH, bodyL]}
          radius={0.075}
          smoothness={4}
          position={[side * (openW / 2 + podW / 2), 0, 0]}
          castShadow
          receiveShadow
        >
          <meshPhysicalMaterial
            color={CAD_COLORS.chassisWhite}
            roughness={0.28}
            metalness={0.03}
            clearcoat={0.35}
            clearcoatRoughness={0.25}
            envMapIntensity={0.85}
          />
        </RoundedBox>
      ))}
      {/* Full-width lower floor pan beneath the rising ramp */}
      <RoundedBox
        args={[bodyW - 0.04, bodyH * 0.3, bodyL - 0.04]}
        radius={0.05}
        smoothness={3}
        position={[0, -bodyH * 0.35, 0]}
        castShadow
        receiveShadow
      >
        <meshPhysicalMaterial
          color={CAD_COLORS.chassisWhite}
          roughness={0.28}
          metalness={0.03}
          clearcoat={0.35}
          clearcoatRoughness={0.25}
          envMapIntensity={0.85}
        />
      </RoundedBox>
      {/* Solid mid/rear upper deck closing behind the front ramp crest */}
      <RoundedBox
        args={[openW + 0.06, bodyH, deckLen]}
        radius={0.075}
        smoothness={4}
        position={[0, 0, deckCenterZ]}
        castShadow
        receiveShadow
      >
        <meshPhysicalMaterial
          color={CAD_COLORS.chassisWhite}
          roughness={0.28}
          metalness={0.03}
          clearcoat={0.35}
          clearcoatRoughness={0.25}
          envMapIntensity={0.85}
        />
      </RoundedBox>
    </group>
  );
}

function RecessedDeckBolt({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh>
        <cylinderGeometry args={[0.032, 0.034, 0.012, 14]} />
        <meshStandardMaterial color={CAD_COLORS.anodizedSlate} roughness={0.45} metalness={0.5} />
      </mesh>
      <mesh position={[0, 0.006, 0]} castShadow>
        <cylinderGeometry args={[0.02, 0.02, 0.012, 6]} />
        <meshStandardMaterial color={CAD_COLORS.silverMetal} roughness={0.28} metalness={0.78} envMapIntensity={1.0} />
      </mesh>
    </group>
  );
}

function FrontMountPlate({
  bodyH,
  bodyL,
  frontY,
  chassisY,
}: {
  bodyH: number;
  bodyL: number;
  frontY: number;
  chassisY: number;
}) {
  const localY = frontY - chassisY;
  return (
    <group position={[0, localY, bodyL / 2 + 0.008]}>
      <RoundedBox args={[0.48, Math.min(0.16, bodyH * 0.42), 0.026]} radius={0.01} smoothness={3} castShadow>
        <meshStandardMaterial color={CAD_COLORS.silverMetal} roughness={0.24} metalness={0.82} />
      </RoundedBox>
      {([-0.19, 0.19] as const).map((bx) => (
        <mesh key={bx} position={[bx, 0, 0.014]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.012, 6]} />
          <meshStandardMaterial color={CAD_COLORS.anodizedSlate} roughness={0.35} metalness={0.65} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Clean enclosed front intake mouth bezel tucked neatly behind Roller Intake
 * without carving open the chassis roof.
 */
function FrontIntakeThroatBezel({
  channelW,
  bodyH,
  bodyL,
}: {
  channelW: number;
  bodyH: number;
  bodyL: number;
}) {
  const yCenter = -bodyH * 0.18;
  return (
    <group position={[0, yCenter, bodyL / 2 + 0.006]}>
      {/* Dark recessed hollow intake mouth opening */}
      <RoundedBox args={[channelW, 0.145, 0.036]} radius={0.014} smoothness={2}>
        <meshStandardMaterial color={CAD_COLORS.rubberTread} roughness={0.7} metalness={0.2} />
      </RoundedBox>
      {/* Brushed silver top intake throat hood trim */}
      <RoundedBox
        args={[channelW + 0.04, 0.026, 0.05]}
        radius={0.008}
        smoothness={2}
        position={[0, 0.078, 0.006]}
        castShadow
      >
        <meshStandardMaterial color={CAD_COLORS.silverMetal} roughness={0.26} metalness={0.8} />
      </RoundedBox>
      {/* Side orange intake feed cheek guides */}
      {([-1, 1] as const).map((side) => (
        <RoundedBox
          key={side}
          args={[0.032, 0.14, 0.048]}
          radius={0.008}
          smoothness={2}
          position={[side * (channelW / 2 + 0.014), 0, 0.008]}
          castShadow
        >
          <meshPhysicalMaterial
            color={CAD_COLORS.manipulatorOrange}
            roughness={0.28}
            clearcoat={0.35}
          />
        </RoundedBox>
      ))}
    </group>
  );
}

/**
 * Subtle flush smoked-acrylic inspection window on the upper deck hinting at
 * internal transfer rollers when Roller Intake is mounted.
 */
function InternalTransferWindow({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <RoundedBox args={[0.42, 0.018, 0.28]} radius={0.01} smoothness={2}>
        <meshStandardMaterial color={CAD_COLORS.anodizedSlate} roughness={0.4} metalness={0.5} />
      </RoundedBox>
      {/* Twin faint yellow internal transfer rollers glimpsed inside window */}
      {([-0.06, 0.06] as const).map((rz) => (
        <mesh key={rz} position={[0, 0.006, rz]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.016, 0.016, 0.34, 12]} />
          <meshStandardMaterial color={CAD_COLORS.sunnyYellow} roughness={0.38} />
        </mesh>
      ))}
      <RoundedBox args={[0.38, 0.01, 0.24]} radius={0.006} smoothness={2} position={[0, 0.01, 0]}>
        <meshPhysicalMaterial
          color="#94A3B8"
          roughness={0.16}
          metalness={0.08}
          transparent
          opacity={0.48}
          clearcoat={0.75}
        />
      </RoundedBox>
    </group>
  );
}

function FrontBumperAssembly({
  bodyW,
  bodyH,
  bodyL,
  openThroat,
  channelW,
}: {
  bodyW: number;
  bodyH: number;
  bodyL: number;
  openThroat: boolean;
  channelW: number;
}) {
  const bumperY = -bodyH * 0.24;
  const trimY = bumperY - 0.045;

  if (openThroat) {
    const cornerW = Math.max(0.16, (bodyW - channelW) / 2 - 0.02);
    const cornerX = channelW / 2 + cornerW / 2 + 0.02;
    return (
      <group>
        {([-1, 1] as const).map((side) => (
          <group key={side}>
            <RoundedBox
              args={[cornerW, 0.095, 0.08]}
              radius={0.028}
              smoothness={3}
              position={[side * cornerX, bumperY, bodyL / 2 + 0.015]}
              castShadow
            >
              <meshStandardMaterial color={CAD_COLORS.sunnyYellow} roughness={0.34} metalness={0.08} />
            </RoundedBox>
            <RoundedBox
              args={[cornerW + 0.03, 0.03, 0.095]}
              radius={0.01}
              smoothness={2}
              position={[side * cornerX, trimY, bodyL / 2 + 0.016]}
              castShadow
            >
              <meshStandardMaterial color={CAD_COLORS.silverMetal} roughness={0.24} metalness={0.82} />
            </RoundedBox>
          </group>
        ))}
      </group>
    );
  }

  return (
    <group>
      <RoundedBox
        args={[bodyW * 0.78, 0.095, 0.08]}
        radius={0.035}
        smoothness={3}
        position={[0, bumperY, bodyL / 2 + 0.015]}
        castShadow
      >
        <meshStandardMaterial color={CAD_COLORS.sunnyYellow} roughness={0.34} metalness={0.08} />
      </RoundedBox>
      <RoundedBox
        args={[bodyW * 0.82, 0.032, 0.095]}
        radius={0.01}
        smoothness={2}
        position={[0, trimY, bodyL / 2 + 0.016]}
        castShadow
      >
        <meshStandardMaterial color={CAD_COLORS.silverMetal} roughness={0.24} metalness={0.82} />
      </RoundedBox>
    </group>
  );
}

/**
 * Recessed dark-slate floor liner & brushed guide rails for Cargo Frame's open-top bay.
 */
function RecessedCargoLiner({
  channelW,
  channelL,
  yFloor,
  zCenter,
}: {
  channelW: number;
  channelL: number;
  yFloor: number;
  zCenter: number;
}) {
  const railX = Math.max(0.14, channelW / 2 - 0.06);
  return (
    <group position={[0, yFloor, zCenter]}>
      <RoundedBox args={[channelW, 0.028, channelL]} radius={0.01} smoothness={2} receiveShadow>
        <meshStandardMaterial color={CAD_COLORS.anodizedSlate} roughness={0.48} metalness={0.4} />
      </RoundedBox>
      {([-railX, railX] as const).map((rx) => (
        <RoundedBox
          key={rx}
          args={[0.028, 0.034, channelL - 0.08]}
          radius={0.008}
          smoothness={2}
          position={[rx, 0.022, 0]}
          castShadow
        >
          <meshStandardMaterial color={CAD_COLORS.silverMetal} roughness={0.26} metalness={0.8} />
        </RoundedBox>
      ))}
    </group>
  );
}

/**
 * Sleek dark anodized under-chassis drivetrain subframe & transverse motor pods
 * with brushed-aluminum axle bearing collars.
 */
function UnderChassisSubframe({ anchors }: { anchors: ChassisAnchors }) {
  const { bodyW, bodyH, chassisY, wheelZ } = anchors;
  const axleLocalY = 0.32 - chassisY;
  const podWidth = bodyW - 0.06;
  const collarX = bodyW / 2 - 0.02;
  const bellyWidth = bodyW * 0.44;
  const bellyBottomWorldY = 0.195;
  const bellyTopWorldY = chassisY - bodyH * 0.32;
  const bellyHeight = Math.max(0.08, bellyTopWorldY - bellyBottomWorldY);
  const bellyCenterLocalY = (bellyTopWorldY + bellyBottomWorldY) / 2 - chassisY;

  return (
    <group>
      <RoundedBox
        args={[bellyWidth, bellyHeight, wheelZ * 2 + 0.2]}
        radius={0.03}
        smoothness={3}
        position={[0, bellyCenterLocalY, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color={CAD_COLORS.subframeSlate} roughness={0.44} metalness={0.45} />
      </RoundedBox>

      {([-wheelZ, wheelZ] as const).map((az) => (
        <group key={az} position={[0, axleLocalY, az]}>
          <RoundedBox
            args={[podWidth, 0.12, 0.14]}
            radius={0.028}
            smoothness={3}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial color={CAD_COLORS.subframeSlate} roughness={0.42} metalness={0.48} />
          </RoundedBox>
          {([-1, 1] as const).map((side) => (
            <mesh
              key={side}
              position={[side * collarX, 0, 0]}
              rotation={[0, 0, Math.PI / 2]}
              castShadow
            >
              <cylinderGeometry args={[0.068, 0.068, 0.038, 16]} />
              <meshStandardMaterial color={CAD_COLORS.silverMetal} roughness={0.28} metalness={0.78} envMapIntensity={1.0} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

function BatteryCell({
  position,
  width = 0.42,
  scale = 1,
}: {
  position: [number, number, number];
  width?: number;
  scale?: number;
}) {
  return (
    <group position={position} scale={scale}>
      <RoundedBox args={[width, 0.16, 0.28]} radius={0.04} smoothness={4} castShadow receiveShadow>
        <meshPhysicalMaterial
          color={CAD_COLORS.sunnyYellow}
          roughness={0.28}
          metalness={0.04}
          clearcoat={0.35}
          clearcoatRoughness={0.25}
          envMapIntensity={0.85}
        />
      </RoundedBox>
      <RoundedBox
        args={[width * 0.7, 0.028, 0.075]}
        radius={0.01}
        smoothness={2}
        position={[0, 0.074, -0.02]}
      >
        <meshStandardMaterial color={CAD_COLORS.anodizedSlate} roughness={0.4} metalness={0.45} />
      </RoundedBox>
      <RoundedBox
        args={[width * 0.56, 0.024, 0.036]}
        radius={0.008}
        smoothness={2}
        position={[0, 0.082, -0.02]}
      >
        <meshStandardMaterial
          color={CAD_COLORS.ledGreen}
          emissive={CAD_COLORS.ledGreen}
          emissiveIntensity={0.42}
          roughness={0.28}
        />
      </RoundedBox>
      <RoundedBox
        args={[0.12, 0.1, 0.05]}
        radius={0.015}
        smoothness={2}
        position={[0, 0.02, -0.14]}
      >
        <meshStandardMaterial color={CAD_COLORS.anodizedSlate} roughness={0.4} metalness={0.5} />
      </RoundedBox>
    </group>
  );
}

export function ScoutFrameMesh({
  anchors,
  hasRollerIntake = false,
  topTool = 'none',
}: ChassisMeshProps) {
  const { bodyW, bodyH, bodyL, chassisY, frontY } = anchors;
  const sidePegZ = [-0.42, -0.14, 0.14, 0.42] as const;
  const ventZ = [-0.28, -0.14, 0, 0.14] as const;
  const channelW = 0.54;
  const hasCatapult = topTool === 'catapult_launcher';

  return (
    <group position={[0, chassisY, 0]}>
      {hasCatapult ? (
        <CatapultPocketShell bodyW={bodyW} bodyH={bodyH} bodyL={bodyL} channelW={channelW} />
      ) : (
        <RoundedBox
          args={[bodyW, bodyH, bodyL]}
          radius={0.09}
          smoothness={5}
          castShadow
          receiveShadow
        >
          <meshPhysicalMaterial
            color={CAD_COLORS.chassisWhite}
            roughness={0.28}
            metalness={0.03}
            clearcoat={0.35}
            clearcoatRoughness={0.25}
            envMapIntensity={0.85}
          />
        </RoundedBox>
      )}
      {([-0.3, ...(hasCatapult ? [] : [0.37])] as const).map((sz) => (
        <mesh key={sz} position={[0, bodyH / 2 + 0.001, sz]}>
          <boxGeometry args={[bodyW - 0.18, 0.008, 0.014]} />
          <meshStandardMaterial color={CAD_COLORS.seamGroove} roughness={0.55} metalness={0.35} />
        </mesh>
      ))}

      {/* Dark anodized chamfer trim skirt + teal lower belly pan */}
      <RoundedBox
        args={[bodyW - 0.02, 0.055, bodyL - 0.02]}
        radius={0.03}
        smoothness={3}
        position={[0, -bodyH * 0.34, 0]}
        castShadow
      >
        <meshStandardMaterial color={CAD_COLORS.anodizedSlate} roughness={0.38} metalness={0.45} />
      </RoundedBox>
      <RoundedBox
        args={[bodyW - 0.08, 0.09, bodyL - 0.08]}
        radius={0.045}
        smoothness={4}
        position={[0, -bodyH * 0.42, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color={CAD_COLORS.chassisTeal} roughness={0.36} metalness={0.14} />
      </RoundedBox>

      <UnderChassisSubframe anchors={anchors} />

      {([-1, 1] as const).map((bx) =>
        ([-1, 1] as const).map((bz) => (
          <RecessedDeckBolt
            key={`${bx}-${bz}`}
            position={[bx * (bodyW / 2 - 0.12), bodyH / 2 + 0.002, bz * (bodyL / 2 - 0.12)]}
          />
        ))
      )}

      {([-1, 1] as const).map((side) => (
        <group key={side} position={[side * (bodyW / 2 + 0.015), 0.015, 0]}>
          <RoundedBox args={[0.064, 0.17, bodyL - 0.14]} radius={0.03} smoothness={3} castShadow>
            <meshStandardMaterial color={CAD_COLORS.anodizedSlate} roughness={0.38} metalness={0.45} />
          </RoundedBox>
          <RoundedBox
            args={[0.016, 0.048, bodyL - 0.24]}
            radius={0.006}
            smoothness={2}
            position={[side * 0.028, 0.042, 0]}
          >
            <meshStandardMaterial color={CAD_COLORS.chassisTeal} roughness={0.32} metalness={0.14} />
          </RoundedBox>
          {ventZ.map((vz) => (
            <mesh key={vz} position={[side * 0.033, -0.042, vz]}>
              <boxGeometry args={[0.008, 0.028, 0.068]} />
              <meshStandardMaterial color={CAD_COLORS.rubberTread} roughness={0.75} />
            </mesh>
          ))}
          {sidePegZ.map((pz) => (
            <mesh key={pz} position={[side * 0.034, 0.005, pz]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.028, 0.028, 0.016, 12]} />
              <meshStandardMaterial color={CAD_COLORS.sunnyYellow} roughness={0.34} />
            </mesh>
          ))}
        </group>
      ))}

      <FrontBumperAssembly
        bodyW={bodyW}
        bodyH={bodyH}
        bodyL={bodyL}
        openThroat={hasRollerIntake}
        channelW={channelW}
      />

      <RoundedBox
        args={[bodyW * 0.72, 0.042, 0.045]}
        radius={0.012}
        smoothness={2}
        position={[0, -0.085, -bodyL / 2 - 0.012]}
        castShadow
      >
        <meshStandardMaterial color={CAD_COLORS.silverMetal} roughness={0.24} metalness={0.82} />
      </RoundedBox>

      {!hasCatapult &&
        (hasRollerIntake ? (
          <FrontIntakeThroatBezel channelW={channelW} bodyH={bodyH} bodyL={bodyL} />
        ) : (
          <FrontMountPlate bodyH={bodyH} bodyL={bodyL} frontY={frontY} chassisY={chassisY} />
        ))}

      {hasCatapult ? (
        <SideControllerBadge position={[-(bodyW / 2 - 0.09), bodyH / 2 + 0.014, -bodyL / 2 + 0.16]} />
      ) : (
        <ProgrammableHub
          position={[0, bodyH / 2 + 0.02, topTool === 'linear_slide_lift' ? -0.06 : 0.02]}
          scale={topTool === 'linear_slide_lift' ? 0.86 : 1}
        />
      )}

      {hasRollerIntake && !hasCatapult && (
        <InternalTransferWindow position={[0, bodyH / 2 + 0.004, -0.44]} />
      )}

      {!hasCatapult && !hasRollerIntake && (
        <BatteryCell position={[0, bodyH / 2 + 0.03, -0.46]} width={0.54} />
      )}
    </group>
  );
}

export function TitanFrameMesh({
  anchors,
  hasRollerIntake = false,
  topTool = 'none',
}: ChassisMeshProps) {
  const { bodyW, bodyH, bodyL, chassisY, frontY } = anchors;
  const sideBoltZ = [-0.56, -0.28, 0, 0.28, 0.56] as const;
  const ventZ = [-0.42, -0.14, 0.14, 0.42] as const;
  const channelW = 0.62;
  const hasCatapult = topTool === 'catapult_launcher';

  return (
    <group position={[0, chassisY, 0]}>
      {hasCatapult ? (
        <CatapultPocketShell bodyW={bodyW} bodyH={bodyH} bodyL={bodyL} channelW={channelW} />
      ) : (
        <RoundedBox
          args={[bodyW, bodyH, bodyL]}
          radius={0.09}
          smoothness={5}
          castShadow
          receiveShadow
        >
          <meshPhysicalMaterial
            color={CAD_COLORS.chassisWhite}
            roughness={0.28}
            metalness={0.03}
            clearcoat={0.35}
            clearcoatRoughness={0.25}
            envMapIntensity={0.85}
          />
        </RoundedBox>
      )}
      {([-0.34, ...(hasCatapult ? [] : [0.42])] as const).map((sz) => (
        <mesh key={sz} position={[0, bodyH / 2 + 0.001, sz]}>
          <boxGeometry args={[bodyW - 0.22, 0.008, 0.016]} />
          <meshStandardMaterial color={CAD_COLORS.seamGroove} roughness={0.55} metalness={0.35} />
        </mesh>
      ))}

      {/* Dark anodized chamfer skirt + heavy dark-teal structural base plate */}
      <RoundedBox
        args={[bodyW + 0.02, 0.065, bodyL + 0.02]}
        radius={0.03}
        smoothness={3}
        position={[0, -bodyH * 0.32, 0]}
        castShadow
      >
        <meshStandardMaterial color={CAD_COLORS.anodizedSlate} roughness={0.38} metalness={0.45} />
      </RoundedBox>
      <RoundedBox
        args={[bodyW + 0.04, 0.1, bodyL + 0.04]}
        radius={0.04}
        smoothness={4}
        position={[0, -bodyH * 0.42, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color={CAD_COLORS.chassisDeepTeal} roughness={0.38} metalness={0.2} />
      </RoundedBox>

      <UnderChassisSubframe anchors={anchors} />

      {([-1, 1] as const).map((bx) =>
        ([-1, 1] as const).map((bz) => (
          <RecessedDeckBolt
            key={`${bx}-${bz}`}
            position={[bx * (bodyW / 2 - 0.15), bodyH / 2 + 0.002, bz * (bodyL / 2 - 0.15)]}
          />
        ))
      )}

      {([-1, 1] as const).map((side) => (
        <group key={side} position={[side * (bodyW / 2 + 0.02), 0.025, 0]}>
          <RoundedBox args={[0.084, 0.23, bodyL - 0.18]} radius={0.035} smoothness={3} castShadow>
            <meshStandardMaterial color={CAD_COLORS.anodizedSlate} roughness={0.38} metalness={0.46} />
          </RoundedBox>
          <RoundedBox
            args={[0.016, 0.055, bodyL - 0.28]}
            radius={0.006}
            smoothness={2}
            position={[side * 0.036, 0.065, 0]}
          >
            <meshStandardMaterial color={CAD_COLORS.chassisTeal} roughness={0.34} metalness={0.16} />
          </RoundedBox>
          {ventZ.map((vz) => (
            <mesh key={vz} position={[side * 0.043, -0.065, vz]}>
              <boxGeometry args={[0.008, 0.032, 0.08]} />
              <meshStandardMaterial color={CAD_COLORS.rubberTread} roughness={0.75} />
            </mesh>
          ))}
          {sideBoltZ.map((bz) => (
            <mesh key={bz} position={[side * 0.044, 0.005, bz]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.032, 0.032, 0.02, 6]} />
              <meshStandardMaterial color={CAD_COLORS.silverMetal} roughness={0.28} metalness={0.78} envMapIntensity={1.0} />
            </mesh>
          ))}
        </group>
      ))}

      {([-1, 1] as const).map((cx) =>
        ([-1, 1] as const).map((cz) => (
          <RoundedBox
            key={`${cx}-${cz}`}
            args={[0.14, 0.16, 0.14]}
            radius={0.045}
            smoothness={4}
            position={[cx * (bodyW / 2 - 0.07), -0.065, cz * (bodyL / 2 - 0.07)]}
            castShadow
          >
            <meshStandardMaterial color={CAD_COLORS.anodizedSlate} roughness={0.36} metalness={0.5} />
          </RoundedBox>
        ))
      )}

      <FrontBumperAssembly
        bodyW={bodyW}
        bodyH={bodyH}
        bodyL={bodyL}
        openThroat={hasRollerIntake}
        channelW={channelW}
      />

      <RoundedBox
        args={[bodyW * 0.72, 0.05, 0.05]}
        radius={0.012}
        smoothness={2}
        position={[0, -0.095, -bodyL / 2 - 0.015]}
        castShadow
      >
        <meshStandardMaterial color={CAD_COLORS.silverMetal} roughness={0.24} metalness={0.82} />
      </RoundedBox>

      {!hasCatapult &&
        (hasRollerIntake ? (
          <FrontIntakeThroatBezel channelW={channelW} bodyH={bodyH} bodyL={bodyL} />
        ) : (
          <FrontMountPlate bodyH={bodyH} bodyL={bodyL} frontY={frontY} chassisY={chassisY} />
        ))}

      {/* Protective top roll-bars positioned outside top tool zones */}
      {([-1, 1] as const).map((side) => (
        <group key={side} position={[side * 0.52, bodyH / 2 + 0.05, -0.02]}>
          <RoundedBox args={[0.07, 0.16, 0.76]} radius={0.025} smoothness={3} castShadow>
            <meshStandardMaterial color={CAD_COLORS.anodizedSlate} roughness={0.36} metalness={0.45} />
          </RoundedBox>
          <RoundedBox
            args={[0.05, 0.028, 0.68]}
            radius={0.01}
            smoothness={2}
            position={[0, 0.08, 0]}
          >
            <meshStandardMaterial color={CAD_COLORS.chassisTeal} roughness={0.34} metalness={0.16} />
          </RoundedBox>
        </group>
      ))}

      {hasCatapult ? (
        <SideControllerBadge position={[-(bodyW / 2 - 0.09), bodyH / 2 + 0.014, -bodyL / 2 + 0.16]} />
      ) : (
        <ProgrammableHub
          position={[0, bodyH / 2 + 0.02, topTool === 'linear_slide_lift' ? -0.06 : 0.04]}
          scale={topTool === 'linear_slide_lift' ? 0.88 : 1}
        />
      )}

      {hasRollerIntake && !hasCatapult && (
        <InternalTransferWindow position={[0, bodyH / 2 + 0.004, -0.44]} />
      )}

      {!hasCatapult && !hasRollerIntake && (
        <>
          <BatteryCell position={[-0.27, bodyH / 2 + 0.05, -0.56]} width={0.44} />
          <BatteryCell position={[0.27, bodyH / 2 + 0.05, -0.56]} width={0.44} />
        </>
      )}
    </group>
  );
}

export function UChannelFrameMesh({
  anchors,
  hasRollerIntake = false,
  topTool = 'none',
}: ChassisMeshProps) {
  const { bodyW, bodyH, bodyL, chassisY, frontY } = anchors;
  const sideSlotZ = [-0.46, -0.23, 0, 0.23, 0.46] as const;
  const channelW = 0.58;
  const podW = (bodyW - channelW) / 2;
  const hasCatapult = topTool === 'catapult_launcher';

  return (
    <group position={[0, chassisY, 0]}>
      {/* Left & Right U-channel perimeter chassis walls */}
      {([-1, 1] as const).map((side) => (
        <group key={side} position={[side * (channelW / 2 + podW / 2), 0, 0]}>
          <RoundedBox args={[podW, bodyH, bodyL]} radius={0.07} smoothness={4} castShadow receiveShadow>
            <meshPhysicalMaterial
              color={CAD_COLORS.chassisWhite}
              roughness={0.28}
              metalness={0.03}
              clearcoat={0.35}
              clearcoatRoughness={0.25}
              envMapIntensity={0.85}
            />
          </RoundedBox>
        </group>
      ))}

      {/* Center recessed aluminum structural bridge */}
      <RoundedBox
        args={[channelW + 0.04, bodyH * 0.36, bodyL - 0.14]}
        radius={0.04}
        smoothness={3}
        position={[0, -bodyH * 0.28, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color={CAD_COLORS.silverMetal} roughness={0.28} metalness={0.78} envMapIntensity={1.0} />
      </RoundedBox>

      {/* Clean solid white top deck bridge plate (shortened behind front ramp when Catapult is mounted) */}
      {(() => {
        const deckRear = -bodyL / 2 + 0.08;
        const deckFront = hasCatapult ? 0.16 : bodyL / 2 - 0.08;
        const deckLen = deckFront - deckRear;
        const deckCenterZ = (deckFront + deckRear) / 2;
        return (
          <RoundedBox
            args={[bodyW - 0.16, 0.06, deckLen]}
            radius={0.025}
            smoothness={3}
            position={[0, bodyH / 2 - 0.03, deckCenterZ]}
            castShadow
            receiveShadow
          >
            <meshPhysicalMaterial
              color={CAD_COLORS.chassisWhite}
              roughness={0.28}
              metalness={0.03}
              clearcoat={0.35}
              clearcoatRoughness={0.25}
              envMapIntensity={0.85}
            />
          </RoundedBox>
        );
      })()}

      {/* Teal lower belly pan */}
      <RoundedBox
        args={[bodyW - 0.08, 0.095, bodyL - 0.08]}
        radius={0.045}
        smoothness={4}
        position={[0, -bodyH * 0.42, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color={CAD_COLORS.chassisTeal} roughness={0.36} metalness={0.14} />
      </RoundedBox>

      <UnderChassisSubframe anchors={anchors} />

      {([-1, 1] as const).map((bx) =>
        ([-1, 1] as const).map((bz) => (
          <RecessedDeckBolt
            key={`${bx}-${bz}`}
            position={[bx * (bodyW / 2 - 0.13), bodyH / 2 + 0.002, bz * (bodyL / 2 - 0.13)]}
          />
        ))
      )}

      {/* Side anodized slate + teal U-channel rails with slotted cutouts */}
      {([-1, 1] as const).map((side) => (
        <group key={side} position={[side * (bodyW / 2 + 0.015), 0.018, 0]}>
          <RoundedBox args={[0.068, 0.18, bodyL - 0.14]} radius={0.028} smoothness={3} castShadow>
            <meshStandardMaterial color={CAD_COLORS.anodizedSlate} roughness={0.38} metalness={0.45} />
          </RoundedBox>
          <RoundedBox
            args={[0.016, 0.052, bodyL - 0.24]}
            radius={0.006}
            smoothness={2}
            position={[side * 0.03, 0.048, 0]}
          >
            <meshStandardMaterial color={CAD_COLORS.chassisTeal} roughness={0.32} metalness={0.14} />
          </RoundedBox>
          {sideSlotZ.map((sz) => (
            <mesh key={sz} position={[side * 0.035, -0.015, sz]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.03, 0.03, 0.014, 12]} />
              <meshStandardMaterial color={CAD_COLORS.silverMetal} roughness={0.28} metalness={0.78} />
            </mesh>
          ))}
        </group>
      ))}

      <FrontBumperAssembly
        bodyW={bodyW}
        bodyH={bodyH}
        bodyL={bodyL}
        openThroat={hasRollerIntake}
        channelW={channelW}
      />

      {!hasCatapult &&
        (hasRollerIntake ? (
          <FrontIntakeThroatBezel channelW={channelW} bodyH={bodyH} bodyL={bodyL} />
        ) : (
          <FrontMountPlate bodyH={bodyH} bodyL={bodyL} frontY={frontY} chassisY={chassisY} />
        ))}

      {hasCatapult ? (
        <SideControllerBadge position={[-(bodyW / 2 - 0.09), bodyH / 2 + 0.014, -bodyL / 2 + 0.16]} />
      ) : (
        <ProgrammableHub
          position={[0, bodyH / 2 + 0.02, topTool === 'linear_slide_lift' ? -0.06 : 0.02]}
          scale={topTool === 'linear_slide_lift' ? 0.88 : 1}
        />
      )}

      {hasRollerIntake && !hasCatapult && (
        <InternalTransferWindow position={[0, bodyH / 2 + 0.004, -0.46]} />
      )}

      {!hasCatapult && !hasRollerIntake && (
        <BatteryCell position={[0, bodyH / 2 + 0.03, -0.5]} width={0.54} />
      )}
    </group>
  );
}

export function CargoFrameMesh({
  anchors,
  hasRollerIntake = false,
  topTool = 'none',
}: ChassisMeshProps) {
  const { bodyW, bodyH, bodyL, chassisY, frontY } = anchors;
  const sidePegZ = [-0.54, -0.27, 0, 0.27, 0.54] as const;
  const bayW = 0.64;
  const sideWallW = (bodyW - bayW) / 2;
  const bayFloorLocalY = -bodyH / 2 + 0.14;
  const hasCatapult = topTool === 'catapult_launcher';

  return (
    <group position={[0, chassisY, 0]}>
      {/* Full-length lower structural floor pan */}
      <RoundedBox
        args={[bodyW, 0.14, bodyL]}
        radius={0.055}
        smoothness={4}
        position={[0, -bodyH / 2 + 0.07, 0]}
        castShadow
        receiveShadow
      >
        <meshPhysicalMaterial
          color={CAD_COLORS.chassisWhite}
          roughness={0.28}
          metalness={0.03}
          clearcoat={0.35}
          clearcoatRoughness={0.25}
          envMapIntensity={0.85}
        />
      </RoundedBox>

      {/* Left & Right full-height solid cargo walls forming the recessed open-top bay */}
      {([-1, 1] as const).map((side) => (
        <group key={side} position={[side * (bayW / 2 + sideWallW / 2), 0, 0]}>
          <RoundedBox args={[sideWallW, bodyH, bodyL]} radius={0.065} smoothness={4} castShadow receiveShadow>
            <meshPhysicalMaterial
              color={CAD_COLORS.chassisWhite}
              roughness={0.28}
              metalness={0.03}
              clearcoat={0.35}
              clearcoatRoughness={0.25}
              envMapIntensity={0.85}
            />
          </RoundedBox>
          <RoundedBox
            args={[sideWallW - 0.08, 0.028, bodyL - 0.2]}
            radius={0.01}
            smoothness={2}
            position={[0, bodyH / 2 + 0.01, -0.02]}
            castShadow
          >
            <meshStandardMaterial color={CAD_COLORS.chassisTeal} roughness={0.34} metalness={0.14} />
          </RoundedBox>
        </group>
      ))}

      {/* Solid rear cargo tailgate wall */}
      <RoundedBox
        args={[bayW + 0.04, bodyH * 0.84, 0.16]}
        radius={0.03}
        smoothness={3}
        position={[0, -0.02, -bodyL / 2 + 0.08]}
        castShadow
      >
        <meshPhysicalMaterial
          color={CAD_COLORS.chassisWhite}
          roughness={0.28}
          metalness={0.03}
          clearcoat={0.35}
          clearcoatRoughness={0.25}
        />
      </RoundedBox>

      {/* Signature Cargo Frame recessed open-top extended cargo bay */}
      <RecessedCargoLiner
        channelW={bayW - 0.04}
        channelL={bodyL * 0.62}
        yFloor={bayFloorLocalY}
        zCenter={-0.2}
      />

      {/* Enclosed front bulkhead hood & Programmable Hub (front pocket opens cleanly for Catapult ramp) */}
      {!hasCatapult && (
        <RoundedBox
          args={[bayW + 0.04, bodyH, 0.5]}
          radius={0.06}
          smoothness={4}
          position={[0, 0, bodyL / 2 - 0.25]}
          castShadow
          receiveShadow
        >
          <meshPhysicalMaterial
            color={CAD_COLORS.chassisWhite}
            roughness={0.28}
            metalness={0.03}
            clearcoat={0.35}
            clearcoatRoughness={0.25}
            envMapIntensity={0.85}
          />
        </RoundedBox>
      )}
      {hasCatapult ? (
        <SideControllerBadge position={[-(bodyW / 2 - 0.09), bodyH / 2 + 0.024, -bodyL / 2 + 0.16]} />
      ) : (
        <ProgrammableHub
          position={[0, bodyH / 2 + 0.02, bodyL / 2 - 0.38]}
          scale={topTool === 'linear_slide_lift' ? 0.66 : 0.68}
        />
      )}

      {/* Teal lower belly pan */}
      <RoundedBox
        args={[bodyW - 0.06, 0.1, bodyL - 0.06]}
        radius={0.045}
        smoothness={4}
        position={[0, -bodyH * 0.42, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color={CAD_COLORS.chassisTeal} roughness={0.36} metalness={0.14} />
      </RoundedBox>

      <UnderChassisSubframe anchors={anchors} />

      {([-1, 1] as const).map((bx) =>
        ([-1, 1] as const).map((bz) => (
          <RecessedDeckBolt
            key={`${bx}-${bz}`}
            position={[bx * (bodyW / 2 - 0.13), bodyH / 2 + 0.02, bz * (bodyL / 2 - 0.13)]}
          />
        ))
      )}

      {/* Side structural rails + sunny yellow pegs */}
      {([-1, 1] as const).map((side) => (
        <group key={side} position={[side * (bodyW / 2 + 0.015), 0.015, 0]}>
          <RoundedBox args={[0.066, 0.18, bodyL - 0.14]} radius={0.03} smoothness={3} castShadow>
            <meshStandardMaterial color={CAD_COLORS.anodizedSlate} roughness={0.38} metalness={0.45} />
          </RoundedBox>
          <RoundedBox
            args={[0.016, 0.05, bodyL - 0.24]}
            radius={0.006}
            smoothness={2}
            position={[side * 0.028, 0.044, 0]}
          >
            <meshStandardMaterial color={CAD_COLORS.chassisTeal} roughness={0.32} metalness={0.14} />
          </RoundedBox>
          {sidePegZ.map((pz) => (
            <mesh key={pz} position={[side * 0.034, 0.005, pz]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.026, 0.026, 0.016, 12]} />
              <meshStandardMaterial color={CAD_COLORS.sunnyYellow} roughness={0.34} />
            </mesh>
          ))}
        </group>
      ))}

      <FrontBumperAssembly
        bodyW={bodyW}
        bodyH={bodyH}
        bodyL={bodyL}
        openThroat={hasRollerIntake}
        channelW={bayW - 0.04}
      />

      {!hasCatapult &&
        (hasRollerIntake ? (
          <FrontIntakeThroatBezel channelW={bayW - 0.04} bodyH={bodyH} bodyL={bodyL} />
        ) : (
          <FrontMountPlate bodyH={bodyH} bodyL={bodyL} frontY={frontY} chassisY={chassisY} />
        ))}

      {!hasCatapult && (
        <BatteryCell position={[0, bodyH / 2 - 0.01, -bodyL / 2 + 0.12]} width={0.52} scale={0.76} />
      )}
    </group>
  );
}
