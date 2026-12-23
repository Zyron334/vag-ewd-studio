import { useMemo, useState } from 'react';
import { Search, MapPin, ShieldCheck, Info } from 'lucide-react';
import type { FuseBoxData } from '../types';
import { BLADE_FUSE_COLORS } from '../data/vagGlossary';

interface FuseBoxViewProps {
  boxes: FuseBoxData[];
  highlightedSlot: string | null;
  vehicleLabel: string;
}

export function FuseBoxView({ boxes, highlightedSlot, vehicleLabel }: FuseBoxViewProps) {
  const initialBox = useMemo(() => {
    if (highlightedSlot) {
      const prefix = highlightedSlot.toUpperCase().startsWith('SB') ? 'SB' : 'SC';
      const found = boxes.find((b) => b.code === prefix);
      if (found) return found.id;
    }
    return boxes[0]?.id ?? '';
  }, [boxes, highlightedSlot]);

  const [activeBoxId, setActiveBoxId] = useState(initialBox);
  const [query, setQuery] = useState(highlightedSlot ?? '');

  const currentBox = boxes.find((b) => b.id === activeBoxId) ?? boxes[0];

  const filteredEntries = useMemo(() => {
    if (!currentBox) return [];
    const q = query.trim().toLowerCase();
    if (!q) return currentBox.entries;
    return currentBox.entries.filter(
      (e) =>
        e.slot.toLowerCase().includes(q) ||
        e.functionRo.toLowerCase().includes(q) ||
        e.functionEn.toLowerCase().includes(q) ||
        (e.moduleCodes ?? '').toLowerCase().includes(q) ||
        e.ampsLabel.toLowerCase().includes(q)
    );
  }, [currentBox, query]);

  if (!currentBox) return null;

  return (
    <div className="subpage-container">
      <div className="subpage-header">
        <div>
          <div className="eyebrow">Tablouri Siguranțe · {vehicleLabel}</div>
          <h2>Panouri SA / SB / SC & Localizare</h2>
        </div>
        <div className="box-tabs">
          {boxes.map((b) => (
            <button
              key={b.id}
              className={`box-tab ${b.id === currentBox.id ? 'active' : ''}`}
              onClick={() => setActiveBoxId(b.id)}
            >
              <span className="box-tab-code">{b.code}</span>
              <span>{b.code === 'SC' ? 'Interior (SC)' : 'Motor (SB)'}</span>
            </button>
          ))}
        </div>
      </div>

      <div className={`provenance-banner ${currentBox.provenance}`}>
        {currentBox.provenance === 'verified' ? <ShieldCheck size={16} /> : <Info size={16} />}
        <div>
          <strong>
            {currentBox.provenance === 'verified'
              ? 'Listă verificată din surse publice (Golf 7 MQB)'
              : 'Listă tipică de referință platformă'}
          </strong>
          <span> — {currentBox.provenanceNote}</span>
        </div>
      </div>

      <div className="fuse-meta-grid">
        <div className="fuse-meta-card">
          <MapPin size={16} />
          <div>
            <div className="kv-label">Locație fizică</div>
            <div>{currentBox.location}</div>
          </div>
        </div>
        <div className="fuse-meta-card">
          <Info size={16} />
          <div>
            <div className="kv-label">Acces / Recomandare</div>
            <div>{currentBox.accessTip}</div>
          </div>
        </div>
      </div>

      <div className="search-bar-inline">
        <Search size={16} />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Caută după slot (ex: SC23, SB5), modul (J519, ABS, OBD) sau funcție..."
        />
        {query && (
          <button className="clear-btn" onClick={() => setQuery('')}>
            Resetează
          </button>
        )}
      </div>

      {/* Visual blade fuse strip */}
      <div className="fuse-strip-card">
        <div className="kv-label" style={{ marginBottom: 10 }}>
          Vizualizare rapidă siguranțe (culoare standard ATO/Mini)
        </div>
        <div className="fuse-grid-visual">
          {filteredEntries.map((entry) => {
            const color = entry.amps ? BLADE_FUSE_COLORS[entry.amps] ?? { bg: '#334155', text: '#f8fafc' } : null;
            const isMatch =
              highlightedSlot &&
              entry.slot.toUpperCase() === highlightedSlot.toUpperCase();
            return (
              <button
                key={entry.slot}
                className={`fuse-blade ${isMatch ? 'pulse-ring' : ''} ${!entry.amps ? 'empty' : ''}`}
                onClick={() => setQuery(entry.slot)}
                title={`${entry.slot}: ${entry.functionRo}`}
              >
                <span className="fuse-blade-slot">{entry.slot}</span>
                <span
                  className="fuse-blade-cap"
                  style={
                    color
                      ? { backgroundColor: color.bg, color: color.text }
                      : undefined
                  }
                >
                  {entry.ampsLabel}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="data-table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Slot</th>
              <th>Curent</th>
              <th>Terminal</th>
              <th>Funcție / Componentă protejată</th>
              <th>Module</th>
            </tr>
          </thead>
          <tbody>
            {filteredEntries.map((e) => {
              const color = e.amps ? BLADE_FUSE_COLORS[e.amps] : null;
              return (
                <tr key={e.slot}>
                  <td><code className="slot-chip">{e.slot}</code></td>
                  <td>
                    <span
                      className="amp-pill"
                      style={
                        color
                          ? { backgroundColor: color.bg, color: color.text }
                          : { backgroundColor: '#1e293b', color: '#94a3b8' }
                      }
                    >
                      {e.ampsLabel}
                    </span>
                  </td>
                  <td><code className="mono">{e.terminal}</code></td>
                  <td>
                    <div className="cell-strong">{e.functionRo}</div>
                    <div className="muted-xs">{e.functionEn}</div>
                    {e.notes && <div className="note-inline">⚠ {e.notes}</div>}
                  </td>
                  <td>{e.moduleCodes ? <code className="mod-chip">{e.moduleCodes}</code> : <span className="muted-xs">—</span>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
