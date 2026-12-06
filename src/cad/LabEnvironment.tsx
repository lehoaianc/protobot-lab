import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';

function useRadialShadowTexture() {
  const texture = useMemo(() => {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, 'rgba(15, 23, 42, 0.40)');
    grad.addColorStop(0.55, 'rgba(15, 23, 42, 0.18)');
    grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);

    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }, []);

  useEffect(() => {
    return () => {
      texture?.dispose();
    };
  }, [texture]);

  return texture;
}

function useWhiteboardTexture() {
  const texture = useMemo(() => {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    // Clean dry-erase surface
    ctx.fillStyle = '#F8FAF9';
    ctx.fillRect(0, 0, 512, 256);

    // Faint engineering grid
    ctx.strokeStyle = 'rgba(15, 118, 110, 0.08)';
    ctx.lineWidth = 1;
    for (let x = 16; x < 512; x += 16) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 256);
      ctx.stroke();
    }
    for (let y = 16; y < 256; y += 16) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }

    // Technical header bar
    ctx.fillStyle = '#0F766E';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('PROTOBOT LAB', 22, 30);
    ctx.fillStyle = '#475569';
    ctx.font = '600 10px monospace';
    ctx.fillText('CHASSIS // AUTONOMOUS PATHING REV-03', 148, 30);

    // Header underline & scale ticks
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(22, 40);
    ctx.lineTo(490, 40);
    ctx.stroke();
    for (let tx = 22; tx <= 490; tx += 36) {
      ctx.beginPath();
      ctx.moveTo(tx, 37);
      ctx.lineTo(tx, 43);
      ctx.stroke();
    }

    // Center divider
    ctx.strokeStyle = '#CBD5E1';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(246, 54);
    ctx.lineTo(246, 234);
    ctx.stroke();
    ctx.setLineDash([]);

    // Left zone: Top-down minimalist robot schematic
    ctx.strokeStyle = '#25313E';
    ctx.lineWidth = 2.2;
    ctx.fillStyle = 'rgba(15, 118, 110, 0.12)';
    ctx.beginPath();
    ctx.roundRect(88, 96, 84, 92, 10);
    ctx.fill();
    ctx.stroke();

    // 4 Wheel pods
    ctx.fillStyle = '#334155';
    [
      [74, 104],
      [174, 104],
      [74, 158],
      [174, 158],
    ].forEach(([wx, wy]) => {
      ctx.fillRect(wx, wy, 12, 24);
    });

    // Front pincer claw sketch
    ctx.strokeStyle = '#EA580C';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(116, 96);
    ctx.lineTo(110, 76);
    ctx.lineTo(122, 68);
    ctx.moveTo(144, 96);
    ctx.lineTo(150, 76);
    ctx.lineTo(138, 68);
    ctx.stroke();

    // Violet sensor cone
    ctx.strokeStyle = 'rgba(124, 58, 237, 0.72)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(130, 96);
    ctx.lineTo(96, 54);
    ctx.moveTo(130, 96);
    ctx.lineTo(164, 54);
    ctx.stroke();
    ctx.setLineDash([]);

    // Caption lines under robot schematic
    ctx.fillStyle = '#475569';
    ctx.font = '600 9px monospace';
    ctx.fillText('BASE: 18"x18" | W-OFFSET 0.34', 64, 214);

    // Right zone: Field boundary + S-curve autonomous trajectory
    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(274, 62, 206, 158);

    // S-curve autonomous path
    ctx.strokeStyle = '#0F766E';
    ctx.lineWidth = 2.6;
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.moveTo(298, 198);
    ctx.bezierCurveTo(335, 198, 345, 92, 446, 90);
    ctx.stroke();
    ctx.setLineDash([]);

    // Arrowhead at target
    ctx.fillStyle = '#0F766E';
    ctx.beginPath();
    ctx.moveTo(454, 90);
    ctx.lineTo(441, 83);
    ctx.lineTo(441, 97);
    ctx.closePath();
    ctx.fill();

    // Target goal ring
    ctx.strokeStyle = '#0F766E';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(454, 90, 12, 0, Math.PI * 2);
    ctx.stroke();

    // Waypoint nodes
    [
      [298, 198],
      [346, 152],
      [392, 102],
    ].forEach(([nx, ny]) => {
      ctx.fillStyle = '#EA580C';
      ctx.beginPath();
      ctx.arc(nx, ny, 4.5, 0, Math.PI * 2);
      ctx.fill();
    });

    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 4;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, []);

  useEffect(() => {
    return () => {
      texture?.dispose();
    };
  }, [texture]);

  return texture;
}

