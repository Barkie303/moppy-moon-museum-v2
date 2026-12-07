// The Moon Museum at night: three rooms, three escaped exhibits, one very patient robot.
const L = (who, text) => ({ who, text });
const say = (...lines) => ({ say: lines });

export function createState() {
  return {
    room: 'hall',
    inv: [],
    selected: null,
    crankDown: false,
    crankOn: false,
    sugarPlaced: false,
    mothCaught: false,
    mothHome: false,
    teapotHome: false,
    shutterOpen: false,
    cometCaught: false,
    cometHome: false,
    ended: false,
    clicks: 0,
    startedAt: 0,
    finishedIn: 0,
    talkedOwl: 0,
  };
}

export const INTRO = [
  L('NARR', 'The Moon Museum, 2:47 a.m. The night guard is asleep. The exhibits are not.'),
  L('MOPPY', 'Shift log: three exhibits have escaped their cases. Again. It is Tuesday somewhere.'),
  L('OWL', 'Hoot. The moon-moth, the singing teapot, and the comet in a jar. Bring them home before sunrise, MOPPY.'),
  L('MOPPY', 'On it. Click things to look, pick things up, use things on other things. Classic janitor work.'),
];

export function hintFor(st) {
  if (st.ended) return [L('OWL', 'A flawless shift. I shall tell the other owls. There are no other owls, but still.')];
  if (!st.inv.includes('mop')) return [L('OWL', 'Start with your mop, dear. It is by the bucket, where you left it. Where you always leave it.')];
  if (!st.crankDown && !st.inv.includes('crank') && !st.crankOn)
    return [L('OWL', 'The dome winch in the Observatory wants its crank handle. It is on the high shelf here. You have a mop. I believe in you.')];
  if (!st.inv.includes('jar') && !st.inv.includes('mothJar') && !st.mothHome)
    return [L('OWL', 'A moth-catching jar sits on the shelf by the Observatory door. Empty. Clean. Waiting.')];
  if (!st.sugarPlaced && !st.mothCaught && !st.mothHome)
    return [L('OWL', 'The moon-moth adores sugar. There is a cube on the tea trolley. The greenhouse windowsill would make a fine little café.')];
  if (!st.mothCaught && !st.mothHome)
    return [L('OWL', 'Sugar on the sill, moth on the sugar, jar over the moth. A poem, really.')];
  if (!st.mothHome) return [L('OWL', 'The moth is caught. Her case is here in the hall, missing her terribly. So am I, but professionally.')];
  if (!st.inv.includes('lid') && !st.teapotHome)
    return [L('OWL', 'Madame Teapot refuses to go home without her lid. Someone is using it as a plant saucer in the greenhouse. Someone is me. Sorry.')];
  if (!st.teapotHome) return [L('OWL', 'Give the lady her lid and she will hop home singing. She always does. Loudly.')];
  if (!st.shutterOpen && !st.cometCaught && !st.cometHome)
    return [L('OWL', 'The comet is doing laps in the Observatory dome. Open the shutter with the winch — comets cannot resist moon-gazing.')];
  if (!st.inv.includes('bucket') && !st.cometCaught && !st.cometHome)
    return [L('OWL', 'There is an ice bucket in the Observatory. For champagne, officially. Tonight it has a higher calling.')];
  if (!st.cometCaught && !st.cometHome)
    return [L('OWL', 'While the comet gazes at the moon, it forgets to be fast. Bucket. Comet. You see where this is going.')];
  if (!st.cometHome) return [L('OWL', 'One bucket of comet, one empty case in the Observatory. Almost sunrise, MOPPY.')];
  return [L('OWL', 'Hoot. That is all of them. Sunrise can come whenever it likes now.')];
}

function winCheck(st) {
  return st.mothHome && st.teapotHome && st.cometHome;
}

