import type {
  Brand,
  CarModel,
  EngineOption,
  LightingSpec,
  ModelGeneration,
  SchematicDiagram,
  SystemCategoryId,
} from '../types';

function bcmConnectors(gen: ModelGeneration): { a: string; b: string; c: string; note: string } {
  if (gen.architecture === 'MQB') {
    return {
      a: 'T73a',
      b: 'T46b',
      c: 'T73c',
      note: 'MQB J519 folosește T73a (negru), T46b (maro, mijloc) și T73c (gri/alb). IEȘIRILE farurilor sunt controlate PWM prin canale Leuchte.',
    };
  }
  if (gen.architecture === 'PQ') {
    return {
      a: 'T52a',
      b: 'T52b',
      c: 'T52c',
      note: 'PQ35/PQ46 J519 BCM folosește 3 mufe a câte 52 pini (T52a negru, T52b alb, T52c maro).',
    };
  }
  return {
    a: 'T54a',
    b: 'T46b',
    c: 'T73c',
    note: `Arhitectura ${gen.architecture} (${gen.platform}) utilizează control electronic centralizat cu module de putere pe CAN/LIN.`,
  };
}

function isGolf7Verified(gen: ModelGeneration): boolean {
  return gen.fuseBoxKey === 'golf7_mqb';
}

export function generateSchematic(
  brand: Brand,
  model: CarModel,
  gen: ModelGeneration,
  systemId: SystemCategoryId,
  engine: EngineOption,
  lightingSpec: LightingSpec
): SchematicDiagram {
  const bcm = bcmConnectors(gen);
  const verified = isGolf7Verified(gen);
  const baseTag = `${brand.name} ${model.name} (${gen.chassisCode})`;

  switch (systemId) {
    case 'lighting':
      return buildLightingDiagram(baseTag, gen, bcm, lightingSpec, verified);
    case 'engine':
      return buildEngineDiagram(baseTag, gen, engine, verified);
    case 'power':
      return buildPowerDiagram(baseTag, gen, verified);
    case 'canbus':
      return buildCanBusDiagram(baseTag, gen, verified);
    case 'hvac':
      return buildHvacDiagram(baseTag, gen, verified);
    case 'abs':
      return buildAbsDiagram(baseTag, gen, verified);
    case 'comfort':
      return buildComfortDiagram(baseTag, gen, verified);
    case 'safety':
      return buildSafetyDiagram(baseTag, gen, verified);
    case 'hv_charging':
      return buildHvDiagram(baseTag, gen, engine);
  }
}

