import TiledSurface from './TiledSurface';

import { wallMaterials } from '@/lib/materials';

type BathroomModelProps = {
  splitWall: boolean;

  mainWallMaterialId: string;

  showerWallMaterialId: string;
};

export default function BathroomModel({
  splitWall,
  mainWallMaterialId,
  showerWallMaterialId,
}: BathroomModelProps) {
  const wallHeight = 2.6;

  const wallThickness = 0.1;

  /*
    Gjejme materialin kryesor
    qe ka zgjedhur perdoruesi
  */

  const mainWallMaterial =
    wallMaterials.find(
      (material) =>
        material.id === mainWallMaterialId
    ) ?? wallMaterials[0];

  /*
    Gjejme materialin e tushit
  */

  const showerWallMaterial =
    wallMaterials.find(
      (material) =>
        material.id === showerWallMaterialId
    ) ?? wallMaterials[0];

  return (
    <group>
      {/* ======================================= */}
      {/* PODI KRYESOR */}
      {/* ======================================= */}

      <mesh
        position={[0, -0.04, 0]}
        receiveShadow
      >
        <boxGeometry args={[2.4, 0.08, 2.2]} />

        <meshStandardMaterial
          color="#d1d1d1"
          roughness={0.8}
        />
      </mesh>

      {/* ======================================= */}
      {/* MURI MAJTAS */}
      {/* ======================================= */}

      <TiledSurface
        position={[
          -1.2,
          wallHeight / 2,
          0,
        ]}
        size={[
          wallThickness,
          wallHeight,
          2.2,
        ]}
        surfaceWidth={2.2}
        surfaceHeight={wallHeight}
        tileWidth={mainWallMaterial.width}
        tileHeight={mainWallMaterial.height}
        texturePath={
          mainWallMaterial.texture
        }
      />

      {/* ======================================= */}
      {/* MURI MBRAPA */}
      {/* ======================================= */}

      {splitWall ? (
        <>
          {/* PJESA NORMALE */}

          <TiledSurface
            position={[
              -0.45,
              wallHeight / 2,
              -1.1,
            ]}
            size={[
              1.5,
              wallHeight,
              wallThickness,
            ]}
            surfaceWidth={1.5}
            surfaceHeight={wallHeight}
            tileWidth={mainWallMaterial.width}
            tileHeight={mainWallMaterial.height}
            texturePath={
              mainWallMaterial.texture
            }
          />

          {/* PJESA E TUSHIT */}

          <TiledSurface
            position={[
              0.75,
              wallHeight / 2,
              -1.1,
            ]}
            size={[
              0.9,
              wallHeight,
              wallThickness,
            ]}
            surfaceWidth={0.9}
            surfaceHeight={wallHeight}
            tileWidth={
              showerWallMaterial.width
            }
            tileHeight={
              showerWallMaterial.height
            }
            texturePath={
              showerWallMaterial.texture
            }
          />
        </>
      ) : (
        <TiledSurface
          position={[
            0,
            wallHeight / 2,
            -1.1,
          ]}
          size={[
            2.4,
            wallHeight,
            wallThickness,
          ]}
          surfaceWidth={2.4}
          surfaceHeight={wallHeight}
          tileWidth={mainWallMaterial.width}
          tileHeight={mainWallMaterial.height}
          texturePath={
            mainWallMaterial.texture
          }
        />
      )}

      {/* ======================================= */}
      {/* MURI DJATHTAS */}
      {/* ======================================= */}

      {splitWall ? (
        <>
          {/* PJESA NORMALE */}

          <TiledSurface
            position={[
              1.2,
              wallHeight / 2,
              0.45,
            ]}
            size={[
              wallThickness,
              wallHeight,
              1.3,
            ]}
            surfaceWidth={1.3}
            surfaceHeight={wallHeight}
            tileWidth={mainWallMaterial.width}
            tileHeight={mainWallMaterial.height}
            texturePath={
              mainWallMaterial.texture
            }
          />

          {/* PJESA E TUSHIT */}

          <TiledSurface
            position={[
              1.2,
              wallHeight / 2,
              -0.65,
            ]}
            size={[
              wallThickness,
              wallHeight,
              0.9,
            ]}
            surfaceWidth={0.9}
            surfaceHeight={wallHeight}
            tileWidth={
              showerWallMaterial.width
            }
            tileHeight={
              showerWallMaterial.height
            }
            texturePath={
              showerWallMaterial.texture
            }
          />
        </>
      ) : (
        <TiledSurface
          position={[
            1.2,
            wallHeight / 2,
            0,
          ]}
          size={[
            wallThickness,
            wallHeight,
            2.2,
          ]}
          surfaceWidth={2.2}
          surfaceHeight={wallHeight}
          tileWidth={mainWallMaterial.width}
          tileHeight={mainWallMaterial.height}
          texturePath={
            mainWallMaterial.texture
          }
        />
      )}

      {/* ======================================= */}
      {/* PODI I TUSHIT */}
      {/* ======================================= */}

      <mesh
        position={[
          0.75,
          0.01,
          -0.65,
        ]}
        receiveShadow
      >
        <boxGeometry
          args={[
            0.9,
            0.04,
            0.9,
          ]}
        />

        <meshStandardMaterial
          color="#6f6f6f"
          roughness={0.75}
        />
      </mesh>

      {/* ======================================= */}
      {/* DRAIN */}
      {/* ======================================= */}

      <mesh
        position={[
          0.75,
          0.035,
          -0.92,
        ]}
        castShadow
      >
        <boxGeometry
          args={[
            0.55,
            0.025,
            0.08,
          ]}
        />

        <meshStandardMaterial
          color="#2d2d2d"
          metalness={0.7}
          roughness={0.3}
        />
      </mesh>

      {/* ======================================= */}
      {/* XHAMI */}
      {/* ======================================= */}

      <mesh
        position={[
          0.3,
          1,
          -0.65,
        ]}
        castShadow
      >
        <boxGeometry
          args={[
            0.015,
            2,
            0.9,
          ]}
        />

        <meshPhysicalMaterial
          color="#d9f2f7"
          transparent
          opacity={0.3}
          roughness={0.05}
          transmission={0.8}
          thickness={0.01}
        />
      </mesh>
    </group>
  );
}