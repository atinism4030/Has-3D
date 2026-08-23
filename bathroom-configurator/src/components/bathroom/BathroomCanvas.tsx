'use client';

import { Suspense, useEffect } from 'react';
import * as THREE from 'three';
import { Canvas, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Html, OrbitControls } from '@react-three/drei';
import BathroomGLB from './BathroomGLB';

export type RenderQuality = 'balanced' | 'high' | 'ultra';

type BathroomCanvasProps = {
  splitWall: boolean;
  mainWallMaterialId: string;
  showerWallMaterialId: string;
  mainFloorMaterialId: string;
  showerFloorMaterialId: string;
  quality: RenderQuality;
  resetSignal: number;
};

const CAMERA_POSITION = new THREE.Vector3(4, 3.05, -4.4);
const CAMERA_TARGET = new THREE.Vector3(0, 1.05, -0.05);

function CameraRig({ resetSignal }: { resetSignal: number }) {
  const { camera } = useThree();
  useEffect(() => {
    camera.position.copy(CAMERA_POSITION);
    camera.lookAt(CAMERA_TARGET);
    camera.updateProjectionMatrix();
  }, [camera, resetSignal]);
  return <OrbitControls makeDefault target={CAMERA_TARGET} enableDamping dampingFactor={0.065} minDistance={2.35} maxDistance={7.5} minPolarAngle={0.3} maxPolarAngle={Math.PI / 2.06} />;
}

function Loader() {
  return <Html center><div className="model-loader"><span /><strong>Preparing your space</strong><small>Loading architectural model</small></div></Html>;
}

export default function BathroomCanvas(props: BathroomCanvasProps) {
  const settings = {
    balanced: { dpr: [1, 1.35] as [number, number], shadow: 1024, contact: 512 },
    high: { dpr: [1, 2] as [number, number], shadow: 2048, contact: 1024 },
    ultra: { dpr: [1.5, 2.5] as [number, number], shadow: 4096, contact: 2048 },
  }[props.quality];

  return (
    <Canvas
      shadows
      dpr={settings.dpr}
      camera={{ position: CAMERA_POSITION.toArray(), fov: 39, near: 0.08, far: 60 }}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: true, toneMapping: THREE.ACESFilmicToneMapping, outputColorSpace: THREE.SRGBColorSpace }}
      onCreated={({ gl }) => { gl.toneMappingExposure = 0.92; gl.shadowMap.type = THREE.PCFSoftShadowMap; }}
    >
      <color attach="background" args={['#e8e7e3']} />
      <fog attach="fog" args={['#e8e7e3', 8, 18]} />
      <hemisphereLight args={['#fffaf0', '#8d9297', 0.62]} />
      <ambientLight intensity={0.18} />
      <directionalLight position={[3.8, 6.5, -2.6]} intensity={2.1} color="#fff8ec" castShadow shadow-mapSize-width={settings.shadow} shadow-mapSize-height={settings.shadow} shadow-camera-near={0.1} shadow-camera-far={14} shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-4} shadow-bias={-0.00012} />
      <directionalLight position={[-3, 3.5, 4]} intensity={0.65} color="#dce8ff" />
      <rectAreaLight position={[0, 2.52, 0]} rotation={[-Math.PI / 2, 0, 0]} width={2.1} height={1.8} intensity={5.5} color="#fff7e7" />
      <Environment preset="apartment" environmentIntensity={0.58} />

      <Suspense fallback={<Loader />}>
        <BathroomGLB splitWall={props.splitWall} mainWallMaterialId={props.mainWallMaterialId} showerWallMaterialId={props.showerWallMaterialId} mainFloorMaterialId={props.mainFloorMaterialId} showerFloorMaterialId={props.showerFloorMaterialId} />
      </Suspense>

      <ContactShadows position={[0, -0.012, 0]} opacity={0.36} scale={5.5} blur={2.4} far={4.5} resolution={settings.contact} color="#34383a" />
      <CameraRig resetSignal={props.resetSignal} />
    </Canvas>
  );
}
