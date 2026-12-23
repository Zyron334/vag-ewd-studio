import type { Brand, CarModel, SystemCategoryMeta } from '../types';

export const VAG_BRANDS: Brand[] = [
  {
    id: 'vw',
    name: 'Volkswagen',
    fullName: 'Volkswagen AG',
    accent: '#2563eb',
    country: 'Germania',
    founded: '1937',
    tagline: 'Platforme PQ, MQB, MQB Evo, MLB, MEB',
  },
  {
    id: 'audi',
    name: 'Audi',
    fullName: 'Audi AG',
    accent: '#ef4444',
    country: 'Germania',
    founded: '1909',
    tagline: 'Platforme PQ, MQB, MLB, MLB Evo, PPE, J1',
  },
  {
    id: 'skoda',
    name: 'Škoda',
    fullName: 'Škoda Auto a.s.',
    accent: '#10b981',
    country: 'Cehia',
    founded: '1895',
    tagline: 'Platforme PQ25/35, MQB-A0, MQB, MQB Evo, MEB',
  },
  {
    id: 'seat',
    name: 'SEAT',
    fullName: 'SEAT S.A.',
    accent: '#f59e0b',
    country: 'Spania',
    founded: '1950',
    tagline: 'Platforme PQ25/35, MQB-A0, MQB, MQB Evo',
  },
  {
    id: 'cupra',
    name: 'CUPRA',
    fullName: 'CUPRA S.A.',
    accent: '#d97706',
    country: 'Spania',
    founded: '2018',
    tagline: 'Platforme MQB, MQB Evo, MEB',
  },
  {
    id: 'porsche',
    name: 'Porsche',
    fullName: 'Dr. Ing. h.c. F. Porsche AG',
    accent: '#e11d48',
    country: 'Germania',
    founded: '1931',
    tagline: 'Platforme MLB Evo, MSB, J1, PPE, Sport-GT',
  },
  {
    id: 'bentley',
    name: 'Bentley',
    fullName: 'Bentley Motors Ltd.',
    accent: '#14b8a6',
    country: 'Marea Britanie',
    founded: '1919',
    tagline: 'Platforme MSB, MLB Evo',
  },
  {
    id: 'lamborghini',
    name: 'Lamborghini',
    fullName: 'Automobili Lamborghini S.p.A.',
    accent: '#eab308',
    country: 'Italia',
    founded: '1963',
    tagline: 'Platforme MLB Evo, Sport-GT',
  },
];

export const SYSTEM_CATEGORIES: SystemCategoryMeta[] = [
  {
    id: 'lighting',
    label: 'Iluminat (Lighting)',
    labelEn: 'Exterior & Interior Lighting',
    shortLabel: 'Lighting',
    description: 'Faruri Halogen / Bi-Xenon / LED, comutator E1, BCM J519, DRL, proiectoare ceață și semnalizări.',
    accent: '#f59e0b',
  },
  {
    id: 'engine',
    label: 'Motor (Engine Management)',
    labelEn: 'Engine Control & Injection',
    shortLabel: 'Engine',
    description: 'ECU J623, releu principal J271/J317, senzori G28/G40/G70/G39/G62, injectoare N30–N33, bobine/bujii.',
    accent: '#3b82f6',
  },
  {
    id: 'power',
    label: 'Alimentare & Siguranțe',
    labelEn: 'Power Distribution & Starting',
    shortLabel: 'Power',
    description: 'Baterie A, alternator C, demaror B, bloc siguranțe SA/SB/SC, borne 30, 15, X, 31.',
    accent: '#ef4444',
  },
  {
    id: 'canbus',
    label: 'Rețea CAN / LIN & OBD-II',
    labelEn: 'CAN Gateway & Diagnostics',
    shortLabel: 'CAN / OBD',
    description: 'J533 CAN Gateway, mufă diagnoză T16 OBD-II, magistrale Powertrain, Comfort și Infotainment CAN.',
    accent: '#a855f7',
  },
  {
    id: 'hvac',
    label: 'Climatronic / HVAC',
    labelEn: 'Climate Control & Blower',
    shortLabel: 'HVAC',
    description: 'J255 modul climă, ventilator habitaclu V2, regulator J126, senzor presiune G65, supapă N280.',
    accent: '#06b6d4',
  },
  {
    id: 'abs',
    label: 'ABS / ESC & Frâne',
    labelEn: 'Braking & Stability Control',
    shortLabel: 'ABS / ESC',
    description: 'Unitate J104 ABS/ESC, senzori roți G44–G47, switch frână F, senzor presiune G201.',
    accent: '#f97316',
  },
  {
    id: 'comfort',
    label: 'Confort, Uși & Închidere',
    labelEn: 'Doors, Windows & Locking',
    shortLabel: 'Doors',
    description: 'Calculatoare uși J386/J387, motoare geamuri V147/V148, yale F220/F221, LIN uși.',
    accent: '#10b981',
  },
  {
    id: 'safety',
    label: 'Airbag / SRS & Bord',
    labelEn: 'Airbag & Instrument Cluster',
    shortLabel: 'SRS / Cluster',
    description: 'Unitate Airbag J234, ceasuri bord J285, spiră volan G85/F138, senzori impact și centuri.',
    accent: '#ec4899',
  },
  {
    id: 'hv_charging',
    label: 'Încărcare & HV (EV)',
    labelEn: 'High Voltage & CCS Charging',
    shortLabel: 'EV / HV',
    description: 'Baterie HV AX2, invertor JX1, încărcător OBC AX4, convertor DC-DC, priză CCS UX4.',
    accent: '#14b8a6',
  },
];