function buildLightingDiagram(
  baseTag: string,
  gen: ModelGeneration,
  bcm: { a: string; b: string; c: string; note: string },
  spec: LightingSpec,
  verified: boolean
): SchematicDiagram {
  const isLed = spec === 'led';
  const isXenon = spec === 'bixenon';
  const hlTitle = isLed
    ? 'Faruri LED / Matrix (MX1 / MX2)'
    : isXenon
    ? 'Faruri Bi-Xenon (J745 / AFS)'
    : 'Faruri Halogen (M29–M32)';

  const hlPlug = isLed ? 'T14' : isXenon ? 'T14' : 'T10';
  const docCode = `SL-${gen.architecture}-LIGHT-${spec.toUpperCase()}-01`;

  return {
    id: `${gen.id}-lighting-${spec}`,
    systemId: 'lighting',
    title: `Iluminat exterior — ${hlTitle}`,
    subtitle: `${baseTag} · Comutator E1 → BCM J519 (${bcm.a}/${bcm.b}/${bcm.c}) → Faruri & Semnalizare`,
    erwinDocCode: docCode,
    provenance: verified ? 'verified_ref' : 'platform_ref',
    provenanceNote: verified
      ? `Siguranțele SC8 (10A), SC23 (40A), SC31 (40A), SC36 (10A) și SC37 (10A) și mufele J519 (${bcm.a}/${bcm.b}/${bcm.c}) sunt aliniate la VW Golf 7 MQB. Numerele exacte de pini variază după codurile PR (halogen/xenon/LED) — confirmați pe erWin după VIN.`
      : `Schemă de referință arhitectura ${gen.architecture} (${gen.platform}) cu coduri reale VAG (DIN 72552 & DIN 47002). ${bcm.note}`,
    width: 1280,
    height: 760,
    trackCount: 12,
    rails: [
      { id: 'r30', label: '30', description: '+12V Permanent Baterie', y: 60, x1: 60, x2: 1220, color: '#dc2626', terminal: '30', simActiveWhen: ['always'] },
      { id: 'r15', label: '15', description: '+12V Contact (KL 15)', y: 98, x1: 60, x2: 1220, color: '#94a3b8', terminal: '15', simActiveWhen: ['kl15'] },
      { id: 'r31', label: '31', description: 'Masă / Șasiu (GND)', y: 690, x1: 60, x2: 1220, color: '#7c4a21', terminal: '31', simActiveWhen: ['always'] },
    ],
    components: [
      // Fuses row
      {
        id: 'sc8',
        code: 'SC8',
        nameRo: 'Siguranță E1 & G397',
        nameEn: 'Light Switch & Rain/Light Fuse',
        kind: 'fuse',
        x: 105,
        y: 138,
        w: 90,
        h: 50,
        subtitle: '10A · KL 15',
        description: 'Protejează alimentarea comutatorului rotativ de lumini E1, senzorului ploaie/lumină G397 și mufei OBD (T16 pe Golf 7).',
        location: 'Tablou interior SC (sub bord, stânga)',
        relatedFuse: 'SC8',
        track: 1,
        pins: [
          { pin: '1', wireColor: 'sw/bl', crossSection: '0.5', terminal: '15', signal: 'Intrare +12V contact', expectedValue: '12.4 V (KL 15 ON)' },
          { pin: '2', wireColor: 'sw/gr', crossSection: '0.5', terminal: '15', signal: 'Ieșire către E1 & G397', expectedValue: '12.4 V (KL 15 ON)' },
        ],
      },
      {
        id: 'sc23',
        code: 'SC23',
        nameRo: 'BCM Lumini 1',
        nameEn: 'BCM Lighting Power Fuse 1',
        kind: 'fuse',
        x: 340,
        y: 138,
        w: 112,
        h: 50,
        subtitle: '40A · KL 30',
        description: 'Alimentare de putere permanentă pentru driver-ele de faruri și lămpi din BCM J519.',
        location: 'Tablou interior SC',
        relatedFuse: 'SC23',
        track: 3,
        pins: [
          { pin: '1', wireColor: 'rt', crossSection: '4.0', terminal: '30', signal: 'Alimentare bară 30', expectedValue: '12.6 V permanent' },
          { pin: '2', wireColor: 'rt/ge', crossSection: '4.0', terminal: '30', signal: 'Feed BCM J519', expectedValue: '12.6 V permanent' },
        ],
      },
      {
        id: 'sc31',
        code: 'SC31',
        nameRo: 'BCM Lumini 2',
        nameEn: 'Exterior Lighting Main Fuse',
        kind: 'fuse',
        x: 490,
        y: 138,
        w: 112,
        h: 50,
        subtitle: '40A · KL 30',
        description: 'Alimentare secundară de putere pentru circuitele exterioare ale BCM J519.',
        location: 'Tablou interior SC',
        relatedFuse: 'SC31',
        track: 5,
        pins: [
          { pin: '1', wireColor: 'rt', crossSection: '4.0', terminal: '30', signal: 'Alimentare bară 30', expectedValue: '12.6 V permanent' },
          { pin: '2', wireColor: 'rt/ws', crossSection: '4.0', terminal: '30', signal: 'Feed BCM J519', expectedValue: '12.6 V permanent' },
        ],
      },
      {
        id: 'sc37',
        code: 'SC37',
        nameRo: 'DRL Stânga',
        nameEn: 'Left DRL / Parking Module Fuse',
        kind: 'fuse',
        x: 820,
        y: 138,
        w: 104,
        h: 50,
        subtitle: '10A · KL 30',
        description: 'Alimentare dedicată modulului DRL / poziție stânga (L174).',
        location: 'Tablou interior SC',
        relatedFuse: 'SC37',
        track: 8,
        pins: [
          { pin: '1', wireColor: 'rt', crossSection: '1.0', terminal: '30', signal: 'Bară 30', expectedValue: '12.6 V' },
          { pin: '2', wireColor: 'rt/gn', crossSection: '1.0', terminal: '30', signal: 'Alimentare L174', expectedValue: '12.6 V' },
        ],
      },
      {
        id: 'sc36',
        code: 'SC36',
        nameRo: 'DRL Dreapta',
        nameEn: 'Right DRL / Parking Module Fuse',
        kind: 'fuse',
        x: 1010,
        y: 138,
        w: 104,
        h: 50,
        subtitle: '10A · KL 30',
        description: 'Alimentare dedicată modulului DRL / poziție dreapta (L175).',
        location: 'Tablou interior SC',
        relatedFuse: 'SC36',
        track: 10,
        pins: [
          { pin: '1', wireColor: 'rt', crossSection: '1.0', terminal: '30', signal: 'Bară 30', expectedValue: '12.6 V' },
          { pin: '2', wireColor: 'rt/bl', crossSection: '1.0', terminal: '30', signal: 'Alimentare L175', expectedValue: '12.6 V' },
        ],
      },

      // E1 Light switch
      {
        id: 'e1',
        code: 'E1',
        nameRo: 'Comutator lumini',
        nameEn: 'Light Switch',
        nameDe: 'Lichtschalter',
        kind: 'switch',
        x: 80,
        y: 265,
        w: 140,
        h: 112,
        subtitle: '0 · AUTO · Poz · Fază',
        connectorBadge: 'T10 / LIN',
        description:
          gen.architecture === 'MQB'
            ? 'Pe MQB, comutatorul E1 NU conduce curentul becurilor direct; trimite poziția digital pe magistrala LIN (sau semnale discrete low-current) către BCM J519.'
            : 'Comutator rotativ pentru poziții, fază scurtă și proiectoare ceață. Comandă unitatea BCM J519.',
        location: 'Bord stânga, lângă volan',
        commonFaults: [
          'Lumina de eroare „AUTO” când lipsește semnalul de la senzorul ploaie/lumină G397.',
          'Lipsă iluminare simboluri (verifică borna 58d și masa 31).',
        ],
        track: 1,
        litWhen: ['park', 'low_beam', 'high_beam'],
        pins: [
          { pin: 'T10/1', connector: 'T10', wireColor: 'sw/gr', crossSection: '0.5', terminal: '15', signal: 'Alimentare contact +12V', expectedValue: '12.4 V (KL 15)' },
          { pin: 'T10/3', connector: 'T10', wireColor: 'li/ws', crossSection: '0.35', terminal: 'LIN', signal: 'Magistrală LIN către J519', expectedValue: 'Pulsații 0–12V (~9V med)' },
          { pin: 'T10/6', connector: 'T10', wireColor: 'br', crossSection: '0.5', terminal: '31', signal: 'Masă șasiu', expectedValue: '< 0.05 V față de GND' },
          { pin: 'T10/10', connector: 'T10', wireColor: 'gr/bl', crossSection: '0.35', terminal: '58d', signal: 'Iluminare simboluri', expectedValue: 'PWM 0–12 V' },
        ],
      },

      // G397 Rain/Light sensor
      {
        id: 'g397',
        code: 'G397',
        nameRo: 'Senzor ploaie / lumină',
        nameEn: 'Rain & Light Sensor (RLFS)',
        nameDe: 'Regen- und Lichtsensor',
        kind: 'sensor',
        x: 80,
        y: 445,
        w: 140,
        h: 90,
        subtitle: 'LIN Bus · Parbriz',
        connectorBadge: 'T3',
        description: 'Senzor optic montat în piciorul oglinzii interioare. Comunică cu BCM J519 pe LIN pentru funcția AUTO lumini și ștergătoare automate.',
        location: 'Suport oglindă retrovizoare parbriz',
        commonFaults: ['După schimbarea parbrizului, pad-ul de gel prost montat blochează senzorul.'],
        track: 1,
        litWhen: ['kl15'],
        pins: [
          { pin: '1', connector: 'T3', wireColor: 'rt/vi', crossSection: '0.35', terminal: '30/15', signal: 'Alimentare +12V', expectedValue: '12.4 V' },
          { pin: '2', connector: 'T3', wireColor: 'br', crossSection: '0.35', terminal: '31', signal: 'Masă', expectedValue: '< 0.05 V' },
          { pin: '3', connector: 'T3', wireColor: 'li/ws', crossSection: '0.35', terminal: 'LIN', signal: 'Date către J519', expectedValue: 'Pulsații 0–12V' },
        ],
      },

      // J519 BCM Central
      {
        id: 'j519',
        code: 'J519',
        nameRo: 'BCM / Centrală Electrică',
        nameEn: 'Onboard Supply Control Unit (BCM)',
        nameDe: 'Bordnetzsteuergerät',
        kind: 'ecu',
        x: 310,
        y: 255,
        w: 310,
        h: 225,
        subtitle: `${bcm.a} · ${bcm.b} · ${bcm.c} · PWM Leuchte`,
        connectorBadge: `${bcm.a} / ${bcm.c}`,
        description: 'Unitatea centrală de control a rețelei electrice. Monitorizează curentul fiecărui bec (diagnostic bec ars), controlează iluminatul prin driver-e solid-state PWM și comunică cu CAN Gateway (J533).',
        location: 'Sub bord pe partea șoferului, deasupra pedalelor',
        commonFaults: [
          'La retrofit Halogen → LED fără codare „Leuchte”, apar erori de bec ars și BCM oprește ieșirea.',
          'Versiunile Lowline ale BCM pot să nu aibă pinii hardware pentru Xenon/LED.',
          'Infiltrarea de apă poate oxida mufele mari și întrerupe canalele de lumini.',
        ],
        track: 4,
        litWhen: ['always'],
        pins: [
          { pin: `${bcm.a} / Feed1`, connector: bcm.a, wireColor: 'rt/ge', crossSection: '4.0', terminal: '30', signal: 'Alimentare putere din SC23', expectedValue: '12.6 V' },
          { pin: `${bcm.c} / Feed2`, connector: bcm.c, wireColor: 'rt/ws', crossSection: '4.0', terminal: '30', signal: 'Alimentare putere din SC31', expectedValue: '12.6 V' },
          { pin: `${bcm.a} / LIN`, connector: bcm.a, wireColor: 'li/ws', crossSection: '0.35', terminal: 'LIN', signal: 'Intrare E1 & G397', expectedValue: 'Pulsații 0–12V' },
          { pin: `${bcm.b} / LB-L`, connector: bcm.b, wireColor: 'ge/sw', crossSection: '1.5', terminal: '56b', signal: 'Fază scurtă stânga (M29)', expectedValue: '12 V PWM (ON)' },
          { pin: `${bcm.b} / HB-L`, connector: bcm.b, wireColor: 'ws/sw', crossSection: '1.5', terminal: '56a', signal: 'Fază lungă / shutter stânga', expectedValue: '12 V (High Beam)' },
          { pin: `${bcm.c} / LB-R`, connector: bcm.c, wireColor: 'ge', crossSection: '1.5', terminal: '56b', signal: 'Fază scurtă dreapta (M31)', expectedValue: '12 V PWM (ON)' },
          { pin: `${bcm.c} / HB-R`, connector: bcm.c, wireColor: 'ws', crossSection: '1.5', terminal: '56a', signal: 'Fază lungă / shutter dreapta', expectedValue: '12 V (High Beam)' },
          { pin: `${bcm.c} / FOG`, connector: bcm.c, wireColor: 'ws/ge', crossSection: '1.5', terminal: '55', signal: 'Proiectoare ceață L22/L23', expectedValue: '12 V (FOG ON)' },
          { pin: `${bcm.a} / IND-L`, connector: bcm.a, wireColor: 'sw/ws', crossSection: '1.0', terminal: '49aL', signal: 'Semnalizare stânga M5', expectedValue: 'Pulsații 0–12 V' },
          { pin: `${bcm.c} / IND-R`, connector: bcm.c, wireColor: 'sw/gn', crossSection: '1.0', terminal: '49aR', signal: 'Semnalizare dreapta M7', expectedValue: 'Pulsații 0–12 V' },
          { pin: `${bcm.a} / GND`, connector: bcm.a, wireColor: 'br', crossSection: '4.0', terminal: '31', signal: 'Masă principală BCM', expectedValue: '< 0.05 V' },
        ],
      },

      // E2 / E3 Turn signal & hazard switches
      {
        id: 'e2_e3',
        code: 'E2 / E3',
        nameRo: 'Semnalizare & Avarii',
        nameEn: 'Turn Signal & Hazard Switch',
        kind: 'switch',
        x: 310,
        y: 535,
        w: 205,
        h: 82,
        subtitle: 'Comandă L / R / Hazard (49a)',
        connectorBadge: 'J527 / LIN',
        description: 'Maneta de semnalizare E2 și butonul de avarii E3 trimit comenzile prin J527 (coloană volan) și CAN/LIN către J519.',
        location: 'Coloană volan (E2) & Consolă centrală (E3)',
        track: 3,
        litWhen: ['turn_l', 'turn_r'],
        pins: [
          { pin: '1', wireColor: 'sw/ws', crossSection: '0.35', terminal: 'L', signal: 'Cerere semnalizare stânga', expectedValue: 'Logic / CAN' },
          { pin: '2', wireColor: 'sw/gn', crossSection: '0.35', terminal: 'R', signal: 'Cerere semnalizare dreapta', expectedValue: 'Logic / CAN' },
          { pin: '3', wireColor: 'br', crossSection: '0.35', terminal: '31', signal: 'Masă', expectedValue: '< 0.05 V' },
        ],
      },

      // Headlight Left
      {
        id: 'hl_left',
        code: isLed ? 'MX1' : 'M29 / M30',
        nameRo: isLed ? 'Far LED Stânga (MX1)' : isXenon ? 'Far Bi-Xenon Stânga' : 'Far Halogen Stânga',
        nameEn: isLed ? 'Left LED Headlamp' : isXenon ? 'Left Bi-Xenon Headlamp' : 'Left Halogen Headlamp',
        kind: 'bulb',
        x: 735,
        y: 265,
        w: 195,
        h: 165,
        subtitle: isLed ? 'Low · High · DRL L174 · M5' : '56b Low · 56a High · DRL · M5',
        connectorBadge: `${hlPlug} (Stânga)`,
        description: isLed
          ? 'Bloc optic LED stânga cu module dedicate pentru fază scurtă/lungă, DRL (L174) și semnalizare (M5). Comunică și cu unitatea de reglaj J745/AFS.'
          : isXenon
          ? 'Far Bi-Xenon cu balast D1S/D3S și shutter fază lungă acționat electromagnetic.'
          : 'Far clasic halogen cu bec H7 fază scurtă (M29), bec H7/H15 fază lungă (M30) și semnalizare (M5).',
        location: 'Colț față stânga caroserie',
        commonFaults: ['Conectorul T10/T14 topit la pinul de masă (br) produce erori intermitente de bec ars.'],
        relatedFuse: 'SC37',
        track: 8,
        litWhen: ['low_beam', 'high_beam', 'park', 'turn_l'],
        pins: [
          { pin: `${hlPlug}/1`, connector: hlPlug, wireColor: 'ge/sw', crossSection: '1.5', terminal: '56b', signal: 'Fază scurtă (M29)', expectedValue: '12 V PWM' },
          { pin: `${hlPlug}/2`, connector: hlPlug, wireColor: 'ws/sw', crossSection: '1.5', terminal: '56a', signal: 'Fază lungă (M30)', expectedValue: '12 V (High)' },
          { pin: `${hlPlug}/3`, connector: hlPlug, wireColor: 'rt/gn', crossSection: '1.0', terminal: '30', signal: 'DRL L174 (SC37)', expectedValue: '12.6 V' },
          { pin: `${hlPlug}/4`, connector: hlPlug, wireColor: 'sw/ws', crossSection: '1.0', terminal: 'L', signal: 'Semnalizare stânga M5', expectedValue: 'Pulsații 0–12V' },
          { pin: `${hlPlug}/5`, connector: hlPlug, wireColor: 'br', crossSection: '2.5', terminal: '31', signal: 'Masă caroserie (punct E-left)', expectedValue: '< 0.05 V' },
        ],
      },

      // Headlight Right
      {
        id: 'hl_right',
        code: isLed ? 'MX2' : 'M31 / M32',
        nameRo: isLed ? 'Far LED Dreapta (MX2)' : isXenon ? 'Far Bi-Xenon Dreapta' : 'Far Halogen Dreapta',
        nameEn: isLed ? 'Right LED Headlamp' : isXenon ? 'Right Bi-Xenon Headlamp' : 'Right Halogen Headlamp',
        kind: 'bulb',
        x: 985,
        y: 265,
        w: 195,
        h: 165,
        subtitle: isLed ? 'Low · High · DRL L175 · M7' : '56b Low · 56a High · DRL · M7',
        connectorBadge: `${hlPlug} (Dreapta)`,
        description: isLed
          ? 'Bloc optic LED dreapta cu DRL (L175), fază scurtă/lungă și semnalizare (M7).'
          : 'Bloc optic față dreapta (fază scurtă M31, lungă M32, semnalizare M7).',
        location: 'Colț față dreapta caroserie',
        relatedFuse: 'SC36',
        track: 10,
        litWhen: ['low_beam', 'high_beam', 'park', 'turn_r'],
        pins: [
          { pin: `${hlPlug}/1`, connector: hlPlug, wireColor: 'ge', crossSection: '1.5', terminal: '56b', signal: 'Fază scurtă (M31)', expectedValue: '12 V PWM' },
          { pin: `${hlPlug}/2`, connector: hlPlug, wireColor: 'ws', crossSection: '1.5', terminal: '56a', signal: 'Fază lungă (M32)', expectedValue: '12 V (High)' },
          { pin: `${hlPlug}/3`, connector: hlPlug, wireColor: 'rt/bl', crossSection: '1.0', terminal: '30', signal: 'DRL L175 (SC36)', expectedValue: '12.6 V' },
          { pin: `${hlPlug}/4`, connector: hlPlug, wireColor: 'sw/gn', crossSection: '1.0', terminal: 'R', signal: 'Semnalizare dreapta M7', expectedValue: 'Pulsații 0–12V' },
          { pin: `${hlPlug}/5`, connector: hlPlug, wireColor: 'br', crossSection: '2.5', terminal: '31', signal: 'Masă caroserie (punct E-right)', expectedValue: '< 0.05 V' },
        ],
      },

      // Fog lights L22 / L23
      {
        id: 'fog_l',
        code: 'L22',
        nameRo: 'Proiector ceață stânga',
        nameEn: 'Left Front Fog Lamp',
        kind: 'bulb',
        x: 735,
        y: 515,
        w: 170,
        h: 72,
        subtitle: 'Terminal 55 · H8 / LED',
        connectorBadge: 'T2',
        description: 'Proiector ceață stânga (adesea folosit și pentru funcția Cornering la viteze mici).',
        location: 'Bară față stânga',
        track: 8,
        litWhen: ['fog'],
        pins: [
          { pin: '1', wireColor: 'ws/ge', crossSection: '1.0', terminal: '55', signal: 'Comandă +12V din J519', expectedValue: '12 V (FOG ON)' },
          { pin: '2', wireColor: 'br', crossSection: '1.0', terminal: '31', signal: 'Masă șasiu', expectedValue: '< 0.05 V' },
        ],
      },
      {
        id: 'fog_r',
        code: 'L23',
        nameRo: 'Proiector ceață dreapta',
        nameEn: 'Right Front Fog Lamp',
        kind: 'bulb',
        x: 985,
        y: 515,
        w: 170,
        h: 72,
        subtitle: 'Terminal 55 · H8 / LED',
        connectorBadge: 'T2',
        description: 'Proiector ceață dreapta alimentat de BCM J519.',
        location: 'Bară față dreapta',
        track: 10,
        litWhen: ['fog'],
        pins: [
          { pin: '1', wireColor: 'ws/ge', crossSection: '1.0', terminal: '55', signal: 'Comandă +12V din J519', expectedValue: '12 V (FOG ON)' },
          { pin: '2', wireColor: 'br', crossSection: '1.0', terminal: '31', signal: 'Masă șasiu', expectedValue: '< 0.05 V' },
        ],
      },
    ],
    wires: [
      // KL15 -> SC8 -> E1 & G397
      { id: 'w-kl15-sc8', fromComponentId: 'r15', toComponentId: 'sc8', colorCode: 'sw/bl', crossSection: '0.5', terminal: '15', signalName: 'Feed KL 15 → SC8', points: [{ x: 150, y: 98 }, { x: 150, y: 138 }], expectedVoltage: '12.4 V (KL 15)', simActiveWhen: ['kl15'], fuseRef: 'SC8' },
      { id: 'w-sc8-e1', fromComponentId: 'sc8', toComponentId: 'e1', colorCode: 'sw/gr', crossSection: '0.5', terminal: '15', signalName: 'Alimentare comutator E1', points: [{ x: 150, y: 188 }, { x: 150, y: 265 }], expectedVoltage: '12.4 V (KL 15)', simActiveWhen: ['kl15'], fuseRef: 'SC8', brokenWhenFault: 'f_sc8' },
      { id: 'w-sc8-g397', fromComponentId: 'sc8', toComponentId: 'g397', colorCode: 'rt/vi', crossSection: '0.35', terminal: '15', signalName: 'Alimentare senzor ploaie G397', points: [{ x: 120, y: 188 }, { x: 120, y: 225 }, { x: 65, y: 225 }, { x: 65, y: 490 }, { x: 80, y: 490 }], expectedVoltage: '12.4 V (KL 15)', simActiveWhen: ['kl15'], fuseRef: 'SC8', brokenWhenFault: 'f_sc8' },

      // LIN bus E1 / G397 -> J519
      { id: 'w-lin-e1-j519', fromComponentId: 'e1', toComponentId: 'j519', fromPin: 'T10/3', toPin: `${bcm.a}/LIN`, colorCode: 'li/ws', crossSection: '0.35', terminal: 'LIN', signalName: 'LIN Bus Comandă Lumini (E1 → J519)', points: [{ x: 220, y: 315 }, { x: 310, y: 315 }], expectedVoltage: 'Pulsații 0–12 V (LIN)', simActiveWhen: ['kl15'], isBus: true, brokenWhenFault: 'f_sc8' },
      { id: 'w-lin-g397-j519', fromComponentId: 'g397', toComponentId: 'j519', fromPin: '3', toPin: `${bcm.a}/LIN`, colorCode: 'li/ws', crossSection: '0.35', terminal: 'LIN', signalName: 'LIN Bus Senzor Ploaie/Lumină (G397 → J519)', points: [{ x: 220, y: 485 }, { x: 265, y: 485 }, { x: 265, y: 315 }, { x: 310, y: 315 }], expectedVoltage: 'Pulsații 0–12 V (LIN)', simActiveWhen: ['kl15'], isBus: true },

      // KL30 -> SC23 -> J519, KL30 -> SC31 -> J519
      { id: 'w-30-sc23', fromComponentId: 'r30', toComponentId: 'sc23', colorCode: 'rt', crossSection: '4.0', terminal: '30', signalName: '+12V permanent → SC23', points: [{ x: 390, y: 60 }, { x: 390, y: 138 }], expectedVoltage: '12.6 V', simActiveWhen: ['always'], fuseRef: 'SC23' },
      { id: 'w-sc23-j519', fromComponentId: 'sc23', toComponentId: 'j519', colorCode: 'rt/ge', crossSection: '4.0', terminal: '30', signalName: 'Feed Putere 1 (SC23 → J519)', points: [{ x: 390, y: 188 }, { x: 390, y: 255 }], expectedVoltage: '12.6 V', simActiveWhen: ['always'], fuseRef: 'SC23', brokenWhenFault: 'f_sc23' },
      { id: 'w-30-sc31', fromComponentId: 'r30', toComponentId: 'sc31', colorCode: 'rt', crossSection: '4.0', terminal: '30', signalName: '+12V permanent → SC31', points: [{ x: 540, y: 60 }, { x: 540, y: 138 }], expectedVoltage: '12.6 V', simActiveWhen: ['always'], fuseRef: 'SC31' },
      { id: 'w-sc31-j519', fromComponentId: 'sc31', toComponentId: 'j519', colorCode: 'rt/ws', crossSection: '4.0', terminal: '30', signalName: 'Feed Putere 2 (SC31 → J519)', points: [{ x: 540, y: 188 }, { x: 540, y: 255 }], expectedVoltage: '12.6 V', simActiveWhen: ['always'], fuseRef: 'SC31' },

      // SC37 -> L174 (left DRL), SC36 -> L175 (right DRL)
      { id: 'w-30-sc37', fromComponentId: 'r30', toComponentId: 'sc37', colorCode: 'rt', crossSection: '1.0', terminal: '30', signalName: '+12V permanent → SC37', points: [{ x: 868, y: 60 }, { x: 868, y: 138 }], expectedVoltage: '12.6 V', simActiveWhen: ['always'], fuseRef: 'SC37' },
      { id: 'w-sc37-hl', fromComponentId: 'sc37', toComponentId: 'hl_left', colorCode: 'rt/gn', crossSection: '1.0', terminal: '30', signalName: 'Alimentare DRL stânga (L174)', points: [{ x: 868, y: 188 }, { x: 868, y: 265 }], expectedVoltage: '12.6 V', simActiveWhen: ['always'], fuseRef: 'SC37' },
      { id: 'w-30-sc36', fromComponentId: 'r30', toComponentId: 'sc36', colorCode: 'rt', crossSection: '1.0', terminal: '30', signalName: '+12V permanent → SC36', points: [{ x: 1058, y: 60 }, { x: 1058, y: 138 }], expectedVoltage: '12.6 V', simActiveWhen: ['always'], fuseRef: 'SC36' },
      { id: 'w-sc36-hr', fromComponentId: 'sc36', toComponentId: 'hl_right', colorCode: 'rt/bl', crossSection: '1.0', terminal: '30', signalName: 'Alimentare DRL dreapta (L175)', points: [{ x: 1058, y: 188 }, { x: 1058, y: 265 }], expectedVoltage: '12.6 V', simActiveWhen: ['always'], fuseRef: 'SC36' },

      // E2/E3 -> J519
      { id: 'w-e2-j519', fromComponentId: 'e2_e3', toComponentId: 'j519', colorCode: 'sw/ws', crossSection: '0.35', terminal: '49a', signalName: 'Semnalizare / Avarii (E2/E3 → J519)', points: [{ x: 405, y: 535 }, { x: 405, y: 480 }], expectedVoltage: 'CAN / LIN logic', simActiveWhen: ['turn_l', 'turn_r'], isBus: true },

      // J519 -> Headlight Left (Low, High, Turn L)
      { id: 'w-lb-l', fromComponentId: 'j519', toComponentId: 'hl_left', fromPin: `${bcm.b}/LB-L`, toPin: `${hlPlug}/1`, colorCode: 'ge/sw', crossSection: '1.5', terminal: '56b', signalName: 'Fază scurtă stânga (56b)', points: [{ x: 620, y: 295 }, { x: 735, y: 295 }], expectedVoltage: '12 V PWM (ON)', simActiveWhen: ['low_beam', 'high_beam'], fuseRef: 'SC23', brokenWhenFault: 'f_sc23' },
      { id: 'w-hb-l', fromComponentId: 'j519', toComponentId: 'hl_left', fromPin: `${bcm.b}/HB-L`, toPin: `${hlPlug}/2`, colorCode: 'ws/sw', crossSection: '1.5', terminal: '56a', signalName: 'Fază lungă stânga (56a)', points: [{ x: 620, y: 330 }, { x: 735, y: 330 }], expectedVoltage: '12 V (High Beam)', simActiveWhen: ['high_beam'], fuseRef: 'SC23', brokenWhenFault: 'f_sc23' },
      { id: 'w-ind-l', fromComponentId: 'j519', toComponentId: 'hl_left', fromPin: `${bcm.a}/IND-L`, toPin: `${hlPlug}/4`, colorCode: 'sw/ws', crossSection: '1.0', terminal: 'L', signalName: 'Semnalizare stânga (M5)', points: [{ x: 620, y: 365 }, { x: 735, y: 365 }], expectedVoltage: 'Pulsații 0–12 V', simActiveWhen: ['turn_l'], fuseRef: 'SC23', brokenWhenFault: 'f_sc23' },

      // J519 -> Headlight Right (routed cleanly above & across)
      { id: 'w-lb-r', fromComponentId: 'j519', toComponentId: 'hl_right', fromPin: `${bcm.c}/LB-R`, toPin: `${hlPlug}/1`, colorCode: 'ge', crossSection: '1.5', terminal: '56b', signalName: 'Fază scurtă dreapta (56b)', points: [{ x: 620, y: 278 }, { x: 685, y: 278 }, { x: 685, y: 215 }, { x: 960, y: 215 }, { x: 960, y: 295 }, { x: 985, y: 295 }], expectedVoltage: '12 V PWM (ON)', simActiveWhen: ['low_beam', 'high_beam'], fuseRef: 'SC31' },
      { id: 'w-hb-r', fromComponentId: 'j519', toComponentId: 'hl_right', fromPin: `${bcm.c}/HB-R`, toPin: `${hlPlug}/2`, colorCode: 'ws', crossSection: '1.5', terminal: '56a', signalName: 'Fază lungă dreapta (56a)', points: [{ x: 620, y: 348 }, { x: 660, y: 348 }, { x: 660, y: 230 }, { x: 948, y: 230 }, { x: 948, y: 330 }, { x: 985, y: 330 }], expectedVoltage: '12 V (High Beam)', simActiveWhen: ['high_beam'], fuseRef: 'SC31' },
      { id: 'w-ind-r', fromComponentId: 'j519', toComponentId: 'hl_right', fromPin: `${bcm.c}/IND-R`, toPin: `${hlPlug}/4`, colorCode: 'sw/gn', crossSection: '1.0', terminal: 'R', signalName: 'Semnalizare dreapta (M7)', points: [{ x: 620, y: 382 }, { x: 695, y: 382 }, { x: 695, y: 455 }, { x: 955, y: 455 }, { x: 955, y: 365 }, { x: 985, y: 365 }], expectedVoltage: 'Pulsații 0–12 V', simActiveWhen: ['turn_r'], fuseRef: 'SC31' },

      // J519 -> Fog Lamps
      { id: 'w-fog-l', fromComponentId: 'j519', toComponentId: 'fog_l', fromPin: `${bcm.c}/FOG`, toPin: '1', colorCode: 'ws/ge', crossSection: '1.0', terminal: '55', signalName: 'Proiector ceață stânga (L22)', points: [{ x: 620, y: 430 }, { x: 650, y: 430 }, { x: 650, y: 550 }, { x: 735, y: 550 }], expectedVoltage: '12 V (FOG ON)', simActiveWhen: ['fog'] },
      { id: 'w-fog-r', fromComponentId: 'j519', toComponentId: 'fog_r', fromPin: `${bcm.c}/FOG`, toPin: '1', colorCode: 'ws/ge', crossSection: '1.0', terminal: '55', signalName: 'Proiector ceață dreapta (L23)', points: [{ x: 650, y: 550 }, { x: 650, y: 615 }, { x: 955, y: 615 }, { x: 955, y: 550 }, { x: 985, y: 550 }], expectedVoltage: '12 V (FOG ON)', simActiveWhen: ['fog'] },

      // Ground wires (31)
      { id: 'w-gnd-e1', fromComponentId: 'e1', toComponentId: 'r31', colorCode: 'br', crossSection: '0.5', terminal: '31', signalName: 'Masă E1', points: [{ x: 185, y: 377 }, { x: 185, y: 420 }, { x: 45, y: 420 }, { x: 45, y: 690 }, { x: 60, y: 690 }], expectedVoltage: '< 0.05 V', simActiveWhen: ['always'], isGround: true },
      { id: 'w-gnd-g397', fromComponentId: 'g397', toComponentId: 'r31', colorCode: 'br', crossSection: '0.35', terminal: '31', signalName: 'Masă G397', points: [{ x: 150, y: 535 }, { x: 150, y: 690 }], expectedVoltage: '< 0.05 V', simActiveWhen: ['always'], isGround: true },
      { id: 'w-gnd-j519', fromComponentId: 'j519', toComponentId: 'r31', colorCode: 'br', crossSection: '4.0', terminal: '31', signalName: 'Masă principală BCM J519', points: [{ x: 560, y: 480 }, { x: 560, y: 690 }], expectedVoltage: '< 0.05 V', simActiveWhen: ['always'], isGround: true },
      { id: 'w-gnd-hl', fromComponentId: 'hl_left', toComponentId: 'r31', colorCode: 'br', crossSection: '2.5', terminal: '31', signalName: 'Masă far stânga (M29/M30/M5)', points: [{ x: 915, y: 430 }, { x: 915, y: 690 }], expectedVoltage: '< 0.05 V', simActiveWhen: ['always'], isGround: true, brokenWhenFault: 'f_gnd_hl' },
      { id: 'w-gnd-hr', fromComponentId: 'hl_right', toComponentId: 'r31', colorCode: 'br', crossSection: '2.5', terminal: '31', signalName: 'Masă far dreapta (M31/M32/M7)', points: [{ x: 1165, y: 430 }, { x: 1165, y: 690 }], expectedVoltage: '< 0.05 V', simActiveWhen: ['always'], isGround: true },
      { id: 'w-gnd-fogl', fromComponentId: 'fog_l', toComponentId: 'r31', colorCode: 'br', crossSection: '1.0', terminal: '31', signalName: 'Masă proiector stânga L22', points: [{ x: 820, y: 587 }, { x: 820, y: 690 }], expectedVoltage: '< 0.05 V', simActiveWhen: ['always'], isGround: true },
      { id: 'w-gnd-fogr', fromComponentId: 'fog_r', toComponentId: 'r31', colorCode: 'br', crossSection: '1.0', terminal: '31', signalName: 'Masă proiector dreapta L23', points: [{ x: 1070, y: 587 }, { x: 1070, y: 690 }], expectedVoltage: '< 0.05 V', simActiveWhen: ['always'], isGround: true },
    ],
    availableSimControls: ['kl15', 'light_mode', 'fog', 'turn_l', 'turn_r'],
    faultOptions: [
      { id: 'f_sc23', label: 'Siguranță SC23 arsă', description: 'Simulează întreruperea SC23 (40A) — pierdere alimentare fază scurtă/lungă/semnalizare stânga din BCM.', affectedFuse: 'SC23' },
      { id: 'f_sc8', label: 'Siguranță SC8 arsă', description: 'Simulează pierderea alimentării KL 15 către comutatorul E1 și senzorul ploaie/lumină G397.', affectedFuse: 'SC8' },
      { id: 'f_gnd_hl', label: 'Masă far stânga oxidată (31)', description: 'Simulează cădere de masă pe firul maro (br 2.5mm²) la farul stânga.' },
    ],
    diagnosticChecklist: [
      'Verifică tensiunea pe Terminal 30 la siguranțele SC23 și SC31 (trebuie să fie 12.4–12.8 V permanent).',
      'Pe MQB, testează comutatorul E1 prin VCDS/OBDeleven (Measuring Values) — nu șunta firele direct cu lampa de probă.',
      'Măsoară căderea de tensiune pe firul de masă maro (br) între pinul farului și borna minus a bateriei (< 0.05 V).',
      'La erori persistente după retrofit LED, verifică canalele de adaptare „Leuchte” în BCM J519.',
    ],
    legendNotes: [
      '56b = Fază scurtă (ge/sw sau ge) · 56a = Fază lungă (ws/sw sau ws)',
      '55 = Proiectoare ceață (ws/ge) · 49a L/R = Semnalizare (sw/ws, sw/gn)',
      'li/ws = Magistrală LIN Bus între E1 / G397 și BCM J519',
    ],
  };
}

