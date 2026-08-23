export type TileMaterial = {
  id: string;
  name: string;
  serial: string;

  /**
   * Physical dimensions in meters.
   * 0.6 = 60 cm
   */
  width: number;
  height: number;

  texture: string;

  /**
   * Physical grout width in meters.
   * 0.003 = 3 mm
   */
  groutWidth: number;
  groutColor: string;
};

/* ========================================= */
/* WALL MATERIALS                            */
/* ========================================= */

export const wallMaterials: TileMaterial[] = [
  {
    id: 'white-tile',
    name: 'White Tile',
    serial: 'WT-6060',
    width: 0.6,
    height: 0.6,
    texture: '/textures/bathroom/wall-white.jpg',
    groutWidth: 0.003,
    groutColor: '#b8b8b5',
  },
  {
    id: 'grey-tile',
    name: 'Grey Tile',
    serial: 'GT-6060',
    width: 0.6,
    height: 0.6,
    texture: '/textures/bathroom/greyTile.jpg',
    groutWidth: 0.003,
    groutColor: '#9b9b98',
  },
  {
    id: 'anthracite-tile',
    name: 'Anthracite',
    serial: 'AT-6060',
    width: 0.6,
    height: 0.6,
    texture: '/textures/bathroom/antracid.jpg',
    groutWidth: 0.003,
    groutColor: '#555552',
  },
];

/* ========================================= */
/* FLOOR MATERIALS                           */
/* ========================================= */

export const floorMaterials: TileMaterial[] = [
  {
    id: 'floor-grey',
    name: 'Grey Floor',
    serial: 'GF-6060',
    width: 0.6,
    height: 0.6,
    texture: '/textures/bathroom/greyTile.jpg',
    groutWidth: 0.003,
    groutColor: '#8f8f8c',
  },
  {
    id: 'floor-anthracite',
    name: 'Anthracite Floor',
    serial: 'AF-6060',
    width: 0.6,
    height: 0.6,
    texture: '/textures/bathroom/antracid.jpg',
    groutWidth: 0.003,
    groutColor: '#50504d',
  },
  {
    id: 'floor-white',
    name: 'White Floor',
    serial: 'WF-6060',
    width: 0.6,
    height: 0.6,
    texture: '/textures/bathroom/wall-white.jpg',
    groutWidth: 0.003,
    groutColor: '#b8b8b5',
  },
];