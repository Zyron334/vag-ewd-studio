import React, { useState } from 'react';
import { Upload, X, FileText, Trash2, Eye } from 'lucide-react';
import type { ImportedDiagramMeta, SystemCategoryId } from '../types';
import { SYSTEM_CATEGORIES } from '../data/vagCatalog';

interface ImportModalProps {
  vehicleKey: string;
  vehicleLabel: string;
  defaultSystemId: SystemCategoryId;
  importedItems: ImportedDiagramMeta[];
  onClose: () => void;
  onUpload: (file: File, systemId: SystemCategoryId, title: string, notes: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onPreview: (item: ImportedDiagramMeta) => void;
}

export function ImportModal({
  vehicleKey,
  vehicleLabel,
  defaultSystemId,
  importedItems,
  onClose,
  onUpload,
  onDelete,
  onPreview,
}: ImportModalProps) {
  const [systemId, setSystemId] = useState<SystemCategoryId>(defaultSystemId);
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);

  const vehicleFiles = importedItems.filter((i) => i.vehicleKey === vehicleKey);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;
    setBusy(true);
    try {
      await onUpload(
        file,
        systemId,
        title.trim() || file.name.replace(/\.[^.]+$/, ''),
        notes.trim()
      );
      setTitle('');
      setNotes('');
      setFile(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <div className="eyebrow">Stocare locală browser (IndexedDB)</div>
            <h3>Importă schemă oficială erWin (PDF / SVG / PNG)</h3>
          </div>
          <button className="icon-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <p className="muted-sm" style={{ marginBottom: 14 }}>
          Atașează propriile scheme descărcate legal din <strong>Volkswagen / Audi / Škoda / SEAT erWin</strong> pentru{' '}
          <strong>{vehicleLabel}</strong>. Fișierele rămân 100% local în browserul tău.
        </p>

        <form className="import-form" onSubmit={handleSubmit}>
          <div className="form-row">
            <label>
              Sistem
              <select
                value={systemId}
                onChange={(e) => setSystemId(e.target.value as SystemCategoryId)}
              >
                {SYSTEM_CATEGORIES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Titlu schemă
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="ex: Golf 7 CHHB — Injectoare & Bobine"
              />
            </label>
          </div>

          <label>
            Note / Cod VIN sau PR-Code
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="ex: MY2016, PR-8IU LED Matrix"
            />
          </label>

          <label className="file-dropzone">
            <Upload size={20} />
            <div>
              {file ? (
                <>
                  <strong>{file.name}</strong> ({(file.size / 1024).toFixed(0)} KB)
                </>
              ) : (
                'Alege un fișier PDF, SVG, PNG sau JPG din calculator'
              )}
            </div>
            <input
              type="file"
              accept=".pdf,.svg,.png,.jpg,.jpeg,.webp"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              hidden
            />
          </label>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Anulează
            </button>
            <button type="submit" className="btn-primary" disabled={!file || busy}>
              {busy ? 'Se salvează...' : 'Salvează schema local'}
            </button>
          </div>
        </form>

        {vehicleFiles.length > 0 && (
          <div className="imported-list">
            <h4>Scheme atașate pentru {vehicleLabel}</h4>
            {vehicleFiles.map((item) => (
              <div key={item.id} className="imported-item">
                <FileText size={16} />
                <div className="imported-item-info">
                  <strong>{item.title}</strong>
                  <span className="muted-xs">
                    {item.fileName} · {(item.size / 1024).toFixed(0)} KB
                  </span>
                </div>
                <button className="icon-btn" onClick={() => onPreview(item)} title="Deschide">
                  <Eye size={15} />
                </button>
                <button className="icon-btn danger" onClick={() => onDelete(item.id)} title="Șterge">
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
