import { useEffect, useMemo, useState } from 'react';
import {
  Car,
  Star,
  BookOpen,
  LayoutGrid as FuseIcon,
  Zap,
  Search,
  ChevronRight,
  ShieldCheck,
  Upload,
  FileText,
  Trash2,
  Eye,
  X,
  ArrowLeft,
} from 'lucide-react';
import {
  SYSTEM_CATEGORIES,
  VAG_BRANDS,
  VAG_MODELS,
  getBrandById,
  getModelsByBrand,
} from './data/vagCatalog';
import { getFuseBoxesForGeneration } from './data/fuseBoxes';
import { generateSchematic } from './data/schematics';
import {
  deleteImportedFile,
  getImportedFile,
  loadFavorites,
  loadImportedMeta,
  loadRecents,
  pushRecent,
  saveFavorites,
  saveImportedFile,
  saveImportedMeta,
} from './utils/storage';
import type {
  BrandId,
  FavoriteItem,
  ImportedDiagramMeta,
  LightingSpec,
  SchematicComponent,
  SchematicWire,
  SimState,
  SystemCategoryId,
} from './types';
import { BrandLogo } from './components/BrandLogo';
import { DiagramViewer } from './components/DiagramViewer';
import { InspectorDrawer } from './components/InspectorDrawer';
import { FuseBoxView } from './components/FuseBoxView';
import { GlossaryView } from './components/GlossaryView';
import { ImportModal } from './components/ImportModal';

type ViewMode = 'brands' | 'models' | 'workspace' | 'fuses' | 'glossary' | 'favorites' | 'imports';

const DEFAULT_SIM: SimState = {
  kl15: true,
  lightMode: 'low',
  fog: false,
  turnL: false,
  turnR: false,
  hazard: false,
  engineRun: true,
  brake: false,
  acOn: true,
  hvCharge: false,
  activeFaultId: null,
  animateFlow: true,
};