function buildEngineDiagram(
  baseTag: string,
  gen: ModelGeneration,
  engine: EngineOption,
  verified: boolean
): SchematicDiagram {
  const isDiesel = engine.fuel === 'diesel';
  const isEv = engine.fuel === 'ev';

  if (isEv) {
    return buildHvDiagram(baseTag, gen, engine);
  }

  const actLabel = isDiesel ? 'Bujii incandescente' : 'Bobine aprindere (1–4)';
  const actCode = isDiesel ? 'J179 / Q10–Q13' : 'N70–N292';
  const actSub = isDiesel ? 'Releu J179 + 4 bujii TDI' : '4 bobine individuale COP';
  const mafLabel = isDiesel ? 'MAF G70 & Turbo N75' : 'MAF / MAP G70 & EVAP N80';

  return {
    id: `${gen.id}-engine-${engine.code}`,
    systemId: 'engine',
    title: `Management motor — ${engine.label} (${engine.family})`,
    subtitle: `${baseTag} · ${engine.ecu} · Cod motor: ${engine.code}`,
    erwinDocCode: `SL-${gen.architecture}-ENG-${isDiesel ? 'TDI' : 'TSI'}-01`,
    provenance: verified ? 'verified_ref' : 'platform_ref',
    provenanceNote: verified
      ? `Siguranțele compartiment motor SB3 (15A ECU), SB5 (30A bobine/bujii), SB6 (30A injectoare/ECU), SB8 (15A Lambda/MAF) sunt aliniate la VW Golf 7 MQB. Pinii exacți T94/T60 variază după codul motor (${engine.code}).`
      : `Arhitectură tipică VAG ${gen.architecture} pentru familia ${engine.family} (${engine.ecu}). Confirmă pinii pe erWin după VIN și codul motor.`,
    width: 1280,
    height: 760,
    trackCount: 12,
    rails: [
      { id: 'r30', label: '30', description: '+12V Permanent Baterie', y: 60, x1: 60, x2: 1220, color: '#dc2626', terminal: '30', simActiveWhen: ['always'] },
      { id: 'r15', label: '15', description: '+12V Contact (KL 15)', y: 98, x1: 60, x2: 1220, color: '#94a3b8', terminal: '15', simActiveWhen: ['kl15'] },
      { id: 'r87', label: '87', description: '+12V Releu Principal Motor (J271/J317)', y: 225, x1: 245, x2: 1180, color: '#f97316', terminal: '87', simActiveWhen: ['kl15', 'engine_run'] },
      { id: 'r31', label: '31', description: 'Masă motor / șasiu (GND)', y: 690, x1: 60, x2: 1220, color: '#7c4a21', terminal: '31', simActiveWhen: ['always'] },
    ],
    components: [
      // Main Relay J271/J317
      {
        id: 'j271',
        code: isDiesel ? 'J317' : 'J271',
        nameRo: 'Releu principal motor',
        nameEn: 'Motronic / Main Power Supply Relay',
        kind: 'relay',
        x: 78,
        y: 130,
        w: 158,
        h: 98,
        subtitle: 'Terminal 30 → 87 (E-Box)',
        connectorBadge: 'E-Box SB',
        description: 'Alimentează ECU J623, bobinele/bujiile, injectoarele și senzorii cu +12V stabilizat pe linia Terminal 87 la punerea contactului.',
        location: 'Cutia electronică E-Box, compartiment motor',
        commonFaults: ['Contacte oxidate interne → mașina nu pornește și nu comunică cu ECU (VCDS: No Response).'],
        track: 1,
        litWhen: ['kl15', 'engine_run'],
        pins: [
          { pin: '30', wireColor: 'rt', crossSection: '4.0', terminal: '30', signal: 'Intrare permanentă baterie', expectedValue: '12.6 V' },
          { pin: '86', wireColor: 'sw/bl', crossSection: '0.5', terminal: '15', signal: 'Comandă bobină (contact)', expectedValue: '12.4 V (KL 15)' },
          { pin: '85', wireColor: 'br/ge', crossSection: '0.5', terminal: '85', signal: 'Masă comandată din J623', expectedValue: '< 0.2 V (activ)' },
          { pin: '87', wireColor: 'rt/sw', crossSection: '4.0', terminal: '87', signal: 'Ieșire +12V către bară 87', expectedValue: '12.4–14.4 V (ON)' },
        ],
      },
      // Fuses on rail 87
      {
        id: 'sb3',
        code: 'SB3',
        nameRo: 'Siguranță ECU J623',
        nameEn: 'ECU Power Supply Fuse',
        kind: 'fuse',
        x: 340,
        y: 255,
        w: 96,
        h: 48,
        subtitle: '15A · KL 87',
        description: 'Protejează alimentarea electronicii interne a calculatorului de motor J623.',
        location: 'E-Box compartiment motor (SB)',
        relatedFuse: 'SB3',
        track: 3,
        pins: [
          { pin: '1', wireColor: 'rt/sw', crossSection: '1.5', terminal: '87', signal: 'Bară 87', expectedValue: '12.4 V (ON)' },
          { pin: '2', wireColor: 'rt/li', crossSection: '1.5', terminal: '87', signal: 'Feed J623', expectedValue: '12.4 V (ON)' },
        ],
      },
      {
        id: 'sb5',
        code: 'SB5',
        nameRo: isDiesel ? 'Bujii TDI' : 'Bobine aprindere',
        nameEn: isDiesel ? 'Glow Plug System Fuse' : 'Ignition Coils Fuse',
        kind: 'fuse',
        x: 725,
        y: 255,
        w: 96,
        h: 48,
        subtitle: '30A · KL 87',
        description: isDiesel ? 'Alimentare de putere pentru sistemul de bujii incandescente TDI.' : 'Alimentare de putere +12V pentru bobinele de aprindere (COP).',
        location: 'E-Box compartiment motor (SB)',
        relatedFuse: 'SB5',
        track: 7,
        pins: [
          { pin: '1', wireColor: 'rt/sw', crossSection: '2.5', terminal: '87', signal: 'Bară 87', expectedValue: '12.4 V (ON)' },
          { pin: '2', wireColor: 'sw/vi', crossSection: '2.5', terminal: '87', signal: isDiesel ? 'Feed J179' : 'Feed bobine', expectedValue: '12.4 V (ON)' },
        ],
      },
      {
        id: 'sb6',
        code: 'SB6',
        nameRo: 'Injectoare',
        nameEn: 'Fuel Injectors Main Fuse',
        kind: 'fuse',
        x: 900,
        y: 255,
        w: 96,
        h: 48,
        subtitle: '30A · KL 87',
        description: 'Alimentează rampa de injectoare N30–N33 (cu comandă prin masă/high-side din J623).',
        location: 'E-Box compartiment motor (SB)',
        relatedFuse: 'SB6',
        track: 9,
        pins: [
          { pin: '1', wireColor: 'rt/sw', crossSection: '2.5', terminal: '87', signal: 'Bară 87', expectedValue: '12.4 V (ON)' },
          { pin: '2', wireColor: 'rt/bl', crossSection: '2.5', terminal: '87', signal: 'Feed N30–N33', expectedValue: '12.4 V (ON)' },
        ],
      },
      {
        id: 'sb8',
        code: 'SB8',
        nameRo: 'Lambda & MAF',
        nameEn: 'O2 Sensors, MAF & EVAP Fuse',
        kind: 'fuse',
        x: 1072,
        y: 255,
        w: 108,
        h: 48,
        subtitle: '15A · KL 87',
        description: 'Protejează încălzirea sondelor Lambda (G39), debitmetrul MAF (G70) și electrovalvele auxiliare.',
        location: 'E-Box compartiment motor (SB)',
        relatedFuse: 'SB8',
        track: 11,
        pins: [
          { pin: '1', wireColor: 'rt/sw', crossSection: '1.5', terminal: '87', signal: 'Bară 87', expectedValue: '12.4 V (ON)' },
          { pin: '2', wireColor: 'ge/sw', crossSection: '1.5', terminal: '87', signal: 'Feed G39 / G70', expectedValue: '12.4 V (ON)' },
        ],
      },

      // ECU J623
      {
        id: 'j623',
        code: 'J623',
        nameRo: 'Calculator motor (ECU)',
        nameEn: 'Engine Control Unit',
        nameDe: 'Motorsteuergerät',
        kind: 'ecu',
        x: 320,
        y: 345,
        w: 255,
        h: 235,
        subtitle: engine.ecu,
        connectorBadge: 'T94 / T60',
        description: `Unitatea de management motor pentru ${engine.label} (${engine.family}). Procesează turația (G28), faza (G40), aerul/temperatura și comandă injectoarele și aprinderea/bujii.`,
        location: 'Scut/compartiment pluvial sub parbriz (stânga)',
        commonFaults: ['Apă intrată în mufa mare T94 din cauza scurgerilor înfundate la baza parbrizului.'],
        relatedFuse: 'SB3',
        track: 4,
        litWhen: ['kl15', 'engine_run'],
        pins: [
          { pin: 'T94/3', connector: 'T94', wireColor: 'rt/li', crossSection: '1.5', terminal: '87', signal: 'Alimentare principală din SB3', expectedValue: '12.4–14.4 V' },
          { pin: 'T94/1', connector: 'T94', wireColor: 'br', crossSection: '2.5', terminal: '31', signal: 'Masă motor principală', expectedValue: '< 0.05 V' },
          { pin: 'T60/G28', connector: 'T60', wireColor: 'ws/gn', crossSection: '0.35', terminal: '5V/Hall', signal: 'Semnal turație arbore cotit G28', expectedValue: 'Pulsații 0–5 V (Hall)' },
          { pin: 'T60/G40', connector: 'T60', wireColor: 'bl/ws', crossSection: '0.35', terminal: '5V/Hall', signal: 'Semnal poziție ax came G40', expectedValue: 'Pulsații 0–5 V' },
          { pin: 'T60/G62', connector: 'T60', wireColor: 'br/ws', crossSection: '0.35', terminal: 'NTC', signal: 'Senzor temp. lichid răcire G62', expectedValue: '0.5–4.5 V (~2.5kΩ@20°C)' },
          { pin: 'T94/CAN-H', connector: 'T94', wireColor: 'or/sw', crossSection: '0.35', terminal: 'CAN-H', signal: 'Powertrain CAN High (500 kbps)', expectedValue: '~2.7–3.5 V' },
          { pin: 'T94/CAN-L', connector: 'T94', wireColor: 'or/br', crossSection: '0.35', terminal: 'CAN-L', signal: 'Powertrain CAN Low (500 kbps)', expectedValue: '~1.5–2.3 V' },
        ],
      },

      // Left Sensors column: G28, G40, G62
      {
        id: 'g28',
        code: 'G28',
        nameRo: 'Senzor RPM (Arbore)',
        nameEn: 'Engine Speed Sensor',
        kind: 'sensor',
        x: 68,
        y: 350,
        w: 148,
        h: 72,
        subtitle: 'Hall 5V · 3 pini',
        connectorBadge: 'T3',
        description: 'Măsoară turația și poziția arborelui cotit. Fără semnal G28 valid, ECU nu injectează combustibil și motorul nu pornește.',
        location: 'Bloc motor, lângă volanta / semering arbore cotit',
        commonFaults: ['Oprire bruscă la cald, cod eroare P0321 / P0322.'],
        track: 1,
        litWhen: ['engine_run'],
        pins: [
          { pin: '1', wireColor: 'ge/bl', crossSection: '0.5', terminal: '5V', signal: 'Referință 5V din J623', expectedValue: '5.0 V ± 0.1 V' },
          { pin: '2', wireColor: 'ws/gn', crossSection: '0.35', terminal: 'SIG', signal: 'Semnal dreptunghiular RPM', expectedValue: 'Pulsații 0–5 V (la pornire)' },
          { pin: '3', wireColor: 'br/gr', crossSection: '0.5', terminal: 'GND', signal: 'Masă senzor (J623)', expectedValue: '< 0.05 V' },
        ],
      },
      {
        id: 'g40',
        code: 'G40',
        nameRo: 'Senzor ax came',
        nameEn: 'Camshaft Position Sensor',
        kind: 'sensor',
        x: 68,
        y: 445,
        w: 148,
        h: 72,
        subtitle: 'Hall 5V · 3 pini',
        connectorBadge: 'T3',
        description: 'Determină faza cilindrului 1 pentru injecție secvențială și sincronizarea distribuției.',
        location: 'Chiulasă / capac distribuție',
        commonFaults: ['Cod P0341 / P0016 (întindere lanț distribuție sau senzor defect).'],
        track: 1,
        litWhen: ['engine_run'],
        pins: [
          { pin: '1', wireColor: 'ge/bl', crossSection: '0.5', terminal: '5V', signal: 'Referință 5V', expectedValue: '5.0 V' },
          { pin: '2', wireColor: 'bl/ws', crossSection: '0.35', terminal: 'SIG', signal: 'Semnal Hall', expectedValue: 'Pulsații 0–5 V' },
          { pin: '3', wireColor: 'br/gr', crossSection: '0.5', terminal: 'GND', signal: 'Masă senzor', expectedValue: '< 0.05 V' },
        ],
      },
      {
        id: 'g62',
        code: 'G62',
        nameRo: 'Senzor temp. antigel',
        nameEn: 'Coolant Temp Sensor (NTC)',
        kind: 'sensor',
        x: 68,
        y: 540,
        w: 148,
        h: 70,
        subtitle: 'Termistor NTC · 2 pini',
        connectorBadge: 'T2',
        description: 'Informează ECU despre temperatura motorului pentru corecția amestecului și comanda ventilatoarelor.',
        location: 'Flanșă lichid răcire pe chiulasă',
        track: 1,
        litWhen: ['kl15', 'engine_run'],
        pins: [
          { pin: '1', wireColor: 'br/ws', crossSection: '0.35', terminal: 'NTC', signal: 'Semnal temperatură', expectedValue: '~2.5kΩ (20°C) / ~250Ω (90°C)' },
          { pin: '2', wireColor: 'br/bl', crossSection: '0.35', terminal: 'GND', signal: 'Masă analogică J623', expectedValue: '< 0.05 V' },
        ],
      },

      // Right Actuators: Coils/Glow, Injectors, Lambda/MAF
      {
        id: 'coils',
        code: actCode,
        nameRo: actLabel,
        nameEn: isDiesel ? 'Glow Plug Control & Plugs' : 'Ignition Coils (Cyl 1–4)',
        kind: isDiesel ? 'module' : 'coil',
        x: 685,
        y: 350,
        w: 175,
        h: 118,
        subtitle: actSub,
        connectorBadge: isDiesel ? 'T10 / J179' : '4× T4',
        description: isDiesel
          ? 'Unitatea J179 controlează prin PWM bujiile incandescente ceramice/metalice Q10–Q13 la pornire și în regenerare DPF.'
          : '4 bobine individuale cu tranzistor integrat, alimentate prin SB5 și declanșate de impulsuri 5V din ECU J623.',
        location: 'Partea superioară a chiulasei (capac culbutori)',
        commonFaults: isDiesel ? ['Bujie arsă → cod P0671–P0674; verificați rezistența < 1.5 Ω.'] : ['Rateuri (misfire) P0301–P0304 la accelerare în sarcină.'],
        relatedFuse: 'SB5',
        track: 7,
        litWhen: ['engine_run'],
        pins: [
          { pin: '1', wireColor: 'sw/vi', crossSection: '2.5', terminal: '87', signal: 'Alimentare +12V din SB5', expectedValue: '12.4–14.4 V' },
          { pin: '2', wireColor: 'br', crossSection: '1.5', terminal: '31', signal: 'Masă putere (capac motor)', expectedValue: '< 0.05 V' },
          { pin: '3', wireColor: 'li/rt', crossSection: '0.5', terminal: 'SIG', signal: 'Declanșare din J623 (PWM/5V)', expectedValue: 'Pulsații 0–5 V' },
        ],
      },
      {
        id: 'injectors',
        code: 'N30–N33',
        nameRo: 'Injectoare cilindri 1–4',
        nameEn: 'Fuel Injectors (Cyl 1–4)',
        kind: 'actuator',
        x: 875,
        y: 350,
        w: 155,
        h: 118,
        subtitle: isDiesel ? 'Common Rail Piezo/Solenoid' : 'GDI / MPI High-Pressure',
        connectorBadge: '4× T2',
        description: 'Injectoarele de combustibil comandate sincron de J623. Pentru măsurarea exactă a impulsului se recomandă osciloscopul.',
        location: 'Chiulasă / rampă injecție',
        relatedFuse: 'SB6',
        track: 9,
        litWhen: ['engine_run'],
        pins: [
          { pin: '1', wireColor: 'rt/bl', crossSection: '1.5', terminal: '87', signal: 'Feed +12V / High-side (SB6)', expectedValue: '12.4 V (ON)' },
          { pin: '2', wireColor: 'gn/ge', crossSection: '1.0', terminal: 'CTRL', signal: 'Comandă PWM injector din J623', expectedValue: 'Pulsații (osciloscop)' },
        ],
      },
      {
        id: 'g39_g70',
        code: 'G39 / G70',
        nameRo: 'Sondă Lambda & MAF',
        nameEn: 'O2 Sensor & Air Mass Sensor',
        kind: 'sensor',
        x: 1045,
        y: 350,
        w: 165,
        h: 118,
        subtitle: mafLabel,
        connectorBadge: 'T6 / T5',
        description: 'Sonda Lambda cu bandă largă (G39) și debitmetrul / senzorul MAP (G70) asigură bucla închisă a amestecului și controlul emisiilor.',
        location: 'Evacuare înainte de catalizator (G39) & Admisie (G70)',
        relatedFuse: 'SB8',
        track: 11,
        litWhen: ['kl15', 'engine_run'],
        pins: [
          { pin: '1', wireColor: 'ge/sw', crossSection: '1.0', terminal: '87', signal: 'Alimentare rezistență încălzire (SB8)', expectedValue: '12.4 V (ON)' },
          { pin: '2', wireColor: 'gr/ws', crossSection: '0.5', terminal: 'SIG', signal: 'Semnal aer / O2 către J623', expectedValue: 'Variabil cu sarcina' },
        ],
      },

      // Throttle Body J338
      {
        id: 'j338',
        code: 'J338',
        nameRo: 'Clapetă accelerație (ETC)',
        nameEn: 'Throttle Valve Control Module',
        kind: 'actuator',
        x: 685,
        y: 525,
        w: 220,
        h: 78,
        subtitle: 'Motor DC + Dual Pot. G187/G188',
        connectorBadge: 'T6',
        description: 'Clapetă electronică drive-by-wire comandată în punte H de ECU J623, cu doi senzori redundanți de poziție.',
        location: 'Galerie de admisie',
        track: 7,
        litWhen: ['kl15', 'engine_run'],
        pins: [
          { pin: '1/4', wireColor: 'gn/bl', crossSection: '0.75', terminal: 'M+/M-', signal: 'Motor DC clapetă (PWM)', expectedValue: 'PWM ±12 V' },
          { pin: '2/6', wireColor: 'ws/ge', crossSection: '0.35', terminal: '5V/SIG', signal: 'Senzori G187 & G188', expectedValue: '0.5–4.5 V complementar' },
        ],
      },
    ],
    wires: [
      { id: 'e-30-rel', fromComponentId: 'r30', toComponentId: 'j271', colorCode: 'rt', crossSection: '4.0', terminal: '30', signalName: 'Feed baterie → Releu J271', points: [{ x: 135, y: 60 }, { x: 135, y: 130 }], expectedVoltage: '12.6 V', simActiveWhen: ['always'] },
      { id: 'e-15-rel', fromComponentId: 'r15', toComponentId: 'j271', colorCode: 'sw/bl', crossSection: '0.5', terminal: '15', signalName: 'Comandă KL 15 → Releu bobină 86', points: [{ x: 205, y: 98 }, { x: 205, y: 130 }], expectedVoltage: '12.4 V (KL 15)', simActiveWhen: ['kl15'] },
      { id: 'e-rel-87', fromComponentId: 'j271', toComponentId: 'r87', colorCode: 'rt/sw', crossSection: '4.0', terminal: '87', signalName: 'Ieșire 87 → Bară alimentare motor', points: [{ x: 236, y: 175 }, { x: 318, y: 175 }, { x: 318, y: 225 }], expectedVoltage: '12.4–14.4 V (ON)', simActiveWhen: ['kl15', 'engine_run'], brokenWhenFault: 'f_j271' },

      // Rail 87 -> Fuses
      { id: 'e-87-sb3', fromComponentId: 'r87', toComponentId: 'sb3', colorCode: 'rt/sw', crossSection: '1.5', terminal: '87', signalName: 'Feed SB3', points: [{ x: 388, y: 225 }, { x: 388, y: 255 }], expectedVoltage: '12.4 V', simActiveWhen: ['kl15', 'engine_run'], fuseRef: 'SB3', brokenWhenFault: 'f_j271' },
      { id: 'e-sb3-ecu', fromComponentId: 'sb3', toComponentId: 'j623', colorCode: 'rt/li', crossSection: '1.5', terminal: '87', signalName: 'Alimentare ECU J623', points: [{ x: 388, y: 303 }, { x: 388, y: 345 }], expectedVoltage: '12.4 V', simActiveWhen: ['kl15', 'engine_run'], fuseRef: 'SB3', brokenWhenFault: 'f_j271' },
      { id: 'e-87-sb5', fromComponentId: 'r87', toComponentId: 'sb5', colorCode: 'rt/sw', crossSection: '2.5', terminal: '87', signalName: 'Feed SB5', points: [{ x: 773, y: 225 }, { x: 773, y: 255 }], expectedVoltage: '12.4 V', simActiveWhen: ['kl15', 'engine_run'], fuseRef: 'SB5', brokenWhenFault: 'f_j271' },
      { id: 'e-sb5-coils', fromComponentId: 'sb5', toComponentId: 'coils', colorCode: 'sw/vi', crossSection: '2.5', terminal: '87', signalName: isDiesel ? 'Alimentare J179/Bujii' : 'Alimentare Bobine', points: [{ x: 773, y: 303 }, { x: 773, y: 350 }], expectedVoltage: '12.4 V', simActiveWhen: ['kl15', 'engine_run'], fuseRef: 'SB5', brokenWhenFault: 'f_sb5' },
      { id: 'e-87-sb6', fromComponentId: 'r87', toComponentId: 'sb6', colorCode: 'rt/sw', crossSection: '2.5', terminal: '87', signalName: 'Feed SB6', points: [{ x: 948, y: 225 }, { x: 948, y: 255 }], expectedVoltage: '12.4 V', simActiveWhen: ['kl15', 'engine_run'], fuseRef: 'SB6', brokenWhenFault: 'f_j271' },
      { id: 'e-sb6-inj', fromComponentId: 'sb6', toComponentId: 'injectors', colorCode: 'rt/bl', crossSection: '2.5', terminal: '87', signalName: 'Alimentare Injectoare N30–N33', points: [{ x: 948, y: 303 }, { x: 948, y: 350 }], expectedVoltage: '12.4 V', simActiveWhen: ['kl15', 'engine_run'], fuseRef: 'SB6', brokenWhenFault: 'f_j271' },
      { id: 'e-87-sb8', fromComponentId: 'r87', toComponentId: 'sb8', colorCode: 'rt/sw', crossSection: '1.5', terminal: '87', signalName: 'Feed SB8', points: [{ x: 1123, y: 225 }, { x: 1123, y: 255 }], expectedVoltage: '12.4 V', simActiveWhen: ['kl15', 'engine_run'], fuseRef: 'SB8', brokenWhenFault: 'f_j271' },
      { id: 'e-sb8-o2', fromComponentId: 'sb8', toComponentId: 'g39_g70', colorCode: 'ge/sw', crossSection: '1.5', terminal: '87', signalName: 'Încălzire Lambda & Feed MAF', points: [{ x: 1123, y: 303 }, { x: 1123, y: 350 }], expectedVoltage: '12.4 V', simActiveWhen: ['kl15', 'engine_run'], fuseRef: 'SB8', brokenWhenFault: 'f_sb8' },

      // Sensors -> ECU (generous 104px channel for wire labels)
      { id: 'e-g28-ecu', fromComponentId: 'g28', toComponentId: 'j623', colorCode: 'ws/gn', crossSection: '0.35', terminal: 'Hall', signalName: 'Semnal RPM G28 → J623', points: [{ x: 216, y: 386 }, { x: 320, y: 386 }], expectedVoltage: '0–5 V pulse', simActiveWhen: ['engine_run'] },
      { id: 'e-g40-ecu', fromComponentId: 'g40', toComponentId: 'j623', colorCode: 'bl/ws', crossSection: '0.35', terminal: 'Hall', signalName: 'Semnal Ax Came G40 → J623', points: [{ x: 216, y: 480 }, { x: 320, y: 480 }], expectedVoltage: '0–5 V pulse', simActiveWhen: ['engine_run'] },
      { id: 'e-g62-ecu', fromComponentId: 'g62', toComponentId: 'j623', colorCode: 'br/ws', crossSection: '0.35', terminal: 'NTC', signalName: 'Temp. Antigel G62 → J623', points: [{ x: 216, y: 560 }, { x: 320, y: 560 }], expectedVoltage: '0.5–4.5 V', simActiveWhen: ['kl15', 'engine_run'] },

      // ECU -> Actuators control
      { id: 'e-ecu-coils', fromComponentId: 'j623', toComponentId: 'coils', colorCode: 'li/rt', crossSection: '0.5', terminal: 'CTRL', signalName: isDiesel ? 'Comandă PWM J179' : 'Trigger aprindere N70–N292', points: [{ x: 575, y: 400 }, { x: 685, y: 400 }], expectedVoltage: 'Pulsații 0–5 V', simActiveWhen: ['engine_run'], brokenWhenFault: 'f_j271' },
      { id: 'e-ecu-inj', fromComponentId: 'j623', toComponentId: 'injectors', colorCode: 'gn/ge', crossSection: '1.0', terminal: 'CTRL', signalName: 'Comandă injecție N30–N33', points: [{ x: 575, y: 430 }, { x: 640, y: 430 }, { x: 640, y: 495 }, { x: 950, y: 495 }, { x: 950, y: 468 }], expectedVoltage: 'PWM injectoare', simActiveWhen: ['engine_run'], brokenWhenFault: 'f_j271' },
      { id: 'e-ecu-o2', fromComponentId: 'j623', toComponentId: 'g39_g70', colorCode: 'gr/ws', crossSection: '0.5', terminal: 'SIG', signalName: 'Feedback Lambda / MAF', points: [{ x: 575, y: 452 }, { x: 620, y: 452 }, { x: 620, y: 635 }, { x: 1125, y: 635 }, { x: 1125, y: 468 }], expectedVoltage: 'Variabil 0–5 V', simActiveWhen: ['engine_run'] },
      { id: 'e-ecu-j338', fromComponentId: 'j623', toComponentId: 'j338', colorCode: 'gn/bl', crossSection: '0.75', terminal: 'ETC', signalName: 'Comandă clapetă J338 (PWM + feedback)', points: [{ x: 575, y: 558 }, { x: 685, y: 558 }], expectedVoltage: 'PWM ±12 V', simActiveWhen: ['kl15', 'engine_run'] },

      // Grounds
      { id: 'e-gnd-j623', fromComponentId: 'j623', toComponentId: 'r31', colorCode: 'br', crossSection: '2.5', terminal: '31', signalName: 'Masă principală ECU J623', points: [{ x: 420, y: 580 }, { x: 420, y: 690 }], expectedVoltage: '< 0.05 V', simActiveWhen: ['always'], isGround: true },
      { id: 'e-gnd-coils', fromComponentId: 'coils', toComponentId: 'r31', colorCode: 'br', crossSection: '1.5', terminal: '31', signalName: 'Masă bobine / J179', points: [{ x: 695, y: 468 }, { x: 695, y: 510 }, { x: 655, y: 510 }, { x: 655, y: 690 }], expectedVoltage: '< 0.05 V', simActiveWhen: ['always'], isGround: true },
      { id: 'e-gnd-j338', fromComponentId: 'j338', toComponentId: 'r31', colorCode: 'br', crossSection: '0.5', terminal: '31', signalName: 'Masă logică J338', points: [{ x: 795, y: 603 }, { x: 795, y: 690 }], expectedVoltage: '< 0.05 V', simActiveWhen: ['always'], isGround: true },
    ],
    availableSimControls: ['kl15', 'engine_run'],
    faultOptions: [
      { id: 'f_j271', label: `Releu ${isDiesel ? 'J317' : 'J271'} defect`, description: 'Pierderea barei de alimentare Terminal 87 — niciun injector, bobină sau senzor activ nu primește +12V.' },
      { id: 'f_sb5', label: 'Siguranță SB5 arsă (30A)', description: isDiesel ? 'Lipsă alimentare bujii incandescente J179.' : 'Lipsă alimentare +12V la bobinele de aprindere (motorul învârte dar nu pornește).', affectedFuse: 'SB5' },
      { id: 'f_sb8', label: 'Siguranță SB8 arsă (15A)', description: 'Pierdere alimentare sonde Lambda / MAF / EVAP.', affectedFuse: 'SB8' },
    ],
    diagnosticChecklist: [
      'Puneți contactul și verificați dacă releul principal alimentează linia Terminal 87 (12.4 V pe SB3/SB5/SB6/SB8).',
      'Dacă motorul învârte dar nu pornește: verificați turația afișată live în diagnoză (G28 RPM > 180 rpm la demaraj).',
      'Testați continuitatea masei ECU (br) sub sarcină (< 0.05 V cădere față de bateria −).',
      'Nu deconectați senzori și nu folosiți lampă cu bec cu filament pe firele de 5V ale G28/G40!',
    ],
    legendNotes: [
      '87 = Linie +12V comutată prin releul principal motor (rt/sw)',
      '5V = Referință stabilizată din ECU către senzorii Hall G28 / G40',
      'or/sw & or/br = Powertrain CAN Bus (500 kbps)',
    ],
  };
}

