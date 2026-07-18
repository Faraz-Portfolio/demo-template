import { Inspector } from "@/Inspector";
import { UI } from "@/UI";
import { OrbitControls, PerspectiveCamera } from "@react-three/drei";
import { Canvas, extend, useFrame, useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo } from "react";
import * as THREE from "three/webgpu";
import { DefarredRenderer } from "./Deferred";

extend(THREE as any);

function Renderer() {
  const gl = useThree((state) => state.gl) as any as THREE.WebGPURenderer;
  const scene = useThree((state) => state.scene);
  const camera = useThree((state) => state.camera);

  const deferredRenderer = useMemo(
    () => new DefarredRenderer(gl, scene, camera),
    [gl, scene, camera],
  );

  useLayoutEffect(() => () => deferredRenderer.dispose(), [deferredRenderer]);

  useFrame(({ scene, camera }) => {
    deferredRenderer.render();
  }, 1);

  return null;
}

function CornellBox() {
  const mm = 0.01;
  const boxWidth = 556 * mm;
  const boxHeight = 549 * mm;
  const boxDepth = 559 * mm;

  const shortBlockSize: [number, number, number] = [1.65, 1.65, 1.67];
  const tallBlockSize: [number, number, number] = [1.67, 3.3, 1.65];

  return (
    <group>
      <color attach="background" args={["#0a0a0a"]} />

      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[boxWidth, boxDepth]} />
        <meshStandardMaterial color="#d2d2d2" roughness={0.92} />
      </mesh>

      <mesh
        receiveShadow
        position={[0, boxHeight, 0]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <planeGeometry args={[boxWidth, boxDepth]} />
        <meshStandardMaterial color="#cccccc" roughness={0.92} />
      </mesh>

      <mesh receiveShadow position={[0, boxHeight / 2, -boxDepth / 2]}>
        <planeGeometry args={[boxWidth, boxHeight]} />
        <meshStandardMaterial color="#dfdfdf" roughness={0.9} />
      </mesh>

      <mesh
        receiveShadow
        position={[-boxWidth / 2, boxHeight / 2, 0]}
        rotation={[0, Math.PI / 2, 0]}
      >
        <planeGeometry args={[boxDepth, boxHeight]} />
        <meshStandardMaterial color="#c54b4b" roughness={0.92} />
      </mesh>

      <mesh
        receiveShadow
        position={[boxWidth / 2, boxHeight / 2, 0]}
        rotation={[0, -Math.PI / 2, 0]}
      >
        <planeGeometry args={[boxDepth, boxHeight]} />
        <meshStandardMaterial color="#5ca66a" roughness={0.92} />
      </mesh>

      <mesh position={[0, boxHeight - 0.01, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.3, 1.05]} />
        <meshStandardMaterial
          color="#fff4dd"
          emissive="#fff4dd"
          emissiveIntensity={7}
          toneMapped={false}
        />
      </mesh>

      <pointLight
        castShadow
        position={[0, boxHeight - 0.12, 0]}
        intensity={95}
        distance={0}
        decay={2}
      />

      <mesh
        castShadow
        receiveShadow
        position={[-0.93, shortBlockSize[1] / 2, -1.11]}
        rotation={[0, -0.29, 0]}
      >
        <boxGeometry args={shortBlockSize} />
        <meshStandardMaterial color="#dadada" roughness={0.93} />
      </mesh>

      <mesh
        castShadow
        receiveShadow
        position={[0.91, tallBlockSize[1] / 2, 0.72]}
        rotation={[0, -1.28, 0]}
      >
        <boxGeometry args={tallBlockSize} />
        <meshStandardMaterial color="#e0e0e0" roughness={0.9} />
      </mesh>
    </group>
  );
}

export default function App() {
  return (
    <>
      <UI />
      <Canvas
        shadows
        gl={async (props) => {
          const renderer = new THREE.WebGPURenderer(props as any);
          await renderer.init();
          return renderer;
        }}
      >
        <OrbitControls makeDefault target={[0, 2.4, 0]} />
        <PerspectiveCamera position={[0, 2.75, 7.6]} makeDefault fov={36} />

        <CornellBox />

        <Inspector />
        <Renderer />
      </Canvas>
    </>
  );
}