const HALL = [
  {
    id: 'doorGreenhouse', door: true, label: 'Door to the Greenhouse', rect: [10, 236, 66, 164], walk: [76, 400],
    act: () => ({ goto: 'greenhouse', sfx: 'click' }),
  },
  {
    id: 'doorObservatory', door: true, label: 'Door to the Observatory', rect: [884, 236, 66, 164], walk: [884, 400],
    act: () => ({ goto: 'observatory', sfx: 'click' }),
  },
  {
    id: 'mop', label: 'Trusty Mop', rect: [86, 288, 54, 112], walk: [128, 400],
    visible: (st) => !st.inv.includes('mop'),
    act: () => ({ give: 'mop', sfx: 'pickup', say: [L('MOPPY', 'Mop acquired. High shelves fear me now.')] }),
  },
  {
    id: 'bucketMop', label: 'Mop Bucket', rect: [84, 370, 44, 32], walk: [128, 400],
    act: () => say(L('MOPPY', 'Bucket status: damp. Morale: high.')),
  },
  {
    id: 'owl', label: 'Professor Hoot', rect: [146, 148, 62, 100], walk: [188, 400],
    act: (st) => ({ sfx: 'hoot', say: hintFor(st) }),
  },
  {
    id: 'mothCase', label: 'Moon-Moth Case', rect: [248, 208, 128, 172], walk: [312, 400],
    act: (st) => st.mothHome
      ? say(L('MOTH', 'Home. The glass is clean and the moon is right there. Ten out of ten.'), L('MOPPY', 'Exhibit restored. One down.'))
      : say(L('MOPPY', 'The moon-moth case. Empty, except for a tiny note: "gone fluttering, back never."')),
    use: (item, st) => item === 'mothJar'
      ? { take: 'mothJar', set: { mothHome: true }, sfx: 'success', win: winCheck({ ...st, mothHome: true }),
          say: [L('MOTH', 'Fine. FINE. But I want the corner spot. The moon looks best from the corner.'), L('MOPPY', 'Moon-moth: home. The case glows a little. That is new.')] }
      : null,
  },
  {
    id: 'shelf', label: 'High Shelf', rect: [428, 52, 128, 68], walk: [492, 400],
    act: (st) => {
      if (st.crankOn || st.inv.includes('crank')) return say(L('MOPPY', 'The high shelf. Dusty. Judgemental. Empty now.'));
      if (st.crankDown) return { give: 'crank', sfx: 'pickup', say: [L('MOPPY', 'Crank handle acquired. The winch will be so pleased.')] };
      return say(L('MOPPY', 'A crank handle, way up there. My arms are short and my dreams are tall.'));
    },
    use: (item, st) => item === 'mop' && !st.crankDown && !st.inv.includes('crank') && !st.crankOn
      ? { set: { crankDown: true }, sfx: 'clank', say: [L('MOPPY', 'One gentle mop-nudge later...'), L('NARR', 'The crank handle clatters to the floor, unharmed and faintly smug.')] }
      : null,
  },
  {
    id: 'portrait', label: 'The Founder', rect: [392, 150, 64, 88], walk: [424, 400],
    act: () => say(L('MOPPY', 'Founder portrait. He founded the museum in 1897 and has been silently judging the dust ever since.')),
  },
  {
    id: 'clock', label: 'Wall Clock', rect: [538, 118, 44, 44], walk: [560, 400],
    act: () => say(L('MOPPY', '2:47 a.m. Sunrise is coming. So is my performance review.')),
  },
  {
    id: 'teapotCase', label: 'Singing Teapot Case', rect: [584, 208, 128, 172], walk: [648, 400],
    act: (st) => st.teapotHome
      ? say(L('TEAPOT', '♪ Home again, home again, jiggery-jig! ♪'), L('MOPPY', 'She has been singing that for twenty minutes. The case has excellent acoustics, apparently.'))
      : say(L('MOPPY', 'The singing teapot case. Empty. From the trolley comes a faint, offended humming.')),
  },
  {
    id: 'globe', label: 'Globe', rect: [698, 340, 38, 46], walk: [717, 400],
    act: () => say(L('MOPPY', 'The globe. Somewhere on it, a museum janitor is also awake. Solidarity.')),
  },
  {
    id: 'teapot', label: 'Madame Teapot', rect: [766, 278, 70, 58], walk: [800, 400],
    visible: (st) => !st.teapotHome,
    act: () => ({ sfx: 'whistle', say: [
      L('TEAPOT', '♪ I am a teapot, short and stout, my lid is missing, so I WON\'T come out! ♪'),
      L('MOPPY', 'She sings her demands. It is efficient, I will give her that.'),
    ] }),
    use: (item, st) => item === 'lid'
      ? { take: 'lid', set: { teapotHome: true }, sfx: 'fanfare', win: winCheck({ ...st, teapotHome: true }),
          say: [L('TEAPOT', '♪ MY LID! Oh, I could kiss the moon! Home, home, I\'m going home! ♪'),
                L('NARR', 'Madame Teapot hops, steaming happily, straight into her case.'),
                L('MOPPY', 'Teapot: home. The hall smells faintly of Earl Grey and victory.')] }
      : null,
  },
  {
    id: 'sugar', label: 'Sugar Cube', rect: [744, 308, 40, 32], walk: [764, 400],
    visible: (st) => !st.inv.includes('sugar') && !st.sugarPlaced && !st.mothCaught && !st.mothHome,
    act: () => ({ give: 'sugar', sfx: 'pickup', say: [L('MOPPY', 'One sugar cube, taken from the trolley. The teapot saw nothing. She was mid-aria.')] }),
  },
  {
    id: 'jar', label: 'Specimen Jar', rect: [894, 130, 40, 50], walk: [896, 400],
    visible: (st) => !st.inv.includes('jar') && !st.inv.includes('mothJar') && !st.mothHome,
    act: () => ({ give: 'jar', sfx: 'pickup', say: [L('MOPPY', 'Specimen jar acquired. Moth-sized. Destiny-sized.')] }),
  },
];

