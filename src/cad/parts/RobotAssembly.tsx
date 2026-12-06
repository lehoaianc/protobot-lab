import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type * as THREE from 'three';
import { useRobotStore } from '../../store/robotStore';
import { useStudioStore } from '../../store/studioStore';
import { CHASSIS_ANCHORS } from './mountGeometry';
import { SnapInGroup } from './SnapInGroup';
import { ScoutFrameMesh, TitanFrameMesh } from './ChassisParts';
import {
  GripWheelsMesh,
  MecanumWheelsMesh,
  TankTreadsMesh,
} from './DrivetrainParts';
import {
  DozerPlowMesh,
  PrecisionClawMesh,
  RollerIntakeMesh,
} from './ManipulatorParts';
import {
  ColorOpticalSensorMesh,
  DualArraySensorMesh,
  UltrasonicSensorMesh,
} from './SensorParts';

function VisualPulseRing() {
  const soundEnabled = useStudioStore((s) => s.soundEnabled);
  const visualFirstMode = useStudioStore((s) => s.visualFirstMode);
  const lastSnapEvent = useRobotStore((s) => s.lastSnapEvent);
  const meshRef = useRef<THREE.Mesh>(null);
  const matRef = useRef<THREE.MeshBasicMaterial>(null);
  const pulseRef = useRef({ progress: 1, active: false, peakOpacity: 0.45 });

  useEffect(() => {
    if (!lastSnapEvent) return;
    pulseRef.current.progress = 0;
    pulseRef.current.active = true;
    pulseRef.current.peakOpacity = !soundEnabled || visualFirstMode ? 0.78 : 0.42;
    if (matRef.current) {
      matRef.current.color.set(lastSnapEvent.color);
    }
  }, [lastSnapEvent, soundEnabled, visualFirstMode]);

  useFrame((_, rawDelta) => {
    const mesh = meshRef.current;
    const mat = matRef.current;
    if (!mesh || !mat) return;

    if (!pulseRef.current.active) {
      mesh.visible = false;
      return;
    }

    const dt = Math.min(rawDelta, 0.05);
    pulseRef.current.progress += dt * 1.9;

    if (pulseRef.current.progress >= 1) {
      pulseRef.current.active = false;
      mesh.visible = false;
      return;
    }

    const t = pulseRef.current.progress;
    const scale = 0.9 + t * 1.35;
    mesh.visible = true;
    mesh.scale.set(scale, scale, 1);
    mat.opacity = (1 - t) * pulseRef.current.peakOpacity;
  });

  return (
    <mesh
      ref={meshRef}
      position={[0, 0.012, 0]}
      rotation={[-Math.PI / 2, 0, 0]}
      visible={false}
    >
      <ringGeometry args={[0.85, 1.0, 48]} />
      <meshBasicMaterial ref={matRef} color="#7C3AED" transparent opacity={0} />
    </mesh>
  );
}

export function RobotAssembly() {
  const config = useRobotStore((s) => s.config);
  const slotVersions = useRobotStore((s) => s.slotVersions);
  const anchors = CHASSIS_ANCHORS[config.chassis];

  const upperBodyRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (upperBodyRef.current) {
      upperBodyRef.current.position.y = Math.sin(clock.getElapsedTime() * 1.8) * 0.003;
    }
  });

  return (
    <group>
      {/* Grounded Drivetrain */}
      <SnapInGroup triggerKey={slotVersions.drivetrain}>
        {config.drivetrain === 'grip_wheels' && <GripWheelsMesh anchors={anchors} />}
        {config.drivetrain === 'mecanum_wheels' && <MecanumWheelsMesh anchors={anchors} />}
        {config.drivetrain === 'tank_treads' && <TankTreadsMesh anchors={anchors} />}
      </SnapInGroup>

      {/* Gently breathing upper body: Chassis + Manipulator + Sensor */}
      <group ref={upperBodyRef}>
        <SnapInGroup triggerKey={slotVersions.chassis}>
          {config.chassis === 'scout_frame' ? (
            <ScoutFrameMesh anchors={anchors} />
          ) : (
            <TitanFrameMesh anchors={anchors} />
          )}
        </SnapInGroup>

        {config.manipulator && (
          <SnapInGroup triggerKey={slotVersions.manipulator}>
            {config.manipulator === 'precision_claw' && (
              <PrecisionClawMesh anchors={anchors} />
            )}
            {config.manipulator === 'roller_intake' && (
              <RollerIntakeMesh anchors={anchors} />
            )}
            {config.manipulator === 'dozer_plow' && <DozerPlowMesh anchors={anchors} />}
          </SnapInGroup>
        )}

        {config.sensor && (
          <SnapInGroup triggerKey={slotVersions.sensor}>
            {config.sensor === 'ultrasonic' && <UltrasonicSensorMesh anchors={anchors} />}
            {config.sensor === 'color_optical' && (
              <ColorOpticalSensorMesh anchors={anchors} manipulator={config.manipulator} />
            )}
            {config.sensor === 'dual_array' && (
              <DualArraySensorMesh anchors={anchors} manipulator={config.manipulator} />
            )}
          </SnapInGroup>
        )}
      </group>

      {/* Visual-First floor ripple pulse on part change */}
      <VisualPulseRing />
    </group>
  );
}