// Reusable engine presets
const E_EA113_16 = { code: 'BSE / BSF', label: '1.6 MPI 102 CP', family: 'EA113', fuel: 'petrol' as const, ecu: 'Simos 7.1 (J623)' };
const E_EA113_20T = { code: 'BWA / CDL', label: '2.0 TFSI / GTI / R', family: 'EA113', fuel: 'petrol' as const, ecu: 'Bosch MED9.1 (J623)' };
const E_EA189_20TDI = { code: 'CBAB / CFFB', label: '2.0 TDI 140 CP', family: 'EA189', fuel: 'diesel' as const, ecu: 'Bosch EDC17CP14 / C46' };
const E_EA189_16TDI = { code: 'CAYC', label: '1.6 TDI 105 CP', family: 'EA189', fuel: 'diesel' as const, ecu: 'Siemens PCR2.1' };
const E_EA211_10 = { code: 'CHZD / DLAA', label: '1.0 TSI 110–115 CP', family: 'EA211', fuel: 'petrol' as const, ecu: 'Bosch MED17.5.21' };
const E_EA211_14 = { code: 'CHPA / CZCA', label: '1.4 TSI 125–150 CP', family: 'EA211', fuel: 'petrol' as const, ecu: 'Bosch MED17.5.25' };
const E_EA211_15 = { code: 'DADA / DPCA', label: '1.5 TSI Evo 150 CP', family: 'EA211 Evo', fuel: 'petrol' as const, ecu: 'Bosch MG1CS011' };
const E_EA888_G3 = { code: 'CHHB / CJXC', label: '2.0 TSI GTI / R 220–300 CP', family: 'EA888 Gen3', fuel: 'petrol' as const, ecu: 'Continental Simos 18.1' };
const E_EA888_G4 = { code: 'DNPA / DNFE', label: '2.0 TSI 245–320 CP', family: 'EA888 Gen4', fuel: 'petrol' as const, ecu: 'Continental Simos 19.6' };
const E_EA288_20 = { code: 'CRLB / DFGA', label: '2.0 TDI 150–190 CP', family: 'EA288', fuel: 'diesel' as const, ecu: 'Bosch EDC17C64 / C74' };
const E_EA288_16 = { code: 'CLHA / CXXB', label: '1.6 TDI 90–115 CP', family: 'EA288', fuel: 'diesel' as const, ecu: 'Bosch EDC17C64 / Delphi DCM6.2' };
const E_EA288_EVO = { code: 'DTSB / DTTA', label: '2.0 TDI 150–200 CP', family: 'EA288 Evo', fuel: 'diesel' as const, ecu: 'Bosch MD1CS004' };
const E_19TDI_PD = { code: 'ALH / ASZ / BXE', label: '1.9 TDI 90–130 CP', family: 'EA188 PD', fuel: 'diesel' as const, ecu: 'Bosch EDC15V / EDC16U1' };
const E_18T_20V = { code: 'AGU / AUQ / BFB', label: '1.8T 20V 150–180 CP', family: 'EA113/EA827', fuel: 'petrol' as const, ecu: 'Bosch ME7.5' };
const E_V6_TDI_30 = { code: 'CDUC / CRTD / DEND', label: '3.0 V6 TDI 245–286 CP', family: 'EA897 / Evo', fuel: 'diesel' as const, ecu: 'Bosch EDC17CP44 / MD1CP004' };
const E_V6_TFSI_30 = { code: 'CWGD / DLZA', label: '3.0 V6 TFSI 340–354 CP', family: 'EA839', fuel: 'petrol' as const, ecu: 'Bosch MG1CS002' };
const E_V8_TFSI_40 = { code: 'DJPB / DTCA / DHU', label: '4.0 V8 TFSI Bi-Turbo', family: 'EA825', fuel: 'petrol' as const, ecu: 'Bosch MG1CS008 (J623/J624)' };
const E_EV_APP310 = { code: 'EBJA', label: 'Electric 150 kW (77 kWh)', family: 'MEB APP310', fuel: 'ev' as const, ecu: 'J623 / JX1 Inverter' };
const E_EV_APP550 = { code: 'EDFA', label: 'Electric 210 kW (82 kWh)', family: 'MEB APP550', fuel: 'ev' as const, ecu: 'J623 / JX1 Inverter' };
const E_EV_PPE = { code: 'PPE-DUAL', label: 'Dual Motor 800V PPE', family: 'PPE 800V', fuel: 'ev' as const, ecu: 'J623 / JX1+JX2 Inverters' };
const E_EV_J1 = { code: 'J1-800V', label: 'Dual Motor 800V J1', family: 'J1 Performance', fuel: 'ev' as const, ecu: 'J623 / Inverter 800V' };
const E_PHEV_14 = { code: 'DGEA / CUKB', label: '1.4 eHybrid / GTE', family: 'EA211 PHEV', fuel: 'hybrid' as const, ecu: 'Bosch MED17.1.27' };
const E_PHEV_15 = { code: 'DUCB', label: '1.5 eHybrid 204–272 CP', family: 'EA211 Evo2 PHEV', fuel: 'hybrid' as const, ecu: 'Bosch MG1CS011' };
const E_PORSCHE_F6 = { code: 'DKLA / DNB', label: '3.0 Flat-6 Twin-Turbo', family: '9A2 Evo', fuel: 'petrol' as const, ecu: 'Bosch MG1CS047' };
const E_W12_60 = { code: 'DBDC', label: '6.0 W12 TSI', family: 'EA398', fuel: 'petrol' as const, ecu: 'Bosch MED17.1.6 (Dual)' };
const E_V12_NA = { code: 'L539 / L545', label: '6.5 V12 Aspirat / HPEV', family: 'Lamborghini V12', fuel: 'hybrid' as const, ecu: 'Bosch MG1CS / Dual ECU' };