const GREENHOUSE = [
  {
    id: 'doorHall', door: true, label: 'Door to the Grand Hall', rect: [10, 236, 66, 164], walk: [76, 400],
    act: () => ({ goto: 'hall', sfx: 'click' }),
  },
  {
    id: 'lidPlant', label: 'Geranium (with saucer)', rect: [96, 282, 116, 84], walk: [156, 400],
    act: (st) => {
      if (st.teapotHome || st.inv.includes('lid')) return say(L('MOPPY', 'The geranium looks relieved. Saucerless, but relieved.'));
      return { give: 'lid', sfx: 'pickup', say: [
        L('MOPPY', 'That saucer has a knob. And a floral pattern. And a destiny.'),
        L('NARR', 'MOPPY takes the teapot lid. The geranium says nothing. Plants are discreet.'),
      ] };
    },
  },
  {
    id: 'wateringCan', label: 'Watering Can', rect: [300, 352, 60, 44], walk: [326, 400],
    act: () => say(L('MOPPY', 'The watering can. The fern has been watered. The fern has been watered twice. The fern is thriving out of spite.')),
  },
  {
    id: 'moonflower', label: 'Moonflower Lamp', rect: [430, 160, 84, 84], walk: [470, 400],
    act: () => say(L('MOPPY', 'The moonflower glows like a small, polite moon. The moth is in love with it. Relatable.')),
  },
  {
    id: 'moth', label: 'Moon-Moth', walk: [470, 400],
    rectFn: (st, dyn) => [dyn.moth.x - 34, dyn.moth.y - 30, 68, 60],
    visible: (st) => !st.mothCaught && !st.mothHome,
    act: (st) => st.sugarPlaced
      ? say(L('MOTH', 'Sugar. SUGAR. I would commit minor crimes for this sugar.'), L('MOPPY', 'She is distracted. Now, gently, with the jar...'))
      : ({ sfx: 'flutter', say: [L('MOTH', 'Catch me? Darling, I am basically weather.'), L('MOPPY', 'Too fluttery to catch bare-handed. She needs a reason to sit still.')] }),
    use: (item, st) => {
      if (item === 'jar' && st.sugarPlaced)
        return { take: 'jar', give: 'mothJar', set: { mothCaught: true }, sfx: 'success',
          say: [L('MOTH', 'Hey! The sky got smaller! And glassier!'), L('MOPPY', 'Moon-moth: caught. One jar of moth, coming right up.')] };
      if (item === 'jar')
        return { sfx: 'flutter', say: [L('MOPPY', 'She dodges the jar with insulting ease. She needs to be sitting still first.')] };
      return null;
    },
  },
  {
    id: 'fern', label: 'Big Fern', rect: [520, 296, 160, 104], walk: [600, 400],
    act: () => say(L('MOPPY', 'The big fern. It has seen things. It will not say what. Ferns never do.')),
  },
  {
    id: 'snail', label: 'Snail', rect: [634, 240, 66, 34], walk: [668, 400],
    act: () => say(L('MOPPY', 'A snail, mid-commute. At this rate it will reach the fern by Thursday. Godspeed.')),
  },
  {
    id: 'sill', label: 'Windowsill', rect: [696, 272, 188, 54], walk: [790, 400],
    act: (st) => st.sugarPlaced && !st.mothCaught
      ? say(L('MOPPY', 'The sugar sits on the sill. The moth has noticed. The moth has OPINIONS about the sugar.'))
      : say(L('MOPPY', 'A windowsill with a view of the moon. A fine place for a tiny café. If only I had something sweet.')),
    use: (item, st) => item === 'sugar' && !st.sugarPlaced
      ? { take: 'sugar', set: { sugarPlaced: true }, sfx: 'pickup',
          say: [L('MOPPY', 'Sugar placed. Café Moth is open for business.'), L('MOTH', 'Is that... is that SUGAR? On a SILL? For ME?')] }
      : null,
  },
];

