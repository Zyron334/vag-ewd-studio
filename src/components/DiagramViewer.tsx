import React, { useMemo, useRef, useState } from 'react';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Sun,
  Moon,
  Download,
  Printer,
  Maximize2,
  Minimize2,
  Zap,
  AlertTriangle,
  Power,
  Lightbulb,
  Wind,
  Activity,
  ShieldCheck,
  Info,
  Star,
  Upload,
} from 'lucide-react';
import type {
  SchematicComponent,
  SchematicDiagram,
  SchematicWire,
  SimCondition,
  SimState,
} from '../types';
import { parseWireColor } from '../data/vagGlossary';

interface DiagramViewerProps {
  diagram: SchematicDiagram;
  sim: SimState;
  onChangeSim: (patch: Partial<SimState>) => void;
  selectedComponentId: string | null;
  selectedWireId: string | null;
  onSelectComponent: (comp: SchematicComponent | null) => void;
  onSelectWire: (wire: SchematicWire | null) => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onOpenImport: () => void;
}

function isConditionMet(conditions: SimCondition[], sim: SimState): boolean {
  if (conditions.includes('always')) return true;
  for (const c of conditions) {
    if (c === 'kl15' && sim.kl15) return true;
    if (c === 'park' && (sim.lightMode === 'park' || sim.lightMode === 'low' || sim.lightMode === 'high' || sim.lightMode === 'auto')) return true;
    if (c === 'low_beam' && (sim.lightMode === 'low' || sim.lightMode === 'high' || sim.lightMode === 'auto')) return true;
    if (c === 'high_beam' && sim.lightMode === 'high') return true;
    if (c === 'fog' && sim.fog) return true;
    if (c === 'turn_l' && (sim.turnL || sim.hazard)) return true;
    if (c === 'turn_r' && (sim.turnR || sim.hazard)) return true;
    if (c === 'engine_run' && sim.engineRun) return true;
    if (c === 'brake' && sim.brake) return true;
    if (c === 'ac_on' && sim.acOn) return true;
    if (c === 'hv_charge' && sim.hvCharge) return true;
  }
  return false;
}

