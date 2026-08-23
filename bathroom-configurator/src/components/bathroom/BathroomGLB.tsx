'use client';

import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useGLTF, useTexture } from '@react-three/drei';

import {
  floorMaterials,
  TileMaterial,
  wallMaterials,
} from '@/lib/materials';

type BathroomGLBProps = {
  splitWall: boolean;
  mainWallMaterialId: string;
  showerWallMaterialId: string;
  mainFloorMaterialId: string;
  showerFloorMaterialId: string;
};

/**
 * WALL_XY:
 * Horizontal direction = world X
 * Vertical direction = world Y
 *
 * WALL_ZY:
 * Horizontal direction = world Z
 * Vertical direction = world Y
 *
 * FLOOR_XZ:
 * Horizontal direction = world X
 * Vertical direction = world Z
 */
type TileProjection =
  | 'WALL_XY'
  | 'WALL_ZY'
  | 'FLOOR_XZ';

type TileOrigin = {
  x: number;
  y: number;
};

function findMaterial(
  materials: TileMaterial[],
  id: string
): TileMaterial {
  return (
    materials.find((material) => material.id === id) ??
    materials[0]
  );
}

function createPhysicalTileMaterial(
  sourceTexture: THREE.Texture,
  tileData: TileMaterial,
  projection: TileProjection,
  origin: TileOrigin
): THREE.MeshStandardMaterial {
  const texture = sourceTexture.clone();

  /*
   * Texture repeat nuk përdoret më për dimensionet fizike.
   * Shader-i e llogarit çdo pllakë në metra.
   */
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.repeat.set(1, 1);
  texture.offset.set(0, 0);
  texture.rotation = 0;
  texture.center.set(0, 0);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 16;
  texture.needsUpdate = true;

  const material = new THREE.MeshStandardMaterial({
    map: texture,
    roughness: 0.62,
    metalness: 0,
  });

  const groutColor = new THREE.Color(
    tileData.groutColor
  );

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uPhysicalTileSize = {
      value: new THREE.Vector2(
        tileData.width,
        tileData.height
      ),
    };

    shader.uniforms.uPhysicalGroutWidth = {
      value: tileData.groutWidth,
    };

    shader.uniforms.uPhysicalGroutColor = {
      value: groutColor,
    };

    shader.uniforms.uPhysicalTileOrigin = {
      value: new THREE.Vector2(
        origin.x,
        origin.y
      ),
    };

    shader.vertexShader = shader.vertexShader.replace(
      '#include <common>',
      `
        #include <common>

        varying vec3 vPhysicalTileWorldPosition;
      `
    );

    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      `
        #include <begin_vertex>

        vPhysicalTileWorldPosition = (
          modelMatrix * vec4(transformed, 1.0)
        ).xyz;
      `
    );

    shader.fragmentShader =
      shader.fragmentShader.replace(
        '#include <common>',
        `
          #include <common>

          varying vec3 vPhysicalTileWorldPosition;

          uniform vec2 uPhysicalTileSize;
          uniform float uPhysicalGroutWidth;
          uniform vec3 uPhysicalGroutColor;
          uniform vec2 uPhysicalTileOrigin;
        `
      );

    let coordinateCode = '';

    if (projection === 'WALL_XY') {
      coordinateCode = `
        vec2 physicalSurfacePosition = vec2(
          vPhysicalTileWorldPosition.x,
          vPhysicalTileWorldPosition.y
        );
      `;
    }

    if (projection === 'WALL_ZY') {
      coordinateCode = `
        vec2 physicalSurfacePosition = vec2(
          vPhysicalTileWorldPosition.z,
          vPhysicalTileWorldPosition.y
        );
      `;
    }

    if (projection === 'FLOOR_XZ') {
      coordinateCode = `
        vec2 physicalSurfacePosition = vec2(
          vPhysicalTileWorldPosition.x,
          vPhysicalTileWorldPosition.z
        );
      `;
    }

    shader.fragmentShader =
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
          ${coordinateCode}

          /*
           * E zhvendosim pikën zero në fillim
           * të sipërfaqes përkatëse.
           */
          physicalSurfacePosition -=
            uPhysicalTileOrigin;

          /*
           * Pozicioni brenda një pllake fizike.
           *
           * Shembull:
           * uPhysicalTileSize = 0.6 × 0.6 m
           */
          vec2 physicalTilePosition = mod(
            physicalSurfacePosition,
            uPhysicalTileSize
          );

          /*
           * UV lokale vetëm brenda një pllake.
           * Çdo imazh përfaqëson një pllakë.
           */
          vec2 physicalTileUv =
            physicalTilePosition /
            uPhysicalTileSize;

          vec4 sampledDiffuseColor = texture2D(
            map,
            physicalTileUv
          );

          /*
           * Distanca nga kufiri më i afërt
           * i pllakës, në metra.
           */
          vec2 distanceFromTileEdge = min(
            physicalTilePosition,
            uPhysicalTileSize -
              physicalTilePosition
          );

          float nearestTileEdge = min(
            distanceFromTileEdge.x,
            distanceFromTileEdge.y
          );

          /*
           * Gjysma e fugës vendoset në secilën
           * anë të kufirit.
           *
           * 0.003 m total = 3 mm.
           */
          float halfGroutWidth =
            uPhysicalGroutWidth * 0.5;

          /*
           * Anti-aliasing që fuga të mos dridhet
           * ose zhduket gjatë zoom-it.
           */
          float groutAntiAlias = max(
            fwidth(nearestTileEdge) * 1.25,
            0.00015
          );

          float groutMask =
            1.0 -
            smoothstep(
              halfGroutWidth -
                groutAntiAlias,
              halfGroutWidth +
                groutAntiAlias,
              nearestTileEdge
            );

          vec3 finalTileColor = mix(
            sampledDiffuseColor.rgb,
            uPhysicalGroutColor,
            groutMask
          );

          diffuseColor *= vec4(
            finalTileColor,
            sampledDiffuseColor.a
          );
        `
      );
  };

  material.customProgramCacheKey = () => {
    return `physical-tile-${projection}-v1`;
  };

  material.needsUpdate = true;

  return material;
}

export default function BathroomGLB({
  splitWall,
  mainWallMaterialId,
  showerWallMaterialId,
  mainFloorMaterialId,
  showerFloorMaterialId,
}: BathroomGLBProps) {
  const { scene } = useGLTF(
    '/models/bathrooms/Bathroom01.glb'
  );

  /* ========================================= */
  /* MATERIAL DATA                             */
  /* ========================================= */

  const mainWallData = findMaterial(
    wallMaterials,
    mainWallMaterialId
  );

  const selectedShowerWallData = findMaterial(
    wallMaterials,
    showerWallMaterialId
  );

  const showerWallData = splitWall
    ? selectedShowerWallData
    : mainWallData;

  const mainFloorData = findMaterial(
    floorMaterials,
    mainFloorMaterialId
  );

  const showerFloorData = findMaterial(
    floorMaterials,
    showerFloorMaterialId
  );

  /* ========================================= */
  /* TEXTURES                                  */
  /* ========================================= */

  const mainWallTexture = useTexture(
    mainWallData.texture
  );

  const selectedShowerWallTexture = useTexture(
    selectedShowerWallData.texture
  );

  const mainFloorTexture = useTexture(
    mainFloorData.texture
  );

  const showerFloorTexture = useTexture(
    showerFloorData.texture
  );

  const showerWallTexture = splitWall
    ? selectedShowerWallTexture
    : mainWallTexture;

  /* ========================================= */
  /* CLONE GLB SCENE                           */
  /* ========================================= */

  const clonedScene = useMemo(() => {
    return scene.clone(true);
  }, [scene]);

  /* ========================================= */
  /* APPLY MATERIALS                           */
  /* ========================================= */

  useEffect(() => {
    const createdMaterials: THREE.Material[] = [];
    const createdTextures: THREE.Texture[] = [];

    function assignTileMaterial(
      mesh: THREE.Mesh,
      texture: THREE.Texture,
      tileData: TileMaterial,
      projection: TileProjection,
      origin: TileOrigin
    ) {
      const material =
        createPhysicalTileMaterial(
          texture,
          tileData,
          projection,
          origin
        );

      mesh.material = material;

      createdMaterials.push(material);

      if (material.map) {
        createdTextures.push(material.map);
      }
    }

    clonedScene.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) {
        return;
      }

      object.castShadow = true;
      object.receiveShadow = true;

      /* ===================================== */
      /* LEFT WALL                             */
      /* Width direction: Z                    */
      /* Height direction: Y                   */
      /* ===================================== */

      if (object.name === 'WALL_LEFT') {
        assignTileMaterial(
          object,
          mainWallTexture,
          mainWallData,
          'WALL_ZY',
          {
            x: -1.1,
            y: 0,
          }
        );

        return;
      }

      /* ===================================== */
      /* BACK WALL MAIN                        */
      /* Width direction: X                    */
      /* Height direction: Y                   */
      /* ===================================== */

      if (object.name === 'WALL_BACK_MAIN') {
        assignTileMaterial(
          object,
          mainWallTexture,
          mainWallData,
          'WALL_XY',
          {
            x: -1.2,
            y: 0,
          }
        );

        return;
      }

      /* ===================================== */
      /* BACK WALL SHOWER                      */
      /* Shower begins at X = 0.30             */
      /* 0.90 m = 0.60 m + 0.30 m cut         */
      /* ===================================== */

      if (
        object.name === 'WALL_BACK_SHOWER'
      ) {
        assignTileMaterial(
          object,
          showerWallTexture,
          showerWallData,
          'WALL_XY',
          {
            x: 0.3,
            y: 0,
          }
        );

        return;
      }

      /* ===================================== */
      /* RIGHT WALL MAIN                       */
      /* Width direction: Z                    */
      /* Height direction: Y                   */
      /* ===================================== */

      if (
        object.name === 'WALL_RIGHT_MAIN'
      ) {
        assignTileMaterial(
          object,
          mainWallTexture,
          mainWallData,
          'WALL_ZY',
          {
            x: -0.2,
            y: 0,
          }
        );

        return;
      }

      /* ===================================== */
      /* RIGHT WALL SHOWER                     */
      /* Shower begins at Z = -1.10            */
      /* 0.90 m = 0.60 m + 0.30 m cut         */
      /* ===================================== */

      if (
        object.name === 'WALL_RIGHT_SHOWER'
      ) {
        assignTileMaterial(
          object,
          showerWallTexture,
          showerWallData,
          'WALL_ZY',
          {
            x: -1.1,
            y: 0,
          }
        );

        return;
      }

      /* ===================================== */
      /* MAIN FLOOR                            */
      /* Coordinates: X and Z                  */
      /* ===================================== */

      if (object.name === 'FLOOR_MAIN') {
        assignTileMaterial(
          object,
          mainFloorTexture,
          mainFloorData,
          'FLOOR_XZ',
          {
            x: -1.2,
            y: -1.1,
          }
        );

        return;
      }

      /* ===================================== */
      /* SHOWER FLOOR                          */
      /* 0.90 m × 0.90 m                       */
      /* ===================================== */

      if (object.name === 'FLOOR_SHOWER') {
        assignTileMaterial(
          object,
          showerFloorTexture,
          showerFloorData,
          'FLOOR_XZ',
          {
            x: 0.3,
            y: -1.1,
          }
        );

        return;
      }

      /* ===================================== */
      /* SHOWER GLASS                          */
      /* ===================================== */

      if (object.name === 'SHOWER_GLASS') {
        const glassMaterial =
          new THREE.MeshPhysicalMaterial({
            color: new THREE.Color('#ffffff'),
            transparent: true,
            opacity: 0.16,
            transmission: 1,
            roughness: 0.03,
            metalness: 0,
            ior: 1.45,
            thickness: 0.012,
            clearcoat: 1,
            clearcoatRoughness: 0.02,
            side: THREE.DoubleSide,
            depthWrite: false,
          });

        object.material = glassMaterial;
        object.castShadow = false;
        object.receiveShadow = false;

        createdMaterials.push(glassMaterial);
      }
    });

    return () => {
      createdTextures.forEach((texture) => {
        texture.dispose();
      });

      createdMaterials.forEach((material) => {
        material.dispose();
      });
    };
  }, [
    clonedScene,
    splitWall,
    mainWallTexture,
    showerWallTexture,
    mainFloorTexture,
    showerFloorTexture,
    mainWallData,
    showerWallData,
    mainFloorData,
    showerFloorData,
  ]);

  return (
    <primitive
      object={clonedScene}
      position={[0, 0, 0]}
    />
  );
}

useGLTF.preload(
  '/models/bathrooms/Bathroom01.glb'
);