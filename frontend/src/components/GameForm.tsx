import { useState } from "react";
import { Game, GameFormData } from "../types";
import { createGame, updateGame } from "../services/gameService";

interface Props {
  initialData: Game | null;
  onSave: () => void;
  onCancel: () => void;
}

const TIPOS = [
  "Estrategia","Familiar","Cooperativo","Party","Abstracto",
  "Rol","Cartas","Dados","Trivia","Deducción",
];

const EMPTY: GameFormData = {
  nombre: "", tipo: "", numeroJugadores: 2,
  edadMinima: 6, disponible: true, tags: [], descripcion: "", stock: 1,
};

export default function GameForm({ initialData, onSave, onCancel }: Props) {
  const isEdit = !!initialData;

  const [form, setForm]         = useState<GameFormData>(
    initialData
      ? { ...initialData, tags: initialData.tags ?? [] }
      : EMPTY
  );
  const [tagsInput, setTagsInput] = useState(initialData?.tags?.join(", ") ?? "");
  const [errors, setErrors]       = useState<Record<string, string>>({});
  const [saving, setSaving]       = useState(false);

  const set = (field: keyof GameFormData, value: unknown) => {
    setForm(p => ({ ...p, [field]: value }));
    if (errors[field]) setErrors(p => { const n = { ...p }; delete n[field]; return n; });
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.nombre.trim())       e.nombre = "El nombre es obligatorio.";
    if (!form.tipo)                e.tipo   = "Selecciona un tipo.";
    if (form.numeroJugadores < 1)  e.numeroJugadores = "Mínimo 1 jugador.";
    if (form.edadMinima < 0)       e.edadMinima = "La edad no puede ser negativa.";
    if (form.stock < 0)            e.stock = "El stock no puede ser negativo.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      const payload: GameFormData = {
        ...form,
        tags: tagsInput.split(",").map(t => t.trim()).filter(Boolean),
      };
      if (isEdit && initialData) await updateGame(initialData.id, payload);
      else await createGame(payload);
      onSave();
    } catch (err: unknown) {
      const apiErrors = (err as { errors?: { msg: string; path?: string }[] })?.errors;
      if (apiErrors) {
        const mapped: Record<string, string> = {};
        apiErrors.forEach(e => { if (e.path) mapped[e.path] = e.msg; });
        setErrors(mapped);
      } else {
        setErrors({ general: "Error al guardar. Inténtalo de nuevo." });
      }
    } finally { setSaving(false); }
  };

  return (
    <>
      <style>{`
        .gf-overlay {
          position: fixed; inset: 0; z-index: 1000;
          background: rgba(10,10,25,.92);
          backdrop-filter: blur(10px);
          display: flex; align-items: center; justify-content: center;
          padding: 20px;
          animation: gf-in .18s ease;
        }
        @keyframes gf-in { from { opacity: 0 } to { opacity: 1 } }

        .gf-modal {
          background: #1e1f35;
          border: 1px solid rgba(130,100,255,.18);
          border-radius: 18px;
          width: 100%; max-width: 580px;
          max-height: 90vh; overflow-y: auto;
          display: flex; flex-direction: column;
          animation: gf-up .22s ease;
          scrollbar-width: thin;
          scrollbar-color: rgba(130,100,255,.15) transparent;
        }
        @keyframes gf-up { from { transform: translateY(14px); opacity:0 } to { transform: none; opacity:1 } }
        .gf-modal::-webkit-scrollbar { width: 3px; }
        .gf-modal::-webkit-scrollbar-thumb { background: rgba(130,100,255,.15); border-radius: 3px; }

        /* header */
        .gf-hd {
          padding: 26px 30px 22px;
          border-bottom: 1px solid rgba(130,100,255,.10);
          display: flex; align-items: baseline; justify-content: space-between;
          gap: 16px;
          position: sticky; top: 0; background: #1e1f35; z-index: 1;
          border-radius: 18px 18px 0 0;
        }
        .gf-hd-title {
          font-family: 'Fredoka One', cursive;
          font-weight: 400; font-size: 1.4rem; color: #f0f0f8;
        }
        .gf-hd-title em { font-style: normal; color: #FF6B6B; }
        .gf-hd-close {
          background: none; border: none; cursor: pointer;
          color: #6a6aaa; font-size: 22px; line-height: 1;
          padding: 0; transition: color .2s;
        }
        .gf-hd-close:hover { color: #f0f0f8; }

        /* body */
        .gf-bd { padding: 26px 30px; display: flex; flex-direction: column; gap: 20px; }

        .gf-row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
        @media (max-width: 480px) { .gf-row2 { grid-template-columns: 1fr; } }

        .gf-field { display: flex; flex-direction: column; gap: 6px; }
        .gf-lbl {
          font-family: 'Nunito', sans-serif;
          font-size: 10px; font-weight: 700;
          letter-spacing: .16em; text-transform: uppercase;
          color: #8888bb;
        }
        .gf-lbl-req { color: #FF6B6B; margin-left: 2px; }

        .gf-input, .gf-select, .gf-textarea {
          padding: 10px 14px;
          background: rgba(130,100,255,.06);
          border: 1px solid rgba(130,100,255,.15);
          border-radius: 8px;
          color: #f0f0f8;
          font-family: 'Nunito', sans-serif; font-size: 14px;
          outline: none; width: 100%;
          transition: border-color .2s, background .2s;
        }
        .gf-input::placeholder, .gf-textarea::placeholder { color: #4a4a78; }
        .gf-input:focus, .gf-select:focus, .gf-textarea:focus {
          border-color: rgba(78,205,196,.5);
          background: rgba(78,205,196,.05);
        }
        .gf-input.err, .gf-select.err { border-color: rgba(255,107,107,.55); }

        .gf-select {
          appearance: none; -webkit-appearance: none; cursor: pointer;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M0 0l5 6 5-6z' fill='%234ECDC4' opacity='.7'/%3E%3C/svg%3E");
          background-repeat: no-repeat; background-position: right 12px center;
          padding-right: 32px;
          background-color: rgba(130,100,255,.06);
        }
        .gf-select option { background: #1e1f35; color: #f0f0f8; }

        .gf-textarea { resize: vertical; min-height: 80px; line-height: 1.6; border-radius: 8px; }

        .gf-err { font-size: 12px; color: #FF6B6B; font-weight: 600; }

        /* checkbox row */
        .gf-check {
          display: flex; align-items: center; gap: 12px;
          padding: 11px 14px;
          background: rgba(130,100,255,.04);
          border: 1px solid rgba(130,100,255,.12);
          border-radius: 8px;
          cursor: pointer;
        }
        .gf-check input[type="checkbox"] {
          width: 16px; height: 16px;
          accent-color: #4ECDC4; cursor: pointer; flex-shrink: 0;
        }
        .gf-check-label {
          font-family: 'Nunito', sans-serif; font-size: 14px; color: #c0c0e0;
          user-select: none;
        }

        /* general error */
        .gf-general {
          padding: 12px 16px;
          background: rgba(255,107,107,.08);
          border: 1px solid rgba(255,107,107,.30);
          border-radius: 10px;
          color: #FF6B6B; font-size: 13px; font-weight: 600;
        }

        /* footer */
        .gf-ft {
          padding: 18px 30px 26px;
          border-top: 1px solid rgba(130,100,255,.08);
          display: flex; gap: 10px; justify-content: flex-end;
        }
        .gf-btn {
          padding: 10px 22px; border: none; cursor: pointer;
          font-family: 'Nunito', sans-serif;
          font-size: 12px; font-weight: 700;
          letter-spacing: .08em; text-transform: uppercase;
          border-radius: 10px;
          transition: all .2s;
        }
        .gf-btn-cancel {
          background: transparent; color: #6a6aaa;
          border: 1px solid rgba(130,100,255,.18);
        }
        .gf-btn-cancel:hover { color: #9898b8; border-color: rgba(130,100,255,.35); }
        .gf-btn-save {
          background: linear-gradient(135deg, #FF6B6B, #ee5a24);
          color: #fff;
          box-shadow: 0 4px 15px rgba(255,107,107,.25);
        }
        .gf-btn-save:hover:not(:disabled) {
          background: linear-gradient(135deg, #ff8585, #ff6b3b);
          box-shadow: 0 6px 20px rgba(255,107,107,.35);
        }
        .gf-btn-save:disabled { opacity: .45; cursor: not-allowed; }
      `}</style>

      <div className="gf-overlay" onClick={e => { if (e.target === e.currentTarget) onCancel(); }}>
        <div className="gf-modal" role="dialog" aria-modal="true">

          {/* Header */}
          <div className="gf-hd">
            <h2 className="gf-hd-title">
              {isEdit
                ? <><em>{initialData.nombre}</em> — Editar</>
                : <>Nuevo <em>Juego</em></>
              }
            </h2>
            <button className="gf-hd-close" onClick={onCancel}>×</button>
          </div>

          {/* Body */}
          <div className="gf-bd">
            {errors.general && <div className="gf-general">⚠ {errors.general}</div>}

            {/* nombre */}
            <div className="gf-field">
              <label className="gf-lbl">Nombre<span className="gf-lbl-req">*</span></label>
              <input className={`gf-input${errors.nombre ? " err" : ""}`} type="text"
                placeholder="Nombre del juego…" value={form.nombre}
                onChange={e => set("nombre", e.target.value)} />
              {errors.nombre && <span className="gf-err">{errors.nombre}</span>}
            </div>

            {/* tipo + disponible */}
            <div className="gf-row2">
              <div className="gf-field">
                <label className="gf-lbl">Tipo<span className="gf-lbl-req">*</span></label>
                <select className={`gf-select${errors.tipo ? " err" : ""}`}
                  value={form.tipo} onChange={e => set("tipo", e.target.value)}>
                  <option value="">Seleccionar…</option>
                  {TIPOS.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
                {errors.tipo && <span className="gf-err">{errors.tipo}</span>}
              </div>
              <div className="gf-field" style={{ justifyContent: "flex-end" }}>
                <label className="gf-lbl">Estado</label>
                <label className="gf-check">
                  <input type="checkbox" checked={form.disponible}
                    onChange={e => set("disponible", e.target.checked)} />
                  <span className="gf-check-label">
                    {form.disponible ? "Disponible" : "No disponible"}
                  </span>
                </label>
              </div>
            </div>

            {/* jugadores + edad */}
            <div className="gf-row2">
              <div className="gf-field">
                <label className="gf-lbl">Nº jugadores<span className="gf-lbl-req">*</span></label>
                <input className={`gf-input${errors.numeroJugadores ? " err" : ""}`}
                  type="number" min={1} value={form.numeroJugadores}
                  onChange={e => set("numeroJugadores", Number(e.target.value))} />
                {errors.numeroJugadores && <span className="gf-err">{errors.numeroJugadores}</span>}
              </div>
              <div className="gf-field">
                <label className="gf-lbl">Edad mínima<span className="gf-lbl-req">*</span></label>
                <input className={`gf-input${errors.edadMinima ? " err" : ""}`}
                  type="number" min={0} value={form.edadMinima}
                  onChange={e => set("edadMinima", Number(e.target.value))} />
                {errors.edadMinima && <span className="gf-err">{errors.edadMinima}</span>}
              </div>
            </div>

            {/* stock */}
            <div className="gf-field" style={{ maxWidth: "45%" }}>
              <label className="gf-lbl">Stock</label>
              <input className={`gf-input${errors.stock ? " err" : ""}`}
                type="number" min={0} value={form.stock}
                onChange={e => set("stock", Number(e.target.value))} />
              {errors.stock && <span className="gf-err">{errors.stock}</span>}
            </div>

            {/* tags */}
            <div className="gf-field">
              <label className="gf-lbl">Etiquetas</label>
              <input className="gf-input" type="text"
                placeholder="medieval, cooperativo, 2h… separadas por comas"
                value={tagsInput} onChange={e => setTagsInput(e.target.value)} />
            </div>

            {/* descripción */}
            <div className="gf-field">
              <label className="gf-lbl">Descripción</label>
              <textarea className="gf-textarea"
                placeholder="Breve descripción del juego…"
                value={form.descripcion ?? ""}
                onChange={e => set("descripcion", e.target.value)} />
            </div>
          </div>

          {/* Footer */}
          <div className="gf-ft">
            <button className="gf-btn gf-btn-cancel" onClick={onCancel}>Cancelar</button>
            <button className="gf-btn gf-btn-save" onClick={handleSubmit} disabled={saving}>
              {saving ? "Guardando…" : isEdit ? "Guardar cambios" : "Crear juego"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
