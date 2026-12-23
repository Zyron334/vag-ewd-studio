export type BrandId =
  | 'vw'
  | 'audi'
  | 'skoda'
  | 'seat'
  | 'cupra'
  | 'porsche'
  | 'bentley'
  | 'lamborghini';

export type PlatformCode =
  | 'PQ24'
  | 'PQ25'
  | 'PQ34'
  | 'PQ35'
  | 'PQ46'
  | 'MQB-A0'
  | 'MQB'
  | 'MQB-Evo'
  | 'PL45/B5'
  | 'PL46/B6-B7'
  | 'MLB'
  | 'MLB-Evo'
  | 'MSB'
  | 'J1'
  | 'MEB'
  | 'PPE'
  | 'PPC'
  | 'PQ-Van'
  | 'Sport-GT';

export type FuelType = 'petrol' | 'diesel' | 'hybrid' | 'ev';

export type SystemCategoryId =
  | 'lighting'
  | 'engine'
  | 'power'
  | 'canbus'
  | 'hvac'
  | 'abs'
  | 'comfort'
  | 'safety'
  | 'hv_charging';

export type LightingSpec = 'halogen' | 'bixenon' | 'led';

export interface EngineOption {
  code: string;
  label: string;
  family: string;
  fuel: FuelType;
  ecu: string;
}

export interface ModelGeneration {
  id: string;
  name: string;
  chassisCode: string;
  years: string;
  platform: PlatformCode;
  architecture: 'PQ' | 'MQB' | 'MLB' | 'MEB' | 'PPE' | 'MSB';
  bodyTypes: string[];
  lightingSpecs: LightingSpec[];
  engines: EngineOption[];
  hasVerifiedFuseBox?: boolean;
  fuseBoxKey?: string;
}

export interface CarModel {
  id: string;
  brandId: BrandId;
  name: string;
  segment: string;
  generations: ModelGeneration[];
}

export interface Brand {
  id: BrandId;
  name: string;
  fullName: string;
  accent: string;
  country: string;
  founded: string;
  tagline: string;
}

export interface PinInfo {
  pin: string;
  connector?: string;
  wireColor: string;
  crossSection?: string;
  terminal?: string;
  signal: string;
  expectedValue: string;
}

export interface SchematicComponent {
  id: string;
  code: string;
  nameRo: string;
  nameEn: string;
  nameDe?: string;
  kind:
    | 'ecu'
    | 'fuse'
    | 'relay'
    | 'sensor'
    | 'actuator'
    | 'bulb'
    | 'switch'
    | 'battery'
    | 'ground'
    | 'connector'
    | 'motor'
    | 'coil'
    | 'module';
  x: number;
  y: number;
  w: number;
  h: number;
  subtitle?: string;
  connectorBadge?: string;
  description: string;
  location: string;
  commonFaults?: string[];
  pins: PinInfo[];
  relatedFuse?: string;
  track?: number;
  simGroup?: string;
  litWhen?: SimCondition[];
}

export interface WirePoint {
  x: number;
  y: number;
}

export type SimCondition =
  | 'always'
  | 'kl15'
  | 'park'
  | 'low_beam'
  | 'high_beam'
  | 'fog'
  | 'turn_l'
  | 'turn_r'
  | 'engine_run'
  | 'brake'
  | 'ac_on'
  | 'can_active'
  | 'hv_charge'
  | 'door_lock';

export interface SchematicWire {
  id: string;
  fromComponentId: string;
  toComponentId: string;
  fromPin?: string;
  toPin?: string;
  colorCode: string; // DIN 47002 e.g. 'rt/ws', 'sw/bl', 'br'
  crossSection: string; // mm² e.g. '1.5'
  terminal?: string; // DIN 72552 e.g. '30', '15', '56b'
  signalName: string;
  points: WirePoint[];
  expectedVoltage: string;
  notes?: string;
  simActiveWhen: SimCondition[];
  isBus?: boolean;
  isGround?: boolean;
  fuseRef?: string;
  brokenWhenFault?: string; // id of fault toggle
}

export interface PowerRail {
  id: string;
  label: string;
  description: string;
  y: number;
  x1: number;
  x2: number;
  color: string;
  terminal: string;
  simActiveWhen: SimCondition[];
}

export interface FaultOption {
  id: string;
  label: string;
  description: string;
  affectedFuse?: string;
}

export interface SchematicDiagram {
  id: string;
  systemId: SystemCategoryId;
  title: string;
  subtitle: string;
  erwinDocCode: string;
  provenance: 'platform_ref' | 'verified_ref';
  provenanceNote: string;
  width: number;
  height: number;
  trackCount: number;
  rails: PowerRail[];
  components: SchematicComponent[];
  wires: SchematicWire[];
  availableSimControls: SimControlId[];
  faultOptions: FaultOption[];
  diagnosticChecklist: string[];
  legendNotes: string[];
}

export type SimControlId =
  | 'kl15'
  | 'light_mode'
  | 'fog'
  | 'turn_l'
  | 'turn_r'
  | 'engine_run'
  | 'brake'
  | 'ac_on'
  | 'hv_charge';

export interface SimState {
  kl15: boolean;
  lightMode: 'off' | 'auto' | 'park' | 'low' | 'high';
  fog: boolean;
  turnL: boolean;
  turnR: boolean;
  hazard: boolean;
  engineRun: boolean;
  brake: boolean;
  acOn: boolean;
  hvCharge: boolean;
  activeFaultId: string | null;
  animateFlow: boolean;
}

export interface FuseEntry {
  slot: string;
  amps: number | null; // null = unused / empty
  ampsLabel: string;
  terminal: string;
  functionRo: string;
  functionEn: string;
  moduleCodes?: string;
  notes?: string;
}

export interface FuseBoxData {
  id: string;
  code: 'SA' | 'SB' | 'SC';
  title: string;
  location: string;
  accessTip: string;
  provenance: 'verified' | 'typical';
  provenanceNote: string;
  entries: FuseEntry[];
}

export interface FavoriteItem {
  id: string;
  brandId: BrandId;
  modelId: string;
  generationId: string;
  systemId: SystemCategoryId;
  engineCode: string;
  lightingSpec: LightingSpec;
  title: string;
  vehicleLabel: string;
  savedAt: string;
}

export interface ImportedDiagramMeta {
  id: string;
  vehicleKey: string; // `${brandId}:${modelId}:${generationId}`
  vehicleLabel: string;
  systemId: SystemCategoryId;
  title: string;
  fileName: string;
  mimeType: string;
  size: number;
  notes: string;
  uploadedAt: string;
}

export interface SystemCategoryMeta {
  id: SystemCategoryId;
  label: string;
  labelEn: string;
  shortLabel: string;
  description: string;
  accent: string;
}