function usePegboardTexture() {
  const texture = useMemo(() => {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.fillStyle = '#334155';
    ctx.fillRect(0, 0, 256, 128);

    for (let y = 12; y <= 116; y += 16) {
      for (let x = 12; x <= 244; x += 16) {
        ctx.fillStyle = '#1E293B';
        ctx.beginPath();
        ctx.arc(x, y, 2.4, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.arc(x, y + 0.7, 2.4, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 4;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, []);

  useEffect(() => {
    return () => {
      texture?.dispose();
    };
  }, [texture]);

  return texture;
}

function useLabPlaqueTexture() {
  const texture = useMemo(() => {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 48;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.fillStyle = '#2D3A46';
    ctx.fillRect(0, 0, 128, 48);

    ctx.fillStyle = '#0F766E';
    ctx.fillRect(10, 6, 108, 2);
    ctx.fillRect(10, 40, 108, 2);

    ctx.fillStyle = '#E2ECE9';
    ctx.font = 'bold 20px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('LAB', 64, 25);

    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 4;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, []);

  useEffect(() => {
    return () => {
      texture?.dispose();
    };
  }, [texture]);

  return texture;
}

function InstancedTileGrid({
  countPerAxis,
  totalSpan,
  tileSize,
  tileHeight,
  centerY,
  colorA,
  colorB,
  roughness,
  metalness = 0.02,
}: {
  countPerAxis: number;
  totalSpan: number;
  tileSize: number;
  tileHeight: number;
  centerY: number;
  colorA: string;
  colorB: string;
  roughness: number;
  metalness?: number;
}) {
  const meshARef = useRef<THREE.InstancedMesh>(null);
  const meshBRef = useRef<THREE.InstancedMesh>(null);

  const { positionsA, positionsB } = useMemo(() => {
    const a: [number, number][] = [];
    const b: [number, number][] = [];
    const pitch = totalSpan / countPerAxis;
    const start = -totalSpan / 2 + pitch / 2;

    for (let r = 0; r < countPerAxis; r++) {
      for (let c = 0; c < countPerAxis; c++) {
        const x = start + c * pitch;
        const z = start + r * pitch;
        if ((r + c) % 2 === 0) {
          a.push([x, z]);
        } else {
          b.push([x, z]);
        }
      }
    }
    return { positionsA: a, positionsB: b };
  }, [countPerAxis, totalSpan]);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    if (meshARef.current) {
      positionsA.forEach(([x, z], idx) => {
        dummy.position.set(x, centerY, z);
        dummy.updateMatrix();
        meshARef.current!.setMatrixAt(idx, dummy.matrix);
      });
      meshARef.current.instanceMatrix.needsUpdate = true;
    }
    if (meshBRef.current) {
      positionsB.forEach(([x, z], idx) => {
        dummy.position.set(x, centerY, z);
        dummy.updateMatrix();
        meshBRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      meshBRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [positionsA, positionsB, centerY]);

  return (
    <group>
      <instancedMesh ref={meshARef} args={[undefined, undefined, positionsA.length]} receiveShadow>
        <boxGeometry args={[tileSize, tileHeight, tileSize]} />
        <meshStandardMaterial color={colorA} roughness={roughness} metalness={metalness} />
      </instancedMesh>
      <instancedMesh ref={meshBRef} args={[undefined, undefined, positionsB.length]} receiveShadow>
        <boxGeometry args={[tileSize, tileHeight, tileSize]} />
        <meshStandardMaterial color={colorB} roughness={roughness} metalness={metalness} />
      </instancedMesh>
    </group>
  );
}

/**
 * Substantial 4-Legged Industrial STEM Testing Table (4.0 x 4.0 charcoal-slate tile arena).
 * Top EVA foam tile surface sits flush at y = 0.000; 4 legs rest on lab floor y = -1.050.
 */
function FtcTestFieldTable() {
  const shadowTex = useRadialShadowTexture();

  const cornerBrackets: readonly {
    readonly sx: -1 | 1;
    readonly sz: -1 | 1;
    readonly color: string;
  }[] = [
    { sx: -1, sz: -1, color: '#14B8A6' },
    { sx: 1, sz: -1, color: '#D97706' },
    { sx: -1, sz: 1, color: '#D97706' },
    { sx: 1, sz: 1, color: '#14B8A6' },
  ];

  const cardinalTicks: readonly {
    readonly x: number;
    readonly z: number;
    readonly rotY: number;
  }[] = [
    { x: 0, z: 1.055, rotY: 0 },
    { x: 1.055, z: 0, rotY: Math.PI / 2 },
    { x: 0, z: -1.055, rotY: 0 },
    { x: -1.055, z: 0, rotY: Math.PI / 2 },
  ];

  return (
    <group>
      {/* 6x6 Interlocking Matte Charcoal-Slate EVA Foam Tiles (y = 0.000 down to y = -0.024) */}
      <InstancedTileGrid
        countPerAxis={6}
        totalSpan={4.0}
        tileSize={0.654}
        tileHeight={0.024}
        centerY={-0.012}
        colorA="#4A5564"
        colorB="#525E6E"
        roughness={0.92}
        metalness={0}
      />

      {/* Recessed Dark Seam Bed strictly below foam tiles (y = -0.025 down to -0.028) */}
      <mesh position={[0, -0.0265, 0]} receiveShadow>
        <boxGeometry args={[4.0, 0.003, 4.0]} />
        <meshStandardMaterial color="#333C4A" roughness={0.95} metalness={0} />
      </mesh>

      {/* Substantial Anodized Tabletop Apron Slab (~0.16 thick: y = -0.029 down to -0.189) */}
      <RoundedBox
        args={[4.16, 0.16, 4.16]}
        radius={0.018}
        smoothness={3}
        position={[0, -0.109, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color="#25313E" roughness={0.46} metalness={0.38} />
      </RoundedBox>

      {/* Non-overlapping Wrap-Around Perimeter Bezel Rails framing the 4.00 tiles (top at y = -0.002) */}
      {([-2.045, 2.045] as const).map((bz) => (
        <mesh key={`bezel-z-${bz}`} position={[0, -0.026, bz]} castShadow receiveShadow>
          <boxGeometry args={[4.18, 0.048, 0.09]} />
          <meshStandardMaterial color="#25313E" roughness={0.46} metalness={0.38} />
        </mesh>
      ))}
      {([-2.045, 2.045] as const).map((bx) => (
        <mesh key={`bezel-x-${bx}`} position={[bx, -0.026, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.09, 0.048, 4.0]} />
          <meshStandardMaterial color="#25313E" roughness={0.46} metalness={0.38} />
        </mesh>
      ))}

      {/* Inlaid Deep Studio Teal Channel Strip around apron perimeter (y = -0.095..-0.123) */}
      <mesh position={[0, -0.109, 0]}>
        <boxGeometry args={[4.176, 0.028, 4.176]} />
        <meshStandardMaterial color="#0F766E" roughness={0.38} metalness={0.22} />
      </mesh>

      {/* Slim Brushed-Aluminum T-Slot Hairline Accent (y = -0.064..-0.072) */}
      <mesh position={[0, -0.068, 0]}>
        <boxGeometry args={[4.172, 0.008, 4.172]} />
        <meshStandardMaterial color="#94A3B8" roughness={0.28} metalness={0.78} />
      </mesh>

      {/* 4 Brushed Metallic Corner Gusset Brackets */}
      {([-1, 1] as const).map((cx) =>
        ([-1, 1] as const).map((cz) => (
          <mesh
            key={`gusset-${cx}-${cz}`}
            position={[cx * 2.03, -0.109, cz * 2.03]}
            castShadow
          >
            <boxGeometry args={[0.14, 0.142, 0.14]} />
            <meshStandardMaterial color="#94A3B8" roughness={0.28} metalness={0.78} />
          </mesh>
        ))
      )}

      {/* Taller Industrial Square-Tube Legs (y = -0.189 down to floor y = -1.050) */}
      {([-1, 1] as const).map((cx) =>
        ([-1, 1] as const).map((cz) => (
          <group key={`leg-${cx}-${cz}`}>
            {/* Top gusset mounting flange under tabletop apron */}
            <mesh position={[cx * 1.72, -0.199, cz * 1.72]}>
              <boxGeometry args={[0.24, 0.02, 0.24]} />
              <meshStandardMaterial color="#1E293B" roughness={0.55} metalness={0.32} />
            </mesh>
            {/* Tall square-tube leg column (spans -0.209 to -1.010) */}
            <mesh position={[cx * 1.72, -0.6095, cz * 1.72]} castShadow receiveShadow>
              <boxGeometry args={[0.13, 0.801, 0.13]} />
              <meshStandardMaterial color="#25313E" roughness={0.46} metalness={0.36} />
            </mesh>
            {/* Brushed steel leveling stem collar (-1.010 to -1.024) */}
            <mesh position={[cx * 1.72, -1.017, cz * 1.72]}>
              <cylinderGeometry args={[0.042, 0.042, 0.014, 14]} />
              <meshStandardMaterial color="#94A3B8" roughness={0.28} metalness={0.78} />
            </mesh>
            {/* Matte rubber leveling foot resting flush on floor (-1.024 to -1.050) */}
            <mesh position={[cx * 1.72, -1.037, cz * 1.72]}>
              <cylinderGeometry args={[0.082, 0.094, 0.026, 18]} />
              <meshStandardMaterial color="#1E293B" roughness={0.88} />
            </mesh>
          </group>
        ))
      )}

      {/* Lower H-Frame Stretcher Bars (~1/3 up from floor at y = -0.76) */}
      {([-1.72, 1.72] as const).map((hx) => (
        <mesh key={`h-side-${hx}`} position={[hx, -0.76, 0]} castShadow>
          <boxGeometry args={[0.06, 0.065, 3.31]} />
          <meshStandardMaterial color="#2D3A46" roughness={0.46} metalness={0.36} />
        </mesh>
      ))}
      <mesh position={[0, -0.76, 0]} castShadow>
        <boxGeometry args={[3.38, 0.06, 0.065]} />
        <meshStandardMaterial color="#2D3A46" roughness={0.46} metalness={0.36} />
      </mesh>

      {/* Upper Recessed Apron Support Ties (y = -0.235) */}
      {([-1.72, 1.72] as const).map((pz) => (
        <mesh key={`apron-z-${pz}`} position={[0, -0.235, pz]} castShadow>
          <boxGeometry args={[3.31, 0.05, 0.045]} />
          <meshStandardMaterial color="#334155" roughness={0.48} metalness={0.32} />
        </mesh>
      ))}
      {([-1.72, 1.72] as const).map((px) => (
        <mesh key={`apron-x-${px}`} position={[px, -0.235, 0]} castShadow>
          <boxGeometry args={[0.045, 0.05, 3.31]} />
          <meshStandardMaterial color="#334155" roughness={0.48} metalness={0.32} />
        </mesh>
      ))}

      {/* Grounded Floor Drop Shadow under Table & 4 Feet */}
      {shadowTex && (
        <group>
          <mesh position={[0, -1.045, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[5.2, 5.2]} />
            <meshBasicMaterial
              map={shadowTex}
              transparent
              opacity={0.72}
              depthWrite={false}
              polygonOffset
              polygonOffsetFactor={-1}
            />
          </mesh>
          {([-1, 1] as const).map((cx) =>
            ([-1, 1] as const).map((cz) => (
              <mesh
                key={`foot-shadow-${cx}-${cz}`}
                position={[cx * 1.72, -1.044, cz * 1.72]}
                rotation={[-Math.PI / 2, 0, 0]}
              >
                <planeGeometry args={[0.52, 0.52]} />
                <meshBasicMaterial
                  map={shadowTex}
                  transparent
                  opacity={0.85}
                  depthWrite={false}
                  polygonOffset
                  polygonOffsetFactor={-1}
                />
              </mesh>
            ))
          )}
        </group>
      )}

      {/* Restrained Center Calibration Ring beneath robot (non-neon studio teal) */}
      <mesh position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.98, 1.005, 72]} />
        <meshBasicMaterial
          color="#2DD4BF"
          transparent
          opacity={0.52}
          depthWrite={false}
          polygonOffset
          polygonOffsetFactor={-1}
          polygonOffsetUnits={-1}
        />
      </mesh>
      <mesh position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.66, 0.672, 64]} />
        <meshBasicMaterial
          color="#14B8A6"
          transparent
          opacity={0.30}
          depthWrite={false}
          polygonOffset
          polygonOffsetFactor={-1}
          polygonOffsetUnits={-1}
        />
      </mesh>
      {cardinalTicks.map((tick, idx) => (
        <mesh
          key={idx}
          position={[tick.x, 0.0045, tick.z]}
          rotation={[-Math.PI / 2, 0, tick.rotY]}
        >
          <planeGeometry args={[0.022, 0.11]} />
          <meshBasicMaterial
            color="#2DD4BF"
            transparent
            opacity={0.54}
            depthWrite={false}
            polygonOffset
            polygonOffsetFactor={-1}
            polygonOffsetUnits={-1}
          />
        </mesh>
      ))}
      <mesh position={[0, 0.0045, 1.18]} rotation={[-Math.PI / 2, 0, -Math.PI / 2]}>
        <circleGeometry args={[0.05, 3]} />
        <meshBasicMaterial
          color="#D97706"
          transparent
          opacity={0.68}
          depthWrite={false}
          polygonOffset
          polygonOffsetFactor={-1}
          polygonOffsetUnits={-1}
        />
      </mesh>

      {/* Geometric Field Tape Markings */}
      {([-1.44, 1.44] as const).map((tx) => (
        <mesh key={tx} position={[tx, 0.0045, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.78, 0.028]} />
          <meshBasicMaterial
            color="#14B8A6"
            transparent
            opacity={0.38}
            depthWrite={false}
            polygonOffset
            polygonOffsetFactor={-1}
            polygonOffsetUnits={-1}
          />
        </mesh>
      ))}
      {cornerBrackets.map(({ sx, sz, color }, idx) => (
        <group key={idx} position={[sx * 1.84, 0.0045, sz * 1.84]}>
          <mesh position={[-sx * 0.2, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.42, 0.03]} />
            <meshBasicMaterial
              color={color}
              transparent
              opacity={0.52}
              depthWrite={false}
              polygonOffset
              polygonOffsetFactor={-1}
              polygonOffsetUnits={-1}
            />
          </mesh>
          <mesh position={[0, 0, -sz * 0.2]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.03, 0.42]} />
            <meshBasicMaterial
              color={color}
              transparent
              opacity={0.52}
              depthWrite={false}
              polygonOffset
              polygonOffsetFactor={-1}
              polygonOffsetUnits={-1}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Enclosed sunlit robotics lab room with calm matte deep-teal-slate floor tiles
 * at y = -1.050, two-tone studio walls with dado rail, linear LED cove fixtures,
 * and a multi-pane daylight frosted studio window.
 */
function LabRoomShell() {
  return (
    <group>
      {/* Grout backing plane beneath floor tiles */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.066, 0]} receiveShadow>
        <planeGeometry args={[15.6, 15.6]} />
        <meshStandardMaterial color="#4D6569" roughness={0.9} />
      </mesh>

      {/* 10x10 Matte Deep Teal-Slate Studio Floor Tiles (top flush at y = -1.050) */}
      <InstancedTileGrid
        countPerAxis={10}
        totalSpan={15.4}
        tileSize={1.515}
        tileHeight={0.02}
        centerY={-1.06}
        colorA="#5B7579"
        colorB="#556E72"
        roughness={0.82}
      />

      {/* Two-Tone Studio Walls (walls at ±7.7, floor y = -1.050) */}
      {/* Back wall (z = -7.7) */}
      <mesh position={[0, 4.025, -7.7]} receiveShadow>
        <boxGeometry args={[15.6, 6.85, 0.12]} />
        <meshStandardMaterial color="#ECEEEB" roughness={0.92} />
      </mesh>
      <mesh position={[0, -0.24, -7.69]} receiveShadow>
        <boxGeometry args={[15.4, 1.68, 0.1]} />
        <meshStandardMaterial color="#DFE5E3" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.6, -7.625]}>
        <boxGeometry args={[15.4, 0.06, 0.035]} />
        <meshStandardMaterial color="#C5CFD2" roughness={0.6} />
      </mesh>
      <mesh position={[0, -0.93, -7.62]}>
        <boxGeometry args={[15.4, 0.24, 0.03]} />
        <meshStandardMaterial color="#64748B" roughness={0.65} />
      </mesh>

      {/* Front wall (z = +7.7) */}
      <mesh position={[0, 4.025, 7.7]} receiveShadow>
        <boxGeometry args={[15.6, 6.85, 0.12]} />
        <meshStandardMaterial color="#ECEEEB" roughness={0.92} />
      </mesh>
      <mesh position={[0, -0.24, 7.69]} receiveShadow>
        <boxGeometry args={[15.4, 1.68, 0.1]} />
        <meshStandardMaterial color="#DFE5E3" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.6, 7.625]}>
        <boxGeometry args={[15.4, 0.06, 0.035]} />
        <meshStandardMaterial color="#C5CFD2" roughness={0.6} />
      </mesh>
      <mesh position={[0, -0.93, 7.62]}>
        <boxGeometry args={[15.4, 0.24, 0.03]} />
        <meshStandardMaterial color="#64748B" roughness={0.65} />
      </mesh>

      {/* Left wall (x = -7.7) */}
      <mesh position={[-7.7, 4.025, 0]} receiveShadow>
        <boxGeometry args={[0.12, 6.85, 15.6]} />
        <meshStandardMaterial color="#ECEEEB" roughness={0.92} />
      </mesh>
      <mesh position={[-7.69, -0.24, 0]} receiveShadow>
        <boxGeometry args={[0.1, 1.68, 15.4]} />
        <meshStandardMaterial color="#DFE5E3" roughness={0.9} />
      </mesh>
      <mesh position={[-7.625, 0.6, 0]}>
        <boxGeometry args={[0.035, 0.06, 15.4]} />
        <meshStandardMaterial color="#C5CFD2" roughness={0.6} />
      </mesh>
      <mesh position={[-7.62, -0.93, 0]}>
        <boxGeometry args={[0.03, 0.24, 15.4]} />
        <meshStandardMaterial color="#64748B" roughness={0.65} />
      </mesh>

      {/* Right wall (x = +7.7) + Multi-Pane Daylight Frosted Studio Window */}
      <mesh position={[7.7, 4.025, 0]} receiveShadow>
        <boxGeometry args={[0.12, 6.85, 15.6]} />
        <meshStandardMaterial color="#ECEEEB" roughness={0.92} />
      </mesh>
      <mesh position={[7.69, -0.24, 0]} receiveShadow>
        <boxGeometry args={[0.1, 1.68, 15.4]} />
        <meshStandardMaterial color="#DFE5E3" roughness={0.9} />
      </mesh>
      <mesh position={[7.625, 0.6, 0]}>
        <boxGeometry args={[0.035, 0.06, 15.4]} />
        <meshStandardMaterial color="#C5CFD2" roughness={0.6} />
      </mesh>
      <mesh position={[7.62, -0.93, 0]}>
        <boxGeometry args={[0.03, 0.24, 15.4]} />
        <meshStandardMaterial color="#64748B" roughness={0.65} />
      </mesh>

      {/* Sleek Architectural Frosted Lab Window (3x2 Mullions) */}
      <group position={[7.62, 2.05, -0.4]}>
        {/* Dark slate outer frame */}
        <mesh>
          <boxGeometry args={[0.07, 2.4, 4.4]} />
          <meshStandardMaterial color="#334155" roughness={0.45} metalness={0.35} />
        </mesh>
        {/* Glowing frosted sky-tint glass motivating cool right bounce light */}
        <mesh position={[-0.02, 0, 0]}>
          <boxGeometry args={[0.035, 2.22, 4.22]} />
          <meshStandardMaterial
            color="#E2F1F8"
            emissive="#D8ECFA"
            emissiveIntensity={0.68}
            roughness={0.22}
          />
        </mesh>
        {/* 2 Vertical mullions (3 columns) */}
        {([-0.72, 0.72] as const).map((mz) => (
          <mesh key={mz} position={[-0.04, 0, mz]}>
            <boxGeometry args={[0.025, 2.24, 0.055]} />
            <meshStandardMaterial color="#334155" roughness={0.45} metalness={0.35} />
          </mesh>
        ))}
        {/* Horizontal transom bar (2 rows) */}
        <mesh position={[-0.04, 0.14, 0]}>
          <boxGeometry args={[0.025, 0.055, 4.24]} />
          <meshStandardMaterial color="#334155" roughness={0.45} metalness={0.35} />
        </mesh>
        {/* Brushed aluminum window sill ledge */}
        <mesh position={[-0.08, -1.22, 0]}>
          <boxGeometry args={[0.18, 0.05, 4.54]} />
          <meshStandardMaterial color="#94A3B8" roughness={0.35} metalness={0.6} />
        </mesh>
      </group>

      {/* Upper Wall Linear Studio LED Cove Bars */}
      <group position={[0, 6.95, -7.56]}>
        <mesh>
          <boxGeometry args={[9.2, 0.07, 0.12]} />
          <meshStandardMaterial color="#334155" roughness={0.45} metalness={0.4} />
        </mesh>
        <mesh position={[0, -0.02, 0.04]}>
          <boxGeometry args={[8.9, 0.03, 0.05]} />
          <meshStandardMaterial color="#F8FAFC" emissive="#F8FAFC" emissiveIntensity={0.8} />
        </mesh>
      </group>
      {([-7.56, 7.56] as const).map((lx) => (
        <group key={lx} position={[lx, 6.95, 0]}>
          <mesh>
            <boxGeometry args={[0.12, 0.07, 8.6]} />
            <meshStandardMaterial color="#334155" roughness={0.45} metalness={0.4} />
          </mesh>
          <mesh position={[lx < 0 ? 0.04 : -0.04, -0.02, 0]}>
            <boxGeometry args={[0.05, 0.03, 8.3]} />
            <meshStandardMaterial color="#F8FAFC" emissive="#F8FAFC" emissiveIntensity={0.8} />
          </mesh>
        </group>
      ))}

      {/* Off-white Ceiling + Overhead Studio Light Panels */}
      <mesh position={[0, 7.4, 0]}>
        <boxGeometry args={[15.6, 0.12, 15.6]} />
        <meshStandardMaterial color="#F7F8F5" roughness={0.95} />
      </mesh>
      {([-2.2, 2.2] as const).map((lz) => (
        <mesh key={lz} position={[0, 7.32, lz]}>
          <boxGeometry args={[5.0, 0.04, 0.6]} />
          <meshStandardMaterial
            color="#FFFFFF"
            emissive="#FFFFFF"
            emissiveIntensity={0.75}
            roughness={0.2}
          />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Crafted low-poly STEM lab props tucked neatly along outer room walls (floor y = -1.050):
 * - Canvas-textured robotics engineering whiteboard (back wall)
 * - Maker workbench w/ laptop, battery dock & angled trays + perforated pegboard + drafting stool (back-left)
 * - Tidy FTC pit rack w/ game balls & stacked scoring blocks (back-right)
 */
function LabRoomProps() {
  const whiteboardTex = useWhiteboardTexture();
  const pegboardTex = usePegboardTexture();
  const labPlaqueTex = useLabPlaqueTexture();

  const ftsBalls: readonly {
    readonly x: number;
    readonly y: number;
    readonly z: number;
    readonly color: string;
    readonly rotY: number;
  }[] = [
    { x: -0.52, y: 0.415, z: -0.04, color: '#E0621B', rotY: 0.3 },
    { x: -0.17, y: 0.415, z: 0.02, color: '#7C54C7', rotY: 1.1 },
    { x: 0.18, y: 0.415, z: -0.03, color: '#E0621B', rotY: -0.6 },
    { x: 0.53, y: 0.415, z: 0.03, color: '#7C54C7', rotY: 0.8 },
  ];

  return (
    <group>
      {/* 1. Canvas-Textured Robotics Engineering Whiteboard (Back Wall) */}
      <group position={[1.9, 1.65, -7.6]}>
        {/* Outer brushed aluminum frame */}
        <mesh castShadow>
          <boxGeometry args={[3.4, 1.75, 0.045]} />
          <meshStandardMaterial color="#94A3B8" roughness={0.35} metalness={0.65} />
        </mesh>
        {/* Crisp vector-canvas whiteboard face */}
        <mesh position={[0, 0, 0.024]}>
          <planeGeometry args={[3.26, 1.61]} />
          <meshStandardMaterial
            map={whiteboardTex ?? undefined}
            color="#FFFFFF"
            roughness={0.42}
            metalness={0.02}
          />
        </mesh>
        {/* Bottom marker tray */}
        <mesh position={[0, -0.88, 0.065]} castShadow>
          <boxGeometry args={[3.1, 0.03, 0.11]} />
          <meshStandardMaterial color="#64748B" roughness={0.38} metalness={0.55} />
        </mesh>
        {/* 3 Dry-erase markers + felt eraser */}
        {[
          { x: -0.95, color: '#0F766E' },
          { x: -0.76, color: '#EA580C' },
          { x: -0.57, color: '#1E293B' },
        ].map((marker) => (
          <mesh
            key={marker.x}
            position={[marker.x, -0.848, 0.075]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.014, 0.014, 0.13, 10]} />
            <meshStandardMaterial color={marker.color} roughness={0.4} />
          </mesh>
        ))}
        <mesh position={[-0.25, -0.845, 0.075]}>
          <boxGeometry args={[0.16, 0.04, 0.055]} />
          <meshStandardMaterial color="#334155" roughness={0.85} />
        </mesh>
      </group>

      {/* 2. Upgraded Maker Workbench (Back-Left Wall, grounded at y = -1.050) */}
      <group position={[-4.55, -1.05, -6.88]}>
        {/* Thick warm birch-wood slab top */}
        <RoundedBox
          args={[2.55, 0.095, 0.96]}
          radius={0.022}
          smoothness={3}
          position={[0, 0.94, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color="#DDBB8E" roughness={0.62} />
        </RoundedBox>
        {/* 4 dark-steel legs + rubber leveling pads touching local y = 0.000 */}
        {([-1.14, 1.14] as const).map((lx) =>
          ([-0.37, 0.37] as const).map((lz) => (
            <group key={`wb-leg-${lx}-${lz}`}>
              <mesh position={[lx, 0.46, lz]} castShadow>
                <boxGeometry args={[0.075, 0.88, 0.075]} />
                <meshStandardMaterial color="#2D3A46" roughness={0.46} metalness={0.42} />
              </mesh>
              <mesh position={[lx, 0.015, lz]}>
                <cylinderGeometry args={[0.05, 0.055, 0.03, 12]} />
                <meshStandardMaterial color="#1E293B" roughness={0.9} />
              </mesh>
            </group>
          ))
        )}
        {/* Lower steel storage shelf + hardware tote */}
        <mesh position={[0, 0.24, 0]} receiveShadow>
          <boxGeometry args={[2.32, 0.035, 0.78]} />
          <meshStandardMaterial color="#475569" roughness={0.5} metalness={0.35} />
        </mesh>
        <RoundedBox args={[0.58, 0.24, 0.44]} radius={0.02} smoothness={3} position={[0.62, 0.375, 0]} castShadow>
          <meshStandardMaterial color="#334155" roughness={0.55} />
        </RoundedBox>
        <mesh position={[0.62, 0.502, 0]}>
          <boxGeometry args={[0.6, 0.02, 0.46]} />
          <meshStandardMaterial color="#0F766E" roughness={0.45} />
        </mesh>

        {/* (a) Sleek Open Lab Laptop with Glowing Dark-Teal Screen */}
        <group position={[-0.78, 0.992, 0.08]} rotation={[0, 0.24, 0]}>
          {/* Brushed aluminum base */}
          <RoundedBox args={[0.46, 0.02, 0.32]} radius={0.006} smoothness={2} castShadow>
            <meshStandardMaterial color="#CBD5E1" roughness={0.28} metalness={0.76} />
          </RoundedBox>
          {/* Dark keyboard deck */}
          <mesh position={[0, 0.011, 0.02]}>
            <boxGeometry args={[0.38, 0.004, 0.16]} />
            <meshStandardMaterial color="#1E293B" roughness={0.7} />
          </mesh>
          {/* Tilted display lid */}
          <group position={[0, 0.145, -0.14]} rotation={[-0.28, 0, 0]}>
            <RoundedBox args={[0.46, 0.28, 0.014]} radius={0.006} smoothness={2} castShadow>
              <meshStandardMaterial color="#94A3B8" roughness={0.3} metalness={0.72} />
            </RoundedBox>
            <mesh position={[0, 0, 0.008]}>
              <planeGeometry args={[0.42, 0.24]} />
              <meshStandardMaterial
                color="#0B3B3A"
                emissive="#0F766E"
                emissiveIntensity={0.45}
                roughness={0.25}
              />
            </mesh>
            {/* Subtle glowing code/telemetry line accents */}
            <mesh position={[-0.08, 0.05, 0.0095]}>
              <planeGeometry args={[0.18, 0.016]} />
              <meshBasicMaterial color="#5EEAD4" />
            </mesh>
            <mesh position={[-0.04, 0.015, 0.0095]}>
              <planeGeometry args={[0.26, 0.012]} />
              <meshBasicMaterial color="#99F6E4" />
            </mesh>
            <mesh position={[-0.1, -0.02, 0.0095]}>
              <planeGeometry args={[0.14, 0.012]} />
              <meshBasicMaterial color="#FBBF24" />
            </mesh>
          </group>
        </group>

        {/* (b) Dual-Bay Battery Charging Dock with Green LED Dots */}
        <group position={[-0.12, 0.988, -0.12]}>
          <RoundedBox args={[0.38, 0.075, 0.24]} radius={0.012} smoothness={2} position={[0, 0.037, 0]} castShadow>
            <meshStandardMaterial color="#1E293B" roughness={0.55} metalness={0.25} />
          </RoundedBox>
          {([-0.085, 0.085] as const).map((bx) => (
            <RoundedBox key={bx} args={[0.12, 0.085, 0.15]} radius={0.01} smoothness={2} position={[bx, 0.085, 0]} castShadow>
              <meshStandardMaterial color="#334155" roughness={0.42} />
            </RoundedBox>
          ))}
          {([-0.085, 0, 0.085] as const).map((lx) => (
            <mesh key={lx} position={[lx, 0.052, 0.122]}>
              <sphereGeometry args={[0.011, 8, 8]} />
              <meshStandardMaterial color="#22C55E" emissive="#22C55E" emissiveIntensity={1.2} />
            </mesh>
          ))}
        </group>

        {/* (c) 3 Tidy Angled Color-Coded Parts Trays */}
        {[
          { x: 0.38, color: '#3B6EA8' },
          { x: 0.68, color: '#C86D3B' },
          { x: 0.98, color: '#1F7A72' },
        ].map((tray) => (
          <group key={tray.x} position={[tray.x, 1.04, 0.04]}>
            <RoundedBox args={[0.24, 0.11, 0.36]} radius={0.015} smoothness={2} castShadow>
              <meshStandardMaterial color={tray.color} roughness={0.48} />
            </RoundedBox>
            {/* Inner dark parts cavity */}
            <mesh position={[0, 0.045, 0.01]}>
              <boxGeometry args={[0.2, 0.03, 0.3]} />
              <meshStandardMaterial color="#1E293B" roughness={0.75} />
            </mesh>
            {/* Front label strip */}
            <mesh position={[0, 0.005, 0.182]}>
              <boxGeometry args={[0.14, 0.042, 0.008]} />
              <meshStandardMaterial color="#F1F5F9" roughness={0.5} />
            </mesh>
          </group>
        ))}
      </group>

      {/* 3. Realistic Drafting Lab Stool (5-star caster base grounded at y = -1.050) */}
      <group position={[-2.65, -1.05, -5.85]}>
        {/* Cushioned circular muted-teal seat */}
        <mesh position={[0, 0.66, 0]} castShadow>
          <cylinderGeometry args={[0.23, 0.24, 0.075, 28]} />
          <meshStandardMaterial color="#157A72" roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.618, 0]}>
          <cylinderGeometry args={[0.22, 0.22, 0.018, 28]} />
          <meshStandardMaterial color="#1E293B" roughness={0.6} />
        </mesh>
        {/* Central gas-lift cylinder + brushed chrome upper piston */}
        <mesh position={[0, 0.45, 0]} castShadow>
          <cylinderGeometry args={[0.028, 0.028, 0.34, 14]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.25} metalness={0.82} />
        </mesh>
        <mesh position={[0, 0.22, 0]} castShadow>
          <cylinderGeometry args={[0.038, 0.044, 0.26, 14]} />
          <meshStandardMaterial color="#1E293B" roughness={0.5} metalness={0.35} />
        </mesh>
        {/* Chrome footring + spokes */}
        <mesh position={[0, 0.28, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.175, 0.013, 10, 28]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.24} metalness={0.84} />
        </mesh>
        {/* 5-star base arms + casters touching local y = 0.000 */}
        {[0, 1, 2, 3, 4].map((idx) => {
          const ang = (idx * Math.PI * 2) / 5;
          return (
            <group key={idx} rotation={[0, ang, 0]}>
              <mesh position={[0.135, 0.085, 0]} rotation={[0, 0, -0.18]} castShadow>
                <boxGeometry args={[0.27, 0.032, 0.036]} />
                <meshStandardMaterial color="#334155" roughness={0.45} metalness={0.45} />
              </mesh>
              <mesh position={[0.255, 0.028, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                <cylinderGeometry args={[0.028, 0.028, 0.026, 12]} />
                <meshStandardMaterial color="#1E293B" roughness={0.85} />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* 4. Perforated Tool Pegboard above Maker Workbench */}
      <group position={[-4.55, 1.08, -7.6]}>
        <mesh castShadow>
          <boxGeometry args={[2.32, 1.24, 0.032]} />
          <meshStandardMaterial color="#0F766E" roughness={0.45} />
        </mesh>
        <mesh position={[0, 0, 0.018]}>
          <boxGeometry args={[2.18, 1.1, 0.018]} />
          <meshStandardMaterial
            map={pegboardTex ?? undefined}
            color="#FFFFFF"
            roughness={0.7}
            metalness={0.12}
          />
        </mesh>
        {/* Hanging Open-End Wrench */}
        <group position={[-0.74, 0.06, 0.038]}>
          <mesh>
            <boxGeometry args={[0.045, 0.36, 0.016]} />
            <meshStandardMaterial color="#CBD5E1" roughness={0.28} metalness={0.82} />
          </mesh>
          <mesh position={[0, 0.19, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.052, 0.052, 0.016, 12]} />
            <meshStandardMaterial color="#CBD5E1" roughness={0.28} metalness={0.82} />
          </mesh>
          <mesh position={[0, -0.19, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.046, 0.046, 0.016, 12]} />
            <meshStandardMaterial color="#CBD5E1" roughness={0.28} metalness={0.82} />
          </mesh>
        </group>
        {/* T-Handle Hex Key */}
        <group position={[-0.44, 0.08, 0.038]}>
          <mesh position={[0, 0.16, 0]}>
            <boxGeometry args={[0.18, 0.038, 0.022]} />
            <meshStandardMaterial color="#EA580C" roughness={0.4} />
          </mesh>
          <mesh position={[0, -0.02, 0]}>
            <cylinderGeometry args={[0.012, 0.012, 0.34, 8]} />
            <meshStandardMaterial color="#94A3B8" roughness={0.3} metalness={0.8} />
          </mesh>
        </group>
        {/* 2 Mounted Spare Robot Gear Rings */}
        {[
          { x: 0.14, y: 0.14, r: 0.155, color: '#FBBF24' },
          { x: 0.56, y: 0.14, r: 0.13, color: '#CBD5E1' },
        ].map((gear) => (
          <group key={gear.x} position={[gear.x, gear.y, 0.04]}>
            <mesh>
              <torusGeometry args={[gear.r, 0.028, 10, 20]} />
              <meshStandardMaterial color={gear.color} roughness={0.32} metalness={0.68} />
            </mesh>
            <mesh>
              <boxGeometry args={[gear.r * 1.9, 0.024, 0.022]} />
              <meshStandardMaterial color="#475569" roughness={0.45} metalness={0.4} />
            </mesh>
            <mesh>
              <boxGeometry args={[0.024, gear.r * 1.9, 0.022]} />
              <meshStandardMaterial color="#475569" roughness={0.45} metalness={0.4} />
            </mesh>
          </group>
        ))}
        {/* Slim mounted stainless extrusion bar */}
        <mesh position={[0.35, -0.26, 0.038]}>
          <boxGeometry args={[0.88, 0.055, 0.03]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.32} metalness={0.76} />
        </mesh>
      </group>

      {/* 5. Authentic FTC Pit Corner Rack & Game Elements (Back-Right Wall, y = -1.050) */}
      <group position={[4.55, -1.05, -6.55]}>
        {/* Dark-slate rubber pit mat underneath rack & sample zone */}
        <mesh position={[0.36, 0.01, 0.05]} receiveShadow>
          <boxGeometry args={[2.75, 0.02, 1.15]} />
          <meshStandardMaterial color="#334155" roughness={0.92} />
        </mesh>

        {/* Low Open Aluminum-Extrusion Pit Storage Rack */}
        <group position={[-0.1, 0, -0.08]}>
          {/* 4 vertical corner extrusions */}
          {([-0.84, 0.84] as const).map((rx) =>
            ([-0.28, 0.28] as const).map((rz) => (
              <mesh key={`rack-post-${rx}-${rz}`} position={[rx, 0.29, rz]} castShadow>
                <boxGeometry args={[0.045, 0.58, 0.045]} />
                <meshStandardMaterial color="#94A3B8" roughness={0.32} metalness={0.74} />
              </mesh>
            ))
          )}
          {/* Storage deck + front retaining bar */}
          <mesh position={[0, 0.24, 0]} receiveShadow castShadow>
            <boxGeometry args={[1.7, 0.035, 0.58]} />
            <meshStandardMaterial color="#334155" roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.42, 0.28]} castShadow>
            <boxGeometry args={[1.7, 0.032, 0.032]} />
            <meshStandardMaterial color="#0F766E" roughness={0.42} />
          </mesh>
          {/* Side top rails */}
          {([-0.84, 0.84] as const).map((rx) => (
            <mesh key={`rack-rail-${rx}`} position={[rx, 0.56, 0]}>
              <boxGeometry args={[0.038, 0.035, 0.58]} />
              <meshStandardMaterial color="#94A3B8" roughness={0.32} metalness={0.74} />
            </mesh>
          ))}

          {/* 4 Iconic FTC Game Balls inside rack */}
          {ftsBalls.map((ball, idx) => (
            <group
              key={idx}
              position={[ball.x, ball.y, ball.z]}
              rotation={[0.25, ball.rotY, 0.15]}
            >
              <mesh castShadow>
                <sphereGeometry args={[0.155, 22, 18]} />
                <meshStandardMaterial color={ball.color} roughness={0.48} />
              </mesh>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.154, 0.009, 8, 28]} />
                <meshStandardMaterial color="#1E293B" roughness={0.7} />
              </mesh>
            </group>
          ))}
        </group>

        {/* 1 Game Ball + 3 Neatly Stacked Sample Blocks on Pit Mat beside Rack */}
        <group position={[1.18, 0.175, 0.24]} rotation={[0.15, 0.5, 0.2]}>
          <mesh castShadow>
            <sphereGeometry args={[0.155, 22, 18]} />
            <meshStandardMaterial color="#E0621B" roughness={0.48} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.154, 0.009, 8, 28]} />
            <meshStandardMaterial color="#1E293B" roughness={0.7} />
          </mesh>
        </group>

        {/* 3 Neatly Stacked Scoring Sample Blocks */}
        <group position={[1.18, 0.02, -0.22]}>
          <RoundedBox args={[0.28, 0.22, 0.28]} radius={0.024} smoothness={3} position={[0, 0.11, 0]} castShadow>
            <meshStandardMaterial color="#D99B26" roughness={0.44} />
          </RoundedBox>
          <RoundedBox
            args={[0.28, 0.22, 0.28]}
            radius={0.024}
            smoothness={3}
            position={[0.31, 0.11, 0.04]}
            rotation={[0, 0.18, 0]}
            castShadow
          >
            <meshStandardMaterial color="#15807A" roughness={0.44} />
          </RoundedBox>
          <RoundedBox
            args={[0.28, 0.22, 0.28]}
            radius={0.024}
            smoothness={3}
            position={[0.15, 0.33, 0.02]}
            rotation={[0, -0.12, 0]}
            castShadow
          >
            <meshStandardMaterial color="#D99B26" roughness={0.44} />
          </RoundedBox>
        </group>
      </group>

      {/* 6. Front Wall (+Z): Sleek Lab Double Entrance Door (facing -Z into room) */}
      <group position={[-1.4, -1.05, 7.6]} rotation={[0, Math.PI, 0]}>
        {/* Outer dark-slate metal perimeter frame */}
        <mesh position={[0, 2.72, 0]} castShadow>
          <boxGeometry args={[2.36, 0.08, 0.1]} />
          <meshStandardMaterial color="#2D3A46" roughness={0.46} metalness={0.42} />
        </mesh>
        {([-1.14, 1.14] as const).map((fx) => (
          <mesh key={`door-frame-${fx}`} position={[fx, 1.38, 0]} castShadow>
            <boxGeometry args={[0.08, 2.76, 0.1]} />
            <meshStandardMaterial color="#2D3A46" roughness={0.46} metalness={0.42} />
          </mesh>
        ))}

        {/* Twin matte slate-teal door leaves */}
        {([-0.55, 0.55] as const).map((dx) => (
          <group key={`door-leaf-${dx}`} position={[dx, 1.34, 0]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[1.07, 2.68, 0.06]} />
              <meshStandardMaterial color="#4E6A6C" roughness={0.78} metalness={0.05} />
            </mesh>
            {/* Dark inset bezel + tall frosted glass window */}
            <mesh position={[0, 0.24, 0.032]}>
              <boxGeometry args={[0.42, 1.48, 0.012]} />
              <meshStandardMaterial color="#2D3A46" roughness={0.5} metalness={0.35} />
            </mesh>
            <mesh position={[0, 0.24, 0.039]}>
              <boxGeometry args={[0.35, 1.41, 0.008]} />
              <meshStandardMaterial
                color="#DCE9EE"
                emissive="#DCE9EE"
                emissiveIntensity={0.18}
                roughness={0.28}
              />
            </mesh>
            {/* Brushed steel horizontal push bar */}
            <mesh position={[0, -0.18, 0.055]} castShadow>
              <boxGeometry args={[0.78, 0.045, 0.042]} />
              <meshStandardMaterial color="#CBD5E1" roughness={0.28} metalness={0.78} />
            </mesh>
            {([-0.34, 0.34] as const).map((px) => (
              <mesh key={px} position={[px, -0.18, 0.036]}>
                <boxGeometry args={[0.045, 0.065, 0.02]} />
                <meshStandardMaterial color="#94A3B8" roughness={0.3} metalness={0.74} />
              </mesh>
            ))}
          </group>
        ))}

        {/* Minimalist LAB transom plaque above frame */}
        <mesh position={[0, 2.94, 0.012]}>
          <boxGeometry args={[0.56, 0.21, 0.022]} />
          <meshStandardMaterial color="#94A3B8" roughness={0.3} metalness={0.72} />
        </mesh>
        <mesh position={[0, 2.94, 0.025]}>
          <planeGeometry args={[0.51, 0.175]} />
          <meshStandardMaterial map={labPlaqueTex ?? undefined} color="#FFFFFF" roughness={0.45} />
        </mesh>
      </group>

      {/* 7. Front-Right Corner (+Z): Compact Rolling Workshop Drawer Chest */}
      <group position={[4.6, -1.05, 6.95]} rotation={[0, Math.PI, 0]}>
        {/* 4 Swivel Casters touching local y = 0.000 */}
        {([-0.42, 0.42] as const).map((cx) =>
          ([-0.22, 0.22] as const).map((cz) => (
            <mesh
              key={`chest-caster-${cx}-${cz}`}
              position={[cx, 0.045, cz]}
              rotation={[0, 0, Math.PI / 2]}
              castShadow
            >
              <cylinderGeometry args={[0.045, 0.045, 0.036, 12]} />
              <meshStandardMaterial color="#1E293B" roughness={0.86} />
            </mesh>
          ))
        )}
        {/* Matte slate steel cabinet body */}
        <RoundedBox args={[1.04, 0.78, 0.58]} radius={0.02} smoothness={2} position={[0, 0.48, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#334155" roughness={0.55} metalness={0.32} />
        </RoundedBox>
        {/* Recessed teal rubber top mat */}
        <mesh position={[0, 0.88, 0]}>
          <boxGeometry args={[0.96, 0.022, 0.52]} />
          <meshStandardMaterial color="#0F766E" roughness={0.78} />
        </mesh>
        {/* 4 Drawers + thin brushed metallic pulls */}
        {[0.21, 0.38, 0.55, 0.72].map((dy) => (
          <group key={dy} position={[0, dy, 0.295]}>
            <mesh>
              <boxGeometry args={[0.92, 0.135, 0.016]} />
              <meshStandardMaterial color="#475569" roughness={0.52} metalness={0.28} />
            </mesh>
            <mesh position={[0, 0.02, 0.016]}>
              <boxGeometry args={[0.54, 0.018, 0.014]} />
              <meshStandardMaterial color="#CBD5E1" roughness={0.28} metalness={0.78} />
            </mesh>
          </group>
        ))}
        {/* Side push handle */}
        <mesh position={[0.57, 0.76, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.018, 0.018, 0.44, 10]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.28} metalness={0.78} />
        </mesh>
      </group>

      {/* 8. Left Wall (-X): Slim 3-Tier Open Steel Lab Storage Rack */}
      <group position={[-7.22, -1.05, 0.3]} rotation={[0, Math.PI / 2, 0]}>
        {/* 4 Upright slotted steel posts grounded at local y = 0.000 */}
        {([-1.0, 1.0] as const).map((rx) =>
          ([-0.28, 0.28] as const).map((rz) => (
            <mesh key={`shelf-post-${rx}-${rz}`} position={[rx, 0.99, rz]} castShadow>
              <boxGeometry args={[0.048, 1.98, 0.048]} />
              <meshStandardMaterial color="#2D3A46" roughness={0.48} metalness={0.38} />
            </mesh>
          ))
        )}
        {/* 3 Steel shelf decks */}
        {[0.24, 0.94, 1.64].map((sy) => (
          <mesh key={sy} position={[0, sy, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.06, 0.04, 0.6]} />
            <meshStandardMaterial color="#475569" roughness={0.55} metalness={0.3} />
          </mesh>
        ))}

        {/* Bottom shelf: 2 low-contrast matte slate storage bins */}
        {[
          { x: -0.52, color: '#475569' },
          { x: 0.48, color: '#52606D' },
        ].map((bin) => (
          <RoundedBox
            key={`bot-bin-${bin.x}`}
            args={[0.72, 0.34, 0.46]}
            radius={0.02}
            smoothness={2}
            position={[bin.x, 0.43, 0]}
            castShadow
          >
            <meshStandardMaterial color={bin.color} roughness={0.72} />
          </RoundedBox>
        ))}

        {/* Middle shelf: soft sage-teal bin + warm sand bin + coiled copper wire spool */}
        <RoundedBox args={[0.56, 0.28, 0.44]} radius={0.02} smoothness={2} position={[-0.64, 1.1, 0]} castShadow>
          <meshStandardMaterial color="#4E7A76" roughness={0.68} />
        </RoundedBox>
        <RoundedBox args={[0.52, 0.28, 0.44]} radius={0.02} smoothness={2} position={[0.02, 1.1, 0]} castShadow>
          <meshStandardMaterial color="#C8BCAA" roughness={0.7} />
        </RoundedBox>
        {/* Coiled wire spool */}
        <group position={[0.66, 1.12, 0]}>
          {([-0.1, 0.1] as const).map((fy) => (
            <mesh key={fy} position={[0, fy, 0]} castShadow>
              <cylinderGeometry args={[0.17, 0.17, 0.02, 20]} />
              <meshStandardMaterial color="#2D3A46" roughness={0.6} />
            </mesh>
          ))}
          <mesh castShadow>
            <cylinderGeometry args={[0.13, 0.13, 0.18, 20]} />
            <meshStandardMaterial color="#B45309" roughness={0.45} metalness={0.28} />
          </mesh>
        </group>

        {/* Top shelf: compact matte utility tote + aluminum stock rail */}
        <RoundedBox args={[0.62, 0.22, 0.42]} radius={0.02} smoothness={2} position={[-0.55, 1.77, 0]} castShadow>
          <meshStandardMaterial color="#C8BCAA" roughness={0.72} />
        </RoundedBox>
        <mesh position={[0.38, 1.7, 0]} castShadow>
          <boxGeometry args={[0.96, 0.06, 0.14]} />
          <meshStandardMaterial color="#94A3B8" roughness={0.3} metalness={0.75} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Full procedural Robotics Lab Diorama rendered exclusively inside the main
 * `CadViewport` scene (never inside `PartPreview3D`).
 */
export function LabEnvironment() {
  return (
    <group>
      <LabRoomShell />
      <LabRoomProps />
      <FtcTestFieldTable />
    </group>
  );
}