export function App() {
  const [view, setView] = useState<ViewMode>('brands');
  const [selectedBrandId, setSelectedBrandId] = useState<BrandId>('vw');
  const [selectedModelId, setSelectedModelId] = useState<string>('vw-golf');
  const [selectedGenId, setSelectedGenId] = useState<string>('mk7');
  const [selectedSystemId, setSelectedSystemId] = useState<SystemCategoryId>('lighting');
  const [selectedEngineCode, setSelectedEngineCode] = useState<string>('CHHB / CJXC');
  const [selectedLightingSpec, setSelectedLightingSpec] = useState<LightingSpec>('led');

  const [selectedComponent, setSelectedComponent] = useState<SchematicComponent | null>(null);
  const [selectedWire, setSelectedWire] = useState<SchematicWire | null>(null);
  const [highlightedFuseSlot, setHighlightedFuseSlot] = useState<string | null>(null);
  const [sim, setSim] = useState<SimState>(DEFAULT_SIM);

  const [globalQuery, setGlobalQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  const [favorites, setFavorites] = useState<FavoriteItem[]>(() => loadFavorites());
  const [recents, setRecents] = useState<FavoriteItem[]>(() => loadRecents());
  const [importedMeta, setImportedMeta] = useState<ImportedDiagramMeta[]>(() => loadImportedMeta());
  const [showImportModal, setShowImportModal] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<{ url: string; meta: ImportedDiagramMeta } | null>(null);

  const brand = getBrandById(selectedBrandId);
  const model = useMemo(
    () => VAG_MODELS.find((m) => m.id === selectedModelId) ?? getModelsByBrand(selectedBrandId)[0] ?? VAG_MODELS[0],
    [selectedBrandId, selectedModelId]
  );
  const generation = useMemo(
    () => model.generations.find((g) => g.id === selectedGenId) ?? model.generations[0],
    [model, selectedGenId]
  );
  const engine = useMemo(
    () => generation.engines.find((e) => e.code === selectedEngineCode) ?? generation.engines[0],
    [generation, selectedEngineCode]
  );
  const lightingSpec: LightingSpec = generation.lightingSpecs.includes(selectedLightingSpec)
    ? selectedLightingSpec
    : generation.lightingSpecs[0];

  const vehicleKey = `${brand.id}:${model.id}:${generation.id}`;
  const vehicleLabel = `${brand.name} ${model.name} (${generation.chassisCode})`;

  const diagram = useMemo(
    () => generateSchematic(brand, model, generation, selectedSystemId, engine, lightingSpec),
    [brand, model, generation, selectedSystemId, engine, lightingSpec]
  );

  const fuseBoxes = useMemo(() => getFuseBoxesForGeneration(generation), [generation]);

  const favId = `${vehicleKey}:${selectedSystemId}:${engine.code}:${lightingSpec}`;
  const isCurrentFavorite = favorites.some((f) => f.id === favId);

  // Clean selection when switching diagram
  useEffect(() => {
    setSelectedComponent(null);
    setSelectedWire(null);
  }, [diagram.id]);

  // Cleanup preview object URL
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl.url);
    };
  }, [previewUrl]);

  const openVehicle = (
    bId: BrandId,
    mId: string,
    gId: string,
    sysId: SystemCategoryId = 'lighting',
    engCode?: string,
    lSpec?: LightingSpec
  ) => {
    const targetModel = VAG_MODELS.find((m) => m.id === mId)!;
    const targetGen = targetModel.generations.find((g) => g.id === gId) ?? targetModel.generations[0];
    const targetEngine = engCode
      ? targetGen.engines.find((e) => e.code === engCode) ?? targetGen.engines[0]
      : targetGen.engines[0];
    const targetLight = lSpec && targetGen.lightingSpecs.includes(lSpec)
      ? lSpec
      : targetGen.lightingSpecs[targetGen.lightingSpecs.length - 1];
    const targetSys = targetEngine.fuel === 'ev' && sysId === 'engine' ? 'hv_charging' : sysId;

    setSelectedBrandId(bId);
    setSelectedModelId(mId);
    setSelectedGenId(targetGen.id);
    setSelectedEngineCode(targetEngine.code);
    setSelectedLightingSpec(targetLight);
    setSelectedSystemId(targetSys);
    setSim((s) => ({ ...s, activeFaultId: null }));
    setView('workspace');

    const b = getBrandById(bId);
    const entry: FavoriteItem = {
      id: `${bId}:${mId}:${targetGen.id}:${targetSys}:${targetEngine.code}:${targetLight}`,
      brandId: bId,
      modelId: mId,
      generationId: targetGen.id,
      systemId: targetSys,
      engineCode: targetEngine.code,
      lightingSpec: targetLight,
      title: `${SYSTEM_CATEGORIES.find((c) => c.id === targetSys)?.shortLabel ?? targetSys} — ${targetEngine.label}`,
      vehicleLabel: `${b.name} ${targetModel.name} (${targetGen.chassisCode})`,
      savedAt: new Date().toISOString(),
    };
    setRecents(pushRecent(entry));
  };

  const toggleFavorite = () => {
    let next: FavoriteItem[];
    if (isCurrentFavorite) {
      next = favorites.filter((f) => f.id !== favId);
    } else {
      const item: FavoriteItem = {
        id: favId,
        brandId: brand.id,
        modelId: model.id,
        generationId: generation.id,
        systemId: selectedSystemId,
        engineCode: engine.code,
        lightingSpec,
        title: diagram.title,
        vehicleLabel,
        savedAt: new Date().toISOString(),
      };
      next = [item, ...favorites];
    }
    setFavorites(next);
    saveFavorites(next);
  };

  const handleJumpToFuse = (slot: string) => {
    setHighlightedFuseSlot(slot);
    setView('fuses');
  };

  const handleUploadDiagram = async (
    file: File,
    systemId: SystemCategoryId,
    title: string,
    notes: string
  ) => {
    const id = `imp_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    await saveImportedFile(id, file);
    const meta: ImportedDiagramMeta = {
      id,
      vehicleKey,
      vehicleLabel,
      systemId,
      title,
      fileName: file.name,
      mimeType: file.type,
      size: file.size,
      notes,
      uploadedAt: new Date().toISOString(),
    };
    const next = [meta, ...importedMeta];
    setImportedMeta(next);
    saveImportedMeta(next);
  };

  const handleDeleteImport = async (id: string) => {
    await deleteImportedFile(id);
    const next = importedMeta.filter((i) => i.id !== id);
    setImportedMeta(next);
    saveImportedMeta(next);
  };

  const handlePreviewImport = async (meta: ImportedDiagramMeta) => {
    const blob = await getImportedFile(meta.id);
    if (!blob) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl.url);
    const url = URL.createObjectURL(blob);
    setPreviewUrl({ url, meta });
  };

  // Global quick search across all VAG models, chassis codes, platforms & engines
  const searchResults = useMemo(() => {
    const q = globalQuery.trim().toLowerCase();
    if (!q) return [];
    const hits: {
      brandId: BrandId;
      brandName: string;
      modelId: string;
      modelName: string;
      genId: string;
      genName: string;
      chassisCode: string;
      platform: string;
      matchTag: string;
    }[] = [];

    for (const m of VAG_MODELS) {
      const b = getBrandById(m.brandId);
      for (const g of m.generations) {
        const hay = `${b.name} ${m.name} ${g.name} ${g.chassisCode} ${g.platform} ${g.years} ${g.engines.map((e) => `${e.code} ${e.family} ${e.label}`).join(' ')}`.toLowerCase();
        if (hay.includes(q)) {
          hits.push({
            brandId: m.brandId,
            brandName: b.name,
            modelId: m.id,
            modelName: m.name,
            genId: g.id,
            genName: g.name,
            chassisCode: g.chassisCode,
            platform: g.platform,
            matchTag: g.platform,
          });
        }
      }
    }
    return hits.slice(0, 14);
  }, [globalQuery]);

  const totalModels = VAG_MODELS.length;
  const totalGenerations = VAG_MODELS.reduce((acc, m) => acc + m.generations.length, 0);

  return (
    <div className="app-shell">
      {/* Left Sidebar Navigation */}
      <aside className="sidebar">
        <div className="brand-mark">
          <div className="brand-mark-icon">
            <Zap size={18} />
          </div>
          <div className="brand-mark-text">
            <div className="brand-mark-title">VAG EWD Studio</div>
            <div className="brand-mark-sub">Stromlaufplan Explorer</div>
          </div>
        </div>

        <div className="nav-group">
          <div className="nav-label">Explorare</div>
          <button className={`nav-item ${view === 'brands' || view === 'models' ? 'active' : ''}`} onClick={() => setView('brands')}>
            <Car size={16} />
            <span>Mărci & Modele</span>
            <span className="nav-count">{VAG_BRANDS.length}</span>
          </button>
          <button className={`nav-item ${view === 'workspace' ? 'active' : ''}`} onClick={() => setView('workspace')}>
            <Zap size={16} />
            <span>Scheme Electrice</span>
          </button>
          <button className={`nav-item ${view === 'fuses' ? 'active' : ''}`} onClick={() => { setHighlightedFuseSlot(null); setView('fuses'); }}>
            <FuseIcon size={16} />
            <span>Siguranțe SA/SB/SC</span>
          </button>
        </div>

        <div className="nav-group">
          <div className="nav-label">Bibliotecă</div>
          <button className={`nav-item ${view === 'favorites' ? 'active' : ''}`} onClick={() => setView('favorites')}>
            <Star size={16} />
            <span>Favorite</span>
            <span className="nav-count">{favorites.length}</span>
          </button>
          <button className={`nav-item ${view === 'imports' ? 'active' : ''}`} onClick={() => setView('imports')}>
            <Upload size={16} />
            <span>Import erWin</span>
            <span className="nav-count">{importedMeta.length}</span>
          </button>
          <button className={`nav-item ${view === 'glossary' ? 'active' : ''}`} onClick={() => setView('glossary')}>
            <BookOpen size={16} />
            <span>Dicționar DIN</span>
          </button>
        </div>

        <div className="sidebar-active-vehicle">
          <span className="kv-label">Vehicul activ</span>
          <strong>{vehicleLabel}</strong>
          <span className="muted-xs">{generation.platform} · {generation.years}</span>
        </div>

        <div className="sidebar-disclaimer">
          Referință tehnică VAG (DIN 72552/47002). Schemele oficiale per VIN sunt protejate și pot fi importate local din erWin.
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-area">
        {/* Global Top Header */}
        <header className="topbar">
          <div className="breadcrumb">
            <button onClick={() => setView('brands')}>VAG Group</button>
            {(view === 'models' || view === 'workspace' || view === 'fuses') && (
              <>
                <ChevronRight size={14} />
                <button onClick={() => setView('models')}>{brand.name}</button>
              </>
            )}
            {(view === 'workspace' || view === 'fuses') && (
              <>
                <ChevronRight size={14} />
                <span className="current">
                  {model.name} {generation.chassisCode} ({generation.platform})
                </span>
              </>
            )}
            {view === 'glossary' && (
              <>
                <ChevronRight size={14} />
                <span className="current">Dicționar Tehnic DIN</span>
              </>
            )}
            {view === 'favorites' && (
              <>
                <ChevronRight size={14} />
                <span className="current">Scheme Favorite</span>
              </>
            )}
            {view === 'imports' && (
              <>
                <ChevronRight size={14} />
                <span className="current">Scheme Importate (erWin)</span>
              </>
            )}
          </div>

          <div className="global-search">
            <Search size={15} />
            <input
              type="text"
              value={globalQuery}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
              onChange={(e) => setGlobalQuery(e.target.value)}
              placeholder="Caută model, șasiu, motor (ex: Golf 7, 5G, B8)..."
            />
            {globalQuery && (
              <button className="icon-btn" style={{ padding: 2, border: 'none' }} onClick={() => setGlobalQuery('')}>
                <X size={13} />
              </button>
            )}
            {searchFocused && searchResults.length > 0 && (
              <div className="search-dropdown">
                {searchResults.map((h) => (
                  <button
                    key={`${h.modelId}-${h.genId}`}
                    className="search-hit"
                    onMouseDown={() => {
                      openVehicle(h.brandId, h.modelId, h.genId, 'lighting');
                      setGlobalQuery('');
                    }}
                  >
                    <div>
                      <div className="cell-strong">
                        {h.brandName} {h.modelName} — {h.genName}
                      </div>
                      <div className="muted-xs">Șasiu: {h.chassisCode}</div>
                    </div>
                    <span className="search-hit-tag">{h.matchTag}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </header>

        {/* ========== VIEW: BRANDS ========== */}
        {view === 'brands' && (
          <div className="scroll-content">
            <div className="hero-banner">
              <div>
                <div className="eyebrow">Stil Bimma EWD · Grupul Volkswagen</div>
                <h1>Scheme Electrice Auto pentru toate mărcile VAG</h1>
                <p className="muted-sm">
                  Alege marca și modelul pentru a explora schemele interactive <strong>Stromlaufplan</strong> (Lighting, Engine, Power/Siguranțe, CAN/LIN, Climatronic, ABS, Uși, SRS, EV/HV), cu simulare live de circuit, culori reale DIN 47002 și import pentru fișiere oficiale <strong>erWin</strong>.
                </p>
              </div>
              <div className="hero-stats">
                <div className="stat-pill">
                  <strong>{VAG_BRANDS.length}</strong>
                  <span>Mărci VAG</span>
                </div>
                <div className="stat-pill">
                  <strong>{totalModels}</strong>
                  <span>Familii modele</span>
                </div>
                <div className="stat-pill">
                  <strong>{totalGenerations}</strong>
                  <span>Generații</span>
                </div>
              </div>
            </div>

            <div className="section-heading">
              <h2>Alege Marca</h2>
              <button
                className="btn-secondary"
                style={{ fontSize: 12, padding: '6px 12px' }}
                onClick={() => openVehicle('vw', 'vw-golf', 'mk7', 'lighting', 'CHHB / CJXC', 'led')}
              >
                Test rapid: Golf 7 (5G) Lighting LED →
              </button>
            </div>

            <div className="brand-grid">
              {VAG_BRANDS.map((b) => {
                const count = getModelsByBrand(b.id).length;
                const genCount = getModelsByBrand(b.id).reduce((s, m) => s + m.generations.length, 0);
                return (
                  <button
                    key={b.id}
                    className="brand-card"
                    style={{ ['--brand-accent' as string]: b.accent }}
                    onClick={() => {
                      setSelectedBrandId(b.id);
                      setView('models');
                    }}
                  >
                    <div className="brand-card-top">
                      <div className="brand-logo-wrap">
                        <BrandLogo brandId={b.id} size={32} />
                      </div>
                      <ChevronRight size={16} color="#64748b" />
                    </div>
                    <div>
                      <h3>{b.name}</h3>
                      <div className="muted-xs">{b.tagline}</div>
                    </div>
                    <div className="brand-card-meta">
                      <span>{count} {count === 1 ? 'model' : 'modele'} · {genCount} generații</span>
                      <span>{b.country}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {recents.length > 0 && (
              <>
                <div className="section-heading">
                  <h2>Deschise recent</h2>
                </div>
                <div className="fav-grid">
                  {recents.slice(0, 4).map((r) => (
                    <button
                      key={r.id}
                      className="fav-card"
                      onClick={() => openVehicle(r.brandId, r.modelId, r.generationId, r.systemId, r.engineCode, r.lightingSpec)}
                    >
                      <div>
                        <div className="cell-strong">{r.vehicleLabel}</div>
                        <div className="muted-xs">{r.title}</div>
                      </div>
                      <ChevronRight size={15} color="#64748b" />
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* ========== VIEW: MODELS OF SELECTED BRAND ========== */}
        {view === 'models' && (
          <div className="scroll-content">
            <div className="subpage-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <button className="icon-btn" onClick={() => setView('brands')} title="Înapoi la mărci">
                  <ArrowLeft size={16} />
                </button>
                <div style={{ color: '#e2e8f0' }}>
                  <BrandLogo brandId={brand.id} size={38} />
                </div>
                <div>
                  <div className="eyebrow">{brand.fullName} · {brand.country}</div>
                  <h2>Modele & Generații — {brand.name}</h2>
                </div>
              </div>
            </div>

            <div className="model-grid">
              {getModelsByBrand(brand.id).map((m) => (
                <div key={m.id} className="model-card">
                  <div className="model-card-head">
                    <h3>{m.name}</h3>
                    <span className="muted-xs">{m.segment}</span>
                  </div>
                  <div className="gen-list">
                    {m.generations.map((g) => (
                      <button
                        key={g.id}
                        className="gen-row"
                        onClick={() => openVehicle(brand.id, m.id, g.id, g.engines[0]?.fuel === 'ev' ? 'hv_charging' : 'lighting')}
                      >
                        <div>
                          <div className="gen-title">
                            <span>{g.name}</span>
                            {g.hasVerifiedFuseBox && (
                              <span className="verified-chip" title="Tablou siguranțe SB/SC verificat">
                                <ShieldCheck size={10} /> SB/SC Verificat
                              </span>
                            )}
                          </div>
                          <div className="muted-xs">
                            Șasiu: <code className="mono">{g.chassisCode}</code> · {g.years} · {g.engines.length} motorizări
                          </div>
                        </div>
                        <div className="gen-badges">
                          <span className="plat-badge">{g.platform}</span>
                          <ChevronRight size={15} color="#64748b" />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========== VIEW: SCHEMATIC WORKSPACE ========== */}
        {view === 'workspace' && (
          <div className="workspace-shell">
            {/* Vehicle Config Bar */}
            <div className="vehicle-config-bar">
              <div className="config-left">
                <button className="icon-btn" onClick={() => setView('models')} title="Schimbă modelul">
                  <ArrowLeft size={15} />
                </button>
                <div className="config-pill-select">
                  <span>Motor:</span>
                  <select
                    value={engine.code}
                    onChange={(e) => {
                      const nextEng = generation.engines.find((x) => x.code === e.target.value)!;
                      setSelectedEngineCode(nextEng.code);
                      if (nextEng.fuel === 'ev' && selectedSystemId === 'engine') {
                        setSelectedSystemId('hv_charging');
                      }
                    }}
                  >
                    {generation.engines.map((e) => (
                      <option key={e.code} value={e.code}>
                        {e.label} ({e.code})
                      </option>
                    ))}
                  </select>
                </div>

                {selectedSystemId === 'lighting' && (
                  <div className="config-pill-select">
                    <span>Faruri:</span>
                    <select
                      value={lightingSpec}
                      onChange={(e) => setSelectedLightingSpec(e.target.value as LightingSpec)}
                    >
                      {generation.lightingSpecs.map((spec) => (
                        <option key={spec} value={spec}>
                          {spec === 'led' ? 'LED / Matrix (MX1/MX2)' : spec === 'bixenon' ? 'Bi-Xenon / AFS' : 'Halogen (H7/H15)'}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <button
                className="icon-action"
                onClick={() => {
                  setHighlightedFuseSlot(null);
                  setView('fuses');
                }}
              >
                <FuseIcon size={14} />
                <span>Deschide Siguranțe SB/SC</span>
              </button>
            </div>

            {/* System Category Tabs */}
            <div className="system-tabs-bar">
              {SYSTEM_CATEGORIES.map((sys) => {
                const isActive = selectedSystemId === sys.id;
                return (
                  <button
                    key={sys.id}
                    className={`sys-tab ${isActive ? 'active' : ''}`}
                    style={{ ['--sys-color' as string]: sys.accent }}
                    onClick={() => setSelectedSystemId(sys.id)}
                  >
                    <span className="sys-dot" style={{ background: sys.accent }} />
                    <span>{sys.shortLabel}</span>
                  </button>
                );
              })}
            </div>

            {/* Center Viewer + Right Inspector */}
            <div className="workspace-body">
              <DiagramViewer
                diagram={diagram}
                sim={sim}
                onChangeSim={(patch) => setSim((s) => ({ ...s, ...patch }))}
                selectedComponentId={selectedComponent?.id ?? null}
                selectedWireId={selectedWire?.id ?? null}
                onSelectComponent={setSelectedComponent}
                onSelectWire={setSelectedWire}
                isFavorite={isCurrentFavorite}
                onToggleFavorite={toggleFavorite}
                onOpenImport={() => setShowImportModal(true)}
              />
              <InspectorDrawer
                diagram={diagram}
                selectedComponent={selectedComponent}
                selectedWire={selectedWire}
                onClose={() => {
                  setSelectedComponent(null);
                  setSelectedWire(null);
                }}
                onJumpToFuse={handleJumpToFuse}
              />
            </div>
          </div>
        )}

        {/* ========== VIEW: FUSE BOXES ========== */}
        {view === 'fuses' && (
          <FuseBoxView
            boxes={fuseBoxes}
            highlightedSlot={highlightedFuseSlot}
            vehicleLabel={vehicleLabel}
          />
        )}

        {/* ========== VIEW: GLOSSARY ========== */}
        {view === 'glossary' && <GlossaryView />}

        {/* ========== VIEW: FAVORITES ========== */}
        {view === 'favorites' && (
          <div className="subpage-container">
            <div className="subpage-header">
              <div>
                <div className="eyebrow">Salvate local</div>
                <h2>Scheme Favorite</h2>
              </div>
            </div>
            {favorites.length === 0 ? (
              <div className="fuse-meta-card">
                <Star size={18} />
                <div>
                  <strong>Nu ai salvat încă nicio schemă la favorite.</strong>
                  <div className="muted-sm">Deschide o schemă și apasă butonul „Favorite” din bara de sus pentru acces rapid în atelier.</div>
                </div>
              </div>
            ) : (
              <div className="fav-grid">
                {favorites.map((f) => (
                  <div key={f.id} className="fav-card" onClick={() => openVehicle(f.brandId, f.modelId, f.generationId, f.systemId, f.engineCode, f.lightingSpec)}>
                    <div>
                      <div className="cell-strong">{f.vehicleLabel}</div>
                      <div className="muted-xs">{f.title}</div>
                      <div className="muted-xs mono">{f.engineCode} · {f.lightingSpec.toUpperCase()}</div>
                    </div>
                    <button
                      className="icon-btn danger"
                      onClick={(e) => {
                        e.stopPropagation();
                        const next = favorites.filter((x) => x.id !== f.id);
                        setFavorites(next);
                        saveFavorites(next);
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ========== VIEW: IMPORTS ========== */}
        {view === 'imports' && (
          <div className="subpage-container">
            <div className="subpage-header">
              <div>
                <div className="eyebrow">Biblioteca ta privată · IndexedDB</div>
                <h2>Scheme Importate (PDF / SVG / PNG din erWin)</h2>
              </div>
              <button className="btn-primary" onClick={() => setShowImportModal(true)}>
                + Importă schemă pentru {model.name} {generation.chassisCode}
              </button>
            </div>
            {importedMeta.length === 0 ? (
              <div className="fuse-meta-card">
                <Upload size={18} />
                <div>
                  <strong>Nicio schemă externă importată încă.</strong>
                  <div className="muted-sm">
                    Poți descărca scheme oficiale PDF direct din portalul oficial <strong>erWin</strong> (după seria de șasiu VIN) și să le atașezi aici pe fiecare model & sistem pentru referință rapidă offline!
                  </div>
                </div>
              </div>
            ) : (
              <div className="imported-list" style={{ borderTop: 'none', marginTop: 0 }}>
                {importedMeta.map((item) => (
                  <div key={item.id} className="imported-item">
                    <FileText size={18} color="#60a5fa" />
                    <div className="imported-item-info">
                      <strong>{item.title}</strong>
                      <span className="muted-xs">
                        {item.vehicleLabel} · {item.fileName} · {(item.size / 1024).toFixed(0)} KB
                        {item.notes ? ` · ${item.notes}` : ''}
                      </span>
                    </div>
                    <button className="icon-action" onClick={() => handlePreviewImport(item)}>
                      <Eye size={14} /> <span>Vizualizează</span>
                    </button>
                    <button className="icon-btn danger" onClick={() => handleDeleteImport(item.id)}>
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Import Modal */}
      {showImportModal && (
        <ImportModal
          vehicleKey={vehicleKey}
          vehicleLabel={vehicleLabel}
          defaultSystemId={selectedSystemId}
          importedItems={importedMeta}
          onClose={() => setShowImportModal(false)}
          onUpload={handleUploadDiagram}
          onDelete={handleDeleteImport}
          onPreview={handlePreviewImport}
        />
      )}

      {/* Fullscreen File Preview Overlay */}
      {previewUrl && (
        <div className="preview-overlay">
          <div className="preview-header">
            <div>
              <h3>{previewUrl.meta.title}</h3>
              <div className="muted-xs">
                {previewUrl.meta.vehicleLabel} · {previewUrl.meta.fileName}
              </div>
            </div>
            <button className="btn-secondary" onClick={() => setPreviewUrl(null)}>
              Închide
            </button>
          </div>
          <div className="preview-frame">
            {previewUrl.meta.mimeType === 'application/pdf' ? (
              <iframe src={previewUrl.url} title={previewUrl.meta.title} />
            ) : (
              <img src={previewUrl.url} alt={previewUrl.meta.title} />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
