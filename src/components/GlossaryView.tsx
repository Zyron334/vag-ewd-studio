import { useState } from 'react';
import { Search } from 'lucide-react';
import {
  DIN_TERMINAL_CODES,
  DIN_WIRE_COLORS,
  VAG_COMPONENT_PREFIXES,
} from '../data/vagGlossary';

export function GlossaryView() {
  const [tab, setTab] = useState<'colors' | 'terminals' | 'components'>('colors');
  const [q, setQ] = useState('');

  const query = q.trim().toLowerCase();

  const colorList = Object.values(DIN_WIRE_COLORS).filter(
    (c, idx, arr) =>
      arr.findIndex((x) => x.code === c.code) === idx &&
      (!query ||
        c.code.includes(query) ||
        c.romanian.toLowerCase().includes(query) ||
        c.german.toLowerCase().includes(query) ||
        c.typicalUse.toLowerCase().includes(query))
  );

  const termList = DIN_TERMINAL_CODES.filter(
    (t) =>
      !query ||
      t.code.toLowerCase().includes(query) ||
      t.name.toLowerCase().includes(query) ||
      t.description.toLowerCase().includes(query)
  );

  const compList = VAG_COMPONENT_PREFIXES.filter(
    (p) =>
      !query ||
      p.prefix.toLowerCase().includes(query) ||
      p.meaningRo.toLowerCase().includes(query) ||
      p.examples.toLowerCase().includes(query)
  );

  return (
    <div className="subpage-container">
      <div className="subpage-header">
        <div>
          <div className="eyebrow">Standarde Oficiale VAG · Stromlaufplan</div>
          <h2>Dicționar Culori Fire, Borne & Coduri</h2>
        </div>
        <div className="box-tabs">
          <button className={`box-tab ${tab === 'colors' ? 'active' : ''}`} onClick={() => setTab('colors')}>
            Culori Fire (DIN 47002)
          </button>
          <button className={`box-tab ${tab === 'terminals' ? 'active' : ''}`} onClick={() => setTab('terminals')}>
            Borne (DIN 72552)
          </button>
          <button className={`box-tab ${tab === 'components' ? 'active' : ''}`} onClick={() => setTab('components')}>
            Prefixe Componente
          </button>
        </div>
      </div>

      <div className="search-bar-inline">
        <Search size={16} />
        <input
          type="text"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Caută (ex: rt/sw, 56b, J519, G28, CAN, masă)..."
        />
      </div>

      {tab === 'colors' && (
        <div className="glossary-grid">
          {colorList.map((c) => (
            <div key={c.code} className="color-card">
              <div
                className="color-chip-lg"
                style={{ backgroundColor: c.hex, color: c.textHex ?? '#fff' }}
              >
                {c.code}
              </div>
              <div className="color-card-body">
                <div className="cell-strong">{c.romanian} ({c.english})</div>
                <div className="muted-xs">Germană: <em>{c.german}</em></div>
                <p className="muted-sm">{c.typicalUse}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'terminals' && (
        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Terminal</th>
                <th>Semnificație</th>
                <th>Tensiune așteptată</th>
              </tr>
            </thead>
            <tbody>
              {termList.map((t) => (
                <tr key={t.code}>
                  <td><code className="slot-chip">{t.code}</code></td>
                  <td>
                    <div className="cell-strong">{t.name}</div>
                    <div className="muted-xs">{t.description}</div>
                  </td>
                  <td><code className="mono expected-text">{t.voltage}</code></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'components' && (
        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Prefix</th>
                <th>Tip componentă</th>
                <th>Exemple uzuale VAG</th>
              </tr>
            </thead>
            <tbody>
              {compList.map((p) => (
                <tr key={p.prefix}>
                  <td><code className="slot-chip">{p.prefix}</code></td>
                  <td>
                    <div className="cell-strong">{p.meaningRo}</div>
                    <div className="muted-xs">{p.meaningEn}</div>
                  </td>
                  <td><span className="muted-sm">{p.examples}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
