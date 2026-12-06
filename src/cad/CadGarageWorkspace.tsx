import {
  Component,
  useRef,
  useState,
  type ErrorInfo,
  type ReactNode,
} from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { View } from '@react-three/drei';
import * as THREE from 'three';
import { CadViewport } from './CadViewport';
import { PartSelectorPanel } from './PartSelectorPanel';
import { RobotSummaryStrip } from './RobotSummaryStrip';
import { isWebGLAvailable, SharedWebGLContext } from './webglSupport';

interface CanvasErrorBoundaryProps {
  onError: () => void;
  children: ReactNode;
}

interface CanvasErrorBoundaryState {
  hasError: boolean;
}

class CadCanvasErrorBoundary extends Component<
  CanvasErrorBoundaryProps,
  CanvasErrorBoundaryState
> {
  state: CanvasErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): CanvasErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    this.props.onError();
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

/**
 * Clears the shared transparent WebGL buffer once per frame before `<View index={2}>`
 * portals render their scissored viewports onto the screen.
 */
function CanvasFrameClearer() {
  useFrame((state) => {
    state.gl.setScissorTest(false);
    state.gl.setClearColor(0x000000, 0);
    state.gl.clear(true, true, true);
  }, 1);
  return null;
}

export function CadGarageWorkspace() {
  const workspaceRef = useRef<HTMLDivElement>(null);
  const [webglReady, setWebglReady] = useState<boolean>(() => isWebGLAvailable());

  return (
    <SharedWebGLContext.Provider value={webglReady}>
      <div
        ref={workspaceRef}
        className="relative flex-1 min-h-0 w-full max-w-[1680px] mx-auto px-4 sm:px-5 py-3.5 flex flex-col lg:flex-row gap-4 lg:gap-5 lg:overflow-hidden"
      >
        {/* Left Column (~56%): Dedicated 3D Robot Stage + Docked Command & Telemetry Deck */}
        <div className="flex-1 lg:w-[56%] min-w-0 flex flex-col gap-3.5 min-h-0">
          <div className="flex-1 min-h-[380px] lg:min-h-0">
            <CadViewport />
          </div>
          <div className="shrink-0 relative z-20">
            <RobotSummaryStrip />
          </div>
        </div>

        {/* Right Column (~44%, 460px–520px): Generous Breathable Part Workbench */}
        <div className="w-full lg:w-[44%] lg:min-w-[460px] lg:max-w-[520px] shrink-0 flex flex-col min-h-0">
          <PartSelectorPanel />
        </div>

        {/* Single Shared WebGL Context for Stage + All Live Rotating 3D Part Previews */}
        {webglReady && (
          <CadCanvasErrorBoundary onError={() => setWebglReady(false)}>
            <Canvas
              shadows="percentage"
              dpr={[1, 2]}
              eventSource={workspaceRef}
              eventPrefix="client"
              gl={{
                antialias: true,
                alpha: true,
                toneMapping: THREE.ACESFilmicToneMapping,
                toneMappingExposure: 1.04,
              }}
              style={{
                position: 'fixed',
                inset: 0,
                width: '100vw',
                height: '100vh',
                pointerEvents: 'none',
                zIndex: 10,
              }}
            >
              <CanvasFrameClearer />
              <View.Port />
            </Canvas>
          </CadCanvasErrorBoundary>
        )}
      </div>
    </SharedWebGLContext.Provider>
  );
}
