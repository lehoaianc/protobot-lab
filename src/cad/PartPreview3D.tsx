import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { PerspectiveCamera, View } from '@react-three/drei';
import type * as THREE from 'three';
import type { PartId } from '../engine';
import { PartIcon } from './PartIcon';
import { CHASSIS_ANCHORS } from './parts/mountGeometry';
import {
  CargoFrameMesh,
  ScoutFrameMesh,
  TitanFrameMesh,
  UChannelFrameMesh,
} from './parts/ChassisParts';
import {
  SingleGripWheelPreviewMesh,
  SingleMecanumWheelPreviewMesh,
  SingleOmniWheelPreviewMesh,
  SingleTankTreadPreviewMesh,
} from './parts/DrivetrainParts';
import {
  CatapultLauncherMesh,
  DozerPlowMesh,
  LinearSlideLiftMesh,
  MagneticPickerMesh,
  PrecisionClawMesh,
  RollerIntakeMesh,
} from './parts/ManipulatorParts';
import {
  GpsLocatorSensorMesh,
  LineFollowerSensorMesh,
  SingleColorSensorPreviewMesh,
  UltrasonicSensorMesh,
} from './parts/SensorParts';
import { useSharedWebGL } from './webglSupport';

export interface PartPreviewTransform {
  readonly offset: readonly [number, number, number];
  readonly scale: number;
  readonly initialRotY?: number;
}

export const PART_PREVIEW_TRANSFORMS: Record<PartId, PartPreviewTransform> = {
  scout: { offset: [0, -0.5, 0], scale: 0.96, initialRotY: 0.5 },
  uchannel: { offset: [0, -0.5, 0], scale: 0.86, initialRotY: 0.5 },
  cargo: { offset: [0, -0.52, 0], scale: 0.76, initialRotY: 0.5 },
  titan: { offset: [0, -0.56, 0], scale: 0.76, initialRotY: 0.5 },
  grip: { offset: [0, 0, 0], scale: 2.35, initialRotY: 0.65 },
  omni: { offset: [0, 0, 0], scale: 2.35, initialRotY: 0.65 },
  mecanum: { offset: [0, 0, 0], scale: 2.35, initialRotY: 0.65 },
  treads: { offset: [0, 0, 0], scale: 1.15, initialRotY: 0.55 },
  roller_intake: { offset: [0, -0.28, -1.03], scale: 1.18, initialRotY: 0.58 },
  servo_claw: { offset: [0, -0.31, -0.94], scale: 1.55, initialRotY: 0.5 },
  magnetic_picker: { offset: [0, -0.74, -0.88], scale: 1.25, initialRotY: 0.55 },
  pusher_plow: { offset: [0, -0.22, -0.86], scale: 0.92, initialRotY: 0.45 },
  catapult_launcher: { offset: [0, -0.98, 0.26], scale: 0.88, initialRotY: 0.72 },
  linear_slide_lift: { offset: [0, -0.78, -0.56], scale: 1.02, initialRotY: 0.5 },
  distance: { offset: [0, -0.84, -0.5], scale: 2.35, initialRotY: 0.4 },
  color: { offset: [0, -0.02, 0], scale: 3.1, initialRotY: 0.45 },
  lineFollower: { offset: [0, 0, 0], scale: 2.5, initialRotY: 0.45 },
  gps: { offset: [0, -0.02, 0], scale: 2.2, initialRotY: 0.4 },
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
    partId === 'titan'
      ? CHASSIS_ANCHORS.titan
      : partId === 'cargo'
        ? CHASSIS_ANCHORS.cargo
        : partId === 'uchannel'
          ? CHASSIS_ANCHORS.uchannel
          : CHASSIS_ANCHORS.scout;

  switch (partId) {
    case 'scout':
      return <ScoutFrameMesh anchors={anchors} />;
    case 'uchannel':
      return <UChannelFrameMesh anchors={anchors} />;
    case 'cargo':
      return <CargoFrameMesh anchors={anchors} />;
    case 'titan':
      return <TitanFrameMesh anchors={anchors} />;
    case 'grip':
      return <SingleGripWheelPreviewMesh />;
    case 'omni':
      return <SingleOmniWheelPreviewMesh />;
    case 'mecanum':
      return <SingleMecanumWheelPreviewMesh />;
    case 'treads':
      return <SingleTankTreadPreviewMesh />;
    case 'roller_intake':
      return <RollerIntakeMesh anchors={anchors} isPreview />;
    case 'servo_claw':
      return <PrecisionClawMesh anchors={anchors} />;
    case 'magnetic_picker':
      return <MagneticPickerMesh anchors={anchors} />;
    case 'pusher_plow':
      return <DozerPlowMesh anchors={anchors} />;
    case 'catapult_launcher':
      return <CatapultLauncherMesh anchors={anchors} isPreview />;
    case 'linear_slide_lift':
      return <LinearSlideLiftMesh anchors={anchors} />;
    case 'distance':
      return <UltrasonicSensorMesh anchors={anchors} />;
    case 'color':
      return <SingleColorSensorPreviewMesh />;
    case 'lineFollower':
      return <LineFollowerSensorMesh anchors={anchors} centered />;
    case 'gps':
      return <GpsLocatorSensorMesh anchors={anchors} centered />;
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