function buildPowerDiagram(baseTag: string, gen: ModelGeneration, verified: boolean): SchematicDiagram {
  return {
    id: `${gen.id}-power`,
    systemId: 'power',
    title: 'Alimentare, Încărcare, Pornire & Distribuție SA/SB/SC',
    subtitle: `${baseTag} · Baterie A → SA/SB/SC → Alternator C · Demaror B`,
    erwinDocCode: `SL-${gen.architecture}-PWR-01`,
    provenance: verified ? 'verified_ref' : 'platform_ref',
    provenanceNote: verified
      ? 'Structură de distribuție cu siguranțe SB/SC aliniată la VW Golf 7 MQB. Verificați schema completă în tabul „Siguranțe”.'
      : `Arhitectură tipică de distribuție a energiei ${gen.architecture} (${gen.platform}).`,
    width: 1180,
    height: 680,
    trackCount: 10,
    rails: [
      { id: 'r30', label: '30', description: 'Bară Baterie +12V Direct', y: 65, x1: 60, x2: 1120, color: '#dc2626', terminal: '30', simActiveWhen: ['always'] },
      { id: 'r31', label: '31', description: 'Șasiu / Caroserie (GND)', y: 615, x1: 60, x2: 1120, color: '#7c4a21', terminal: '31', simActiveWhen: ['always'] },
    ],
    components: [
      {
        id: 'batt', code: 'A', nameRo: 'Baterie 12V (AGM / EFB)', nameEn: '12V Battery', kind: 'battery', x: 85, y: 170, w: 175, h: 120,
        subtitle: 'Terminal 30 / 31 · J367 BMS', connectorBadge: 'SA / BMS',
        description: 'Bateria principală de 12V. Pe MQB/MLB cu Start-Stop, senzorul de baterie J367 este integrat pe borna negativă.',
        location: 'Compartiment motor stânga (sau portbagaj la anumite modele MLB/Audi)',
        track: 1, litWhen: ['always'],
        pins: [
          { pin: '+', wireColor: 'rt', crossSection: '35.0', terminal: '30', signal: '+12V direct către panoul SA', expectedValue: '12.5–12.7 V (oprit)' },
          { pin: '-', wireColor: 'br', crossSection: '35.0', terminal: '31', signal: 'Masă principală prin J367', expectedValue: '0.00 V' },
        ],
      },
      {
        id: 'j367', code: 'J367', nameRo: 'Senzor monitorizare baterie (BDM)', nameEn: 'Battery Monitoring Module', kind: 'sensor', x: 85, y: 390, w: 175, h: 80,
        subtitle: 'LIN Bus → J533 Gateway', connectorBadge: 'T2',
        description: 'Măsoară curentul, tensiunea și temperatura bateriei pentru managementul încărcării și Start-Stop.',
        location: 'Pe borna negativă (−) a bateriei',
        track: 1, litWhen: ['kl15', 'engine_run'],
        pins: [
          { pin: '1', wireColor: 'li/ws', crossSection: '0.35', terminal: 'LIN', signal: 'Date stare baterie → J533', expectedValue: 'Pulsații 0–12 V' },
          { pin: '2', wireColor: 'rt/vi', crossSection: '0.35', terminal: '30', signal: 'Referință tensiune +12V', expectedValue: '12.6 V' },
        ],
      },
      {
        id: 'sa_box', code: 'SA', nameRo: 'Bloc siguranțe putere (SA)', nameEn: 'High-Current Fuse Strip SA', kind: 'fuse', x: 350, y: 120, w: 220, h: 120,
        subtitle: 'SA1 Alt 175A · SA2 EPS 80A · SB/SC', connectorBadge: 'Strip Fuses',
        description: 'Siguranțe de putere cu șurub situate în fața cutiei E-box din compartimentul motor.',
        location: 'Frontul cutiei E-Box, lângă baterie',
        track: 4, litWhen: ['always'],
        pins: [
          { pin: 'SA1', wireColor: 'rt', crossSection: '25.0', terminal: 'B+', signal: 'Alternator C', expectedValue: '14.2 V (pornit)' },
          { pin: 'SA2', wireColor: 'rt', crossSection: '16.0', terminal: '30', signal: 'Servodirecție electrică J500', expectedValue: '12.6 V' },
          { pin: 'SA-SB', wireColor: 'rt', crossSection: '10.0', terminal: '30', signal: 'Alimentare panou SB', expectedValue: '12.6 V' },
          { pin: 'SA-SC', wireColor: 'rt', crossSection: '10.0', terminal: '30', signal: 'Alimentare panou SC interior', expectedValue: '12.6 V' },
        ],
      },
      {
        id: 'alt', code: 'C', nameRo: 'Alternator & Regulator (C1)', nameEn: 'Alternator / Generator', kind: 'motor', x: 690, y: 145, w: 185, h: 110,
        subtitle: 'B+ · LIN (C1 → J533)', connectorBadge: 'B+ / T2',
        description: 'Asigură încărcarea bateriei (13.8–14.8 V adaptiv pe AGM/EFB). Controlul excitației se face prin LIN Bus de la J533/J623.',
        location: 'Lateral față motor (curea accesorii)',
        track: 7, litWhen: ['engine_run'],
        pins: [
          { pin: 'B+', wireColor: 'rt', crossSection: '25.0', terminal: '30', signal: 'Ieșire curent încărcare', expectedValue: '13.8–14.6 V (pornit)' },
          { pin: 'LIN', wireColor: 'li/ws', crossSection: '0.35', terminal: 'LIN', signal: 'Reglare tensiune (smart charge)', expectedValue: 'Pulsații 0–12 V' },
        ],
      },
      {
        id: 'starter', code: 'B', nameRo: 'Electromotor (Demaror)', nameEn: 'Starter Motor', kind: 'motor', x: 930, y: 145, w: 175, h: 110,
        subtitle: 'KL 30 direct · KL 50 comandă', connectorBadge: 'B+ / T1',
        description: 'Demaror acționat prin releul de pornire J906/J907 pe linia Terminal 50.',
        location: 'Îmbinare motor – cutie viteze',
        track: 9, litWhen: ['engine_run'],
        pins: [
          { pin: '30', wireColor: 'sw/rt', crossSection: '35.0', terminal: '30', signal: 'Alimentare directă baterie', expectedValue: '12.6 V' },
          { pin: '50', wireColor: 'rt/sw', crossSection: '2.5', terminal: '50', signal: 'Solenoid demaror', expectedValue: '10–12 V (demaraj)' },
        ],
      },
      {
        id: 'sb_panel', code: 'SB', nameRo: 'Tablou motor (SB)', nameEn: 'Engine Bay Fuse Box', kind: 'module', x: 350, y: 345, w: 185, h: 115,
        subtitle: 'ABS · ECU · Ventilator · Injectoare', connectorBadge: 'E-Box',
        description: 'Distribuție principală în compartimentul motor. Apăsați „Siguranțe” în meniul din stânga pentru tabelul detaliat.',
        location: 'Lângă baterie (E-Box)',
        relatedFuse: 'SB1',
        track: 4, litWhen: ['always'],
        pins: [
          { pin: 'IN', wireColor: 'rt', crossSection: '10.0', terminal: '30', signal: 'Feed din SA', expectedValue: '12.6 V' },
        ],
      },
      {
        id: 'sc_panel', code: 'SC', nameRo: 'Tablou interior (SC)', nameEn: 'Interior Fuse Box', kind: 'module', x: 600, y: 345, w: 195, h: 115,
        subtitle: 'BCM · Gateway · OBD · Climă · Uși', connectorBadge: 'Sub bord',
        description: 'Distribuție habitaclu sub bord stânga (Terminal 30 & Terminal 15 comutat prin releu).',
        location: 'Sub bord partea șoferului',
        relatedFuse: 'SC5',
        track: 6, litWhen: ['always'],
        pins: [
          { pin: 'IN-30', wireColor: 'rt', crossSection: '10.0', terminal: '30', signal: 'Feed din SA', expectedValue: '12.6 V' },
          { pin: 'IN-15', wireColor: 'sw', crossSection: '4.0', terminal: '15', signal: 'Feed contact din releul KL15', expectedValue: '12.4 V (KL 15)' },
        ],
      },
      {
        id: 'j329', code: 'J329', nameRo: 'Releu contact (Terminal 15)', nameEn: 'Terminal 15 Relay', kind: 'relay', x: 865, y: 345, w: 185, h: 115,
        subtitle: 'KL 30 → Bară KL 15', connectorBadge: 'SC / E-Box',
        description: 'Comută barele de contact (+12V KL 15) pentru tabloul interior SC și modulele de confort/siguranță.',
        location: 'Suport relee sub bord / E-box',
        track: 9, litWhen: ['kl15', 'engine_run'],
        pins: [
          { pin: '30', wireColor: 'rt', crossSection: '4.0', terminal: '30', signal: 'Alimentare permanentă', expectedValue: '12.6 V' },
          { pin: '87', wireColor: 'sw', crossSection: '4.0', terminal: '15', signal: 'Ieșire către consumatori KL15', expectedValue: '12.4 V (KL 15)' },
        ],
      },
    ],
    wires: [
      { id: 'p-bat-30', fromComponentId: 'batt', toComponentId: 'r30', colorCode: 'rt', crossSection: '35.0', terminal: '30', signalName: '+12V Baterie → Bară 30', points: [{ x: 170, y: 170 }, { x: 170, y: 65 }], expectedVoltage: '12.6 V', simActiveWhen: ['always'] },
      { id: 'p-30-sa', fromComponentId: 'r30', toComponentId: 'sa_box', colorCode: 'rt', crossSection: '25.0', terminal: '30', signalName: 'Bară 30 → Panou SA', points: [{ x: 460, y: 65 }, { x: 460, y: 120 }], expectedVoltage: '12.6 V', simActiveWhen: ['always'] },
      { id: 'p-sa-alt', fromComponentId: 'sa_box', toComponentId: 'alt', colorCode: 'rt', crossSection: '25.0', terminal: 'B+', signalName: 'SA1 (175A) ↔ Alternator C', points: [{ x: 570, y: 185 }, { x: 690, y: 185 }], expectedVoltage: '14.2 V (pornit)', simActiveWhen: ['engine_run'] },
      { id: 'p-30-st', fromComponentId: 'r30', toComponentId: 'starter', colorCode: 'rt', crossSection: '35.0', terminal: '30', signalName: 'Cablu gros demaror B', points: [{ x: 1018, y: 65 }, { x: 1018, y: 145 }], expectedVoltage: '12.6 V', simActiveWhen: ['always'] },
      { id: 'p-sa-sb', fromComponentId: 'sa_box', toComponentId: 'sb_panel', colorCode: 'rt', crossSection: '10.0', terminal: '30', signalName: 'Feed panou motor SB', points: [{ x: 440, y: 240 }, { x: 440, y: 345 }], expectedVoltage: '12.6 V', simActiveWhen: ['always'] },
      { id: 'p-sa-sc', fromComponentId: 'sa_box', toComponentId: 'sc_panel', colorCode: 'rt', crossSection: '10.0', terminal: '30', signalName: 'Feed panou interior SC', points: [{ x: 520, y: 240 }, { x: 520, y: 295 }, { x: 660, y: 295 }, { x: 660, y: 345 }], expectedVoltage: '12.6 V', simActiveWhen: ['always'] },
      { id: 'p-j329-sc', fromComponentId: 'j329', toComponentId: 'sc_panel', colorCode: 'sw', crossSection: '4.0', terminal: '15', signalName: 'Ieșire KL 15 (J329 → SC)', points: [{ x: 865, y: 405 }, { x: 795, y: 405 }], expectedVoltage: '12.4 V (KL 15)', simActiveWhen: ['kl15', 'engine_run'] },
      { id: 'p-30-j329', fromComponentId: 'r30', toComponentId: 'j329', colorCode: 'rt', crossSection: '4.0', terminal: '30', signalName: 'Bară 30 → Releu J329', points: [{ x: 900, y: 65 }, { x: 900, y: 345 }], expectedVoltage: '12.6 V', simActiveWhen: ['always'] },
      { id: 'p-gnd-bat', fromComponentId: 'batt', toComponentId: 'j367', colorCode: 'br', crossSection: '35.0', terminal: '31', signalName: 'Minus baterie prin J367', points: [{ x: 170, y: 290 }, { x: 170, y: 390 }], expectedVoltage: '0.00 V', simActiveWhen: ['always'], isGround: true },
      { id: 'p-gnd-31', fromComponentId: 'j367', toComponentId: 'r31', colorCode: 'br', crossSection: '35.0', terminal: '31', signalName: 'Șasiu principal GND', points: [{ x: 170, y: 470 }, { x: 170, y: 615 }], expectedVoltage: '< 0.05 V', simActiveWhen: ['always'], isGround: true },
      { id: 'p-gnd-alt', fromComponentId: 'alt', toComponentId: 'r31', colorCode: 'br', crossSection: '25.0', terminal: '31', signalName: 'Masă bloc motor / alternator', points: [{ x: 825, y: 255 }, { x: 825, y: 615 }], expectedVoltage: '< 0.05 V', simActiveWhen: ['always'], isGround: true },
    ],
    availableSimControls: ['kl15', 'engine_run'],
    faultOptions: [],
    diagnosticChecklist: [
      'Tensiune sănătoasă baterie AGM/EFB în repaus: 12.5–12.7 V. Cu motor pornit: 13.8–14.8 V.',
      'La schimbarea bateriei pe MQB/MLB cu J367, adaptați capacitatea și tipul bateriei (BEM coding) din Gateway J533.',
      'Verificați strângerea șuruburilor siguranțelor strip din panoul SA (oxidarea provoacă încălzire și căderi mari de tensiune).',
    ],
    legendNotes: ['SA = Siguranțe putere (50A–200A) · SB = Compartiment motor · SC = Habitaclu'],
  };
}

