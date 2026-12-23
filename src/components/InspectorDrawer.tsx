import {
  X,
  MapPin,
  AlertTriangle,
  Zap,
  Cable,
  Cpu,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';
import type { SchematicComponent, SchematicDiagram, SchematicWire } from '../types';
import { parseWireColor } from '../data/vagGlossary';

interface InspectorDrawerProps {
  diagram: SchematicDiagram;
  selectedComponent: SchematicComponent | null;
  selectedWire: SchematicWire | null;
  onClose: () => void;
  onJumpToFuse: (fuseSlot: string) => void;
}

function WireSwatch({ code }: { code: string }) {
  const { base, stripe, labelRo } = parseWireColor(code);
  return (
    <span className="wire-swatch-wrap" title={labelRo}>
      <span
        className="wire-swatch"
        style={{
          background: stripe
            ? `linear-gradient(135deg, ${base.hex} 50%, ${stripe.hex} 50%)`
            : base.hex,
        }}
      />
      <code className="mono">{code}</code>
    </span>
  );
}

export function InspectorDrawer({
  diagram,
  selectedComponent,
  selectedWire,
  onClose,
  onJumpToFuse,
}: InspectorDrawerProps) {
  if (!selectedComponent && !selectedWire) {
    return (
      <aside className="inspector-panel">
        <div className="inspector-header">
          <div>
            <div className="eyebrow">Inspector Tehnic</div>
            <h3>{diagram.erwinDocCode}</h3>
          </div>
        </div>
        <div className="inspector-body">
          <p className="muted-sm">
            Apasă pe orice <strong>componentă</strong> (ECU, senzor, bec, releu, siguranță) sau pe orice <strong>fir colorat</strong> din schemă pentru a vedea:
          </p>
          <ul className="checklist-compact">
            <li><CheckCircle2 size={14} /><span>Pinout & coduri mufe (`T10`, `T14`, `T73a`, `T94`)</span></li>
            <li><CheckCircle2 size={14} /><span>Culori DIN 47002 & secțiune în mm²</span></li>
            <li><CheckCircle2 size={14} /><span>Valori așteptate la multimetru</span></li>
            <li><CheckCircle2 size={14} /><span>Defecte frecvente VAG</span></li>
          </ul>

          <div className="inspector-section">
            <h4>Pași recomandați de diagnoză</h4>
            <ol className="diag-steps">
              {diagram.diagnosticChecklist.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </div>

          {diagram.legendNotes.length > 0 && (
            <div className="inspector-section">
              <h4>Legendă rapidă</h4>
              <div className="legend-pills">
                {diagram.legendNotes.map((n, i) => (
                  <div key={i} className="legend-note-item">{n}</div>
                ))}
              </div>
            </div>
          )}
        </div>
      </aside>
    );
  }

  if (selectedWire) {
    const colorInfo = parseWireColor(selectedWire.colorCode);
    const fromComp = diagram.components.find((c) => c.id === selectedWire.fromComponentId);
    const toComp = diagram.components.find((c) => c.id === selectedWire.toComponentId);

    return (
      <aside className="inspector-panel">
        <div className="inspector-header">
          <div className="inspector-title-group">
            <span className="kind-badge wire"><Cable size={12} /> Conductor</span>
            <h3>{selectedWire.signalName}</h3>
          </div>
          <button className="icon-btn" onClick={onClose} title="Închide">
            <X size={16} />
          </button>
        </div>

        <div className="inspector-body">
          <div className="kv-grid">
            <div className="kv-card">
              <span className="kv-label">Culoare DIN</span>
              <div className="kv-val"><WireSwatch code={selectedWire.colorCode} /></div>
              <span className="kv-sub">{colorInfo.labelRo}</span>
            </div>
            <div className="kv-card">
              <span className="kv-label">Secțiune</span>
              <div className="kv-val mono">{selectedWire.crossSection} mm²</div>
              <span className="kv-sub">Terminal {selectedWire.terminal ?? '—'}</span>
            </div>
          </div>

          <div className="inspector-section">
            <h4>Valoare așteptată (multimetru)</h4>
            <div className="voltage-callout">
              <Zap size={15} />
              <span>{selectedWire.expectedVoltage}</span>
            </div>
          </div>

          <div className="inspector-section">
            <h4>Traseu circuit</h4>
            <div className="route-box">
              <div>
                <span className="route-end">De la:</span>{' '}
                <strong>{fromComp ? `${fromComp.code} — ${fromComp.nameRo}` : selectedWire.fromComponentId.toUpperCase()}</strong>
                {selectedWire.fromPin && <code className="pin-chip">{selectedWire.fromPin}</code>}
              </div>
              <div className="route-arrow">↓</div>
              <div>
                <span className="route-end">Către:</span>{' '}
                <strong>{toComp ? `${toComp.code} — ${toComp.nameRo}` : selectedWire.toComponentId.toUpperCase()}</strong>
                {selectedWire.toPin && <code className="pin-chip">{selectedWire.toPin}</code>}
              </div>
            </div>
          </div>

          {selectedWire.fuseRef && (
            <button className="fuse-jump-btn" onClick={() => onJumpToFuse(selectedWire.fuseRef!)}>
              <span>Deschide siguranța {selectedWire.fuseRef}</span>
              <ExternalLink size={14} />
            </button>
          )}
        </div>
      </aside>
    );
  }

  const c = selectedComponent!;
  return (
    <aside className="inspector-panel">
      <div className="inspector-header">
        <div className="inspector-title-group">
          <span className={`kind-badge ${c.kind}`}><Cpu size={12} /> {c.code}</span>
          <h3>{c.nameRo}</h3>
          <div className="muted-xs">{c.nameEn}{c.nameDe ? ` · ${c.nameDe}` : ''}</div>
        </div>
        <button className="icon-btn" onClick={onClose} title="Închide">
          <X size={16} />
        </button>
      </div>

      <div className="inspector-body">
        <p className="inspector-desc">{c.description}</p>

        <div className="location-card">
          <MapPin size={15} />
          <div>
            <span className="kv-label">Locație pe vehicul</span>
            <div>{c.location}</div>
          </div>
        </div>

        {c.relatedFuse && (
          <button className="fuse-jump-btn" onClick={() => onJumpToFuse(c.relatedFuse!)}>
            <span>Verifică siguranța {c.relatedFuse} în tablou</span>
            <ExternalLink size={14} />
          </button>
        )}

        {c.pins.length > 0 && (
          <div className="inspector-section">
            <h4>Pinout referință {c.connectorBadge ? `(${c.connectorBadge})` : ''}</h4>
            <div className="pin-table-wrap">
              <table className="pin-table">
                <thead>
                  <tr>
                    <th>Pin</th>
                    <th>Fir</th>
                    <th>Semnal & Valoare</th>
                  </tr>
                </thead>
                <tbody>
                  {c.pins.map((p, idx) => (
                    <tr key={idx}>
                      <td><code className="pin-chip">{p.pin}</code></td>
                      <td>
                        <WireSwatch code={p.wireColor} />
                        {p.crossSection && <div className="muted-xs mono">{p.crossSection} mm²</div>}
                      </td>
                      <td>
                        <div>{p.signal}</div>
                        <div className="expected-text">{p.expectedValue}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {c.commonFaults && c.commonFaults.length > 0 && (
          <div className="inspector-section">
            <h4 className="fault-heading"><AlertTriangle size={14} /> Defecte frecvente VAG</h4>
            <ul className="fault-list">
              {c.commonFaults.map((f, idx) => (
                <li key={idx}>{f}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </aside>
  );
}
