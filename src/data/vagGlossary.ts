export interface WireColorDef {
  code: string;
  german: string;
  english: string;
  romanian: string;
  hex: string;
  textHex?: string;
  typicalUse: string;
}

export const DIN_WIRE_COLORS: Record<string, WireColorDef> = {
  sw: {
    code: 'sw',
    german: 'schwarz',
    english: 'Black',
    romanian: 'Negru',
    hex: '#22262e',
    textHex: '#f1f5f9',
    typicalUse: 'Terminal 15 (+12V contact), semnale alimentare comutate',
  },
  ws: {
    code: 'ws',
    german: 'weiß',
    english: 'White',
    romanian: 'Alb',
    hex: '#f1f5f9',
    textHex: '#0f172a',
    typicalUse: 'Fază lungă (56a), semnale senzori, linii de comandă',
  },
  rt: {
    code: 'rt',
    german: 'rot',
    english: 'Red',
    romanian: 'Roșu',
    hex: '#dc2626',
    textHex: '#ffffff',
    typicalUse: 'Terminal 30 (+12V permanent direct din baterie)',
  },
  ro: {
    code: 'ro',
    german: 'rot (alias)',
    english: 'Red',
    romanian: 'Roșu',
    hex: '#dc2626',
    textHex: '#ffffff',
    typicalUse: 'Terminal 30 (+12V permanent — notație alternativă)',
  },
  br: {
    code: 'br',
    german: 'braun',
    english: 'Brown',
    romanian: 'Maro',
    hex: '#7c4a21',
    textHex: '#ffffff',
    typicalUse: 'Terminal 31 (Masă / GND șasiu) și retur senzori',
  },
  gn: {
    code: 'gn',
    german: 'grün',
    english: 'Green',
    romanian: 'Verde',
    hex: '#16a34a',
    textHex: '#ffffff',
    typicalUse: 'Semnale senzori, bobine, CAN / date (unele linii)',
  },
  bl: {
    code: 'bl',
    german: 'blau',
    english: 'Blue',
    romanian: 'Albastru',
    hex: '#2563eb',
    textHex: '#ffffff',
    typicalUse: 'Alternator D+ (61), semnale bord, senzori temperatură',
  },
  gr: {
    code: 'gr',
    german: 'grau',
    english: 'Grey',
    romanian: 'Gri',
    hex: '#64748b',
    textHex: '#ffffff',
    typicalUse: 'Poziții (58), iluminare butoane bord (58d)',
  },
  li: {
    code: 'li',
    german: 'lila / violett',
    english: 'Lilac / Violet',
    romanian: 'Mov / Liliachiu',
    hex: '#9333ea',
    textHex: '#ffffff',
    typicalUse: 'LIN Bus, semnale actuatori, senzori motor/confort',
  },
  vi: {
    code: 'vi',
    german: 'violett',
    english: 'Violet',
    romanian: 'Violet',
    hex: '#9333ea',
    textHex: '#ffffff',
    typicalUse: 'LIN Bus / semnale digitale',
  },
  ge: {
    code: 'ge',
    german: 'gelb',
    english: 'Yellow',
    romanian: 'Galben',
    hex: '#eab308',
    textHex: '#0f172a',
    typicalUse: 'Fază scurtă (56b), airbag/SRS, semnale senzori',
  },
  or: {
    code: 'or',
    german: 'orange',
    english: 'Orange',
    romanian: 'Portocaliu',
    hex: '#f97316',
    textHex: '#ffffff',
    typicalUse: 'Rețea CAN Bus (or/sw, or/gn, or/li = CAN-H; or/br = CAN-L)',
  },
  rs: {
    code: 'rs',
    german: 'rosa',
    english: 'Pink',
    romanian: 'Roz',
    hex: '#ec4899',
    textHex: '#ffffff',
    typicalUse: 'Semnale speciale senzori sau conectori secundari',
  },
  tk: {
    code: 'tk',
    german: 'türkis',
    english: 'Turquoise',
    romanian: 'Turcoaz',
    hex: '#06b6d4',
    textHex: '#0f172a',
    typicalUse: 'Circuite speciale infotainment / camere / LVDS',
  },
};