const OBSERVATORY = [
  {
    id: 'doorHall', door: true, label: 'Door to the Grand Hall', rect: [884, 236, 66, 164], walk: [884, 400],
    act: () => ({ goto: 'hall', sfx: 'click' }),
  },
  {
    id: 'winch', label: 'Dome Winch', rect: [92, 272, 78, 96], walk: [142, 400],
    act: (st) => {
      if (st.shutterOpen) return say(L('MOPPY', 'The shutter is open. The moon is doing its thing. The comet is doing its thing. Beautiful.'));
      if (st.crankOn) return { set: { shutterOpen: true }, sfx: 'clank', say: [
        L('MOPPY', 'Crank, crank, crank...'),
        L('NARR', 'The dome shutter rolls open. Moonlight pours in like it was invited.'),
        L('COMET', 'Oh. Oh wow. The moon. I forgot how good the moon looks.'),
      ] };
      return say(L('MOPPY', 'The dome winch. It is missing its crank handle, which is missing from everywhere, apparently.'));
    },
    use: (item, st) => item === 'crank' && !st.crankOn
      ? { take: 'crank', set: { crankOn: true }, sfx: 'clank', say: [L('MOPPY', 'Crank: attached. One satisfying click. Now we crank.')] }
      : null,
  },
  {
    id: 'chart', label: 'Star Chart', rect: [180, 140, 92, 72], walk: [226, 400],
    act: () => say(L('MOPPY', 'The star chart. Someone has drawn a tiny moustache on Orion. The night guard denies everything.')),
  },
  {
    id: 'telescope', label: 'Telescope', rect: [252, 150, 170, 180], walk: [330, 400],
    act: (st) => st.shutterOpen
      ? say(L('MOPPY', 'Through the telescope: the moon, huge and calm. Even I feel a bit poetic. Logging that as a malfunction.'))
      : say(L('MOPPY', 'Through the telescope: the inside of the dome shutter. Riveting. Grey. Closed.')),
  },
  {
    id: 'comet', label: 'Comet', walk: [480, 400],
    rectFn: (st, dyn) => [dyn.comet.x - 40, dyn.comet.y - 34, 80, 68],
    visible: (st) => !st.cometCaught && !st.cometHome,
    act: (st) => st.shutterOpen
      ? say(L('COMET', 'Shh. Moon-gazing. This is my whole personality now.'), L('MOPPY', 'It is completely still. A bucket could work. A bucket WILL work.'))
      : ({ sfx: 'whoosh', say: [L('COMET', 'Wheee! Laps! I am doing LAPS!'), L('MOPPY', 'Far too fast to catch. It needs a reason to stop. Something shiny and moon-shaped.')] }),
    use: (item, st) => {
      if (item === 'bucket' && st.shutterOpen)
        return { take: 'bucket', give: 'cometBucket', set: { cometCaught: true }, sfx: 'success',
          say: [L('COMET', 'Hey! Who turned the moon off?! ...Oh. Bucket. Fine. It IS cosy in here.'), L('MOPPY', 'Comet: bucketed. My finest hour. Literally. It is 3 a.m.')] };
      if (item === 'bucket')
        return { sfx: 'whoosh', say: [L('MOPPY', 'The comet laps the bucket twice and waves. It needs to be standing still.')] };
      return null;
    },
  },
  {
    id: 'orrery', label: 'Orrery', rect: [538, 306, 76, 66], walk: [575, 400],
    act: () => say(L('MOPPY', 'The orrery. Tiny planets, tiny orbits, tiny drama. The pink one owes the blue one money. Probably.')),
  },
  {
    id: 'cometCase', label: 'Comet Case', rect: [640, 208, 128, 172], walk: [704, 400],
    act: (st) => st.cometHome
      ? say(L('COMET', 'Home. The jar has a skylight view. Five stars. Literally.'), L('MOPPY', 'Exhibit restored. The dome feels calmer already.'))
      : say(L('MOPPY', 'The comet case. Empty, frosty, and faintly humming with leftover zoom.')),
    use: (item, st) => item === 'cometBucket'
      ? { take: 'cometBucket', set: { cometHome: true }, sfx: 'success', win: winCheck({ ...st, cometHome: true }),
          say: [L('COMET', 'Back in the jar. Tell the moon I said hi. Tell it EVERY night.'), L('MOPPY', 'Comet: home. The case frosts over in a happy way.')] }
      : null,
  },
  {
    id: 'bucket', label: 'Ice Bucket', rect: [796, 344, 58, 58], walk: [824, 400],
    visible: (st) => !st.inv.includes('bucket') && !st.inv.includes('cometBucket') && !st.cometHome,
    act: () => ({ give: 'bucket', sfx: 'pickup', say: [L('MOPPY', 'Ice bucket acquired. Officially for champagne. Tonight, destiny has other plans.')] }),
  },
  {
    id: 'chalkboard', label: 'Chalkboard', rect: [770, 150, 102, 80], walk: [820, 400],
    act: () => say(L('MOPPY', '"Comet: DO NOT let out again — mgmt." Management has a point. Management also left the jar unlatched.')),
  },
];

export const ROOMS = {
  hall: { name: 'Grand Hall', hotspots: HALL },
  greenhouse: { name: 'Greenhouse Dome', hotspots: GREENHOUSE },
  observatory: { name: 'Observatory', hotspots: OBSERVATORY },
};

export function restoredCount(st) {
  return (st.mothHome ? 1 : 0) + (st.teapotHome ? 1 : 0) + (st.cometHome ? 1 : 0);
}
