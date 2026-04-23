const BASE = 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models';

const PROJECTS = [
  {
    id: 'hydra',
    title: 'Hydra',
    tagline: 'Everyday carry vessel',
    year: '2024',
    category: 'Product Design',
    materials: 'Brushed 316L stainless steel, food-grade silicone',
    story: {
      intro: 'Hydra began with a single question — why does a water bottle feel disposable? Three years of material research distilled into 340 grams of brushed steel.',
      body: [
        'The form emerged from studying how the hand naturally curls around a cylindrical object when walking. Most vessels assume a static grip; Hydra assumes motion. The slight taper toward the base creates a natural landing point for the thumb without prescribing it.',
        'Material selection was constrained to a single alloy: 316L marine-grade stainless steel. Not because it was the lightest option, but because it was the most honest. It oxidises predictably, ages with use, and makes no apology for what it is.',
        'The silicone collar at the base is the only concession to softness — damping the sound of placing it on a table, the small moment of quiet that transforms an object from equipment into companion.'
      ],
      pullQuote: '"The best objects ask nothing of you except to be used."'
    },
    specs: {
      'Height':    '280 mm',
      'Diameter':  '72 mm',
      'Weight':    '340 g',
      'Capacity':  '750 ml',
      'Material':  '316L stainless steel',
      'Finish':    'Brushed satin',
      'Cap':       'Push-twist silicone'
    },
    modelUrl: `${BASE}/WaterBottle/glTF-Binary/WaterBottle.glb`,
    floatPos: { left: '8vw',  top: '15vh' },
    floatDepth: 0.6,
    floatPhase: 0,
    canvasSize: 260,
    cameraZ: 4.5
  },
  {
    id: 'drift',
    title: 'Drift',
    tagline: 'Precision miniature study',
    year: '2023',
    category: 'Collectible Design',
    materials: 'Die-cast zinc alloy, precision rubber, anodised aluminium',
    story: {
      intro: 'A 1:64 scale exploration of what "play" means for an adult — Drift is a miniature that rewards examination, not just motion.',
      body: [
        'The project began as an exercise in constraint: can a hand-sized object carry the weight of a full design vocabulary? Every surface was drawn at 1:1 scale and then reduced. Nothing was added to compensate for the shrinking — if a detail could not survive the reduction, it was not worth keeping.',
        'The chassis uses die-cast zinc, chosen for its density. A Drift model should sit in the palm with presence. The weight is intentional — it is the difference between a toy and an object.',
        'Rubber tyres are the only soft element, compound-formulated to give grip without adhesion. They age the same way a full-sized tyre ages: slowly, honestly, tracing the story of where the object has been.'
      ],
      pullQuote: '"Scale reduces everything except intention."'
    },
    specs: {
      'Scale':       '1:64',
      'Length':      '68 mm',
      'Width':       '28 mm',
      'Weight':      '94 g',
      'Body':        'Die-cast zinc alloy',
      'Wheels':      'Anodised aluminium',
      'Tyres':       'Natural rubber compound',
      'Finish':      'Liquid-coat gloss'
    },
    modelUrl: `${BASE}/ToyCar/glTF-Binary/ToyCar.glb`,
    floatPos: { left: '58vw', top: '10vh' },
    floatDepth: 0.9,
    floatPhase: 1.1,
    canvasSize: 300,
    cameraZ: 5
  },
  {
    id: 'shield',
    title: 'Shield',
    tagline: 'Protective headgear concept',
    year: '2023',
    category: 'Safety Equipment',
    materials: 'Carbon-fibre composite, EPS foam, polycarbonate visor',
    story: {
      intro: 'Protection and beauty have been treated as adversaries for too long. Shield proves they share the same geometry.',
      body: [
        'The structural brief was standard: meet EN-1078 impact certification. The design brief was not. The question was whether safety equipment could be designed without the visual language of fear — no aggressive angles, no military references, no performance theatre.',
        'The outer shell is a single carbon-fibre composite form, moulded in one piece. The absence of seams is not decorative; it distributes impact energy more evenly than panelled construction. Form and function arrived at the same place from different directions.',
        'The visor geometry was developed over 200 prototypes — a curve that simultaneously maximises peripheral vision and directs airflow over the crown without channelling. The final form looks inevitable only because of what was discarded to reach it.'
      ],
      pullQuote: '"Safety does not require severity."'
    },
    specs: {
      'Certification': 'EN-1078 / CPSC',
      'Shell':         'Unidirectional carbon fibre',
      'Liner':         'Multi-density EPS',
      'Visor':         '4 mm polycarbonate',
      'Weight':        '420 g',
      'Ventilation':   '14 channels',
      'Retention':     'Micro-adjust dial'
    },
    modelUrl: `${BASE}/DamagedHelmet/glTF-Binary/DamagedHelmet.glb`,
    floatPos: { left: '30vw', top: '52vh' },
    floatDepth: 1.2,
    floatPhase: 2.1,
    canvasSize: 280,
    cameraZ: 4
  },
  {
    id: 'avocado',
    title: 'Avo',
    tagline: 'Organic form study',
    year: '2022',
    category: 'Form Research',
    materials: 'Resin, pigment, beeswax coating',
    story: {
      intro: 'Before designing products, I spent a year drawing objects I had not made. Avo is the result — a study in what organic geometry teaches about manufactured surfaces.',
      body: [
        'The avocado has been optimised by 60 million years of selection pressure. Its form solves a seed-protection problem, a nutrient-storage problem, and a dispersal problem simultaneously. Industrial design rarely achieves that density of function.',
        'This resin cast captures the geometry at a scale that makes the surface legible — the slightly rough exterior grade transitioning to the smooth equatorial band, the flat base a remnant of ground contact. No feature is decorative. All features are answers to questions the fruit posed to itself.',
        'The wax coating was added after three months of studying how the object aged without it. Some oxidation. Some surface abrasion. The wax slows that process just enough to let you notice it happening.'
      ],
      pullQuote: '"Nature does not design. It selects. The results are indistinguishable from genius."'
    },
    specs: {
      'Height':    '120 mm',
      'Width':     '68 mm',
      'Weight':    '210 g',
      'Material':  'Epoxy resin',
      'Pigment':   'Iron oxide, ochre',
      'Coating':   'Cold-pressed beeswax',
      'Edition':   '1 of 1 (research cast)'
    },
    modelUrl: `${BASE}/Avocado/glTF-Binary/Avocado.glb`,
    floatPos: { left: '72vw', top: '48vh' },
    floatDepth: 0.7,
    floatPhase: 3.4,
    canvasSize: 220,
    cameraZ: 3.5
  },
  {
    id: 'orbit',
    title: 'Orbit',
    tagline: 'Future-facing protective visor',
    year: '2024',
    category: 'Speculative Design',
    materials: 'Polycarbonate, recycled ABS, soft-touch elastomer',
    story: {
      intro: 'Orbit is a speculative design exploring what personal protective equipment looks like when it acknowledges that the person wearing it has a face worth seeing.',
      body: [
        'The project started with a provocation: respirators and face shields make the wearer anonymous. They are designed from the outside — for the person looking at the wearer — rather than from the inside. Orbit reverses this. The internal geometry was designed first, fitted to the average of 2,000 facial scans.',
        'The outer shell takes its geometry from the field of view it protects. The visor curves at exactly the radius of the human visual cone — not more, not less. Every millimetre of polycarbonate is earning its place.',
        'The colourway was arrived at after testing 40 palettes against skin tones across the ethnicity spectrum. The selected tone neither disappears against skin nor competes with it. It simply acknowledges it.'
      ],
      pullQuote: '"The face inside the mask is the design brief."'
    },
    specs: {
      'Coverage':    '270° peripheral',
      'Visor':       '3.5 mm optical polycarbonate',
      'Frame':       '40% recycled ABS',
      'Seal':        'Medical-grade elastomer',
      'Weight':      '180 g',
      'Fog-resist':  'Dual-coat anti-fog',
      'Fit range':   '48–62 cm head circumference'
    },
    modelUrl: `${BASE}/SciFiHelmet/glTF-Binary/SciFiHelmet.glb`,
    floatPos: { left: '18vw', top: '60vh' },
    floatDepth: 1.0,
    floatPhase: 4.7,
    canvasSize: 260,
    cameraZ: 4
  },
  {
    id: 'grain',
    title: 'Grain',
    tagline: 'Analog image-making device',
    year: '2022',
    category: 'Archival Design',
    materials: 'Brass, leather, optical glass',
    story: {
      intro: 'Grain asks what a camera designed in 2022 would look like if its designers had never seen a digital sensor — only the act of looking.',
      body: [
        'The project originated in a frustration with how camera design has converged. Every contemporary camera references the same 1970s Leica. Grain references nothing except the physics of light striking silver halide.',
        'The brass body was chosen because it machines precisely, ages visibly, and has a thermal conductivity that makes it feel alive in the hand — it responds to body heat within seconds of being held. Leather wrapping was rejected for two years because it felt like a reference to something. When it was finally added, it was because the grip problem genuinely required it.',
        'The lens is a single-element design — not because multi-element optics are wrong, but because a single element has no compromise. Its aberrations are its character. The image it makes could not have been made any other way.'
      ],
      pullQuote: '"An image made by hand, from a device made by hand, of a world made by hand."'
    },
    specs: {
      'Format':        '35 mm film',
      'Lens':          '40 mm f/2.8 single element',
      'Body':          'CNC-machined brass',
      'Covering':      'Full-grain vegetable leather',
      'Shutter':       'Mechanical leaf, 1–1/500 s',
      'Weight':        '520 g (body only)',
      'Finish':        'Brushed + clear-coat'
    },
    modelUrl: `${BASE}/AntiqueCamera/glTF-Binary/AntiqueCamera.glb`,
    floatPos: { left: '50vw', top: '62vh' },
    floatDepth: 0.8,
    floatPhase: 5.8,
    canvasSize: 280,
    cameraZ: 4.5
  }
];

export default PROJECTS;
