import {
  Component,
  useEffect,
  useRef,
  useState,
  type ComponentRef,
  type ErrorInfo,
  type ReactNode,
} from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import {
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
  PerspectiveCamera,
  View,
} from '@react-three/drei';
import * as THREE from 'three';
import { Box, RotateCcw } from 'lucide-react';
import { getTranslations } from '../i18n';
import { useStudioStore } from '../store/studioStore';
import { playSynthCue } from '../utils/audioCue';
import { LabEnvironment } from './LabEnvironment';
import { RobotAssembly } from './parts/RobotAssembly';
import { useSharedWebGL } from './webglSupport';

export type CameraPresetId = 'iso' | 'front' | 'top' | 'side';

const CAMERA_PRESETS: Record<
  CameraPresetId,
  {
    readonly position: readonly [number, number, number];
    readonly target: readonly [number, number, number];
  }
> = {
  iso: { position: [2.48, 1.85, 2.65], target: [0, 0.45, 0.04] },
  front: { position: [0, 0.96, 3.25], target: [0, 0.48, 0] },
  top: { position: [0, 3.8, 0.2], target: [0, 0.2, 0.04] },
  side: { position: [3.25, 0.98, 0.04], target: [0, 0.48, 0.04] },
};

const CAMERA_BAR_PRESETS: readonly Exclude<CameraPresetId, 'iso'>[] = [
  'front',
  'top',
  'side',
];