function pointsToPath(points: { x: number; y: number }[]): string {
  if (!points.length) return '';
  return points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`)
    .join(' ');
}

function midpointOfPath(points: { x: number; y: number }[]): { x: number; y: number } {
  if (points.length === 0) return { x: 0, y: 0 };
  if (points.length === 1) return points[0];
  let bestLen = -1;
  let best = points[0];
  for (let i = 0; i < points.length - 1; i++) {
    const dx = points[i + 1].x - points[i].x;
    const dy = points[i + 1].y - points[i].y;
    const len = Math.hypot(dx, dy);
    if (len > bestLen) {
      bestLen = len;
      best = { x: (points[i].x + points[i + 1].x) / 2, y: (points[i].y + points[i + 1].y) / 2 };
    }
  }
  return best;
}

export function DiagramViewer({
  diagram,
  sim,
  onChangeSim,
  selectedComponentId,
  selectedWireId,
  onSelectComponent,
  onSelectWire,
  isFavorite,
  onToggleFavorite,
  onOpenImport,
}: DiagramViewerProps) {
  const [lightSheet, setLightSheet] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  const hasSelection = Boolean(selectedComponentId || selectedWireId);

  const relatedWireIds = useMemo(() => {
    if (!selectedComponentId) return new Set<string>();
    return new Set(
      diagram.wires
        .filter(
          (w) =>
            w.fromComponentId === selectedComponentId ||
            w.toComponentId === selectedComponentId
        )
        .map((w) => w.id)
    );
  }, [diagram.wires, selectedComponentId]);

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.12 : 0.89;
    setZoom((z) => Math.max(0.45, Math.min(3.2, Number((z * factor).toFixed(2)))));
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('[data-interactive="true"]')) return;
    setDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY, ox: pan.x, oy: pan.y };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!dragging || !dragStartRef.current) return;
    setPan({
      x: dragStartRef.current.ox + (e.clientX - dragStartRef.current.x),
      y: dragStartRef.current.oy + (e.clientY - dragStartRef.current.y),
    });
  };

  const handleMouseUp = () => {
    setDragging(false);
    dragStartRef.current = null;
  };

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const toggleFullscreen = async () => {
    if (!wrapRef.current) return;
    if (!document.fullscreenElement) {
      await wrapRef.current.requestFullscreen?.();
      setFullscreen(true);
    } else {
      await document.exitFullscreen?.();
      setFullscreen(false);
    }
  };

  const exportSvg = () => {
    if (!svgRef.current) return;
    const serializer = new XMLSerializer();
    const raw = serializer.serializeToString(svgRef.current);
    const blob = new Blob([raw], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${diagram.erwinDocCode}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const bgSheet = lightSheet ? '#ffffff' : '#0a0f18';
  const gridColor = lightSheet ? '#cbd5e1' : '#162032';
  const textMain = lightSheet ? '#0f172a' : '#f1f5f9';
  const textMuted = lightSheet ? '#334155' : '#94a3b8';
  const cardBg = lightSheet ? '#f8fafc' : '#111927';
  const cardStroke = lightSheet ? '#475569' : '#334155';
  const ecuBg = lightSheet ? '#eff6ff' : '#101d33';
  const ecuStroke = lightSheet ? '#1d4ed8' : '#3b82f6';
  const labelBg = lightSheet ? '#f8fafc' : '#0b1220';
  const labelStroke = lightSheet ? '#64748b' : '#334155';

  const trackWidth = (diagram.width - 120) / diagram.trackCount;

  return (
    <div className="viewer-shell" ref={wrapRef}>
      {/* Viewer Top Bar */}
      <div className="viewer-topbar">
        <div className="viewer-title-block">
          <div className="viewer-title-row">
            <span className="doc-code">{diagram.erwinDocCode}</span>
            <span className={`prov-pill ${diagram.provenance}`}>
              {diagram.provenance === 'verified_ref' ? (
                <><ShieldCheck size={12} /> Siguranțe/mufe verificate</>
              ) : (
                <><Info size={12} /> Referință platformă</>
              )}
            </span>
          </div>
          <h2>{diagram.title}</h2>
          <p className="muted-xs">{diagram.subtitle}</p>
        </div>

        <div className="viewer-actions">
          <button
            className={`icon-action ${isFavorite ? 'fav-active' : ''}`}
            onClick={onToggleFavorite}
            title={isFavorite ? 'Elimină din favorite' : 'Salvează la favorite'}
          >
            <Star size={15} fill={isFavorite ? 'currentColor' : 'none'} />
            <span>{isFavorite ? 'Salvat' : 'Favorite'}</span>
          </button>
          <button className="icon-action" onClick={onOpenImport} title="Atașează PDF/SVG oficial erWin">
            <Upload size={15} />
            <span>Import erWin</span>
          </button>
          <button
            className="icon-action"
            onClick={() => setLightSheet((v) => !v)}
            title="Comută între modul Workbench Întunecat și erWin Print Deschis"
          >
            {lightSheet ? <Moon size={15} /> : <Sun size={15} />}
            <span>{lightSheet ? 'Dark' : 'Print'}</span>
          </button>
          <button className="icon-action" onClick={exportSvg} title="Descarcă SVG">
            <Download size={15} />
          </button>
          <button className="icon-action" onClick={() => window.print()} title="Tipărește schema">
            <Printer size={15} />
          </button>
          <button className="icon-action" onClick={toggleFullscreen} title="Ecran complet">
            {fullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
          </button>
        </div>
      </div>

      {/* Live Circuit Simulation Bar */}
      <div className="sim-toolbar">
        <div className="sim-label">
          <Zap size={14} />
          <span>Simulare circuit:</span>
        </div>

        {diagram.availableSimControls.includes('kl15') && (
          <button
            className={`sim-btn ${sim.kl15 ? 'on' : ''}`}
            onClick={() => onChangeSim({ kl15: !sim.kl15 })}
          >
            <Power size={13} />
            <span>Contact KL 15 {sim.kl15 ? 'ON' : 'OFF'}</span>
          </button>
        )}

        {diagram.availableSimControls.includes('light_mode') && (
          <div className="sim-segmented">
            <Lightbulb size={13} className="sim-seg-icon" />
            {(
              [
                ['off', '0'],
                ['park', 'Poz'],
                ['low', 'Scurtă'],
                ['high', 'Lungă'],
              ] as const
            ).map(([val, lbl]) => (
              <button
                key={val}
                className={sim.lightMode === val ? 'active' : ''}
                onClick={() => onChangeSim({ lightMode: val, kl15: val !== 'off' ? true : sim.kl15 })}
              >
                {lbl}
              </button>
            ))}
          </div>
        )}

        {diagram.availableSimControls.includes('fog') && (
          <button
            className={`sim-btn ${sim.fog ? 'on-amber' : ''}`}
            onClick={() => onChangeSim({ fog: !sim.fog })}
          >
            <span>Ceață</span>
          </button>
        )}

        {diagram.availableSimControls.includes('turn_l') && (
          <>
            <button
              className={`sim-btn ${sim.turnL ? 'on-amber' : ''}`}
              onClick={() => onChangeSim({ turnL: !sim.turnL, hazard: false })}
            >
              <span>◀ Semnal L</span>
            </button>
            <button
              className={`sim-btn ${sim.turnR ? 'on-amber' : ''}`}
              onClick={() => onChangeSim({ turnR: !sim.turnR, hazard: false })}
            >
              <span>Semnal R ▶</span>
            </button>
            <button
              className={`sim-btn ${sim.hazard ? 'on-red' : ''}`}
              onClick={() => onChangeSim({ hazard: !sim.hazard })}
            >
              <span>▲ Avarii</span>
            </button>
          </>
        )}

        {diagram.availableSimControls.includes('engine_run') && (
          <button
            className={`sim-btn ${sim.engineRun ? 'on-green' : ''}`}
            onClick={() =>
              onChangeSim({ engineRun: !sim.engineRun, kl15: !sim.engineRun ? true : sim.kl15 })
            }
          >
            <Activity size={13} />
            <span>{diagram.systemId === 'hv_charging' ? 'READY (Tracțiune)' : 'Motor Pornit'}</span>
          </button>
        )}

        {diagram.availableSimControls.includes('brake') && (
          <button
            className={`sim-btn ${sim.brake ? 'on-red' : ''}`}
            onClick={() => onChangeSim({ brake: !sim.brake })}
          >
            <span>Pedală frână</span>
          </button>
        )}

        {diagram.availableSimControls.includes('ac_on') && (
          <button
            className={`sim-btn ${sim.acOn ? 'on-cyan' : ''}`}
            onClick={() => onChangeSim({ acOn: !sim.acOn })}
          >
            <Wind size={13} />
            <span>Climatronic A/C</span>
          </button>
        )}

        {diagram.availableSimControls.includes('hv_charge') && (
          <button
            className={`sim-btn ${sim.hvCharge ? 'on-amber' : ''}`}
            onClick={() => onChangeSim({ hvCharge: !sim.hvCharge })}
          >
            <Zap size={13} />
            <span>Încărcare CCS</span>
          </button>
        )}

        {diagram.faultOptions.length > 0 && (
          <label className="fault-select">
            <AlertTriangle size={13} />
            <select
              value={sim.activeFaultId ?? ''}
              onChange={(e) => onChangeSim({ activeFaultId: e.target.value || null })}
            >
              <option value="">Fără defect simulat</option>
              {diagram.faultOptions.map((f) => (
                <option key={f.id} value={f.id}>
                  Defect: {f.label}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      {sim.activeFaultId && (
        <div className="fault-banner">
          <AlertTriangle size={15} />
          <span>
            <strong>Defect simulat activ:</strong>{' '}
            {diagram.faultOptions.find((f) => f.id === sim.activeFaultId)?.description}
          </span>
          <button onClick={() => onChangeSim({ activeFaultId: null })}>Repară</button>
        </div>
      )}

      {/* Interactive SVG Canvas */}
      <div
        className={`svg-stage ${dragging ? 'grabbing' : ''} ${lightSheet ? 'light-sheet' : ''}`}
        style={{ background: bgSheet }}
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onClick={(e) => {
          if (e.target === e.currentTarget || (e.target as SVGElement).tagName === 'svg') {
            onSelectComponent(null);
            onSelectWire(null);
          }
        }}
      >
        <svg
          ref={svgRef}
          viewBox={`0 0 ${diagram.width} ${diagram.height}`}
          className="schematic-svg"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: 'center center',
          }}
        >
          <defs>
            <pattern id="ewdGrid" width="32" height="32" patternUnits="userSpaceOnUse">
              <path d="M 32 0 L 0 0 0 32" fill="none" stroke={gridColor} strokeWidth="0.6" />
            </pattern>
            <filter id="glowAmber" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Background Grid */}
          <rect width={diagram.width} height={diagram.height} fill={bgSheet} />
          <rect width={diagram.width} height={diagram.height} fill="url(#ewdGrid)" opacity="0.65" />

          {/* Vertical Track Guidelines */}
          {Array.from({ length: diagram.trackCount }).map((_, idx) => {
            const tx = 60 + idx * trackWidth + trackWidth / 2;
            return (
              <g key={idx}>
                <line
                  x1={tx}
                  y1={42}
                  x2={tx}
                  y2={diagram.height - 40}
                  stroke={gridColor}
                  strokeWidth="0.6"
                  strokeDasharray="4 8"
                />
                <text
                  x={tx}
                  y={diagram.height - 16}
                  textAnchor="middle"
                  fill={textMuted}
                  fontSize="11"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {idx + 1}
                </text>
              </g>
            );
          })}
          <line
            x1={40}
            y1={diagram.height - 34}
            x2={diagram.width - 40}
            y2={diagram.height - 34}
            stroke={cardStroke}
            strokeWidth="1"
          />

          {/* Power & Ground Rails */}
          {diagram.rails.map((rail) => {
            const active = isConditionMet(rail.simActiveWhen, sim);
            return (
              <g key={rail.id}>
                <line
                  x1={rail.x1}
                  y1={rail.y}
                  x2={rail.x2}
                  y2={rail.y}
                  stroke={rail.color}
                  strokeWidth={active ? 4.5 : 3}
                  strokeLinecap="round"
                  opacity={active ? 1 : 0.45}
                />
                <rect
                  x={rail.x1 - 44}
                  y={rail.y - 12}
                  width={38}
                  height={24}
                  rx={5}
                  fill={rail.color}
                />
                <text
                  x={rail.x1 - 25}
                  y={rail.y + 4}
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="12"
                  fontWeight="700"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {rail.label}
                </text>
                <text
                  x={rail.x2 - 4}
                  y={rail.y - 8}
                  textAnchor="end"
                  fill={textMuted}
                  fontSize="10"
                  fontFamily="Inter, sans-serif"
                >
                  {rail.description}
                </text>
              </g>
            );
          })}

          {/* Wires Layer */}
          {diagram.wires.map((w) => {
            const { base, stripe } = parseWireColor(w.colorCode);
            const pathD = pointsToPath(w.points);
            const isBroken = Boolean(sim.activeFaultId && w.brokenWhenFault === sim.activeFaultId);
            const energized = !isBroken && isConditionMet(w.simActiveWhen, sim);
            const isSelected = selectedWireId === w.id;
            const isRelated = relatedWireIds.has(w.id);
            const dimmed = hasSelection && !isSelected && !isRelated;
            const mid = midpointOfPath(w.points);
            const baseStroke = base.code === 'sw' && !lightSheet ? '#475569' : base.hex;

            return (
              <g
                key={w.id}
                data-interactive="true"
                className="wire-group"
                style={{ cursor: 'pointer', opacity: dimmed ? 0.2 : 1 }}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectWire(w);
                  onSelectComponent(null);
                }}
              >
                {/* Hit area for easy clicking */}
                <path d={pathD} fill="none" stroke="transparent" strokeWidth={16} />

                {/* Selection or energized halo */}
                {(isSelected || isRelated) && (
                  <path
                    d={pathD}
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth={8}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity={0.45}
                  />
                )}
                {energized && !w.isGround && sim.animateFlow && (
                  <path
                    d={pathD}
                    fill="none"
                    stroke="#facc15"
                    strokeWidth={6}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity={0.22}
                  />
                )}

                {/* Main Base Wire (with dark casing in light print mode for white/yellow contrast) */}
                {lightSheet && !isBroken && (
                  <path
                    d={pathD}
                    fill="none"
                    stroke="#334155"
                    strokeWidth={(isSelected ? 4.2 : w.isBus ? 3.2 : 2.8) + 1.8}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}
                <path
                  d={pathD}
                  fill="none"
                  stroke={isBroken ? '#ef4444' : baseStroke}
                  strokeWidth={isSelected ? 4.2 : w.isBus ? 3.2 : 2.8}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray={isBroken ? '6 6' : undefined}
                />

                {/* DIN Tracer Stripe Overlay */}
                {stripe && !isBroken && (
                  <path
                    d={pathD}
                    fill="none"
                    stroke={stripe.hex}
                    strokeWidth={isSelected ? 3.6 : 2.2}
                    strokeDasharray="7 7"
                    strokeLinecap="butt"
                    strokeLinejoin="round"
                  />
                )}

                {/* Animated Current Pulse */}
                {energized && !w.isGround && sim.animateFlow && !isBroken && (
                  <path
                    d={pathD}
                    fill="none"
                    stroke="#fef08a"
                    strokeWidth={2}
                    strokeDasharray="5 18"
                    className="current-pulse"
                    opacity={0.85}
                  />
                )}

                {/* Broken Fault X */}
                {isBroken && (
                  <g transform={`translate(${mid.x}, ${mid.y})`}>
                    <circle r={11} fill="#ef4444" />
                    <path d="M-4 -4 L4 4 M4 -4 L-4 4" stroke="#fff" strokeWidth="2.2" />
                  </g>
                )}

                {/* Wire Label Badge */}
                {!isBroken && (
                  <g transform={`translate(${mid.x}, ${mid.y - 1})`}>
                    <rect
                      x={-29}
                      y={-9}
                      width={58}
                      height={17}
                      rx={4}
                      fill={labelBg}
                      stroke={isSelected ? '#38bdf8' : labelStroke}
                      strokeWidth={isSelected ? 1.4 : 0.9}
                      opacity={0.98}
                    />
                    <text
                      x={0}
                      y={2.8}
                      textAnchor="middle"
                      fill={textMain}
                      fontSize="9.2"
                      fontWeight="700"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {w.colorCode} {w.crossSection}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Components Layer */}
          {diagram.components.map((c) => {
            const isSelected = selectedComponentId === c.id;
            const isLit = c.litWhen ? isConditionMet(c.litWhen, sim) : false;
            const isFaultedFuse =
              Boolean(sim.activeFaultId) &&
              diagram.faultOptions.some(
                (f) => f.id === sim.activeFaultId && f.affectedFuse === c.code
              );
            const isEcu = c.kind === 'ecu';
            const isFuse = c.kind === 'fuse';
            const isBulb = c.kind === 'bulb';

            const stroke = isFaultedFuse
              ? '#ef4444'
              : isSelected
              ? '#38bdf8'
              : isLit && isBulb
              ? '#facc15'
              : isEcu
              ? ecuStroke
              : isFuse
              ? '#f59e0b'
              : cardStroke;

            const fill = isEcu ? ecuBg : cardBg;
            const dimmed = hasSelection && !isSelected && !selectedWireId;

            return (
              <g
                key={c.id}
                data-interactive="true"
                className="comp-group"
                style={{ cursor: 'pointer', opacity: dimmed ? 0.55 : 1 }}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectComponent(c);
                  onSelectWire(null);
                }}
              >
                {/* Glow if bulb or active */}
                {isLit && isBulb && (
                  <rect
                    x={c.x - 3}
                    y={c.y - 3}
                    width={c.w + 6}
                    height={c.h + 6}
                    rx={12}
                    fill="none"
                    stroke="#facc15"
                    strokeWidth={3}
                    opacity={0.55}
                    filter="url(#glowAmber)"
                  />
                )}

                <rect
                  x={c.x}
                  y={c.y}
                  width={c.w}
                  height={c.h}
                  rx={isFuse ? 6 : 10}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={isSelected ? 2.8 : isEcu ? 2 : 1.5}
                />

                {/* Top Header Strip */}
                <rect
                  x={c.x + 1}
                  y={c.y + 1}
                  width={c.w - 2}
                  height={24}
                  rx={isFuse ? 5 : 9}
                  fill={
                    isFaultedFuse
                      ? '#7f1d1d'
                      : isEcu
                      ? lightSheet
                        ? '#dbeafe'
                        : '#172a4a'
                      : isFuse
                      ? lightSheet
                        ? '#fef3c7'
                        : '#2e210b'
                      : lightSheet
                      ? '#e2e8f0'
                      : '#1a2436'
                  }
                />

                {/* Component Code Badge */}
                <text
                  x={c.x + 10}
                  y={c.y + 17}
                  fill={
                    isFaultedFuse
                      ? '#fca5a5'
                      : isFuse
                      ? lightSheet
                        ? '#92400e'
                        : '#fbbf24'
                      : isEcu
                      ? lightSheet
                        ? '#1e40af'
                        : '#60a5fa'
                      : textMain
                  }
                  fontSize="11.5"
                  fontWeight="700"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {c.code}
                </text>

                {/* Status LED indicator */}
                {(c.litWhen || isFaultedFuse) && (
                  <circle
                    cx={c.x + c.w - 13}
                    cy={c.y + 13}
                    r={4.5}
                    fill={isFaultedFuse ? '#ef4444' : isLit ? '#22c55e' : '#475569'}
                  />
                )}

                {/* Main Title */}
                <text
                  x={c.x + 10}
                  y={c.y + (isFuse ? 40 : 45)}
                  fill={textMain}
                  fontSize={isFuse ? '9.8' : '11.6'}
                  fontWeight="600"
                  fontFamily="Inter, sans-serif"
                >
                  {c.nameRo.length > (isFuse ? 19 : 26) ? c.nameRo.slice(0, isFuse ? 18 : 25) + '…' : c.nameRo}
                </text>

                {/* Subtitle */}
                {!isFuse && c.subtitle && (
                  <text
                    x={c.x + 10}
                    y={c.y + 63}
                    fill={textMuted}
                    fontSize="10.2"
                    fontFamily="Inter, sans-serif"
                  >
                    {c.subtitle.length > 34 ? c.subtitle.slice(0, 33) + '…' : c.subtitle}
                  </text>
                )}

                {/* Internal Fuse Symbol */}
                {isFuse && (
                  <g opacity={0.85}>
                    <line
                      x1={c.x + c.w - 28}
                      y1={c.y + 3}
                      x2={c.x + c.w - 28}
                      y2={c.y + 22}
                      stroke={isFaultedFuse ? '#ef4444' : '#f59e0b'}
                      strokeWidth="1.5"
                    />
                    <rect
                      x={c.x + c.w - 32}
                      y={c.y + 7}
                      width={8}
                      height={11}
                      fill={isFaultedFuse ? '#ef4444' : 'none'}
                      stroke={isFaultedFuse ? '#ef4444' : '#f59e0b'}
                      strokeWidth="1.3"
                    />
                  </g>
                )}

                {/* Connector Badge inside tall components */}
                {c.connectorBadge && c.h >= 85 && (
                  <g transform={`translate(${c.x + 10}, ${c.y + c.h - 28})`}>
                    <rect
                      width={Math.min(c.w - 20, c.connectorBadge.length * 7.2 + 16)}
                      height={20}
                      rx={4}
                      fill={lightSheet ? '#e2e8f0' : '#0b1220'}
                      stroke={cardStroke}
                      strokeWidth="0.8"
                    />
                    <text
                      x={8}
                      y={13.5}
                      fill={lightSheet ? '#1e293b' : '#cbd5e1'}
                      fontSize="9.8"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {c.connectorBadge}
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Compact Control Footer (never overlaps SVG ground rail or track numbers) */}
      <div className={`provenance-foot ${diagram.provenance}`}>
        <div className="provenance-foot-text">
          {diagram.provenance === 'verified_ref' ? <ShieldCheck size={14} /> : <Info size={14} />}
          <span>{diagram.provenanceNote}</span>
        </div>
        <div className="zoom-controls-inline">
          <span className="canvas-hint-inline">Scroll = Zoom · Drag = Pan</span>
          <button onClick={() => setZoom((z) => Math.max(0.45, z - 0.15))} title="Micșorează">
            <ZoomOut size={14} />
          </button>
          <span className="zoom-pct mono">{Math.round(zoom * 100)}%</span>
          <button onClick={() => setZoom((z) => Math.min(3.2, z + 0.15))} title="Mărește">
            <ZoomIn size={14} />
          </button>
          <button onClick={resetView} title="Resetează poziția">
            <RotateCcw size={13} />
          </button>
        </div>
      </div>
    </div>
  );
}