function buildCanBusDiagram(baseTag: string, gen: ModelGeneration, verified: boolean): SchematicDiagram {
  return {
    id: `${gen.id}-canbus`,
    systemId: 'canbus',
    title: 'Rețea CAN Bus, LIN & Mufă Diagnoză OBD-II (T16)',
    subtitle: `${baseTag} · CAN Gateway J533 · Powertrain / Comfort / Infotainment CAN`,
    erwinDocCode: `SL-${gen.architecture}-CAN-01`,
    provenance: verified ? 'verified_ref' : 'platform_ref',
    provenanceNote: verified
      ? 'Siguranțele SC5 (5A Gateway J533) și SC35 (10A OBD-II T16) sunt aliniate la VW Golf 7 MQB. Pinii standard OBD-II ISO 15031 sunt universali (4/5=GND, 6=CAN-H, 14=CAN-L, 16=+12V).'
      : `Topologie CAN/LIN standard VAG (${gen.architecture}).`,
    width: 1180,
    height: 680,
    trackCount: 10,
    rails: [
      { id: 'r30', label: '30', description: '+12V Permanent', y: 60, x1: 60, x2: 1120, color: '#dc2626', terminal: '30', simActiveWhen: ['always'] },
      { id: 'r31', label: '31', description: 'Masă / GND', y: 615, x1: 60, x2: 1120, color: '#7c4a21', terminal: '31', simActiveWhen: ['always'] },
    ],
    components: [
      {
        id: 't16', code: 'T16', nameRo: 'Mufă diagnoză OBD-II', nameEn: 'Diagnostic Socket OBD-II', kind: 'connector', x: 85, y: 245, w: 170, h: 155,
        subtitle: 'Pin 6/14 CAN · Pin 16 +12V', connectorBadge: 'T16 (SC35)',
        description: 'Interfață de diagnoză sub bord. Conduce liniile Diagnostic CAN direct către Gateway J533.',
        location: 'Sub bord stânga, zona picioare șofer',
        relatedFuse: 'SC35',
        track: 1, litWhen: ['always'],
        pins: [
          { pin: 'T16/4 & 5', wireColor: 'br', crossSection: '0.5', terminal: '31', signal: 'Masă șasiu & semnal', expectedValue: '< 0.05 V' },
          { pin: 'T16/6', wireColor: 'or/sw', crossSection: '0.35', terminal: 'CAN-H', signal: 'Diagnostic CAN High', expectedValue: '~2.7–3.5 V' },
          { pin: 'T16/14', wireColor: 'or/br', crossSection: '0.35', terminal: 'CAN-L', signal: 'Diagnostic CAN Low', expectedValue: '~1.5–2.3 V' },
          { pin: 'T16/16', wireColor: 'rt/vi', crossSection: '0.5', terminal: '30', signal: '+12V permanent (SC35)', expectedValue: '12.6 V' },
        ],
      },
      {
        id: 'j533', code: 'J533', nameRo: 'CAN Gateway', nameEn: 'Data Bus Diagnostic Interface', kind: 'ecu', x: 375, y: 225, w: 230, h: 195,
        subtitle: 'T20 · Hub central magistrale', connectorBadge: 'SC5 (5A)',
        description: 'Coordonează și traduce mesajele între toate rețelele CAN (Powertrain, Comfort, Infotainment, Extended/ADAS) și LIN (Alternator/BMS).',
        location: 'Sub bord lângă coloana de volan',
        commonFaults: ['Dacă VCDS nu poate accesa modulele, verificați SC5 (5A) și rezistența 60 Ω între CAN-H și CAN-L (cu bateria deconectată).'],
        relatedFuse: 'SC5',
        track: 4, litWhen: ['always'],
        pins: [
          { pin: 'T20/1', wireColor: 'rt/ge', crossSection: '0.5', terminal: '30', signal: 'Alimentare permanentă (SC5)', expectedValue: '12.6 V' },
          { pin: 'T20/6-16', wireColor: 'or/sw', crossSection: '0.35', terminal: 'CAN-H', signal: 'Powertrain CAN (500 kbps)', expectedValue: '60 Ω (H↔L, oprit)' },
          { pin: 'T20/5-15', wireColor: 'or/br', crossSection: '0.35', terminal: 'CAN-L', signal: 'Powertrain CAN Low', expectedValue: '~1.5–2.3 V' },
        ],
      },
      {
        id: 'can_pt', code: 'PT-CAN', nameRo: 'Powertrain CAN (500 kbps)', nameEn: 'Propulsion / Drive CAN', kind: 'module', x: 745, y: 145, w: 315, h: 100,
        subtitle: 'J623 Motor · J104 ABS · J743 DSG · J500 EPS', connectorBadge: 'or/sw + or/br',
        description: 'Magistrală rapidă de propulsie și siguranță. Rezistoare terminale de 120 Ω → ~60 Ω măsurați între CAN-H și CAN-L.',
        location: 'Compartiment motor / Habitaclu',
        track: 8, litWhen: ['kl15', 'engine_run'],
        pins: [
          { pin: 'H', wireColor: 'or/sw', crossSection: '0.35', terminal: 'CAN-H', signal: 'Drive CAN High', expectedValue: '~2.7–3.5 V' },
          { pin: 'L', wireColor: 'or/br', crossSection: '0.35', terminal: 'CAN-L', signal: 'Drive CAN Low', expectedValue: '~1.5–2.3 V' },
        ],
      },
      {
        id: 'can_cf', code: 'CF-CAN', nameRo: 'Comfort / Body CAN', nameEn: 'Convenience CAN Bus', kind: 'module', x: 745, y: 280, w: 315, h: 100,
        subtitle: 'J519 BCM · J255 Climă · J386/J387 Uși · J285', connectorBadge: 'or/gn + or/br',
        description: 'Rețea de confort și caroserie. Permite trezirea modulelor (Wake-up) și controlul centralizat.',
        location: 'Habitaclu / Uși',
        track: 8, litWhen: ['always'],
        pins: [
          { pin: 'H', wireColor: 'or/gn', crossSection: '0.35', terminal: 'CAN-H', signal: 'Comfort CAN High', expectedValue: '~2.5–3.2 V' },
          { pin: 'L', wireColor: 'or/br', crossSection: '0.35', terminal: 'CAN-L', signal: 'Comfort CAN Low', expectedValue: '~1.8–2.5 V' },
        ],
      },
      {
        id: 'can_inf', code: 'INF-CAN', nameRo: 'Infotainment / Extended CAN', nameEn: 'Infotainment & ADAS CAN', kind: 'module', x: 745, y: 415, w: 315, h: 100,
        subtitle: 'J794 MIB · J428 ACC · R242 Cameră · J446 PDC', connectorBadge: 'or/li + or/br',
        description: 'Rețea dedicată infotainment și sistemelor de asistență (ADAS).',
        location: 'Consolă / Parbriz / Bară față',
        track: 8, litWhen: ['kl15'],
        pins: [
          { pin: 'H', wireColor: 'or/li', crossSection: '0.35', terminal: 'CAN-H', signal: 'Infotainment CAN High', expectedValue: '~2.6–3.4 V' },
          { pin: 'L', wireColor: 'or/br', crossSection: '0.35', terminal: 'CAN-L', signal: 'Infotainment CAN Low', expectedValue: '~1.6–2.4 V' },
        ],
      },
    ],
    wires: [
      { id: 'c-30-t16', fromComponentId: 'r30', toComponentId: 't16', colorCode: 'rt/vi', crossSection: '0.5', terminal: '30', signalName: '+12V OBD (SC35)', points: [{ x: 170, y: 60 }, { x: 170, y: 245 }], expectedVoltage: '12.6 V', simActiveWhen: ['always'], fuseRef: 'SC35' },
      { id: 'c-30-gw', fromComponentId: 'r30', toComponentId: 'j533', colorCode: 'rt/ge', crossSection: '0.5', terminal: '30', signalName: '+12V Gateway (SC5)', points: [{ x: 490, y: 60 }, { x: 490, y: 225 }], expectedVoltage: '12.6 V', simActiveWhen: ['always'], fuseRef: 'SC5' },
      { id: 'c-obd-gw', fromComponentId: 't16', toComponentId: 'j533', colorCode: 'or/sw', crossSection: '0.35', terminal: 'CAN', signalName: 'Diagnostic CAN (H/L torsadat)', points: [{ x: 255, y: 320 }, { x: 375, y: 320 }], expectedVoltage: 'Diff. 60 Ω', simActiveWhen: ['always'], isBus: true },
      { id: 'c-gw-pt', fromComponentId: 'j533', toComponentId: 'can_pt', colorCode: 'or/sw', crossSection: '0.35', terminal: 'CAN-PT', signalName: 'Powertrain CAN (500 kbps)', points: [{ x: 605, y: 265 }, { x: 675, y: 265 }, { x: 675, y: 195 }, { x: 745, y: 195 }], expectedVoltage: '60 Ω (oprit)', simActiveWhen: ['kl15', 'engine_run'], isBus: true },
      { id: 'c-gw-cf', fromComponentId: 'j533', toComponentId: 'can_cf', colorCode: 'or/gn', crossSection: '0.35', terminal: 'CAN-CF', signalName: 'Comfort CAN', points: [{ x: 605, y: 330 }, { x: 745, y: 330 }], expectedVoltage: 'Diff. CAN', simActiveWhen: ['always'], isBus: true },
      { id: 'c-gw-inf', fromComponentId: 'j533', toComponentId: 'can_inf', colorCode: 'or/li', crossSection: '0.35', terminal: 'CAN-INF', signalName: 'Infotainment / Extended CAN', points: [{ x: 605, y: 385 }, { x: 675, y: 385 }, { x: 675, y: 465 }, { x: 745, y: 465 }], expectedVoltage: 'Diff. CAN', simActiveWhen: ['kl15'], isBus: true },
      { id: 'c-gnd-t16', fromComponentId: 't16', toComponentId: 'r31', colorCode: 'br', crossSection: '0.5', terminal: '31', signalName: 'Masă OBD-II (pin 4/5)', points: [{ x: 170, y: 400 }, { x: 170, y: 615 }], expectedVoltage: '< 0.05 V', simActiveWhen: ['always'], isGround: true },
      { id: 'c-gnd-gw', fromComponentId: 'j533', toComponentId: 'r31', colorCode: 'br', crossSection: '0.5', terminal: '31', signalName: 'Masă Gateway J533', points: [{ x: 490, y: 420 }, { x: 490, y: 615 }], expectedVoltage: '< 0.05 V', simActiveWhen: ['always'], isGround: true },
    ],
    availableSimControls: ['kl15', 'engine_run'],
    faultOptions: [],
    diagnosticChecklist: [
      'Măsurați rezistența Powertrain CAN cu bateria deconectată între CAN-H și CAN-L: trebuie să fie ~60 Ω (două rezistoare de 120 Ω în paralel).',
      'Pe multimetru în modul DC cu contactul pus: suma tensiunilor CAN-H + CAN-L ≈ 5.0 V.',
      'Orice fir de culoare or/* (portocaliu) în cablajul VAG este pereche torsadată CAN — păstrați torsadarea la reparații!',
    ],
    legendNotes: ['or/sw + or/br = Powertrain CAN · or/gn + or/br = Comfort CAN · or/li + or/br = Infotainment CAN'],
  };
}

