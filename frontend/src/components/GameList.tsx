import { useState, useEffect, useCallback, useRef } from "react";
import { Game, GamesResponse, GameFilters } from "../types";
import { getGames, deleteGame } from "../services/gameService";
import GameItem from "./GameItem";
import GameForm from "./GameForm";
import Inventario from "./Inventario";

const TIPOS = [
  "Estrategia","Familiar","Cooperativo","Party","Abstracto",
  "Rol","Cartas","Dados","Trivia","Deducción",
];
const EDADES    = [3, 6, 8, 10, 12, 14, 18];
const JUGADORES = [1, 2, 3, 4, 5, 6, 8, 10];
const LIMIT     = 12;

export default function GameList() {
  const [games, setGames]           = useState<Game[]>([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState<string | null>(null);
  const [total, setTotal]           = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [search, setSearch]                   = useState("");
  const [tipo, setTipo]                       = useState("");
  const [disponible, setDisponible]           = useState("");
  const [edadMinima, setEdadMinima]           = useState("");
  const [numeroJugadores, setNumeroJugadores] = useState("");
  const [page, setPage]                       = useState(1);

  const [showForm, setShowForm]           = useState(false);
  const [editGame, setEditGame]           = useState<Game | null>(null);
  const [showInventario, setShowInventario] = useState(false);

  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchGames = useCallback(async (f: GameFilters & { page: number }) => {
    setLoading(true); setError(null);
    try {
      const res: GamesResponse = await getGames({ ...f, limit: LIMIT });
      setGames(res.data);
      setTotal(res.meta?.total ?? 0);
      setTotalPages(res.meta?.totalPages ?? 1);
    } catch {
      setError("No se pudo conectar con el servidor.");
    } finally { setLoading(false); }
  }, []);

  const currentFilters = {
    search, tipo,
    disponible: disponible === "" ? undefined : disponible === "true",
    edadMinima: edadMinima ? Number(edadMinima) : undefined,
    numeroJugadores: numeroJugadores ? Number(numeroJugadores) : undefined,
    page,
  };

  useEffect(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => fetchGames(currentFilters), 280);
    return () => { if (timer.current) clearTimeout(timer.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, tipo, disponible, edadMinima, numeroJugadores, page]);

  const refresh = () => fetchGames(currentFilters);

  const resetFilters = () => {
    setSearch(""); setTipo(""); setDisponible("");
    setEdadMinima(""); setNumeroJugadores(""); setPage(1);
  };

  const chips = [
    search          && { label: `"${search}"`,                       key: "search" },
    tipo            && { label: tipo,                                 key: "tipo" },
    disponible      && { label: disponible === "true" ? "Disponible" : "No disponible", key: "disponible" },
    edadMinima      && { label: `${edadMinima}+ años`,               key: "edad" },
    numeroJugadores && { label: `${numeroJugadores}+ jugadores`,     key: "jugadores" },
  ].filter(Boolean) as { label: string; key: string }[];

  const removeChip = (key: string) => {
    ({ search: () => setSearch(""), tipo: () => setTipo(""), disponible: () => setDisponible(""),
       edad: () => setEdadMinima(""), jugadores: () => setNumeroJugadores("") } as Record<string, ()=>void>)[key]?.();
    setPage(1);
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("¿Eliminar este juego?")) return;
    try { await deleteGame(id); refresh(); }
    catch { alert("Error al eliminar."); }
  };

  const handleSave = () => { setShowForm(false); setEditGame(null); refresh(); };

  const goTo = (p: number) => {
    if (p < 1 || p > totalPages) return;
    setPage(p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const pageNums = (): (number | "…")[] => {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
    const arr: (number | "…")[] = [1];
    if (page > 3) arr.push("…");
    for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) arr.push(i);
    if (page < totalPages - 2) arr.push("…");
    arr.push(totalPages);
    return arr;
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800&family=Fredoka+One&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #1a1b2e; color: #f0f0f8; font-family: 'Nunito', sans-serif; font-weight: 400; min-height: 100vh; }

        /* ── root ── */
        .gl { min-height: 100vh; background: #1a1b2e; }

        /* ── header ── */
        .gl-hd {
          position: relative;
          padding: 52px 52px 40px;
          border-bottom: 1px solid rgba(130,100,255,.12);
          background: linear-gradient(135deg, #1e1f35 0%, #2a1f4e 50%, #1a2840 100%);
          overflow: hidden;
        }
        .gl-hd::after {
          content: '';
          position: absolute; right: -40px; top: -40px;
          width: 300px; height: 300px;
          background: radial-gradient(circle, rgba(255,107,107,.12) 0%, transparent 70%);
          pointer-events: none;
        }
        .gl-hd::before {
          content: '';
          position: absolute; left: -60px; bottom: -60px;
          width: 250px; height: 250px;
          background: radial-gradient(circle, rgba(78,205,196,.10) 0%, transparent 70%);
          pointer-events: none;
        }
        .gl-hd-inner {
          max-width: 1380px; margin: 0 auto;
          display: flex; align-items: flex-end; justify-content: space-between;
          gap: 24px; flex-wrap: wrap; position: relative; z-index: 1;
        }
        .gl-brand { display: flex; flex-direction: column; gap: 6px; }
        .gl-eyebrow {
          font-family: 'Nunito', sans-serif; font-size: 11px; font-weight: 700;
          letter-spacing: .28em; text-transform: uppercase;
          color: #4ECDC4;
        }
        .gl-logo {
          font-family: 'Fredoka One', cursive; font-weight: 400;
          font-size: clamp(2.4rem, 4.5vw, 3.8rem); line-height: 1;
          color: #f0f0f8; letter-spacing: .02em;
        }
        .gl-logo em { font-style: normal; color: #FF6B6B; }
        .gl-sub {
          font-size: 13px; color: #9898b8; letter-spacing: .06em; margin-top: 2px;
        }
        .gl-hd-btns { display: flex; gap: 10px; flex-shrink: 0; }

        /* ── buttons ── */
        .btn {
          display: inline-flex; align-items: center; gap: 8px;
          padding: 11px 22px; border: none; cursor: pointer;
          font-family: 'Nunito', sans-serif; font-size: 12px; font-weight: 700;
          letter-spacing: .08em; text-transform: uppercase;
          transition: all .22s; white-space: nowrap;
          border-radius: 10px;
        }
        .btn-gold {
          background: linear-gradient(135deg, #FF6B6B, #ee5a24);
          color: #fff;
          box-shadow: 0 4px 15px rgba(255,107,107,.25);
        }
        .btn-gold:hover {
          background: linear-gradient(135deg, #ff8585, #ff6b3b);
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(255,107,107,.35);
        }
        .btn-ghost {
          background: rgba(78,205,196,.08);
          color: #4ECDC4;
          border: 1px solid rgba(78,205,196,.30);
          border-radius: 10px;
        }
        .btn-ghost:hover { border-color: #4ECDC4; background: rgba(78,205,196,.15); }

        /* ── filters bar ── */
        .gl-fbar { background: #16172a; border-bottom: 1px solid rgba(130,100,255,.08); }
        .gl-fbar-inner {
          max-width: 1380px; margin: 0 auto;
          padding: 18px 52px; display: flex; flex-wrap: wrap; gap: 10px; align-items: center;
        }
        .gl-search-wrap { flex: 1 1 240px; position: relative; }
        .gl-search-ico {
          position: absolute; left: 14px; top: 50%; transform: translateY(-50%);
          color: #6a6aaa; font-size: 15px; pointer-events: none;
        }
        .gl-search {
          width: 100%; padding: 10px 14px 10px 40px;
          background: rgba(130,100,255,.06);
          border: 1px solid rgba(130,100,255,.15);
          border-radius: 8px;
          color: #f0f0f8; font-family: 'Nunito', sans-serif; font-size: 13px;
          outline: none; transition: border-color .2s, background .2s;
        }
        .gl-search::placeholder { color: #5a5a88; }
        .gl-search:focus { border-color: rgba(78,205,196,.5); background: rgba(78,205,196,.06); }

        .gl-sel {
          padding: 10px 32px 10px 14px;
          background: rgba(130,100,255,.06)
            url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='9' height='5'%3E%3Cpath d='M0 0l4.5 5L9 0z' fill='%234ECDC4' opacity='.7'/%3E%3C/svg%3E")
            no-repeat right 12px center;
          border: 1px solid rgba(130,100,255,.15);
          border-radius: 8px;
          color: #f0f0f8; font-family: 'Nunito', sans-serif; font-size: 13px;
          outline: none; cursor: pointer; appearance: none; -webkit-appearance: none;
          transition: border-color .2s; min-width: 148px;
        }
        .gl-sel option { background: #1e1f35; color: #f0f0f8; }
        .gl-sel:focus { border-color: rgba(78,205,196,.5); }

        /* ── chips ── */
        .gl-chips {
          max-width: 1380px; margin: 0 auto;
          padding: 0 52px 16px; display: flex; flex-wrap: wrap; gap: 7px; align-items: center;
        }
        .gl-chip {
          display: inline-flex; align-items: center; gap: 5px;
          padding: 4px 10px 4px 12px;
          background: rgba(255,230,109,.10);
          border: 1px solid rgba(255,230,109,.30);
          border-radius: 20px;
          color: #FFE66D; font-family: 'Nunito', sans-serif; font-size: 11px; font-weight: 600;
        }
        .gl-chip-x {
          background: none; border: none; cursor: pointer;
          color: #FFE66D; opacity: .6; font-size: 13px; line-height: 1;
          padding: 0 1px; transition: opacity .15s;
        }
        .gl-chip-x:hover { opacity: 1; }
        .gl-clear {
          background: none; border: none; cursor: pointer;
          color: #6a6aaa; font-size: 11px; font-family: 'Nunito', sans-serif;
          font-weight: 600;
          text-decoration: underline; text-underline-offset: 3px;
          padding: 3px 6px; transition: color .2s;
        }
        .gl-clear:hover { color: #9898b8; }

        /* ── content ── */
        .gl-content { max-width: 1380px; margin: 0 auto; padding: 36px 52px 60px; }

        .gl-meta {
          display: flex; align-items: center; justify-content: space-between;
          margin-bottom: 28px; flex-wrap: wrap; gap: 10px;
        }
        .gl-count {
          font-family: 'Nunito', sans-serif; font-size: 17px; font-weight: 400;
          color: #9898b8;
        }
        .gl-count strong { color: #FF6B6B; font-weight: 800; }
        .gl-pg-label {
          font-size: 11px; color: #6a6aaa; letter-spacing: .08em; text-transform: uppercase; font-weight: 600;
        }

        /* ── grid ── */
        .gl-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
          gap: 20px;
        }

        /* ── states ── */
        .gl-loading {
          grid-column: 1/-1; display: flex; align-items: center; justify-content: center;
          gap: 14px; padding: 80px; color: #6a6aaa;
          font-family: 'Nunito', sans-serif; font-size: 13px; letter-spacing: .06em;
        }
        .gl-spinner {
          width: 24px; height: 24px;
          border: 3px solid rgba(78,205,196,.15);
          border-top-color: #4ECDC4; border-radius: 50%;
          animation: spin .75s linear infinite; flex-shrink: 0;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        .gl-empty {
          grid-column: 1/-1; text-align: center;
          padding: 80px 20px; color: #6a6aaa;
        }
        .gl-empty-glyph {
          font-size: 56px; display: block; margin-bottom: 18px;
        }
        .gl-empty-title {
          font-family: 'Fredoka One', cursive; font-size: 24px;
          color: #9898b8; margin-bottom: 8px;
        }
        .gl-empty-sub { font-size: 13px; letter-spacing: .04em; }

        .gl-error {
          margin-bottom: 22px; padding: 14px 18px;
          background: rgba(255,107,107,.08);
          border: 1px solid rgba(255,107,107,.30);
          border-radius: 10px;
          color: #FF6B6B; font-size: 13px; font-weight: 600;
        }

        /* ── pagination ── */
        .gl-pag {
          display: flex; align-items: center; justify-content: center;
          gap: 5px; margin-top: 52px; padding-top: 36px;
          border-top: 1px solid rgba(130,100,255,.08);
          flex-wrap: wrap;
        }
        .pg {
          width: 38px; height: 38px;
          display: flex; align-items: center; justify-content: center;
          background: transparent; border: 1px solid rgba(130,100,255,.15);
          border-radius: 8px;
          color: #9898b8; cursor: pointer;
          font-family: 'Nunito', sans-serif; font-size: 13px; font-weight: 600;
          transition: all .18s; flex-shrink: 0;
        }
        .pg:hover:not(:disabled) {
          border-color: rgba(78,205,196,.5); color: #4ECDC4;
          background: rgba(78,205,196,.06);
        }
        .pg:disabled { opacity: .22; cursor: not-allowed; }
        .pg.on {
          background: linear-gradient(135deg, #FF6B6B, #ee5a24);
          border-color: transparent; color: #fff; font-weight: 700;
          box-shadow: 0 3px 12px rgba(255,107,107,.25);
        }
        .pg-dots {
          width: 36px; height: 36px; display: flex; align-items: center; justify-content: center;
          color: #5a5a88; font-size: 13px; pointer-events: none;
        }
        .gl-pag-sep {
          font-size: 11px; color: #5a5a88; letter-spacing: .08em;
          text-transform: uppercase; margin: 0 10px; font-weight: 600;
        }

        /* ── footer ── */
        .gl-footer {
          border-top: 1px solid rgba(130,100,255,.08);
          padding: 28px 52px; text-align: center;
          color: #3a3a5e; font-size: 11px; letter-spacing: .14em; text-transform: uppercase;
          font-weight: 600;
        }

        @media (max-width: 720px) {
          .gl-hd, .gl-fbar-inner, .gl-chips, .gl-content, .gl-footer
            { padding-left: 18px; padding-right: 18px; }
          .gl-hd { padding-top: 36px; padding-bottom: 28px; }
          .gl-grid { grid-template-columns: 1fr; }
          .gl-sel { min-width: 110px; }
        }
      `}</style>

      <div className="gl">

        {/* Header */}
        <header className="gl-hd">
          <div className="gl-hd-inner">
            <div className="gl-brand">
              <span className="gl-eyebrow">Colección &amp; Catálogo</span>
              <h1 className="gl-logo">Ludo<em>teca</em></h1>
              <p className="gl-sub">Inventario de juegos de mesa</p>
            </div>
            <div className="gl-hd-btns">
              <button className="btn btn-ghost" onClick={() => setShowInventario(true)}>
                📦 Inventario
              </button>
              <button className="btn btn-gold" onClick={() => { setEditGame(null); setShowForm(true); }}>
                + Nuevo Juego
              </button>
            </div>
          </div>
        </header>

        {/* Filter bar */}
        <div className="gl-fbar">
          <div className="gl-fbar-inner">
            <div className="gl-search-wrap">
              <span className="gl-search-ico">⌕</span>
              <input className="gl-search" type="text"
                placeholder="Buscar por nombre, tipo o etiquetas…"
                value={search}
                onChange={e => { setSearch(e.target.value); setPage(1); }} />
            </div>

            <select className="gl-sel" value={tipo}
              onChange={e => { setTipo(e.target.value); setPage(1); }}>
              <option value="">Todos los tipos</option>
              {TIPOS.map(t => <option key={t} value={t}>{t}</option>)}
            </select>

            <select className="gl-sel" value={numeroJugadores}
              onChange={e => { setNumeroJugadores(e.target.value); setPage(1); }}>
              <option value="">Nº jugadores</option>
              {JUGADORES.map(j => <option key={j} value={j}>{j === 1 ? "1 jugador" : `${j}+ jugadores`}</option>)}
            </select>

            <select className="gl-sel" value={edadMinima}
              onChange={e => { setEdadMinima(e.target.value); setPage(1); }}>
              <option value="">Cualquier edad</option>
              {EDADES.map(e => <option key={e} value={e}>{e}+ años</option>)}
            </select>

            <select className="gl-sel" value={disponible}
              onChange={e => { setDisponible(e.target.value); setPage(1); }}
              style={{ minWidth: 136 }}>
              <option value="">Disponibilidad</option>
              <option value="true">Disponible</option>
              <option value="false">No disponible</option>
            </select>
          </div>

          {chips.length > 0 && (
            <div className="gl-chips">
              {chips.map(c => (
                <span key={c.key} className="gl-chip">
                  {c.label}
                  <button className="gl-chip-x" onClick={() => removeChip(c.key)}>×</button>
                </span>
              ))}
              <button className="gl-clear" onClick={resetFilters}>Limpiar todo</button>
            </div>
          )}
        </div>

        {/* Content */}
        <main className="gl-content">
          {error && <div className="gl-error">⚠ {error}</div>}

          <div className="gl-meta">
            <p className="gl-count">
              {loading ? "Cargando…" : total === 0
                ? "Sin resultados"
                : <><strong>{total}</strong> {total === 1 ? "título encontrado" : "títulos encontrados"}</>
              }
            </p>
            {!loading && totalPages > 1 && (
              <span className="gl-pg-label">Página {page} de {totalPages}</span>
            )}
          </div>

          <div className="gl-grid">
            {loading ? (
              <div className="gl-loading">
                <div className="gl-spinner" />
                <span style={{ letterSpacing: ".08em", textTransform: "uppercase", fontSize: "12px" }}>
                  Cargando catálogo
                </span>
              </div>
            ) : games.length === 0 ? (
              <div className="gl-empty">
                <span className="gl-empty-glyph">🎲</span>
                <p className="gl-empty-title">No hay juegos que mostrar</p>
                <p className="gl-empty-sub">Cambia los filtros o añade un nuevo título al catálogo.</p>
              </div>
            ) : games.map(g => (
              <GameItem key={g.id} game={g}
                onEdit={() => { setEditGame(g); setShowForm(true); }}
                onDelete={() => handleDelete(g.id)} />
            ))}
          </div>

          {/* Pagination */}
          {!loading && totalPages > 1 && (
            <nav className="gl-pag" aria-label="Paginación">
              <button className="pg" onClick={() => goTo(1)} disabled={page === 1} title="Primera">«</button>
              <button className="pg" onClick={() => goTo(page - 1)} disabled={page === 1} title="Anterior">‹</button>

              {pageNums().map((p, i) =>
                p === "…"
                  ? <span key={`d${i}`} className="pg-dots">…</span>
                  : <button key={p} className={`pg${page === p ? " on" : ""}`} onClick={() => goTo(p as number)}>{p}</button>
              )}

              <button className="pg" onClick={() => goTo(page + 1)} disabled={page === totalPages} title="Siguiente">›</button>
              <button className="pg" onClick={() => goTo(totalPages)} disabled={page === totalPages} title="Última">»</button>
              <span className="gl-pag-sep">{page} / {totalPages}</span>
            </nav>
          )}
        </main>

        <footer className="gl-footer">
          Ludoteca — Gestión de inventario de juegos de mesa
        </footer>
      </div>

      {showForm && (
        <GameForm initialData={editGame} onSave={handleSave}
          onCancel={() => { setShowForm(false); setEditGame(null); }} />
      )}
      {showInventario && (
        <Inventario games={games} onClose={() => setShowInventario(false)} />
      )}
    </>
  );
}
