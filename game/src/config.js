// MOPPY — shared constants for the Moon Museum night shift.
export const W = 960;
export const H = 540;
export const SCENE_H = 436;          // painted room area; the panel below holds talk + pockets
export const PANEL_Y = SCENE_H;      // dialogue strip starts here
export const INV_Y = 486;            // inventory strip top edge
export const FLOOR_Y = 400;          // where MOPPY's wheel touches the floorboards

export const PAL = {
  ink: '#10142b',
  night: '#131a3a',
  deep: '#0b0e1a',
  wall: '#26305e',
  wallHi: '#33407a',
  gold: '#f2c14e',
  goldSoft: '#ffd98a',
  cream: '#f6ecd7',
  paper: '#efe3c8',
  cyan: '#7fe3e0',
  teal: '#2ea8a0',
  pink: '#ff9ec7',
  leaf: '#57b06a',
  leafDark: '#2f7a45',
  wood: '#6b4a2f',
  woodDark: '#4a3220',
  glass: 'rgba(160,210,255,0.16)',
  glassEdge: 'rgba(190,225,255,0.55)',
  red: '#e4572e',
};

export const SPEAKERS = {
  MOPPY: { color: '#7fe3e0', name: 'MOPPY' },
  OWL: { color: '#ffd98a', name: 'PROFESSOR HOOT' },
  TEAPOT: { color: '#ff9ec7', name: 'MADAME TEAPOT' },
  COMET: { color: '#b7c8ff', name: 'COMET' },
  MOTH: { color: '#d8f7c3', name: 'MOON-MOTH' },
  NARR: { color: '#f6ecd7', name: '' },
};

export const ITEMS = {
  mop:        { label: 'Trusty Mop',      blurb: 'Reaches high shelves and low opinions.' },
  jar:        { label: 'Specimen Jar',    blurb: 'Empty, clean, moth-shaped inside.' },
  sugar:      { label: 'Sugar Cube',      blurb: 'One cube. Dangerously persuasive.' },
  crank:      { label: 'Crank Handle',    blurb: 'Fits exactly one winch in this museum.' },
  lid:        { label: 'Teapot Lid',      blurb: 'Slightly damp. Smells of geraniums.' },
  bucket:     { label: 'Ice Bucket',      blurb: 'For champagne. Or comets. Tonight: comets.' },
  mothJar:    { label: 'Jar of Moth',     blurb: 'Contents: one (1) moon-moth, mildly annoyed.' },
  cometBucket:{ label: 'Bucket of Comet', blurb: 'It sparkles. It hums. It is freezing.' },
};