function buildHvacDiagram(baseTag: string, gen: ModelGeneration, verified: boolean): SchematicDiagram {
  return {
    id: `${gen.id}-hvac`,
    systemId: 'hvac',
    title: 'Climatronic / AC (J255 · V2 · J126 · G65 · N280)',
    subtitle: `${baseTag} · Control climă, suflantă aer & compresor variabil`,
    erwinDocCode: `SL-${gen.architecture}-HVAC-01`,
    provenance: verified ? 'verified_ref' : 'platform_ref',
    provenanceNote: verified
      ? 'Siguranțele SC7 (10A Climatronic) și SC14 (30A suflantă habitaclu V2) sunt aliniate la VW Golf 7 MQB.'
      : `Arhitectură tipică VAG Climatronic (${gen.architecture}).`,
    width: 1180,
    height: 660,
    trackCount: 10,
    rails: [
      { id: 'r30', label: '30', description: '+12V Permanent', y: 60, x1: 60, x2: 1120, color: '#dc2626', terminal: '30', simActiveWhen: ['always'] },
      { id: 'r31', label: '31', description: 'Masă / GND', y: 595, x1: 60, x2: 1120, color: '#7c4a21', terminal: '31', simActiveWhen: ['always'] },
    ],
    components: [
      {
        id: 'sc7', code: 'SC7', nameRo: 'Siguranță Climatronic', nameEn: 'Climate Panel Fuse', kind: 'fuse', x: 140, y: 120, w: 96, h: 48, subtitle: '10A · KL 30',
        description: 'Protejează unitatea de comandă Climatronic J255.', location: 'Tablou SC', relatedFuse: 'SC7', track: 2,
        pins: [{ pin: '1', wireColor: 'rt', crossSection: '0.75', terminal: '30', signal: 'Feed SC7', expectedValue: '12.6 V' }],
      },
      {
        id: 'sc14', code: 'SC14', nameRo: 'Siguranță suflantă V2', nameEn: 'HVAC Blower Fuse', kind: 'fuse', x: 650, y: 120, w: 96, h: 48, subtitle: '30A · KL 30',
        description: 'Alimentare de putere pentru regulatorul de turație J126 și ventilatorul V2.', location: 'Tablou SC', relatedFuse: 'SC14', track: 6,
        pins: [{ pin: '1', wireColor: 'rt/ws', crossSection: '4.0', terminal: '30', signal: 'Feed putere V2/J126', expectedValue: '12.6 V' }],
      },
      {
        id: 'j255', code: 'J255', nameRo: 'Panou Climatronic', nameEn: 'Climatronic Control Module', kind: 'ecu', x: 85, y: 245, w: 230, h: 195, subtitle: 'T20 / Comfort CAN / LIN', connectorBadge: 'SC7 (10A)',
        description: 'Controlează temperatura, clapetele de amestec aer (V158/V159), turația ventilatorului (J126) și cere cuplarea compresorului (N280) prin CAN.',
        location: 'Consolă centrală', relatedFuse: 'SC7', track: 2, litWhen: ['kl15', 'ac_on'],
        pins: [
          { pin: 'T20/20', wireColor: 'rt/gn', crossSection: '0.75', terminal: '30', signal: 'Alimentare SC7', expectedValue: '12.6 V' },
          { pin: 'T20/19', wireColor: 'br', crossSection: '0.75', terminal: '31', signal: 'Masă', expectedValue: '< 0.05 V' },
          { pin: 'T20/LIN', wireColor: 'li/gn', crossSection: '0.35', terminal: 'LIN', signal: 'Senzor presiune G65 / J126', expectedValue: 'Pulsații 0–12 V' },
        ],
      },
      {
        id: 'j126', code: 'J126', nameRo: 'Regulator turație ventilator', nameEn: 'Blower Speed Controller', kind: 'module', x: 585, y: 235, w: 215, h: 105, subtitle: 'PWM Solid-State', connectorBadge: 'T6',
        description: 'Variază continuu turația ventilatorului de habitaclu V2 după comanda primită de la J255.',
        location: 'În carcasa aerotermei, sub torpedou', relatedFuse: 'SC14', track: 6, litWhen: ['ac_on'],
        pins: [
          { pin: '1', wireColor: 'rt/ws', crossSection: '4.0', terminal: '30', signal: '+12V din SC14', expectedValue: '12.6 V' },
          { pin: '2', wireColor: 'br', crossSection: '4.0', terminal: '31', signal: 'Masă', expectedValue: '< 0.05 V' },
          { pin: '3', wireColor: 'sw/bl', crossSection: '0.5', terminal: 'CTRL', signal: 'Comandă turație J255', expectedValue: 'PWM / LIN' },
        ],
      },
      {
        id: 'v2', code: 'V2', nameRo: 'Ventilator habitaclu (Suflantă)', nameEn: 'Fresh Air Blower Motor', kind: 'motor', x: 585, y: 405, w: 215, h: 95, subtitle: '12V DC · Perii', connectorBadge: 'T2',
        description: 'Asigură fluxul de aer prin evaporator și calorifer.', location: 'Sub torpedou (partea pasagerului)', track: 6, litWhen: ['ac_on'],
        pins: [
          { pin: '1', wireColor: 'rt/ge', crossSection: '4.0', terminal: 'M+', signal: 'Ieșire modulată din J126', expectedValue: '3–12 V (funcție de treaptă)' },
          { pin: '2', wireColor: 'br/bl', crossSection: '4.0', terminal: 'M-', signal: 'Retur către J126', expectedValue: 'PWM' },
        ],
      },
      {
        id: 'g65', code: 'G65', nameRo: 'Senzor presiune A/C', nameEn: 'High-Pressure Sensor', kind: 'sensor', x: 900, y: 235, w: 195, h: 95, subtitle: 'LIN / PWM · Conductă A/C', connectorBadge: 'T3',
        description: 'Măsoară presiunea agentului frigorific R134a / R1234yf. Fără semnal valid, compresorul nu pornește.',
        location: 'Conducta de înaltă presiune (lângă radiator)', track: 9, litWhen: ['kl15', 'ac_on'],
        pins: [
          { pin: '1', wireColor: 'br', crossSection: '0.35', terminal: '31', signal: 'Masă', expectedValue: '< 0.05 V' },
          { pin: '2', wireColor: 'li/gn', crossSection: '0.35', terminal: 'LIN', signal: 'Semnal presiune → J255', expectedValue: 'LIN / PWM' },
          { pin: '3', wireColor: 'sw/bl', crossSection: '0.35', terminal: '15', signal: 'Alimentare +12V', expectedValue: '12.4 V' },
        ],
      },
      {
        id: 'n280', code: 'N280', nameRo: 'Supapă regulator compresor', nameEn: 'A/C Compressor Valve', kind: 'actuator', x: 900, y: 405, w: 195, h: 95, subtitle: 'PWM 400 Hz · J255/J519', connectorBadge: 'T2',
        description: 'Pe VAG modern nu există ambreiaj clasic — compresorul are cilindree variabilă comandată PWM prin supapa N280.',
        location: 'Corpul compresorului A/C', track: 9, litWhen: ['ac_on', 'engine_run'],
        pins: [
          { pin: '1', wireColor: 'sw/gn', crossSection: '0.5', terminal: 'PWM', signal: 'Comandă PWM din J255/J519', expectedValue: '10–12 Ω bobină' },
          { pin: '2', wireColor: 'br', crossSection: '0.5', terminal: '31', signal: 'Masă', expectedValue: '< 0.05 V' },
        ],
      },
    ],
    wires: [
      { id: 'h-30-sc7', fromComponentId: 'r30', toComponentId: 'sc7', colorCode: 'rt', crossSection: '0.75', terminal: '30', signalName: 'Bară 30 → SC7', points: [{ x: 188, y: 60 }, { x: 188, y: 120 }], expectedVoltage: '12.6 V', simActiveWhen: ['always'], fuseRef: 'SC7' },
      { id: 'h-sc7-j255', fromComponentId: 'sc7', toComponentId: 'j255', colorCode: 'rt/gn', crossSection: '0.75', terminal: '30', signalName: 'Feed Climatronic J255', points: [{ x: 188, y: 168 }, { x: 188, y: 245 }], expectedVoltage: '12.6 V', simActiveWhen: ['always'], fuseRef: 'SC7' },
      { id: 'h-30-sc14', fromComponentId: 'r30', toComponentId: 'sc14', colorCode: 'rt', crossSection: '4.0', terminal: '30', signalName: 'Bară 30 → SC14', points: [{ x: 698, y: 60 }, { x: 698, y: 120 }], expectedVoltage: '12.6 V', simActiveWhen: ['always'], fuseRef: 'SC14' },
      { id: 'h-sc14-j126', fromComponentId: 'sc14', toComponentId: 'j126', colorCode: 'rt/ws', crossSection: '4.0', terminal: '30', signalName: 'Alimentare putere J126', points: [{ x: 698, y: 168 }, { x: 698, y: 235 }], expectedVoltage: '12.6 V', simActiveWhen: ['always'], fuseRef: 'SC14' },
      { id: 'h-j255-j126', fromComponentId: 'j255', toComponentId: 'j126', colorCode: 'sw/bl', crossSection: '0.5', terminal: 'CTRL', signalName: 'Comandă turație J255 → J126', points: [{ x: 315, y: 290 }, { x: 585, y: 290 }], expectedVoltage: 'PWM / LIN', simActiveWhen: ['ac_on'], isBus: true },
      { id: 'h-j126-v2', fromComponentId: 'j126', toComponentId: 'v2', colorCode: 'rt/ge', crossSection: '4.0', terminal: 'M+', signalName: 'Feed modulat V2', points: [{ x: 692, y: 340 }, { x: 692, y: 405 }], expectedVoltage: '3–12 V', simActiveWhen: ['ac_on'] },
      { id: 'h-j255-g65', fromComponentId: 'j255', toComponentId: 'g65', colorCode: 'li/gn', crossSection: '0.35', terminal: 'LIN', signalName: 'Senzor presiune G65 (LIN/PWM)', points: [{ x: 315, y: 365 }, { x: 845, y: 365 }, { x: 845, y: 285 }, { x: 900, y: 285 }], expectedVoltage: 'LIN / PWM', simActiveWhen: ['kl15', 'ac_on'], isBus: true },
      { id: 'h-j255-n280', fromComponentId: 'j255', toComponentId: 'n280', colorCode: 'sw/gn', crossSection: '0.5', terminal: 'PWM', signalName: 'Comandă supapă compresor N280', points: [{ x: 315, y: 420 }, { x: 520, y: 420 }, { x: 520, y: 540 }, { x: 997, y: 540 }, { x: 997, y: 500 }], expectedVoltage: 'PWM 400 Hz', simActiveWhen: ['ac_on', 'engine_run'] },
      { id: 'h-gnd-j255', fromComponentId: 'j255', toComponentId: 'r31', colorCode: 'br', crossSection: '0.75', terminal: '31', signalName: 'Masă J255', points: [{ x: 200, y: 440 }, { x: 200, y: 595 }], expectedVoltage: '< 0.05 V', simActiveWhen: ['always'], isGround: true },
      { id: 'h-gnd-j126', fromComponentId: 'v2', toComponentId: 'r31', colorCode: 'br', crossSection: '4.0', terminal: '31', signalName: 'Masă ventilator V2/J126', points: [{ x: 692, y: 500 }, { x: 692, y: 595 }], expectedVoltage: '< 0.05 V', simActiveWhen: ['always'], isGround: true },
    ],
    availableSimControls: ['kl15', 'ac_on', 'engine_run'],
    faultOptions: [],
    diagnosticChecklist: [
      'Dacă aerul nu răcește dar suflanta funcționează: verificați presiunea live G65 și curentul măsurat prin supapa N280 (0.5–0.85 A la sarcină maximă).',
      'Rezistența internă a supapei N280: ~10–12 Ω la temperatura camerei.',
    ],
    legendNotes: ['N280 este comandată PWM (compresor cu cilindree variabilă — fără ambreiaj electromagnetic).'],
  };
}