export function parseWireColor(code: string): {
  base: WireColorDef;
  stripe: WireColorDef | null;
  labelRo: string;
} {
  const clean = code.trim().toLowerCase();
  const [baseKey, stripeKey] = clean.split('/');
  const base = DIN_WIRE_COLORS[baseKey] ?? {
    code: baseKey || 'gr',
    german: baseKey || 'grau',
    english: 'Grey',
    romanian: baseKey || 'Necunoscut',
    hex: '#64748b',
    textHex: '#ffffff',
    typicalUse: '—',
  };
  const stripe = stripeKey ? DIN_WIRE_COLORS[stripeKey] ?? null : null;
  const labelRo = stripe
    ? `${base.romanian} cu dungă ${stripe.romanian.toLowerCase()}`
    : base.romanian;
  return { base, stripe, labelRo };
}

export interface TerminalCodeDef {
  code: string;
  name: string;
  description: string;
  voltage: string;
}

export const DIN_TERMINAL_CODES: TerminalCodeDef[] = [
  { code: '30', name: 'Baterie +12V permanent', description: 'Alimentare directă de la borna + a bateriei (necomutată de contact).', voltage: '12.4 – 12.8 V (oprit) / 13.8 – 14.4 V (pornit)' },
  { code: '15', name: 'Contact +12V comutat', description: 'Alimentare activă doar când contactul este pus (KL 15).', voltage: '0 V (off) / ~12.4 – 14.4 V (ON)' },
  { code: 'X', name: 'Contact cu descărcare la pornire', description: 'Alimentare +12V pe contact care se întrerupe temporar în timpul acționării electromotorului.', voltage: '~12.4 V (ON) / 0 V (demaraj)' },
  { code: '31', name: 'Masă / GND șasiu', description: 'Întoarcerea circuitului la borna − a bateriei / caroserie.', voltage: '< 0.05 V cădere față de baterie −' },
  { code: '50', name: 'Comandă electromotor', description: 'Semnal de acționare al solenoidului demarorului.', voltage: '0 V / ~10 – 12 V (la demaraj)' },
  { code: '56a', name: 'Fază lungă', description: 'Circuit alimentare fază lungă (High Beam) și martor albastru bord.', voltage: '0 V / 12 – 14 V' },
  { code: '56b', name: 'Fază scurtă', description: 'Circuit alimentare fază scurtă (Low Beam).', voltage: '0 V / 12 – 14 V (PWM pe MQB)' },
  { code: '58', name: 'Poziții / Iluminat', description: 'Lumini de poziție (58L stânga, 58R dreapta, 58d reglaj intensitate bord).', voltage: '0 V / 12 V (sau PWM)' },
  { code: '49 / 49a', name: 'Semnalizare', description: 'Alimentare și impulsuri semnalizatoare (L stânga, R dreapta).', voltage: 'Pulsatoriu 0 – 12 V' },
  { code: '55', name: 'Proiectoare ceață față', description: 'Circuit proiectoare de ceață față (L22 / L23).', voltage: '0 V / 12 – 14 V' },
  { code: '54', name: 'Lumini frână', description: 'Circuit lămpi stop frână.', voltage: '0 V / 12 – 14 V (la apăsare)' },
  { code: '85 / 86', name: 'Bobină releu', description: '86 = intrare comandă (+), 85 = masă comandă (−) pentru bobina releului.', voltage: '12 V (când releul e comandat)' },
  { code: '87', name: 'Ieșire releu (NO)', description: 'Ieșire de putere comutată prin releul principal (ex. J271/J317 pentru motor).', voltage: '12.4 – 14.4 V (cu contact/motor)' },
  { code: 'CAN-H / L', name: 'Magistrală CAN Bus', description: 'Pereche torsadată diferențială (Powertrain 500 kbps, Comfort/Infotainment 100–500 kbps).', voltage: 'CAN-H: ~2.6–3.5 V | CAN-L: ~1.5–2.4 V | R=60Ω' },
  { code: 'LIN', name: 'Magistrală LIN Bus', description: 'Rețea cu un singur fir (19.2 kbps) pentru comutatoare, uși, senzor ploaie, alternator.', voltage: 'Pulsații 0 – 12 V (media ~8–10 V)' },
];

export interface ComponentPrefixDef {
  prefix: string;
  meaningRo: string;
  meaningEn: string;
  examples: string;
}

