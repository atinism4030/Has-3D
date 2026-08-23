'use client';

import { useMemo } from 'react';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';

type TiledSurfaceProps = {
  position: [number, number, number];

  size: [number, number, number];

  // Madhesia reale e siperfaqes ne metra
  surfaceWidth: number;
  surfaceHeight: number;

  // Madhesia reale e nje pllake ne metra
  tileWidth: number;
  tileHeight: number;

  // Fotoja e pllakes
  texturePath: string;
};

export default function TiledSurface({
  position,
  size,
  surfaceWidth,
  surfaceHeight,
  tileWidth,
  tileHeight,
  texturePath,
}: TiledSurfaceProps) {
  const originalTexture = useTexture(texturePath);

  const texture = useMemo(() => {
    // Krijojme kopje qe çdo mur te kete repeat-in e vet
    const clonedTexture = originalTexture.clone();

    // Lejojme teksturen te perseritet
    clonedTexture.wrapS = THREE.RepeatWrapping;
    clonedTexture.wrapT = THREE.RepeatWrapping;

    // Sa pllaka hyjne horizontalisht
    const repeatX = surfaceWidth / tileWidth;

    // Sa pllaka hyjne vertikalisht
    const repeatY = surfaceHeight / tileHeight;

    clonedTexture.repeat.set(repeatX, repeatY);

    clonedTexture.needsUpdate = true;

    return clonedTexture;
  }, [
    originalTexture,
    surfaceWidth,
    surfaceHeight,
    tileWidth,
    tileHeight,
  ]);

  return (
    <mesh
      position={position}
      castShadow
      receiveShadow
    >
      <boxGeometry args={size} />

      <meshStandardMaterial
        map={texture}
        roughness={0.65}
        metalness={0}
      />
    </mesh>
  );
}