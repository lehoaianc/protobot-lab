import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import type * as THREE from 'three';
import { CAD_COLORS, type ChassisAnchors } from './mountGeometry';

const LED_OFFSETS = [-0.1, -0.05, 0, 0.05, 0.1] as const;

function ProgrammableHub({ position }: { position: [number, number, number] }) {
  const statusLedRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame(({ clock }) => {
    if (statusLedRef.current) {
      statusLedRef.current.emissiveIntensity =
        0.75 + Math.sin(clock.getElapsedTime() * 2.4) * 0.25;
    }
  });

  return (
    <group position={position}>
      {/* Main satin-clearcoat ABS hub block */}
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
      {/* Dark anodized slate outer bezel collar */}
      <RoundedBox
        args={[0.45, 0.022, 0.47]}
        radius={0.018}
        smoothness={3}
        position={[0, 0.052, 0.02]}
      >
        <meshStandardMaterial color={CAD_COLORS.anodizedSlate} roughness={0.38} metalness={0.45} />
      </RoundedBox>
      {/* Teal recessed bezel */}
      <RoundedBox
        args={[0.41, 0.03, 0.43]}
        radius={0.015}
        smoothness={3}
        position={[0, 0.056, 0.02]}
      >
        <meshStandardMaterial color={CAD_COLORS.chassisDeepTeal} roughness={0.42} metalness={0.12} />
      </RoundedBox>
      {/* 5x5 LED matrix dots */}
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
      {/* Center tactile start button */}
      <mesh position={[0, 0.068, -0.22]} castShadow>
        <cylinderGeometry args={[0.045, 0.045, 0.022, 16]} />
        <meshStandardMaterial color={CAD_COLORS.chassisTeal} roughness={0.28} metalness={0.12} />
      </mesh>
      {/* Soft glowing emissive power/status LED inside brushed collar */}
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

function RecessedDeckBolt({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Dark chamfered recess collar */}
      <mesh>
        <cylinderGeometry args={[0.032, 0.034, 0.012, 14]} />
        <meshStandardMaterial color={CAD_COLORS.anodizedSlate} roughness={0.45} metalness={0.5} />
      </mesh>
      {/* Brushed hex socket bolt head */}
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
      {/* Machined brushed-metal accessory mounting bulkhead */}
      <RoundedBox args={[0.48, Math.min(0.18, bodyH * 0.45), 0.026]} radius={0.01} smoothness={3} castShadow>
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
 * Sleek dark anodized under-chassis drivetrain subframe & transverse motor pods
 * with brushed-aluminum axle bearing collars so every wheel/track connects
 * physically to the body from all angles.
 */
function UnderChassisSubframe({ anchors }: { anchors: ChassisAnchors }) {
  const { bodyW, bodyH, chassisY, wheelZ } = anchors;
  const axleLocalY = 0.32 - chassisY;
  const podWidth = bodyW - 0.06;
  const collarX = bodyW / 2 - 0.02;
  const bellyWidth = bodyW * 0.44;
  const bellyBottomWorldY = 0.255;
  const bellyTopWorldY = chassisY - bodyH * 0.36;
  const bellyHeight = Math.max(0.08, bellyTopWorldY - bellyBottomWorldY);
  const bellyCenterLocalY = (bellyTopWorldY + bellyBottomWorldY) / 2 - chassisY;

  return (
    <group>
      {/* Central longitudinal drivetrain gearbox belly */}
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

      {/* Front & rear transverse axle motor housings + brushed bearing collars */}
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
}: {
  position: [number, number, number];
  width?: number;
}) {
  return (
    <group position={position}>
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
      {/* Anodized top saddle trim */}
      <RoundedBox
        args={[width * 0.7, 0.028, 0.075]}
        radius={0.01}
        smoothness={2}
        position={[0, 0.074, -0.02]}
      >
        <meshStandardMaterial color={CAD_COLORS.anodizedSlate} roughness={0.4} metalness={0.45} />
      </RoundedBox>
      {/* Green hardware status bar */}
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
      {/* Locking clip tab */}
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

export function ScoutFrameMesh({ anchors }: { anchors: ChassisAnchors }) {
  const { bodyW, bodyH, bodyL, chassisY, frontY } = anchors;
  const sidePegZ = [-0.42, -0.14, 0.14, 0.42] as const;
  const ventZ = [-0.28, -0.14, 0, 0.14] as const;

  return (
    <group position={[0, chassisY, 0]}>
      {/* Main satin/clearcoat ABS chassis shell */}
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

      {/* Recessed top deck panel seam grooves dividing rear / hub / front sensor bays */}
      {([-0.3, 0.37] as const).map((sz) => (
        <mesh key={sz} position={[0, bodyH / 2 + 0.001, sz]}>
          <boxGeometry args={[bodyW - 0.18, 0.008, 0.014]} />
          <meshStandardMaterial color={CAD_COLORS.seamGroove} roughness={0.55} metalness={0.35} />
        </mesh>
      ))}

      {/* Dark anodized chamfer trim skirt around lower belly */}
      <RoundedBox
        args={[bodyW - 0.02, 0.06, bodyL - 0.02]}
        radius={0.03}
        smoothness={3}
        position={[0, -bodyH * 0.34, 0]}
        castShadow
      >
        <meshStandardMaterial color={CAD_COLORS.anodizedSlate} roughness={0.38} metalness={0.45} />
      </RoundedBox>

      {/* Teal lower belly pan */}
      <RoundedBox
        args={[bodyW - 0.08, 0.1, bodyL - 0.08]}
        radius={0.045}
        smoothness={4}
        position={[0, -bodyH * 0.41, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color={CAD_COLORS.chassisTeal} roughness={0.36} metalness={0.14} />
      </RoundedBox>

      {/* Under-chassis drivetrain subframe + axle bearing collars */}
      <UnderChassisSubframe anchors={anchors} />

      {/* Recessed corner hex deck bolts */}
      {([-1, 1] as const).map((bx) =>
        ([-1, 1] as const).map((bz) => (
          <RecessedDeckBolt
            key={`${bx}-${bz}`}
            position={[bx * (bodyW / 2 - 0.12), bodyH / 2 + 0.002, bz * (bodyL / 2 - 0.12)]}
          />
        ))
      )}

      {/* Left & Right dark anodized slate frame rails + teal inlay + louvered vents */}
      {([-1, 1] as const).map((side) => (
        <group key={side} position={[side * (bodyW / 2 + 0.015), 0.015, 0]}>
          <RoundedBox args={[0.064, 0.17, bodyL - 0.14]} radius={0.03} smoothness={3} castShadow>
            <meshStandardMaterial color={CAD_COLORS.anodizedSlate} roughness={0.38} metalness={0.45} />
          </RoundedBox>
          {/* Crisp Signal Teal inlay stripe */}
          <RoundedBox
            args={[0.016, 0.048, bodyL - 0.24]}
            radius={0.006}
            smoothness={2}
            position={[side * 0.028, 0.042, 0]}
          >
            <meshStandardMaterial color={CAD_COLORS.chassisTeal} roughness={0.32} metalness={0.14} />
          </RoundedBox>
          {/* Subtle louvered side vents */}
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

      {/* Front bumper bar + brushed metallic bumper trim */}
      <RoundedBox
        args={[bodyW * 0.78, 0.1, 0.08]}
        radius={0.035}
        smoothness={3}
        position={[0, -0.06, bodyL / 2 + 0.015]}
        castShadow
      >
        <meshStandardMaterial color={CAD_COLORS.sunnyYellow} roughness={0.34} metalness={0.08} />
      </RoundedBox>
      <RoundedBox
        args={[bodyW * 0.82, 0.032, 0.095]}
        radius={0.01}
        smoothness={2}
        position={[0, -0.105, bodyL / 2 + 0.016]}
        castShadow
      >
        <meshStandardMaterial color={CAD_COLORS.silverMetal} roughness={0.24} metalness={0.82} />
      </RoundedBox>

      {/* Rear brushed metallic bumper edge */}
      <RoundedBox
        args={[bodyW * 0.72, 0.045, 0.045]}
        radius={0.012}
        smoothness={2}
        position={[0, -0.09, -bodyL / 2 - 0.012]}
        castShadow
      >
        <meshStandardMaterial color={CAD_COLORS.silverMetal} roughness={0.24} metalness={0.82} />
      </RoundedBox>

      {/* Machined front manipulator bulkhead */}
      <FrontMountPlate bodyH={bodyH} bodyL={bodyL} frontY={frontY} chassisY={chassisY} />

      {/* Top Programmable LED Hub (cleanly centered behind front sensor bay) */}
      <ProgrammableHub position={[0, bodyH / 2 + 0.02, 0.02]} />

      {/* Rear hardware power module */}
      <BatteryCell position={[0, bodyH / 2 + 0.03, -0.46]} width={0.56} />
    </group>
  );
}

export function TitanFrameMesh({ anchors }: { anchors: ChassisAnchors }) {
  const { bodyW, bodyH, bodyL, chassisY, frontY } = anchors;
  const sideBoltZ = [-0.56, -0.28, 0, 0.28, 0.56] as const;
  const ventZ = [-0.42, -0.14, 0.14, 0.42] as const;

  return (
    <group position={[0, chassisY, 0]}>
      {/* Wide armored clearcoat ABS main chassis */}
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

      {/* Recessed top deck panel seam grooves */}
      {([-0.34, 0.42] as const).map((sz) => (
        <mesh key={sz} position={[0, bodyH / 2 + 0.001, sz]}>
          <boxGeometry args={[bodyW - 0.22, 0.008, 0.016]} />
          <meshStandardMaterial color={CAD_COLORS.seamGroove} roughness={0.55} metalness={0.35} />
        </mesh>
      ))}

      {/* Dark anodized chamfer skirt + heavy dark-teal structural base plate */}
      <RoundedBox
        args={[bodyW + 0.02, 0.07, bodyL + 0.02]}
        radius={0.03}
        smoothness={3}
        position={[0, -bodyH * 0.32, 0]}
        castShadow
      >
        <meshStandardMaterial color={CAD_COLORS.anodizedSlate} roughness={0.38} metalness={0.45} />
      </RoundedBox>
      <RoundedBox
        args={[bodyW + 0.04, 0.11, bodyL + 0.04]}
        radius={0.04}
        smoothness={4}
        position={[0, -bodyH * 0.42, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color={CAD_COLORS.chassisDeepTeal} roughness={0.38} metalness={0.2} />
      </RoundedBox>

      {/* Under-chassis drivetrain subframe + axle bearing collars */}
      <UnderChassisSubframe anchors={anchors} />

      {/* Recessed corner hex deck bolts */}
      {([-1, 1] as const).map((bx) =>
        ([-1, 1] as const).map((bz) => (
          <RecessedDeckBolt
            key={`${bx}-${bz}`}
            position={[bx * (bodyW / 2 - 0.15), bodyH / 2 + 0.002, bz * (bodyL / 2 - 0.15)]}
          />
        ))
      )}

      {/* Reinforced dark anodized side armor rails + teal inlay + side vents + hex bolts */}
      {([-1, 1] as const).map((side) => (
        <group key={side} position={[side * (bodyW / 2 + 0.02), 0.025, 0]}>
          <RoundedBox args={[0.084, 0.24, bodyL - 0.18]} radius={0.035} smoothness={3} castShadow>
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

      {/* Flush anodized corner trim wraps (no stray protruding corner blocks) */}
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

      {/* Heavy front mounting crossbar + brushed metallic bumper trim */}
      <RoundedBox
        args={[bodyW * 0.8, 0.12, 0.09]}
        radius={0.03}
        smoothness={3}
        position={[0, -0.06, bodyL / 2 + 0.02]}
        castShadow
      >
        <meshStandardMaterial color={CAD_COLORS.sunnyYellow} roughness={0.34} metalness={0.1} />
      </RoundedBox>
      <RoundedBox
        args={[bodyW * 0.84, 0.036, 0.1]}
        radius={0.01}
        smoothness={2}
        position={[0, -0.115, bodyL / 2 + 0.022]}
        castShadow
      >
        <meshStandardMaterial color={CAD_COLORS.silverMetal} roughness={0.24} metalness={0.82} />
      </RoundedBox>

      {/* Rear brushed metallic bumper edge */}
      <RoundedBox
        args={[bodyW * 0.72, 0.05, 0.05]}
        radius={0.012}
        smoothness={2}
        position={[0, -0.1, -bodyL / 2 - 0.015]}
        castShadow
      >
        <meshStandardMaterial color={CAD_COLORS.silverMetal} roughness={0.24} metalness={0.82} />
      </RoundedBox>

      {/* Machined front manipulator bulkhead */}
      <FrontMountPlate bodyH={bodyH} bodyL={bodyL} frontY={frontY} chassisY={chassisY} />

      {/* Protective top roll-bar frame (anodized slate + teal cap) */}
      {([-1, 1] as const).map((side) => (
        <group key={side} position={[side * 0.44, bodyH / 2 + 0.06, 0.04]}>
          <RoundedBox args={[0.07, 0.18, 0.72]} radius={0.025} smoothness={3} castShadow>
            <meshStandardMaterial color={CAD_COLORS.anodizedSlate} roughness={0.36} metalness={0.45} />
          </RoundedBox>
          <RoundedBox
            args={[0.05, 0.03, 0.64]}
            radius={0.01}
            smoothness={2}
            position={[0, 0.088, 0]}
          >
            <meshStandardMaterial color={CAD_COLORS.chassisTeal} roughness={0.34} metalness={0.16} />
          </RoundedBox>
        </group>
      ))}

      {/* Top Programmable Hub */}
      <ProgrammableHub position={[0, bodyH / 2 + 0.02, 0.04]} />

      {/* Twin rear hardware power modules */}
      <BatteryCell position={[-0.27, bodyH / 2 + 0.05, -0.56]} width={0.46} />
      <BatteryCell position={[0.27, bodyH / 2 + 0.05, -0.56]} width={0.46} />
    </group>
  );
}