function buildAbsDiagram(baseTag: string, gen: ModelGeneration, verified: boolean): SchematicDiagram {
  return {
    id: `${gen.id}-abs`,
    systemId: 'abs',
    title: 'ABS / ESC & Senzori Viteză Roți (J104 · G44–G47 · F)',
    subtitle: `${baseTag} · Alimentare putere SB1/SB2 · Switch frână F`,
    erwinDocCode: `SL-${gen.architecture}-ABS-01`,
    provenance: verified ? 'verified_ref' : 'platform_ref',
    provenanceNote: verified
      ? 'Siguranțele SB1 (40A unitate ABS), SB2 (40A pompă hidraulică V64) și SB7 (5A switch frână) sunt aliniate la VW Golf 7 MQB.'
      : `Arhitectură tipică ABS/ESC VAG (${gen.architecture}).`,
    width: 1180,
    height: 660,
    trackCount: 10,
    rails: [
      { id: 'r30', label: '30', description: '+12V Permanent', y: 60, x1: 60, x2: 1120, color: '#dc2626', terminal: '30', simActiveWhen: ['always'] },
      { id: 'r15', label: '15', description: '+12V Contact', y: 98, x1: 60, x2: 1120, color: '#94a3b8', terminal: '15', simActiveWhen: ['kl15'] },
      { id: 'r31', label: '31', description: 'Masă / GND', y: 595, x1: 60, x2: 1120, color: '#7c4a21', terminal: '31', simActiveWhen: ['always'] },
    ],
    components: [
      { id: 'sb1', code: 'SB1', nameRo: 'Siguranță ABS / ESC', nameEn: 'ABS Module Fuse', kind: 'fuse', x: 340, y: 135, w: 96, h: 48, subtitle: '40A · KL 30', description: 'Alimentare electronică / valve J104.', location: 'E-Box motor (SB)', relatedFuse: 'SB1', track: 3, pins: [{ pin: '1', wireColor: 'rt/bl', crossSection: '4.0', terminal: '30', signal: 'Feed J104', expectedValue: '12.6 V' }] },
      { id: 'sb2', code: 'SB2', nameRo: 'Siguranță pompă V64', nameEn: 'ABS Hydraulic Pump Fuse', kind: 'fuse', x: 470, y: 135, w: 96, h: 48, subtitle: '40A · KL 30', description: 'Alimentare pompă hidraulică ABS/ESC.', location: 'E-Box motor (SB)', relatedFuse: 'SB2', track: 5, pins: [{ pin: '1', wireColor: 'rt/gn', crossSection: '4.0', terminal: '30', signal: 'Feed pompă V64', expectedValue: '12.6 V' }] },
      { id: 'j104', code: 'J104', nameRo: 'Unitate ABS / ESC', nameEn: 'ABS/ESC Control Module', kind: 'ecu', x: 315, y: 265, w: 280, h: 205, subtitle: 'T38 / T46 · Powertrain CAN', connectorBadge: 'SB1 + SB2', description: 'Controlează frânarea ABS, stabilitatea ESC și monitorizează presiunea și viteza celor 4 roți.', location: 'Compartiment motor dreapta (pe pompa de frână)', relatedFuse: 'SB1', track: 4, litWhen: ['kl15', 'brake'], pins: [{ pin: '1', wireColor: 'rt/bl', crossSection: '4.0', terminal: '30', signal: 'Feed valve (SB1)', expectedValue: '12.6 V' }, { pin: '2', wireColor: 'rt/gn', crossSection: '4.0', terminal: '30', signal: 'Feed pompă (SB2)', expectedValue: '12.6 V' }, { pin: 'GND', wireColor: 'br', crossSection: '4.0', terminal: '31', signal: 'Masă putere', expectedValue: '< 0.05 V' }] },
      { id: 'f_sw', code: 'F', nameRo: 'Switch pedală frână', nameEn: 'Brake Light Switch', kind: 'switch', x: 90, y: 295, w: 155, h: 95, subtitle: 'Hall / Contact · KL 54', connectorBadge: 'T4 (SB7)', description: 'Semnalează apăsarea pedalei de frână către J104, J623 și BCM J519 (lămpi stop).', location: 'Pompa centrală de frână / pedalier', relatedFuse: 'SB7', track: 1, litWhen: ['brake'], pins: [{ pin: '1', wireColor: 'sw/rt', crossSection: '0.5', terminal: '54', signal: 'Semnal frână activ', expectedValue: '12 V (apăsat)' }] },
      { id: 'g44_45', code: 'G45 / G47', nameRo: 'Senzori ABS față (L/R)', nameEn: 'Front Wheel Speed Sensors', kind: 'sensor', x: 740, y: 225, w: 220, h: 95, subtitle: 'Magnetorezistiv activ · 2 fire', connectorBadge: '2× T2', description: 'Senzori activi cu curent modulat (7 mA / 14 mA) — nu se măsoară simplu prin rezistență ohmică!', location: 'Fuzete roți față stânga / dreapta', track: 8, litWhen: ['kl15'], pins: [{ pin: '1', wireColor: 'sw', crossSection: '0.5', terminal: '+12V', signal: 'Alimentare din J104', expectedValue: '~11–12 V' }, { pin: '2', wireColor: 'br/ws', crossSection: '0.5', terminal: 'SIG', signal: 'Curent pulsat 7/14 mA', expectedValue: 'Date live VCDS' }] },
      { id: 'g44_46', code: 'G44 / G46', nameRo: 'Senzori ABS spate (L/R)', nameEn: 'Rear Wheel Speed Sensors', kind: 'sensor', x: 740, y: 365, w: 220, h: 95, subtitle: 'Magnetorezistiv activ · 2 fire', connectorBadge: '2× T2', description: 'Citesc inelul magnetic integrat în rulmentul spate.', location: 'Fuzete roți spate stânga / dreapta', track: 8, litWhen: ['kl15'], pins: [{ pin: '1', wireColor: 'gn', crossSection: '0.5', terminal: '+12V', signal: 'Alimentare din J104', expectedValue: '~11–12 V' }, { pin: '2', wireColor: 'ws', crossSection: '0.5', terminal: 'SIG', signal: 'Curent pulsat 7/14 mA', expectedValue: 'Date live VCDS' }] },
    ],
    wires: [
      { id: 'a-30-sb1', fromComponentId: 'r30', toComponentId: 'sb1', colorCode: 'rt', crossSection: '4.0', terminal: '30', signalName: 'Bară 30 → SB1', points: [{ x: 388, y: 60 }, { x: 388, y: 135 }], expectedVoltage: '12.6 V', simActiveWhen: ['always'], fuseRef: 'SB1' },
      { id: 'a-sb1-j104', fromComponentId: 'sb1', toComponentId: 'j104', colorCode: 'rt/bl', crossSection: '4.0', terminal: '30', signalName: 'Feed valve J104', points: [{ x: 388, y: 183 }, { x: 388, y: 265 }], expectedVoltage: '12.6 V', simActiveWhen: ['always'], fuseRef: 'SB1' },
      { id: 'a-30-sb2', fromComponentId: 'r30', toComponentId: 'sb2', colorCode: 'rt', crossSection: '4.0', terminal: '30', signalName: 'Bară 30 → SB2', points: [{ x: 518, y: 60 }, { x: 518, y: 135 }], expectedVoltage: '12.6 V', simActiveWhen: ['always'], fuseRef: 'SB2' },
      { id: 'a-sb2-j104', fromComponentId: 'sb2', toComponentId: 'j104', colorCode: 'rt/gn', crossSection: '4.0', terminal: '30', signalName: 'Feed pompă V64', points: [{ x: 518, y: 183 }, { x: 518, y: 265 }], expectedVoltage: '12.6 V', simActiveWhen: ['always'], fuseRef: 'SB2' },
      { id: 'a-15-f', fromComponentId: 'r15', toComponentId: 'f_sw', colorCode: 'sw/bl', crossSection: '0.5', terminal: '15', signalName: 'Feed contact (SB7) → F', points: [{ x: 168, y: 98 }, { x: 168, y: 295 }], expectedVoltage: '12.4 V', simActiveWhen: ['kl15'] },
      { id: 'a-f-j104', fromComponentId: 'f_sw', toComponentId: 'j104', colorCode: 'sw/rt', crossSection: '0.5', terminal: '54', signalName: 'Semnal pedală frână (KL 54)', points: [{ x: 245, y: 342 }, { x: 315, y: 342 }], expectedVoltage: '12 V (frână apăsată)', simActiveWhen: ['brake'] },
      { id: 'a-j104-ff', fromComponentId: 'j104', toComponentId: 'g44_45', colorCode: 'sw', crossSection: '0.5', terminal: 'SIG', signalName: 'Senzori viteză față G45/G47', points: [{ x: 595, y: 310 }, { x: 670, y: 310 }, { x: 670, y: 272 }, { x: 740, y: 272 }], expectedVoltage: 'Pulsații curent', simActiveWhen: ['kl15'] },
      { id: 'a-j104-rr', fromComponentId: 'j104', toComponentId: 'g44_46', colorCode: 'gn', crossSection: '0.5', terminal: 'SIG', signalName: 'Senzori viteză spate G44/G46', points: [{ x: 595, y: 390 }, { x: 670, y: 390 }, { x: 670, y: 412 }, { x: 740, y: 412 }], expectedVoltage: 'Pulsații curent', simActiveWhen: ['kl15'] },
      { id: 'a-gnd-j104', fromComponentId: 'j104', toComponentId: 'r31', colorCode: 'br', crossSection: '4.0', terminal: '31', signalName: 'Masă principală ABS/ESC', points: [{ x: 455, y: 470 }, { x: 455, y: 595 }], expectedVoltage: '< 0.05 V', simActiveWhen: ['always'], isGround: true },
    ],
    availableSimControls: ['kl15', 'brake'],
    faultOptions: [],
    diagnosticChecklist: ['Senzorii ABS moderni VAG sunt activi (2 fire, 7 mA / 14 mA) — verificați polaritatea și inelul magnetic al rulmentului.'],
    legendNotes: ['Terminal 54 = Semnal frână · SB1/SB2 = Putere 40A ABS/ESC'],
  };
}

function buildComfortDiagram(baseTag: string, gen: ModelGeneration, verified: boolean): SchematicDiagram {
  return {
    id: `${gen.id}-comfort`,
    systemId: 'comfort',
    title: 'Uși, Geamuri Electrice & Închidere Centralizată',
    subtitle: `${baseTag} · J386 (Ușă stânga) · J387 (Ușă dreapta) · Comfort CAN`,
    erwinDocCode: `SL-${gen.architecture}-DOOR-01`,
    provenance: verified ? 'verified_ref' : 'platform_ref',
    provenanceNote: verified
      ? 'Siguranțele SC25 (30A ușă stânga J386) și SC27 (30A ușă dreapta J387) sunt aliniate la VW Golf 7 MQB.'
      : `Arhitectură tipică uși/confort VAG (${gen.architecture}).`,
    width: 1120,
    height: 640,
    trackCount: 8,
    rails: [
      { id: 'r30', label: '30', description: '+12V Permanent', y: 60, x1: 60, x2: 1060, color: '#dc2626', terminal: '30', simActiveWhen: ['always'] },
      { id: 'r31', label: '31', description: 'Masă / GND', y: 575, x1: 60, x2: 1060, color: '#7c4a21', terminal: '31', simActiveWhen: ['always'] },
    ],
    components: [
      { id: 'sc25', code: 'SC25', nameRo: 'Siguranță ușă stânga', nameEn: 'Left Door Fuse', kind: 'fuse', x: 180, y: 120, w: 96, h: 48, subtitle: '30A · KL 30', description: 'Alimentare calculator ușă șofer J386.', location: 'Tablou SC', relatedFuse: 'SC25', track: 2, pins: [{ pin: '1', wireColor: 'rt/ge', crossSection: '2.5', terminal: '30', signal: 'Feed J386', expectedValue: '12.6 V' }] },
      { id: 'sc27', code: 'SC27', nameRo: 'Siguranță ușă dreapta', nameEn: 'Right Door Fuse', kind: 'fuse', x: 740, y: 120, w: 96, h: 48, subtitle: '30A · KL 30', description: 'Alimentare calculator ușă pasager J387.', location: 'Tablou SC', relatedFuse: 'SC27', track: 6, pins: [{ pin: '1', wireColor: 'rt/ws', crossSection: '2.5', terminal: '30', signal: 'Feed J387', expectedValue: '12.6 V' }] },
      { id: 'j386', code: 'J386', nameRo: 'Calculator ușă șofer', nameEn: 'Driver Door Control Unit', kind: 'ecu', x: 120, y: 245, w: 230, h: 175, subtitle: 'Motor V147 · Yală F220 · Oglindă', connectorBadge: 'T27a / T32', description: 'Integrează motorul geamului electric și controlează yala ușii, oglinda încălzită/pliabilă și luminile de ușă.', location: 'Portieră față stânga (în panoul interior)', commonFaults: ['Cabluri rupte în burduful de cauciuc dintre stâlpul A și ușă!'], relatedFuse: 'SC25', track: 2, litWhen: ['always'], pins: [{ pin: 'T32/18', wireColor: 'rt/ge', crossSection: '2.5', terminal: '30', signal: 'Feed SC25', expectedValue: '12.6 V' }, { pin: 'T32/CAN-H', wireColor: 'or/gn', crossSection: '0.35', terminal: 'CAN-H', signal: 'Comfort CAN High', expectedValue: 'Diff. CAN' }] },
      { id: 'j387', code: 'J387', nameRo: 'Calculator ușă pasager', nameEn: 'Passenger Door Control Unit', kind: 'ecu', x: 680, y: 245, w: 230, h: 175, subtitle: 'Motor V148 · Yală F221 · Oglindă', connectorBadge: 'T27b / T32', description: 'Controller ușă dreapta față conectat pe același Comfort CAN / LIN.', location: 'Portieră față dreapta', relatedFuse: 'SC27', track: 6, litWhen: ['always'], pins: [{ pin: 'T32/18', wireColor: 'rt/ws', crossSection: '2.5', terminal: '30', signal: 'Feed SC27', expectedValue: '12.6 V' }] },
    ],
    wires: [
      { id: 'd-30-25', fromComponentId: 'r30', toComponentId: 'sc25', colorCode: 'rt', crossSection: '2.5', terminal: '30', signalName: 'Bară 30 → SC25', points: [{ x: 228, y: 60 }, { x: 228, y: 120 }], expectedVoltage: '12.6 V', simActiveWhen: ['always'], fuseRef: 'SC25' },
      { id: 'd-25-386', fromComponentId: 'sc25', toComponentId: 'j386', colorCode: 'rt/ge', crossSection: '2.5', terminal: '30', signalName: 'Feed J386', points: [{ x: 228, y: 168 }, { x: 228, y: 245 }], expectedVoltage: '12.6 V', simActiveWhen: ['always'], fuseRef: 'SC25' },
      { id: 'd-30-27', fromComponentId: 'r30', toComponentId: 'sc27', colorCode: 'rt', crossSection: '2.5', terminal: '30', signalName: 'Bară 30 → SC27', points: [{ x: 788, y: 60 }, { x: 788, y: 120 }], expectedVoltage: '12.6 V', simActiveWhen: ['always'], fuseRef: 'SC27' },
      { id: 'd-27-387', fromComponentId: 'sc27', toComponentId: 'j387', colorCode: 'rt/ws', crossSection: '2.5', terminal: '30', signalName: 'Feed J387', points: [{ x: 788, y: 168 }, { x: 788, y: 245 }], expectedVoltage: '12.6 V', simActiveWhen: ['always'], fuseRef: 'SC27' },
      { id: 'd-can', fromComponentId: 'j386', toComponentId: 'j387', colorCode: 'or/gn', crossSection: '0.35', terminal: 'CAN-CF', signalName: 'Comfort CAN Bus (or/gn + or/br)', points: [{ x: 350, y: 332 }, { x: 680, y: 332 }], expectedVoltage: 'Diff. CAN', simActiveWhen: ['always'], isBus: true },
      { id: 'd-gnd-l', fromComponentId: 'j386', toComponentId: 'r31', colorCode: 'br', crossSection: '2.5', terminal: '31', signalName: 'Masă ușă stânga (burduf T27a)', points: [{ x: 235, y: 420 }, { x: 235, y: 575 }], expectedVoltage: '< 0.05 V', simActiveWhen: ['always'], isGround: true },
      { id: 'd-gnd-r', fromComponentId: 'j387', toComponentId: 'r31', colorCode: 'br', crossSection: '2.5', terminal: '31', signalName: 'Masă ușă dreapta (burduf T27b)', points: [{ x: 795, y: 420 }, { x: 795, y: 575 }], expectedVoltage: '< 0.05 V', simActiveWhen: ['always'], isGround: true },
    ],
    availableSimControls: ['kl15'],
    faultOptions: [],
    diagnosticChecklist: ['Cea mai frecventă defecțiune pe VAG la uși este ruperea firelor groase (rt/ge sau br) în burduful flexibil dintre caroserie și portieră.'],
    legendNotes: ['or/gn = Comfort CAN High · Burduful T27a/T27b este punctul critic de verificare la lipsă geam/oglindă/închidere.'],
  };
}