interface ErrorBoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class CadErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Handled gracefully via fallback UI
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function CameraRig({
  preset,
  requestSeq,
  domElement,
  onUserOrbit,
}: {
  preset: CameraPresetId;
  requestSeq: number;
  domElement: HTMLElement | null;
  onUserOrbit: () => void;
}) {
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null);
  const { camera } = useThree();
  const startPosRef = useRef(new THREE.Vector3(...CAMERA_PRESETS.iso.position));
  const startTargetRef = useRef(new THREE.Vector3(...CAMERA_PRESETS.iso.target));
  const goalPosRef = useRef(new THREE.Vector3(...CAMERA_PRESETS.iso.position));
  const goalTargetRef = useRef(new THREE.Vector3(...CAMERA_PRESETS.iso.target));
  const elapsedRef = useRef(0);
  const animatingRef = useRef(false);

  useEffect(() => {
    if (requestSeq === 0) return;
    const spec = CAMERA_PRESETS[preset];
    startPosRef.current.copy(camera.position);
    if (controlsRef.current) {
      startTargetRef.current.copy(controlsRef.current.target);
    }
    goalPosRef.current.set(spec.position[0], spec.position[1], spec.position[2]);
    goalTargetRef.current.set(spec.target[0], spec.target[1], spec.target[2]);
    elapsedRef.current = 0;
    animatingRef.current = true;
  }, [preset, requestSeq, camera]);

  useEffect(() => {
    if (!domElement) return;
    const cancelTransition = () => {
      animatingRef.current = false;
    };
    domElement.addEventListener('pointerdown', cancelTransition, { passive: true });
    domElement.addEventListener('wheel', cancelTransition, { passive: true });
    return () => {
      domElement.removeEventListener('pointerdown', cancelTransition);
      domElement.removeEventListener('wheel', cancelTransition);
    };
  }, [domElement]);

  useFrame((_, rawDelta) => {
    const controls = controlsRef.current;
    if (!controls || !animatingRef.current) return;

    const duration = 0.42;
    elapsedRef.current = Math.min(duration, elapsedRef.current + Math.min(rawDelta, 0.05));
    const t = elapsedRef.current / duration;
    const eased = 1 - Math.pow(1 - t, 3);

    camera.position.lerpVectors(startPosRef.current, goalPosRef.current, eased);
    controls.target.lerpVectors(startTargetRef.current, goalTargetRef.current, eased);
    controls.update();

    if (t >= 1) {
      camera.position.copy(goalPosRef.current);
      controls.target.copy(goalTargetRef.current);
      controls.update();
      animatingRef.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      domElement={domElement ?? undefined}
      enableDamping
      dampingFactor={0.07}
      enablePan={false}
      minDistance={1.9}
      maxDistance={7.1}
      minPolarAngle={0.22}
      maxPolarAngle={Math.PI / 2.08}
      target={[0, 0.45, 0.04]}
      onStart={() => {
        animatingRef.current = false;
        onUserOrbit();
      }}
    />
  );
}

function StudioEnvironmentAndStage() {
  return (
    <>
      <fog attach="fog" args={['#ECEEEB', 18, 34]} />

      {/* Photographic studio 3-point + overhead pool lighting rig */}
      <hemisphereLight args={['#FAFDFC', '#9FB4B4', 0.78]} />
      <directionalLight
        position={[-3.4, 6.2, 3.8]}
        intensity={1.55}
        color="#FFFDF8"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-near={1}
        shadow-camera-far={18}
        shadow-camera-left={-3.4}
        shadow-camera-right={3.4}
        shadow-camera-top={3.4}
        shadow-camera-bottom={-3.4}
        shadow-bias={-0.0004}
        shadow-normalBias={0.025}
        shadow-radius={3}
      />
      <spotLight
        position={[0.4, 5.2, 0.6]}
        angle={0.58}
        penumbra={0.9}
        intensity={14}
        distance={11}
        decay={1.6}
        color="#FFFDF5"
      />
      <directionalLight position={[5.5, 2.5, -0.5]} intensity={0.45} color="#D8ECFA" />
      <directionalLight position={[1.8, 3.6, -4.6]} intensity={0.72} color="#E6F4FE" />

      {/* Zero-network baked procedural IBL reflections (main viewport only) */}
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#FFFDF8"
          position={[0, 5.4, 0.4]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[8.5, 5.0, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.75}
          color="#D8ECFA"
          position={[6.2, 2.2, -0.4]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[5.2, 2.8, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.15}
          color="#FFF5E6"
          position={[-5.4, 2.0, 2.6]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[5.5, 2.4, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.6}
          color="#F0F9FF"
          position={[0, 3.6, -5.8]}
          rotation={[0.45, 0, 0]}
          scale={[7.5, 0.75, 1]}
        />
      </Environment>

      {/* Procedural 3D Robotics Lab Diorama & Charcoal FTC Field */}
      <LabEnvironment />

      {/* High-resolution contact ambient occlusion beneath robot wheels/treads */}
      <ContactShadows
        position={[0, 0.002, 0]}
        opacity={0.62}
        scale={2.5}
        blur={1.25}
        far={1.6}
        resolution={512}
        color="#0B1320"
      />
    </>
  );
}

export function CadViewport() {
  const { locale, soundEnabled, visualFirstMode, emitVisualCue } = useStudioStore();
  const webglReady = useSharedWebGL();
  const t = getTranslations(locale);

  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>('iso');
  const [cameraSeq, setCameraSeq] = useState(0);
  const [isCustomOrbit, setIsCustomOrbit] = useState(false);
  const [stageEl, setStageEl] = useState<HTMLElement | null>(null);

  const handleStageRef = (node: HTMLElement | THREE.Group | null) => {
    setStageEl(node instanceof HTMLElement ? node : null);
  };

  const selectPreset = (next: CameraPresetId) => {
    setCameraPreset(next);
    setCameraSeq((seq) => seq + 1);
    setIsCustomOrbit(false);
    playSynthCue('click', soundEnabled, visualFirstMode);
    if (visualFirstMode || !soundEnabled) {
      emitVisualCue('#0F766E');
    }
  };

  const resetView = () => {
    selectPreset('iso');
  };

  const fallbackUi = (
    <div className="w-full h-full min-h-[380px] flex flex-col items-center justify-center p-8 text-center">
      <div className="w-14 h-14 rounded-2xl bg-[#F6FAF8] border border-[#A6C9C1] text-[#0F766E] flex items-center justify-center mb-3 shadow-xs">
        <Box className="w-7 h-7" aria-hidden="true" />
      </div>
      <h3 className="font-heading text-lg font-bold text-[#132A27]">
        {t.cad.webglFallbackTitle}
      </h3>
      <p className="text-sm font-medium text-[#3F5B56] max-w-sm mt-1">
        {t.cad.webglFallbackBody}
      </p>
    </div>
  );

  return (
    <div className="relative w-full h-full hw-stage-backdrop overflow-hidden">
      <CadErrorBoundary fallback={fallbackUi}>
        {webglReady ? (
          <View
            ref={handleStageRef}
            index={2}
            className="w-full h-full cursor-grab active:cursor-grabbing"
          >
            <PerspectiveCamera
              makeDefault
              position={[2.48, 1.85, 2.65]}
              fov={35}
              near={0.1}
              far={60}
            />
            <StudioEnvironmentAndStage />
            <group scale={[1.12, 1.12, 1.12]}>
              <RobotAssembly />
            </group>
            <CameraRig
              preset={cameraPreset}
              requestSeq={cameraSeq}
              domElement={stageEl}
              onUserOrbit={() => setIsCustomOrbit(true)}
            />
          </View>
        ) : (
          fallbackUi
        )}
      </CadErrorBoundary>

      {/* Subtle Optical Lens Edge Vignette for photographic camera depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[14] rounded-2xl"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(19, 42, 39, 0) 68%, rgba(19, 42, 39, 0.065) 100%)',
        }}
      />

      {/* Rounded frame mask ensuring opaque 3D diorama corners clip cleanly above WebGL */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[15] rounded-2xl border-[1.5px] border-[#A6C9C1]"
        style={{ boxShadow: '0 0 0 24px #EAE6DC' }}
      />

      {/* Refined Frosted-Glass Camera Bar: FRONT | TOP | SIDE | RESET */}
      <div
        role="toolbar"
        aria-label="Camera Presets"
        className="absolute top-3 right-3 z-20 h-7 inline-flex items-center gap-0.5 px-1 rounded-lg bg-[#F6FAF8]/85 backdrop-blur-md border border-[#B2CEC8]/85 shadow-sm"
      >
        {CAMERA_BAR_PRESETS.map((presetId) => {
          const isActive = !isCustomOrbit && cameraPreset === presetId;
          return (
            <button
              key={presetId}
              type="button"
              onClick={() => selectPreset(presetId)}
              className={`px-2 py-0.5 rounded-md font-code text-[11px] font-bold tracking-wide whitespace-nowrap cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
                isActive
                  ? 'bg-[#0F766E]/14 text-[#0F766E] ring-1 ring-[#0F766E]/25'
                  : 'text-[#3F5B56] hover:text-[#132A27] hover:bg-[#CFE0DB]/70'
              }`}
            >
              {t.cad.camera[presetId]}
            </button>
          );
        })}

        <span className="h-3.5 w-px bg-[#B4D0C9]/80 mx-0.5" aria-hidden="true" />

        <button
          type="button"
          onClick={resetView}
          title={t.cad.camera.reset}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-code text-[11px] font-bold tracking-wide whitespace-nowrap cursor-pointer text-[#3F5B56] hover:text-[#132A27] hover:bg-[#CFE0DB]/70 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
        >
          <RotateCcw className="w-3 h-3 text-[#0F766E]" aria-hidden="true" />
          <span className="hidden sm:inline">{t.cad.camera.resetShort}</span>
        </button>
      </div>

      {/* Subtle Frosted-Glass Bottom-Left Controls Hint */}
      <div className="pointer-events-none absolute bottom-3 left-3 z-20 px-2.5 py-1 rounded-lg bg-[#F6FAF8]/85 backdrop-blur-md border border-[#B2CEC8]/85 shadow-sm text-[11px] font-semibold text-[#3F5B56]">
        {t.cad.camera.hint}
      </div>
    </div>
  );
}