export const VAG_MODELS: CarModel[] = [
  // ======================= VOLKSWAGEN =======================
  {
    id: 'vw-golf',
    brandId: 'vw',
    name: 'Golf',
    segment: 'Compactă (C)',
    generations: [
      {
        id: 'mk7',
        name: 'Golf VII (Mk7 / Mk7.5)',
        chassisCode: '5G / AU / BQ',
        years: '2012–2020',
        platform: 'MQB',
        architecture: 'MQB',
        bodyTypes: ['Hatchback', 'Variant', 'Sportsvan'],
        lightingSpecs: ['halogen', 'bixenon', 'led'],
        engines: [E_EA211_14, E_EA211_15, E_EA888_G3, E_EA288_20, E_EA288_16, E_PHEV_14],
        hasVerifiedFuseBox: true,
        fuseBoxKey: 'golf7_mqb',
      },
      {
        id: 'mk8',
        name: 'Golf VIII (Mk8 / Mk8.5)',
        chassisCode: 'CD1 / CG5',
        years: '2019–2026',
        platform: 'MQB-Evo',
        architecture: 'MQB',
        bodyTypes: ['Hatchback', 'Variant'],
        lightingSpecs: ['led'],
        engines: [E_EA211_10, E_EA211_15, E_EA888_G4, E_EA288_EVO, E_PHEV_15],
      },
      {
        id: 'mk6',
        name: 'Golf VI (Mk6)',
        chassisCode: '5K / AJ',
        years: '2008–2013',
        platform: 'PQ35',
        architecture: 'PQ',
        bodyTypes: ['Hatchback', 'Variant', 'Cabrio'],
        lightingSpecs: ['halogen', 'bixenon'],
        engines: [E_EA113_16, E_EA113_20T, E_EA189_20TDI, E_EA189_16TDI],
      },
      {
        id: 'mk5',
        name: 'Golf V (Mk5)',
        chassisCode: '1K',
        years: '2003–2009',
        platform: 'PQ35',
        architecture: 'PQ',
        bodyTypes: ['Hatchback', 'Variant'],
        lightingSpecs: ['halogen', 'bixenon'],
        engines: [E_EA113_16, E_EA113_20T, E_19TDI_PD],
      },
      {
        id: 'mk4',
        name: 'Golf IV (Mk4)',
        chassisCode: '1J',
        years: '1997–2005',
        platform: 'PQ34',
        architecture: 'PQ',
        bodyTypes: ['Hatchback', 'Variant'],
        lightingSpecs: ['halogen', 'bixenon'],
        engines: [E_18T_20V, E_19TDI_PD, E_EA113_16],
      },
    ],
  },
  {
    id: 'vw-passat',
    brandId: 'vw',
    name: 'Passat',
    segment: 'Medie (D)',
    generations: [
      {
        id: 'b8',
        name: 'Passat B8',
        chassisCode: '3G2 / 3G5',
        years: '2014–2023',
        platform: 'MQB',
        architecture: 'MQB',
        bodyTypes: ['Sedan', 'Variant', 'Alltrack'],
        lightingSpecs: ['halogen', 'led'],
        engines: [E_EA211_15, E_EA888_G3, E_EA288_20, E_EA288_EVO, E_PHEV_14],
        fuseBoxKey: 'golf7_mqb',
      },
      {
        id: 'b9',
        name: 'Passat B9',
        chassisCode: 'CJ5',
        years: '2024–2026',
        platform: 'MQB-Evo',
        architecture: 'MQB',
        bodyTypes: ['Variant'],
        lightingSpecs: ['led'],
        engines: [E_EA211_15, E_EA288_EVO, E_PHEV_15],
      },
      {
        id: 'b7',
        name: 'Passat B7',
        chassisCode: '362 / 365',
        years: '2010–2015',
        platform: 'PQ46',
        architecture: 'PQ',
        bodyTypes: ['Sedan', 'Variant'],
        lightingSpecs: ['halogen', 'bixenon'],
        engines: [E_EA113_20T, E_EA189_20TDI, E_EA189_16TDI],
      },
      {
        id: 'b6',
        name: 'Passat B6',
        chassisCode: '3C2 / 3C5',
        years: '2005–2010',
        platform: 'PQ46',
        architecture: 'PQ',
        bodyTypes: ['Sedan', 'Variant'],
        lightingSpecs: ['halogen', 'bixenon'],
        engines: [E_EA113_20T, E_EA189_20TDI, E_19TDI_PD],
      },
      {
        id: 'b5',
        name: 'Passat B5 / B5.5',
        chassisCode: '3B / 3BG',
        years: '1996–2005',
        platform: 'PL45/B5',
        architecture: 'PQ',
        bodyTypes: ['Sedan', 'Variant'],
        lightingSpecs: ['halogen', 'bixenon'],
        engines: [E_18T_20V, E_19TDI_PD],
      },
    ],
  },
  {
    id: 'vw-polo',
    brandId: 'vw',
    name: 'Polo',
    segment: 'Mică (B)',
    generations: [
      { id: 'aw', name: 'Polo VI (AW)', chassisCode: 'AW1 / AE1', years: '2017–2026', platform: 'MQB-A0', architecture: 'MQB', bodyTypes: ['Hatchback'], lightingSpecs: ['halogen', 'led'], engines: [E_EA211_10, E_EA211_15, E_EA888_G4] },
      { id: '6r', name: 'Polo V (6R / 6C)', chassisCode: '6R / 6C', years: '2009–2017', platform: 'PQ25', architecture: 'PQ', bodyTypes: ['Hatchback'], lightingSpecs: ['halogen', 'bixenon', 'led'], engines: [E_EA211_10, E_EA189_16TDI, E_EA211_14] },
      { id: '9n', name: 'Polo IV (9N / 9N3)', chassisCode: '9N', years: '2001–2009', platform: 'PQ24', architecture: 'PQ', bodyTypes: ['Hatchback'], lightingSpecs: ['halogen'], engines: [E_19TDI_PD, E_18T_20V] },
    ],
  },
  {
    id: 'vw-tiguan',
    brandId: 'vw',
    name: 'Tiguan',
    segment: 'SUV Compact',
    generations: [
      { id: 'ct1', name: 'Tiguan III', chassisCode: 'CT1', years: '2024–2026', platform: 'MQB-Evo', architecture: 'MQB', bodyTypes: ['SUV'], lightingSpecs: ['led'], engines: [E_EA211_15, E_EA288_EVO, E_PHEV_15] },
      { id: 'ad1', name: 'Tiguan II', chassisCode: 'AD1 / BW2', years: '2016–2024', platform: 'MQB', architecture: 'MQB', bodyTypes: ['SUV', 'Allspace'], lightingSpecs: ['halogen', 'led'], engines: [E_EA211_15, E_EA888_G3, E_EA288_20, E_EA288_EVO] },
      { id: '5n', name: 'Tiguan I', chassisCode: '5N', years: '2007–2016', platform: 'PQ35', architecture: 'PQ', bodyTypes: ['SUV'], lightingSpecs: ['halogen', 'bixenon'], engines: [E_EA113_20T, E_EA189_20TDI] },
    ],
  },
  {
    id: 'vw-touareg',
    brandId: 'vw',
    name: 'Touareg',
    segment: 'SUV Premium',
    generations: [
      { id: 'cr', name: 'Touareg III', chassisCode: 'CR7', years: '2018–2026', platform: 'MLB-Evo', architecture: 'MLB', bodyTypes: ['SUV'], lightingSpecs: ['led'], engines: [E_V6_TDI_30, E_V6_TFSI_30] },
      { id: '7p', name: 'Touareg II', chassisCode: '7P5', years: '2010–2018', platform: 'MLB', architecture: 'MLB', bodyTypes: ['SUV'], lightingSpecs: ['halogen', 'bixenon'], engines: [E_V6_TDI_30] },
    ],
  },
  {
    id: 'vw-arteon',
    brandId: 'vw',
    name: 'Arteon',
    segment: 'Fastback / Shooting Brake',
    generations: [
      { id: '3h', name: 'Arteon / Shooting Brake', chassisCode: '3H7 / 3H9', years: '2017–2025', platform: 'MQB', architecture: 'MQB', bodyTypes: ['Fastback', 'Shooting Brake'], lightingSpecs: ['led'], engines: [E_EA888_G3, E_EA888_G4, E_EA288_20, E_EA288_EVO, E_PHEV_14] },
    ],
  },
  {
    id: 'vw-touran',
    brandId: 'vw',
    name: 'Touran',
    segment: 'MPV Compact',
    generations: [
      { id: '5t', name: 'Touran II', chassisCode: '5T1', years: '2015–2025', platform: 'MQB', architecture: 'MQB', bodyTypes: ['MPV'], lightingSpecs: ['halogen', 'led'], engines: [E_EA211_15, E_EA288_20, E_EA288_EVO] },
      { id: '1t', name: 'Touran I', chassisCode: '1T', years: '2003–2015', platform: 'PQ35', architecture: 'PQ', bodyTypes: ['MPV'], lightingSpecs: ['halogen', 'bixenon'], engines: [E_19TDI_PD, E_EA189_20TDI, E_EA113_16] },
    ],
  },
  {
    id: 'vw-transporter',
    brandId: 'vw',
    name: 'Transporter / Multivan',
    segment: 'Utilitară / Van',
    generations: [
      { id: 't61', name: 'Transporter T6 / T6.1', chassisCode: 'SG / SH', years: '2015–2024', platform: 'PQ-Van', architecture: 'PQ', bodyTypes: ['Van', 'Caravelle', 'Multivan'], lightingSpecs: ['halogen', 'led'], engines: [E_EA288_20] },
      { id: 't5', name: 'Transporter T5', chassisCode: '7H / 7J', years: '2003–2015', platform: 'PQ-Van', architecture: 'PQ', bodyTypes: ['Van', 'Multivan'], lightingSpecs: ['halogen', 'bixenon'], engines: [E_19TDI_PD, E_EA189_20TDI] },
    ],
  },
  {
    id: 'vw-id4',
    brandId: 'vw',
    name: 'ID.3 / ID.4 / ID.7',
    segment: 'Electric (MEB)',
    generations: [
      { id: 'id3', name: 'ID.3', chassisCode: 'E11', years: '2020–2026', platform: 'MEB', architecture: 'MEB', bodyTypes: ['Hatchback'], lightingSpecs: ['led'], engines: [E_EV_APP310] },
      { id: 'id4', name: 'ID.4 / ID.5', chassisCode: 'E21 / E39', years: '2020–2026', platform: 'MEB', architecture: 'MEB', bodyTypes: ['SUV', 'SUV Coupé'], lightingSpecs: ['led'], engines: [E_EV_APP310, E_EV_APP550] },
      { id: 'id7', name: 'ID.7', chassisCode: 'ED2', years: '2023–2026', platform: 'MEB', architecture: 'MEB', bodyTypes: ['Liftback', 'Tourer'], lightingSpecs: ['led'], engines: [E_EV_APP550] },
    ],
  },

  // ======================= AUDI =======================
  {
    id: 'audi-a3',
    brandId: 'audi',
    name: 'A3 / S3 / RS3',
    segment: 'Compactă Premium',
    generations: [
      { id: '8v', name: 'A3 8V', chassisCode: '8V', years: '2012–2020', platform: 'MQB', architecture: 'MQB', bodyTypes: ['Sportback', 'Sedan', 'Cabrio'], lightingSpecs: ['halogen', 'bixenon', 'led'], engines: [E_EA211_14, E_EA211_15, E_EA888_G3, E_EA288_20, E_EA288_16] },
      { id: '8y', name: 'A3 8Y', chassisCode: '8Y', years: '2020–2026', platform: 'MQB-Evo', architecture: 'MQB', bodyTypes: ['Sportback', 'Sedan'], lightingSpecs: ['led'], engines: [E_EA211_15, E_EA888_G4, E_EA288_EVO, E_PHEV_15] },
      { id: '8p', name: 'A3 8P', chassisCode: '8P', years: '2003–2013', platform: 'PQ35', architecture: 'PQ', bodyTypes: ['3-door', 'Sportback'], lightingSpecs: ['halogen', 'bixenon'], engines: [E_EA113_16, E_EA113_20T, E_EA189_20TDI, E_19TDI_PD] },
      { id: '8l', name: 'A3 8L', chassisCode: '8L', years: '1996–2003', platform: 'PQ34', architecture: 'PQ', bodyTypes: ['Hatchback'], lightingSpecs: ['halogen', 'bixenon'], engines: [E_18T_20V, E_19TDI_PD] },
    ],
  },
  {
    id: 'audi-a4',
    brandId: 'audi',
    name: 'A4 / S4 / RS4',
    segment: 'Medie Premium',
    generations: [
      { id: 'b9', name: 'A4 B9 (8W)', chassisCode: '8W2 / 8W5', years: '2015–2024', platform: 'MLB-Evo', architecture: 'MLB', bodyTypes: ['Sedan', 'Avant', 'Allroad'], lightingSpecs: ['bixenon', 'led'], engines: [E_EA888_G3, E_EA288_20, E_EA288_EVO, E_V6_TDI_30, E_V6_TFSI_30] },
      { id: 'b8', name: 'A4 B8 (8K)', chassisCode: '8K2 / 8K5', years: '2007–2015', platform: 'MLB', architecture: 'MLB', bodyTypes: ['Sedan', 'Avant', 'Allroad'], lightingSpecs: ['halogen', 'bixenon'], engines: [E_EA189_20TDI, E_EA113_20T, E_V6_TDI_30] },
      { id: 'b7', name: 'A4 B6 / B7', chassisCode: '8E / 8H', years: '2000–2008', platform: 'PL46/B6-B7', architecture: 'PQ', bodyTypes: ['Sedan', 'Avant', 'Cabrio'], lightingSpecs: ['halogen', 'bixenon'], engines: [E_18T_20V, E_19TDI_PD, E_EA113_20T] },
    ],
  },
  {
    id: 'audi-a6',
    brandId: 'audi',
    name: 'A6 / S6 / RS6',
    segment: 'Executivă (E)',
    generations: [
      { id: 'c8', name: 'A6 C8 (4K)', chassisCode: '4K2 / 4K5', years: '2018–2025', platform: 'MLB-Evo', architecture: 'MLB', bodyTypes: ['Sedan', 'Avant', 'Allroad'], lightingSpecs: ['led'], engines: [E_EA288_EVO, E_V6_TDI_30, E_V6_TFSI_30, E_V8_TFSI_40] },
      { id: 'c7', name: 'A6 C7 (4G)', chassisCode: '4G2 / 4G5', years: '2011–2018', platform: 'MLB', architecture: 'MLB', bodyTypes: ['Sedan', 'Avant'], lightingSpecs: ['bixenon', 'led'], engines: [E_EA189_20TDI, E_EA288_20, E_V6_TDI_30] },
    ],
  },
  {
    id: 'audi-a5',
    brandId: 'audi',
    name: 'A5 / S5 / RS5',
    segment: 'Coupé / Sportback',
    generations: [
      { id: 'f5', name: 'A5 F5', chassisCode: 'F53 / F5A', years: '2016–2024', platform: 'MLB-Evo', architecture: 'MLB', bodyTypes: ['Coupé', 'Sportback', 'Cabrio'], lightingSpecs: ['bixenon', 'led'], engines: [E_EA888_G3, E_EA288_EVO, E_V6_TDI_30, E_V6_TFSI_30] },
      { id: 'b10', name: 'A5 B10', chassisCode: 'FU', years: '2024–2026', platform: 'PPC', architecture: 'MLB', bodyTypes: ['Sedan', 'Avant'], lightingSpecs: ['led'], engines: [E_EA888_G4, E_EA288_EVO, E_V6_TFSI_30] },
    ],
  },
  {
    id: 'audi-q5',
    brandId: 'audi',
    name: 'Q5 / SQ5',
    segment: 'SUV Mediu',
    generations: [
      { id: 'fy', name: 'Q5 FY', chassisCode: 'FYB / FYG', years: '2017–2024', platform: 'MLB-Evo', architecture: 'MLB', bodyTypes: ['SUV', 'Sportback'], lightingSpecs: ['bixenon', 'led'], engines: [E_EA288_20, E_EA288_EVO, E_V6_TDI_30, E_V6_TFSI_30] },
      { id: '8r', name: 'Q5 8R', chassisCode: '8RB', years: '2008–2017', platform: 'MLB', architecture: 'MLB', bodyTypes: ['SUV'], lightingSpecs: ['halogen', 'bixenon'], engines: [E_EA189_20TDI, E_V6_TDI_30] },
    ],
  },
  {
    id: 'audi-q7-q8',
    brandId: 'audi',
    name: 'Q7 / Q8 / SQ8',
    segment: 'SUV Mare',
    generations: [
      { id: '4m', name: 'Q7 / Q8 (4M)', chassisCode: '4M / 4MN', years: '2015–2026', platform: 'MLB-Evo', architecture: 'MLB', bodyTypes: ['SUV', 'Coupé SUV'], lightingSpecs: ['led'], engines: [E_V6_TDI_30, E_V6_TFSI_30, E_V8_TFSI_40] },
      { id: '4l', name: 'Q7 I (4L)', chassisCode: '4LB', years: '2005–2015', platform: 'MLB', architecture: 'MLB', bodyTypes: ['SUV'], lightingSpecs: ['halogen', 'bixenon'], engines: [E_V6_TDI_30] },
    ],
  },
  {
    id: 'audi-q3',
    brandId: 'audi',
    name: 'Q3 / RSQ3',
    segment: 'SUV Compact',
    generations: [
      { id: 'f3', name: 'Q3 F3', chassisCode: 'F3B / F3N', years: '2018–2026', platform: 'MQB', architecture: 'MQB', bodyTypes: ['SUV', 'Sportback'], lightingSpecs: ['led'], engines: [E_EA211_15, E_EA888_G4, E_EA288_EVO] },
      { id: '8u', name: 'Q3 8U', chassisCode: '8UB', years: '2011–2018', platform: 'PQ35', architecture: 'PQ', bodyTypes: ['SUV'], lightingSpecs: ['halogen', 'bixenon'], engines: [E_EA189_20TDI, E_EA211_14] },
    ],
  },
  {
    id: 'audi-etron',
    brandId: 'audi',
    name: 'Q4 e-tron / Q6 e-tron',
    segment: 'Electric (MEB / PPE)',
    generations: [
      { id: 'f4', name: 'Q4 e-tron', chassisCode: 'F4', years: '2021–2026', platform: 'MEB', architecture: 'MEB', bodyTypes: ['SUV', 'Sportback'], lightingSpecs: ['led'], engines: [E_EV_APP310, E_EV_APP550] },
      { id: 'q6-ppe', name: 'Q6 e-tron / A6 e-tron', chassisCode: 'GF', years: '2024–2026', platform: 'PPE', architecture: 'PPE', bodyTypes: ['SUV', 'Sportback'], lightingSpecs: ['led'], engines: [E_EV_PPE] },
    ],
  },

  // ======================= ŠKODA =======================
  {
    id: 'skoda-octavia',
    brandId: 'skoda',
    name: 'Octavia',
    segment: 'Compactă (C)',
    generations: [
      { id: '5e', name: 'Octavia III (5E)', chassisCode: '5E3 / 5E5', years: '2012–2020', platform: 'MQB', architecture: 'MQB', bodyTypes: ['Liftback', 'Combi'], lightingSpecs: ['halogen', 'bixenon', 'led'], engines: [E_EA211_10, E_EA211_14, E_EA211_15, E_EA888_G3, E_EA288_20, E_EA288_16], fuseBoxKey: 'golf7_mqb' },
      { id: 'nx', name: 'Octavia IV (NX)', chassisCode: 'NX3 / NX5', years: '2019–2026', platform: 'MQB-Evo', architecture: 'MQB', bodyTypes: ['Liftback', 'Combi'], lightingSpecs: ['led'], engines: [E_EA211_10, E_EA211_15, E_EA888_G4, E_EA288_EVO, E_PHEV_15] },
      { id: '1z', name: 'Octavia II (1Z)', chassisCode: '1Z3 / 1Z5', years: '2004–2013', platform: 'PQ35', architecture: 'PQ', bodyTypes: ['Liftback', 'Combi'], lightingSpecs: ['halogen', 'bixenon'], engines: [E_EA113_16, E_19TDI_PD, E_EA189_20TDI] },
      { id: '1u', name: 'Octavia I (1U)', chassisCode: '1U2 / 1U5', years: '1996–2010', platform: 'PQ34', architecture: 'PQ', bodyTypes: ['Liftback', 'Combi'], lightingSpecs: ['halogen'], engines: [E_18T_20V, E_19TDI_PD] },
    ],
  },
  {
    id: 'skoda-superb',
    brandId: 'skoda',
    name: 'Superb',
    segment: 'Medie-Mare (D/E)',
    generations: [
      { id: '3v', name: 'Superb III (3V)', chassisCode: '3V3 / 3V5', years: '2015–2023', platform: 'MQB', architecture: 'MQB', bodyTypes: ['Liftback', 'Combi'], lightingSpecs: ['halogen', 'bixenon', 'led'], engines: [E_EA211_15, E_EA888_G3, E_EA288_20, E_EA288_EVO, E_PHEV_14] },
      { id: '3y', name: 'Superb IV (3Y)', chassisCode: 'NZ', years: '2024–2026', platform: 'MQB-Evo', architecture: 'MQB', bodyTypes: ['Liftback', 'Combi'], lightingSpecs: ['led'], engines: [E_EA211_15, E_EA288_EVO, E_PHEV_15] },
      { id: '3t', name: 'Superb II (3T)', chassisCode: '3T4 / 3T5', years: '2008–2015', platform: 'PQ46', architecture: 'PQ', bodyTypes: ['Liftback', 'Combi'], lightingSpecs: ['halogen', 'bixenon'], engines: [E_EA189_20TDI, E_EA113_20T] },
    ],
  },
  {
    id: 'skoda-fabia',
    brandId: 'skoda',
    name: 'Fabia',
    segment: 'Mică (B)',
    generations: [
      { id: 'pj', name: 'Fabia IV (PJ)', chassisCode: 'PJ3', years: '2021–2026', platform: 'MQB-A0', architecture: 'MQB', bodyTypes: ['Hatchback'], lightingSpecs: ['led'], engines: [E_EA211_10, E_EA211_15] },
      { id: 'nj', name: 'Fabia III (NJ)', chassisCode: 'NJ3 / NJ5', years: '2014–2021', platform: 'PQ25', architecture: 'PQ', bodyTypes: ['Hatchback', 'Combi'], lightingSpecs: ['halogen', 'led'], engines: [E_EA211_10, E_EA288_16] },
    ],
  },
  {
    id: 'skoda-kodiaq',
    brandId: 'skoda',
    name: 'Kodiaq / Karoq',
    segment: 'SUV',
    generations: [
      { id: 'ns', name: 'Kodiaq I (NS)', chassisCode: 'NS7', years: '2016–2024', platform: 'MQB', architecture: 'MQB', bodyTypes: ['SUV'], lightingSpecs: ['halogen', 'led'], engines: [E_EA211_15, E_EA888_G3, E_EA288_20, E_EA288_EVO] },
      { id: 'nu', name: 'Karoq (NU)', chassisCode: 'NU7', years: '2017–2026', platform: 'MQB', architecture: 'MQB', bodyTypes: ['SUV'], lightingSpecs: ['halogen', 'led'], engines: [E_EA211_10, E_EA211_15, E_EA288_EVO] },
    ],
  },
  {
    id: 'skoda-enyaq',
    brandId: 'skoda',
    name: 'Enyaq iV',
    segment: 'Electric (MEB)',
    generations: [
      { id: '5a', name: 'Enyaq iV / Coupé', chassisCode: '5A', years: '2020–2026', platform: 'MEB', architecture: 'MEB', bodyTypes: ['SUV', 'Coupé'], lightingSpecs: ['led'], engines: [E_EV_APP310, E_EV_APP550] },
    ],
  },

  // ======================= SEAT =======================
  {
    id: 'seat-leon',
    brandId: 'seat',
    name: 'Leon',
    segment: 'Compactă (C)',
    generations: [
      { id: '5f', name: 'Leon III (5F)', chassisCode: '5F1 / 5F8', years: '2012–2020', platform: 'MQB', architecture: 'MQB', bodyTypes: ['Hatchback', 'SC', 'ST'], lightingSpecs: ['halogen', 'led'], engines: [E_EA211_14, E_EA211_15, E_EA888_G3, E_EA288_20, E_EA288_16], fuseBoxKey: 'golf7_mqb' },
      { id: 'kl', name: 'Leon IV (KL)', chassisCode: 'KL1 / KL8', years: '2020–2026', platform: 'MQB-Evo', architecture: 'MQB', bodyTypes: ['Hatchback', 'Sportstourer'], lightingSpecs: ['led'], engines: [E_EA211_10, E_EA211_15, E_EA288_EVO, E_PHEV_15] },
      { id: '1p', name: 'Leon II (1P)', chassisCode: '1P1', years: '2005–2012', platform: 'PQ35', architecture: 'PQ', bodyTypes: ['Hatchback'], lightingSpecs: ['halogen', 'bixenon'], engines: [E_EA113_20T, E_19TDI_PD, E_EA189_20TDI] },
    ],
  },
  {
    id: 'seat-ibiza',
    brandId: 'seat',
    name: 'Ibiza / Arona',
    segment: 'Mică (B) / Crossover',
    generations: [
      { id: 'kj', name: 'Ibiza V / Arona (KJ)', chassisCode: 'KJ1 / KJ7', years: '2017–2026', platform: 'MQB-A0', architecture: 'MQB', bodyTypes: ['Hatchback', 'Crossover'], lightingSpecs: ['halogen', 'led'], engines: [E_EA211_10, E_EA211_15] },
      { id: '6j', name: 'Ibiza IV (6J / 6P)', chassisCode: '6J', years: '2008–2017', platform: 'PQ25', architecture: 'PQ', bodyTypes: ['Hatchback', 'ST'], lightingSpecs: ['halogen', 'bixenon'], engines: [E_EA189_16TDI, E_EA211_14] },
    ],
  },
  {
    id: 'seat-ateca',
    brandId: 'seat',
    name: 'Ateca / Tarraco',
    segment: 'SUV',
    generations: [
      { id: 'kh', name: 'Ateca (KH)', chassisCode: 'KH7', years: '2016–2026', platform: 'MQB', architecture: 'MQB', bodyTypes: ['SUV'], lightingSpecs: ['halogen', 'led'], engines: [E_EA211_10, E_EA211_15, E_EA288_20, E_EA288_EVO] },
      { id: 'kn', name: 'Tarraco (KN)', chassisCode: 'KN2', years: '2018–2025', platform: 'MQB', architecture: 'MQB', bodyTypes: ['SUV'], lightingSpecs: ['led'], engines: [E_EA211_15, E_EA288_EVO, E_PHEV_14] },
    ],
  },

  // ======================= CUPRA =======================
  {
    id: 'cupra-formentor',
    brandId: 'cupra',
    name: 'Formentor',
    segment: 'SUV Coupé Sport',
    generations: [
      { id: 'km', name: 'Formentor (KM)', chassisCode: 'KM7', years: '2020–2026', platform: 'MQB-Evo', architecture: 'MQB', bodyTypes: ['CUV'], lightingSpecs: ['led'], engines: [E_EA211_15, E_EA888_G4, E_EA288_EVO, E_PHEV_15] },
    ],
  },
  {
    id: 'cupra-leon',
    brandId: 'cupra',
    name: 'CUPRA Leon',
    segment: 'Compactă Sport',
    generations: [
      { id: 'kl-cupra', name: 'CUPRA Leon (KL)', chassisCode: 'KL1 / KL8', years: '2020–2026', platform: 'MQB-Evo', architecture: 'MQB', bodyTypes: ['Hatchback', 'Sportstourer'], lightingSpecs: ['led'], engines: [E_EA888_G4, E_EA211_15, E_PHEV_15] },
    ],
  },
  {
    id: 'cupra-born',
    brandId: 'cupra',
    name: 'Born / Tavascan',
    segment: 'Electric (MEB)',
    generations: [
      { id: 'k1', name: 'CUPRA Born', chassisCode: 'K11', years: '2021–2026', platform: 'MEB', architecture: 'MEB', bodyTypes: ['Hatchback'], lightingSpecs: ['led'], engines: [E_EV_APP310, E_EV_APP550] },
      { id: 'kr', name: 'CUPRA Tavascan', chassisCode: 'KR', years: '2024–2026', platform: 'MEB', architecture: 'MEB', bodyTypes: ['SUV Coupé'], lightingSpecs: ['led'], engines: [E_EV_APP550] },
    ],
  },

  // ======================= PORSCHE =======================
  {
    id: 'porsche-cayenne',
    brandId: 'porsche',
    name: 'Cayenne',
    segment: 'SUV Sport',
    generations: [
      { id: '9ya', name: 'Cayenne III (E3)', chassisCode: '9YA / 9YB', years: '2017–2026', platform: 'MLB-Evo', architecture: 'MLB', bodyTypes: ['SUV', 'Coupé'], lightingSpecs: ['led'], engines: [E_V6_TFSI_30, E_V8_TFSI_40] },
      { id: '92a', name: 'Cayenne II (958)', chassisCode: '92A', years: '2010–2017', platform: 'MLB', architecture: 'MLB', bodyTypes: ['SUV'], lightingSpecs: ['bixenon', 'led'], engines: [E_V6_TDI_30, E_V6_TFSI_30] },
    ],
  },
  {
    id: 'porsche-macan',
    brandId: 'porsche',
    name: 'Macan',
    segment: 'SUV Compact Sport',
    generations: [
      { id: '95b', name: 'Macan ICE', chassisCode: '95B', years: '2014–2025', platform: 'MLB', architecture: 'MLB', bodyTypes: ['SUV'], lightingSpecs: ['bixenon', 'led'], engines: [E_EA888_G3, E_V6_TFSI_30, E_V6_TDI_30] },
      { id: 'xab', name: 'Macan Electric (PPE)', chassisCode: 'XAB', years: '2024–2026', platform: 'PPE', architecture: 'PPE', bodyTypes: ['SUV'], lightingSpecs: ['led'], engines: [E_EV_PPE] },
    ],
  },
  {
    id: 'porsche-911',
    brandId: 'porsche',
    name: '911 / Panamera',
    segment: 'Sport GT / Berline',
    generations: [
      { id: '992', name: '911 (992)', chassisCode: '992', years: '2019–2026', platform: 'Sport-GT', architecture: 'MSB', bodyTypes: ['Coupé', 'Cabriolet', 'Targa'], lightingSpecs: ['led'], engines: [E_PORSCHE_F6] },
      { id: '971', name: 'Panamera II / III', chassisCode: '971 / 976', years: '2016–2026', platform: 'MSB', architecture: 'MSB', bodyTypes: ['Fastback', 'Sport Turismo'], lightingSpecs: ['led'], engines: [E_V6_TFSI_30, E_V8_TFSI_40] },
    ],
  },
  {
    id: 'porsche-taycan',
    brandId: 'porsche',
    name: 'Taycan',
    segment: 'Electric 800V (J1)',
    generations: [
      { id: 'y1a', name: 'Taycan / Cross Turismo', chassisCode: 'Y1A', years: '2019–2026', platform: 'J1', architecture: 'PPE', bodyTypes: ['Sedan', 'Cross Turismo', 'Sport Turismo'], lightingSpecs: ['led'], engines: [E_EV_J1] },
    ],
  },

  // ======================= BENTLEY =======================
  {
    id: 'bentley-bentayga',
    brandId: 'bentley',
    name: 'Bentayga / Continental GT',
    segment: 'Ultra-Luxury',
    generations: [
      { id: '4v', name: 'Bentayga', chassisCode: '4V1', years: '2015–2026', platform: 'MLB-Evo', architecture: 'MLB', bodyTypes: ['SUV', 'EWB'], lightingSpecs: ['led'], engines: [E_V8_TFSI_40, E_W12_60] },
      { id: '3s', name: 'Continental GT III / IV', chassisCode: '3S / 39', years: '2018–2026', platform: 'MSB', architecture: 'MSB', bodyTypes: ['Coupé', 'GTC'], lightingSpecs: ['led'], engines: [E_V8_TFSI_40, E_W12_60] },
    ],
  },

  // ======================= LAMBORGHINI =======================
  {
    id: 'lambo-urus',
    brandId: 'lamborghini',
    name: 'Urus / Revuelto',
    segment: 'Super SUV / Hypercar',
    generations: [
      { id: 'zl', name: 'Urus / Urus SE', chassisCode: 'ZL', years: '2018–2026', platform: 'MLB-Evo', architecture: 'MLB', bodyTypes: ['Super SUV'], lightingSpecs: ['led'], engines: [E_V8_TFSI_40] },
      { id: 'lb744', name: 'Revuelto', chassisCode: 'LB744', years: '2023–2026', platform: 'Sport-GT', architecture: 'MSB', bodyTypes: ['Coupé'], lightingSpecs: ['led'], engines: [E_V12_NA] },
    ],
  },
];

export function getBrandById(id: string): Brand {
  return VAG_BRANDS.find((b) => b.id === id) ?? VAG_BRANDS[0];
}

export function getModelsByBrand(brandId: string): CarModel[] {
  return VAG_MODELS.filter((m) => m.brandId === brandId);
}