function buildSafetyDiagram(baseTag: string, gen: ModelGeneration, verified: boolean): SchematicDiagram {
  return {
    id: `${gen.id}-safety`,
    systemId: 'safety',
    title: 'Airbag / SRS (J234) & Ceasuri de Bord (J285)',
    subtitle: `${baseTag} · Siguranță activă · Spiră volan F138 · CAN`,
    erwinDocCode: `SL-${gen.architecture}-SRS-01`,
    provenance: verified ? 'verified_ref' : 'platform_ref',
    provenanceNote: verified
      ? 'Siguranțele SC33 (5A Airbag J234) și SC17 (5A Ceasuri bord J285) sunt aliniate la VW Golf 7 MQB.'
      : `Arhitectură tipică Airbag / Bord VAG (${gen.architecture}).`,
    width: 1120,
    height: 640,
    trackCount: 8,
    rails: [
      { id: 'r15', label: '15', description: '+12V Contact (KL 15)', y: 75, x1: 60, x2: 1060, color: '#94a3b8', terminal: '15', simActiveWhen: ['kl15'] },
      { id: 'r31', label: '31', description: 'Masă / GND', y: 575, x1: 60, x2: 1060, color: '#7c4a21', terminal: '31', simActiveWhen: ['always'] },
    ],
    components: [
      { id: 'sc33', code: 'SC33', nameRo: 'Siguranță Airbag', nameEn: 'Airbag Module Fuse', kind: 'fuse', x: 200, y: 125, w: 96, h: 48, subtitle: '5A · KL 15', description: 'Alimentare unitate Airbag J234.', location: 'Tablou SC', relatedFuse: 'SC33', track: 2, pins: [{ pin: '1', wireColor: 'sw/ge', crossSection: '0.5', terminal: '15', signal: 'Feed J234', expectedValue: '12.4 V (KL 15)' }] },
      { id: 'sc17', code: 'SC17', nameRo: 'Siguranță Ceasuri Bord', nameEn: 'Instrument Cluster Fuse', kind: 'fuse', x: 750, y: 125, w: 96, h: 48, subtitle: '5A · KL 15', description: 'Alimentare ceasuri bord / Virtual Cockpit J285.', location: 'Tablou SC', relatedFuse: 'SC17', track: 6, pins: [{ pin: '1', wireColor: 'sw/bl', crossSection: '0.5', terminal: '15', signal: 'Feed J285', expectedValue: '12.4 V (KL 15)' }] },
      { id: 'j234', code: 'J234', nameRo: 'Calculator Airbag / SRS', nameEn: 'Airbag Control Module', kind: 'ecu', x: 130, y: 245, w: 250, h: 190, subtitle: 'T100 · Mufe galbene (ge) SRS', connectorBadge: 'SC33 (5A)', description: 'ATENȚIE: Conectorii galbeni ai sistemului SRS nu se măsoară niciodată cu multimetrul în mod ohmi! Deconectați bateria înainte de intervenție.', location: 'Tunel central, sub consola din față', relatedFuse: 'SC33', track: 2, litWhen: ['kl15'], pins: [{ pin: 'T100/1', wireColor: 'sw/ge', crossSection: '0.5', terminal: '15', signal: 'Feed SC33', expectedValue: '12.4 V' }, { pin: 'T100/GND', wireColor: 'br', crossSection: '0.5', terminal: '31', signal: 'Masă șasiu', expectedValue: '< 0.05 V' }] },
      { id: 'j285', code: 'J285', nameRo: 'Ceasuri Bord / Virtual Cockpit', nameEn: 'Instrument Cluster', kind: 'ecu', x: 675, y: 245, w: 260, h: 190, subtitle: 'T18 / Immobilaizer / Martori', connectorBadge: 'SC17 (5A)', description: 'Afișează viteza, turația, martorii Airbag/ABS/Motor și gestionează imobilizatorul pe platformele clasice.', location: 'Tablou de bord în fața șoferului', relatedFuse: 'SC17', track: 6, litWhen: ['kl15'], pins: [{ pin: 'T18/1', wireColor: 'sw/bl', crossSection: '0.5', terminal: '15', signal: 'Feed SC17', expectedValue: '12.4 V' }] },
    ],
    wires: [
      { id: 's-15-33', fromComponentId: 'r15', toComponentId: 'sc33', colorCode: 'sw', crossSection: '0.5', terminal: '15', signalName: 'KL 15 → SC33', points: [{ x: 248, y: 75 }, { x: 248, y: 125 }], expectedVoltage: '12.4 V', simActiveWhen: ['kl15'], fuseRef: 'SC33' },
      { id: 's-33-234', fromComponentId: 'sc33', toComponentId: 'j234', colorCode: 'sw/ge', crossSection: '0.5', terminal: '15', signalName: 'Alimentare J234 Airbag', points: [{ x: 248, y: 173 }, { x: 248, y: 245 }], expectedVoltage: '12.4 V', simActiveWhen: ['kl15'], fuseRef: 'SC33' },
      { id: 's-15-17', fromComponentId: 'r15', toComponentId: 'sc17', colorCode: 'sw', crossSection: '0.5', terminal: '15', signalName: 'KL 15 → SC17', points: [{ x: 798, y: 75 }, { x: 798, y: 125 }], expectedVoltage: '12.4 V', simActiveWhen: ['kl15'], fuseRef: 'SC17' },
      { id: 's-17-285', fromComponentId: 'sc17', toComponentId: 'j285', colorCode: 'sw/bl', crossSection: '0.5', terminal: '15', signalName: 'Alimentare J285 Bord', points: [{ x: 798, y: 173 }, { x: 798, y: 245 }], expectedVoltage: '12.4 V', simActiveWhen: ['kl15'], fuseRef: 'SC17' },
      { id: 's-can', fromComponentId: 'j234', toComponentId: 'j285', colorCode: 'or/sw', crossSection: '0.35', terminal: 'CAN', signalName: 'Status Airbag / Martor SRS (CAN)', points: [{ x: 380, y: 340 }, { x: 675, y: 340 }], expectedVoltage: 'Diff. CAN', simActiveWhen: ['kl15'], isBus: true },
      { id: 's-gnd-234', fromComponentId: 'j234', toComponentId: 'r31', colorCode: 'br', crossSection: '0.5', terminal: '31', signalName: 'Masă J234', points: [{ x: 255, y: 435 }, { x: 255, y: 575 }], expectedVoltage: '< 0.05 V', simActiveWhen: ['always'], isGround: true },
      { id: 's-gnd-285', fromComponentId: 'j285', toComponentId: 'r31', colorCode: 'br', crossSection: '0.5', terminal: '31', signalName: 'Masă J285', points: [{ x: 805, y: 435 }, { x: 805, y: 575 }], expectedVoltage: '< 0.05 V', simActiveWhen: ['always'], isGround: true },
    ],
    availableSimControls: ['kl15'],
    faultOptions: [],
    diagnosticChecklist: ['Atenție: Nu măsurați rezistența capsei pirotehnice de airbag cu multimetrul — risc de declanșare! Folosiți doar diagnoza OBD.'],
    legendNotes: ['Cablurile/mufele galbene (ge) identifică circuitele de siguranță Airbag / Pretensionare.'],
  };
}

function buildHvDiagram(baseTag: string, gen: ModelGeneration, engine: EngineOption): SchematicDiagram {
  const is800v = gen.platform === 'PPE' || gen.platform === 'J1';
  const vLabel = is800v ? '800V DC (PPE / J1)' : '400V DC (MEB)';

  return {
    id: `${gen.id}-hv`,
    systemId: 'hv_charging',
    title: `Arhitectură Înaltă Tensiune & Încărcare CCS (${vLabel})`,
    subtitle: `${baseTag} · ${engine.label} · Baterie HV AX2 · Invertor JX1 · OBC AX4`,
    erwinDocCode: `SL-${gen.architecture}-HV-01`,
    provenance: 'platform_ref',
    provenanceNote: `Schemă bloc de referință pentru vehicule electrice/hibride VAG (${gen.platform}, ${vLabel}). Cablurile HV sunt marcate PORTOCALIU — intervenția necesită autorizare de lucru sub tensiune înaltă!`,
    width: 1180,
    height: 660,
    trackCount: 10,
    rails: [
      { id: 'rhv', label: 'HV+', description: `Bară Înaltă Tensiune (${vLabel})`, y: 70, x1: 60, x2: 1120, color: '#f97316', terminal: 'HV+', simActiveWhen: ['hv_charge', 'engine_run'] },
      { id: 'r31', label: 'HV-', description: 'Retur izolat HV- (flotant)', y: 590, x1: 60, x2: 1120, color: '#ea580c', terminal: 'HV-', simActiveWhen: ['hv_charge', 'engine_run'] },
    ],
    components: [
      { id: 'ux4', code: 'UX4', nameRo: 'Priză încărcare CCS2', nameEn: 'CCS2 Charge Port', kind: 'connector', x: 85, y: 225, w: 175, h: 145, subtitle: 'AC 11 kW · DC Fast Charge', connectorBadge: 'Type 2 / CCS', description: 'Permite încărcare AC trifazată către încărcătorul de bord AX4 și încărcare rapidă DC direct la bateria HV AX2.', location: 'Aripă spate dreapta', track: 1, litWhen: ['hv_charge'], pins: [{ pin: 'DC+/DC-', wireColor: 'or', crossSection: '35.0', terminal: 'HV', signal: 'Încărcare rapidă DC', expectedValue: is800v ? '650–800 V DC' : '320–420 V DC' }, { pin: 'CP/PP', wireColor: 'bl/ws', crossSection: '0.5', terminal: 'SIG', signal: 'Pilot control încărcare', expectedValue: 'PWM ±12 V' }] },
      { id: 'ax4', code: 'AX4', nameRo: 'Încărcător de bord (OBC)', nameEn: 'Onboard Charger & DC-DC', kind: 'module', x: 350, y: 165, w: 210, h: 120, subtitle: 'AC → HV DC · 11 kW', connectorBadge: 'HV Interlock', description: 'Transformă curentul alternativ (AC) în curent continuu (DC) pentru încărcarea bateriei HV.', location: 'Compartiment motor / sub podea spate', track: 4, litWhen: ['hv_charge'], pins: [{ pin: 'HV', wireColor: 'or', crossSection: '10.0', terminal: 'HV', signal: 'Ieșire către AX2', expectedValue: vLabel }] },
      { id: 'ax2', code: 'AX2', nameRo: 'Baterie Înaltă Tensiune (HV)', nameEn: 'High-Voltage Traction Battery', kind: 'battery', x: 350, y: 345, w: 245, h: 165, subtitle: `${vLabel} · J840 BMS`, connectorBadge: 'SX6 Junction', description: `Bateria principală de tracțiune cu contactoare interne de siguranță și monitorizare izolație (BMS J840).`, location: 'Podea vehicul între punți', track: 4, litWhen: ['always'], pins: [{ pin: 'HV+/-', wireColor: 'or', crossSection: '50.0', terminal: 'HV', signal: 'Magistrală tracțiune', expectedValue: vLabel }, { pin: 'PILOT', wireColor: 'gn/ws', crossSection: '0.35', terminal: 'HVIL', signal: 'Buclă siguranță Interlock', expectedValue: 'Continuitate < 5 Ω' }] },
      { id: 'jx1', code: 'JX1', nameRo: 'Invertor & Motor Tracțiune', nameEn: 'Power Electronics Inverter', kind: 'ecu', x: 750, y: 225, w: 255, h: 185, subtitle: 'DC → 3-Phase AC (U/V/W)', connectorBadge: 'HV + CAN', description: 'Convertește tensiunea continuă din bateria AX2 în curent alternativ trifazat pentru motorul electric de tracțiune și gestionează frânarea regenerativă.', location: 'Puntea spate (sau față/spate AWD)', track: 8, litWhen: ['engine_run'], pins: [{ pin: 'HV+/-', wireColor: 'or', crossSection: '35.0', terminal: 'HV', signal: 'Intrare DC din AX2', expectedValue: vLabel }, { pin: 'U/V/W', wireColor: 'or', crossSection: '35.0', terminal: '3~', signal: 'Faze motor electric', expectedValue: 'AC variabil' }] },
    ],
    wires: [
      { id: 'hv-ux-ax4', fromComponentId: 'ux4', toComponentId: 'ax4', colorCode: 'or', crossSection: '6.0', terminal: 'AC', signalName: 'Încărcare AC (UX4 → OBC AX4)', points: [{ x: 260, y: 260 }, { x: 305, y: 260 }, { x: 305, y: 225 }, { x: 350, y: 225 }], expectedVoltage: '230/400 V AC', simActiveWhen: ['hv_charge'] },
      { id: 'hv-ux-ax2', fromComponentId: 'ux4', toComponentId: 'ax2', colorCode: 'or', crossSection: '35.0', terminal: 'HV DC', signalName: 'Încărcare rapidă DC (CCS → AX2)', points: [{ x: 260, y: 340 }, { x: 305, y: 340 }, { x: 305, y: 425 }, { x: 350, y: 425 }], expectedVoltage: vLabel, simActiveWhen: ['hv_charge'] },
      { id: 'hv-ax4-ax2', fromComponentId: 'ax4', toComponentId: 'ax2', colorCode: 'or', crossSection: '10.0', terminal: 'HV DC', signalName: 'Ieșire OBC → Baterie HV AX2', points: [{ x: 455, y: 285 }, { x: 455, y: 345 }], expectedVoltage: vLabel, simActiveWhen: ['hv_charge'] },
      { id: 'hv-ax2-rail', fromComponentId: 'ax2', toComponentId: 'rhv', colorCode: 'or', crossSection: '50.0', terminal: 'HV+', signalName: 'HV+ → Bară distribuție', points: [{ x: 595, y: 380 }, { x: 660, y: 380 }, { x: 660, y: 70 }], expectedVoltage: vLabel, simActiveWhen: ['hv_charge', 'engine_run'] },
      { id: 'hv-rail-jx1', fromComponentId: 'rhv', toComponentId: 'jx1', colorCode: 'or', crossSection: '35.0', terminal: 'HV+', signalName: 'Feed HV+ Invertor JX1', points: [{ x: 877, y: 70 }, { x: 877, y: 225 }], expectedVoltage: vLabel, simActiveWhen: ['engine_run'] },
      { id: 'hv-ax2-ret', fromComponentId: 'ax2', toComponentId: 'r31', colorCode: 'or', crossSection: '50.0', terminal: 'HV-', signalName: 'Retur izolat HV-', points: [{ x: 472, y: 510 }, { x: 472, y: 590 }], expectedVoltage: 'Izolat față de șasiu', simActiveWhen: ['hv_charge', 'engine_run'] },
      { id: 'hv-jx1-ret', fromComponentId: 'jx1', toComponentId: 'r31', colorCode: 'or', crossSection: '35.0', terminal: 'HV-', signalName: 'Retur HV- Invertor', points: [{ x: 877, y: 410 }, { x: 877, y: 590 }], expectedVoltage: 'Izolat față de șasiu', simActiveWhen: ['engine_run'] },
    ],
    availableSimControls: ['hv_charge', 'engine_run'],
    faultOptions: [],
    diagnosticChecklist: [
      'PERICOL MORTAL: Nu deschideți conectorii portocalii HV fără procedura oficială de de-energizare și verificare absență tensiune cu echipament CAT III 1000V.',
      'Rețeaua de 12V rămâne activă pentru gateway, uși și luminile de bord — convertorul DC-DC încarcă bateria 12V din bateria HV.',
    ],
    legendNotes: ['Cablurile portocalii (or) indică Înaltă Tensiune (400V / 800V DC).'],
  };
}
