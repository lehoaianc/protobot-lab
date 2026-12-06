import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { PerspectiveCamera, View } from '@react-three/drei';
import type * as THREE from 'three';
import type { PartId } from '../engine';
import { PartIcon } from './PartIcon';
import { CHASSIS_ANCHORS } from './parts/mountGeometry';
import { ScoutFrameMesh, TitanFrameMesh } from './parts/ChassisParts';
import {
  SingleGripWheelPreviewMesh,
  SingleMecanumWheelPreviewMesh,
  SingleTankTreadPreviewMesh,
} from './parts/DrivetrainParts';
import {
  DozerPlowMesh,
  PrecisionClawMesh,
  RollerIntakeMesh,
} from './parts/ManipulatorParts';
import {
  ColorOpticalSensorMesh,
  DualArraySensorMesh,
  UltrasonicSensorMesh,
} from './parts/SensorParts';
import { useSharedWebGL } from './webglSupport';

export interface PartPreviewTransform {
  readonly offset: readonly [number, number, number];
  readonly scale: number;
  readonly initialRotY?: number;
}

export const PART_PREVIEW_TRANSFORMS: Record<PartId, PartPreviewTransform> = {
  scout_frame: { offset: [0, -0.62, 0], scale: 0.96, initialRotY: 0.5 },
  titan_frame: { offset: [0, -0.68, 0], scale: 0.78, initialRotY: 0.5 },
  grip_wheels: { offset: [0, 0, 0], scale: 2.35, initialRotY: 0.65 },
  mecanum_wheels: { offset: [0, 0, 0], scale: 2.35, initialRotY: 0.65 },
  tank_treads: { offset: [0, 0, 0], scale: 1.15, initialRotY: 0.55 },
  precision_claw: { offset: [0, -0.44, -0.95], scale: 1.55, initialRotY: 0.5 },
  roller_intake: { offset: [0, -0.46, -0.88], scale: 1.16, initialRotY: 0.5 },
  dozer_plow: { offset: [0, -0.38, -0.86], scale: 0.92, initialRotY: 0.45 },
  ultrasonic: { offset: [0, -0.94, -0.5], scale: 2.35, initialRotY: 0.4 },
  color_optical: { offset: [-0.02, -0.78, -0.68], scale: 2.15, initialRotY: 0.45 },
  dual_array: { offset: [0, -0.9, -0.66], scale: 1.8, initialRotY: 0.4 },
};

function LookAtOrigin() {
  const camera = useThree((s) => s.camera);
  useEffect(() => {
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }, [camera]);
  return null;
}

function PartMeshById({ partId }: { partId: PartId }) {
  const anchors =
    partId === 'titan_frame' ? CHASSIS_ANCHORS.titan_frame : CHASSIS_ANCHORS.scout_frame;

  switch (partId) {
    case 'scout_frame':
      return <ScoutFrameMesh anchors={anchors} />;
    case 'titan_frame':
      return <TitanFrameMesh anchors={anchors} />;
    case 'grip_wheels':
      return <SingleGripWheelPreviewMesh />;
    case 'mecanum_wheels':
      return <SingleMecanumWheelPreviewMesh />;
    case 'tank_treads':
      return <SingleTankTreadPreviewMesh />;
    case 'precision_claw':
      return <PrecisionClawMesh anchors={anchors} />;
    case 'roller_intake':
      return <RollerIntakeMesh anchors={anchors} />;
    case 'dozer_plow':
      return <DozerPlowMesh anchors={anchors} />;
    case 'ultrasonic':
      return <UltrasonicSensorMesh anchors={anchors} />;
    case 'color_optical':
      return <ColorOpticalSensorMesh anchors={anchors} />;
    case 'dual_array':
      return <DualArraySensorMesh anchors={anchors} />;
  }
}

function RotatingPartRig({ partId, hovered }: { partId: PartId; hovered: boolean }) {
  const rotGroupRef = useRef<THREE.Group>(null);
  const speedRef = useRef(0.65);
  const { offset, scale, initialRotY = 0.45 } = PART_PREVIEW_TRANSFORMS[partId];

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const targetSpeed = hovered ? 2.25 : 0.65;
    speedRef.current += (targetSpeed - speedRef.current) * Math.min(1, dt * 8);
    if (rotGroupRef.current) {
      rotGroupRef.current.rotation.y += dt * speedRef.current;
    }
  });

  return (
    <group ref={rotGroupRef} rotation={[0, initialRotY, 0]}>
      <group scale={scale}>
        <group position={[offset[0], offset[1], offset[2]]}>
          <PartMeshById partId={partId} />
        </group>
      </group>
    </group>
  );
}

export interface PartPreview3DProps {
  partId: PartId | 'none';
  hovered: boolean;
  accentColor: string;
}

export function PartPreview3D({ partId, hovered, accentColor }: PartPreview3DProps) {
  const webglReady = useSharedWebGL();

  return (
    <div className="w-[72px] h-[72px] rounded-xl border border-[#B4D0C9] hw-mini-stage shadow-[inset_0_2px_4px_rgba(19,42,39,0.06)] shrink-0 relative overflow-hidden flex items-center justify-center pointer-events-none">
      {partId === 'none' || !webglReady ? (
        <PartIcon partId={partId} color={accentColor} sizeClass="w-11 h-11" />
      ) : (
        <View index={2} className="w-full h-full pointer-events-none">
          <PerspectiveCamera makeDefault position={[2.25, 1.55, 2.35]} fov={32} near={0.1} far={25} />
          <LookAtOrigin />
          <hemisphereLight args={['#FFFFFF', '#DCE9F4', 1.05]} />
          <directionalLight position={[-3.5, 5.2, 3.8]} intensity={1.6} color="#FFFDF8" />
          <directionalLight position={[3.2, 2.5, -3.5]} intensity={0.95} color="#E0F2FE" />
          <RotatingPartRig partId={partId} hovered={hovered} />
        </View>
      )}
    </div>
  );
}