export const VAG_COMPONENT_PREFIXES: ComponentPrefixDef[] = [
  { prefix: 'A', meaningRo: 'Baterie / Surse alimentare', meaningEn: 'Battery / Power pack', examples: 'A (baterie 12V), AX2 (baterie HV)' },
  { prefix: 'B', meaningRo: 'Electromotor', meaningEn: 'Starter motor', examples: 'B (demaror)' },
  { prefix: 'C', meaningRo: 'Alternator / Regulator tensiune', meaningEn: 'Alternator / Generator', examples: 'C (alternator), C1 (regulator)' },
  { prefix: 'E', meaningRo: 'Comutatoare / Butoane', meaningEn: 'Switches', examples: 'E1 (comutator lumini), E2 (manetă semnal), E3 (avarii), E87 (panou AC)' },
  { prefix: 'F', meaningRo: 'Contacte / Switch-uri acționate mecanic', meaningEn: 'Mechanical switches', examples: 'F (frână), F4 (marșarier), F22 (presiune ulei), F220 (yală ușă)' },
  { prefix: 'G', meaningRo: 'Senzori & Traductoare', meaningEn: 'Sensors & Senders', examples: 'G28 (RPM arbore cotit), G40 (ax came), G62 (temperatură antigel), G70 (MAF), G39 (Lambda), G397 (ploaie/lumină)' },
  { prefix: 'H', meaningRo: 'Claxoane / Buzzer-e', meaningEn: 'Horns & Buzzers', examples: 'H2 (claxon ton înalt), H7 (ton jos)' },
  { prefix: 'J', meaningRo: 'Calculatoare (ECU/Module) & Relee', meaningEn: 'Control Units & Relays', examples: 'J519 (BCM), J623 (ECU motor), J533 (CAN Gateway), J104 (ABS), J234 (Airbag), J285 (bord), J271/J317 (releu motor)' },
  { prefix: 'L', meaningRo: 'Lămpi / Proiectoare / LED', meaningEn: 'Lights / Lamps', examples: 'L22/L23 (ceață), L174/L175 (DRL), L46 (ceață spate)' },
  { prefix: 'M', meaningRo: 'Becuri iluminat auto', meaningEn: 'Light bulbs', examples: 'M29/M31 (fază scurtă), M30/M32 (fază lungă), M5/M7 (semnalizare), M9/M10 (stop frână)' },
  { prefix: 'N', meaningRo: 'Electrovalve, Injectoare, Bobine', meaningEn: 'Solenoids, Injectors, Coils', examples: 'N30–N33 (injectoare), N70/N127/N291/N292 (bobine), N75 (turbo), N80 (EVAP), N280 (compresor AC)' },
  { prefix: 'Q', meaningRo: 'Bujii aprindere / incandescente', meaningEn: 'Spark / Glow plugs', examples: 'Q10–Q13 (bujii incandescente TDI)' },
  { prefix: 'S / SA / SB / SC', meaningRo: 'Siguranțe electrice', meaningEn: 'Fuses & Fuse holders', examples: 'SA (putere baterie), SB (compartiment motor E-box), SC (habitaclu)' },
  { prefix: 'T', meaningRo: 'Conectori electrici (mufe)', meaningEn: 'Connectors', examples: 'T10 (10 pini), T14 (far), T16 (OBD-II), T73a/T46b/T73c (BCM J519), T94 (ECU)' },
  { prefix: 'V', meaningRo: 'Motoare electrice & Ventilatoare', meaningEn: 'Electric motors & Fans', examples: 'V2 (ventilator habitaclu), V7 (ventilator radiator), V147 (geam), V158 (clapetă climă)' },
];

export const BLADE_FUSE_COLORS: Record<number, { bg: string; text: string }> = {
  5: { bg: '#d97706', text: '#ffffff' },
  7.5: { bg: '#78350f', text: '#fef3c7' },
  10: { bg: '#dc2626', text: '#ffffff' },
  15: { bg: '#2563eb', text: '#ffffff' },
  20: { bg: '#eab308', text: '#0f172a' },
  25: { bg: '#e2e8f0', text: '#0f172a' },
  30: { bg: '#16a34a', text: '#ffffff' },
  40: { bg: '#f97316', text: '#ffffff' },
  50: { bg: '#b91c1c', text: '#ffffff' },
  60: { bg: '#1d4ed8', text: '#ffffff' },
};
