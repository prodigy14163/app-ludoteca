import { Game } from "../types";

interface InventarioProps {
  games: Game[];
  onClose: () => void;
}

export default function Inventario({ games, onClose }: InventarioProps) {

  const totalJuegos   = games.length;
  const totalStock    = games.reduce((sum, g) => sum + g.stock, 0);
  const disponibles   = games.filter((g) => g.disponible).length;
  const noDisponibles = games.filter((g) => !g.disponible).length;

  const porTipo = games.reduce<Record<string, { cantidad: number; stock: number }>>(
    (acc, game) => {
      if (!acc[game.tipo]) acc[game.tipo] = { cantidad: 0, stock: 0 };
      acc[game.tipo].cantidad += 1;
      acc[game.tipo].stock += game.stock;
      return acc;
    },
    {}
  );

  const tiposOrdenados = Object.entries(porTipo).sort((a, b) => b[1].cantidad - a[1].cantidad);
  const juegosOrdenados = [...games].sort((a, b) => b.stock - a.stock);

  const TIPO_ACCENT: Record<string, string> = {
    Estrategia: "#FF6B6B", Familiar: "#4ECDC4", Cooperativo: "#45B7D1",
    Party: "#F38181", Abstracto: "#A29BFE", Rol: "#E17055",
    Cartas: "#00CEC9", Dados: "#FDCB6E", Trivia: "#55EFC4", Deducción: "#E84393",
  };
  const accent = (tipo: string) => TIPO_ACCENT[tipo] ?? "#A29BFE";

  return (
    <>
      <style>{`
        .inv-overlay {
          position: fixed; inset: 0; z-index: 200;
          background: rgba(10,10,25,.92); backdrop-filter: blur(10px);
          display: flex; align-items: center; justify-content: center;
          padding: 20px; animation: inv-in .18s ease;
        }
        @keyframes inv-in { from { opacity:0 } to { opacity:1 } }

        .inv-modal {
          background: #1e1f35; border: 1px solid rgba(130,100,255,.18);
          border-radius: 18px;
          width: 100%; max-width: 820px; max-height: 90vh;
          overflow-y: auto; display: flex; flex-direction: column;
          animation: inv-up .22s ease;
          scrollbar-width: thin; scrollbar-color: rgba(130,100,255,.15) transparent;
        }
        @keyframes inv-up { from { transform:translateY(14px);opacity:0 } to { transform:none;opacity:1 } }
        .inv-modal::-webkit-scrollbar { width: 3px; }
        .inv-modal::-webkit-scrollbar-thumb { background: rgba(130,100,255,.15); border-radius: 3px; }

        .inv-hd {
          padding: 26px 32px 22px;
          border-bottom: 1px solid rgba(130,100,255,.10);
          display: flex; align-items: baseline; justify-content: space-between;
          position: sticky; top: 0; background: #1e1f35; z-index: 1;
          border-radius: 18px 18px 0 0;
        }
        .inv-hd-title {
          font-family: 'Fredoka One', cursive; font-weight: 400;
          font-size: 1.5rem; color: #f0f0f8;
        }
        .inv-hd-title em { font-style: normal; color: #4ECDC4; }
        .inv-close {
          background: none; border: none; cursor: pointer;
          color: #6a6aaa; font-size: 22px; line-height: 1; padding: 0;
          transition: color .2s;
        }
        .inv-close:hover { color: #f0f0f8; }

        .inv-body { padding: 28px 32px; display: flex; flex-direction: column; gap: 28px; }

        /* stat cards */
        .inv-stats {
          display: grid; grid-template-columns: repeat(auto-fill, minmax(160px,1fr)); gap: 12px;
        }
        .inv-stat {
          padding: 18px 20px;
          border: 1px solid rgba(130,100,255,.10);
          border-radius: 12px;
          background: rgba(130,100,255,.04);
          display: flex; flex-direction: column; gap: 4px;
        }
        .inv-stat-n {
          font-family: 'Fredoka One', cursive; font-weight: 400;
          font-size: 2.2rem; line-height: 1; color: #f0f0f8;
        }
        .inv-stat-lbl {
          font-family: 'Nunito', sans-serif; font-size: 11px; font-weight: 700;
          letter-spacing: .10em; text-transform: uppercase; color: #7a7aa0;
        }

        /* section title */
        .inv-section {
          font-family: 'Nunito', sans-serif; font-size: 10px; font-weight: 700;
          letter-spacing: .18em; text-transform: uppercase; color: #4ECDC4;
          padding-bottom: 10px; border-bottom: 1px solid rgba(130,100,255,.08);
        }

        /* tipos */
        .inv-tipos { display: flex; flex-wrap: wrap; gap: 8px; }
        .inv-tipo {
          display: flex; align-items: center; gap: 10px;
          padding: 8px 14px;
          border: 1px solid rgba(130,100,255,.10);
          border-radius: 10px;
          background: rgba(130,100,255,.04);
        }
        .inv-tipo-dot { width: 9px; height: 9px; border-radius: 50%; flex-shrink: 0; }
        .inv-tipo-name {
          font-family: 'Nunito', sans-serif; font-size: 13px; font-weight: 600; color: #d0d0f0;
        }
        .inv-tipo-meta {
          font-family: 'Nunito', sans-serif; font-size: 12px; color: #7a7aa0;
        }

        /* table */
        .inv-table-wrap { overflow-x: auto; }
        .inv-table {
          width: 100%; border-collapse: collapse;
          font-family: 'Nunito', sans-serif; font-size: 13px;
        }
        .inv-table th {
          padding: 10px 14px; text-align: left;
          font-size: 10px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase;
          color: #6a6aaa; border-bottom: 1px solid rgba(130,100,255,.10);
        }
        .inv-table td {
          padding: 10px 14px; color: #c0c0e0;
          border-bottom: 1px solid rgba(130,100,255,.06);
        }
        .inv-table tr:last-child td { border-bottom: none; }
        .inv-table tr:hover td { background: rgba(130,100,255,.04); }
        .inv-td-name { color: #f0f0f8 !important; font-weight: 700; }
        .inv-tipo-pill {
          font-size: 10px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase;
          padding: 3px 10px; border: 1px solid; border-radius: 20px;
        }
        .inv-stock-val { font-weight: 700; }

        /* footer */
        .inv-ft {
          padding: 18px 32px 26px;
          border-top: 1px solid rgba(130,100,255,.08);
          display: flex; justify-content: flex-end;
        }
        .inv-ft-btn {
          padding: 10px 24px; background: rgba(78,205,196,.08);
          border: 1px solid rgba(78,205,196,.30); color: #4ECDC4;
          border-radius: 10px;
          font-family: 'Nunito', sans-serif; font-size: 12px; font-weight: 700;
          letter-spacing: .10em; text-transform: uppercase;
          cursor: pointer; transition: all .2s;
        }
        .inv-ft-btn:hover { background: rgba(78,205,196,.15); border-color: #4ECDC4; }
      `}</style>

      <div className="inv-overlay" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
        <div className="inv-modal" role="dialog" aria-modal="true">

          <div className="inv-hd">
            <h2 className="inv-hd-title">Inventario <em>General</em></h2>
            <button className="inv-close" onClick={onClose}>×</button>
          </div>

          <div className="inv-body">

            {/* Stats */}
            <div className="inv-stats">
              {[
                { n: totalJuegos,   lbl: "Títulos en catálogo", color: "#FFE66D" },
                { n: totalStock,    lbl: "Unidades en total",    color: "#45B7D1" },
                { n: disponibles,   lbl: "Títulos disponibles",  color: "#55EFC4" },
                { n: noDisponibles, lbl: "No disponibles",       color: "#FF6B6B" },
              ].map(({ n, lbl, color }) => (
                <div key={lbl} className="inv-stat" style={{ borderTop: `3px solid ${color}` }}>
                  <span className="inv-stat-n" style={{ color }}>{n}</span>
                  <span className="inv-stat-lbl">{lbl}</span>
                </div>
              ))}
            </div>

            {/* Por tipo */}
            <div>
              <p className="inv-section">Desglose por tipo</p>
              <div className="inv-tipos" style={{ marginTop: 14 }}>
                {tiposOrdenados.map(([tipo, info]) => (
                  <div key={tipo} className="inv-tipo">
                    <span className="inv-tipo-dot" style={{ background: accent(tipo), boxShadow: `0 0 6px ${accent(tipo)}50` }} />
                    <span className="inv-tipo-name">{tipo}</span>
                    <span className="inv-tipo-meta">
                      {info.cantidad} título{info.cantidad !== 1 ? "s" : ""} · {info.stock} ud{info.stock !== 1 ? "s" : ""}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Tabla */}
            <div>
              <p className="inv-section">Detalle completo</p>
              <div className="inv-table-wrap" style={{ marginTop: 14 }}>
                <table className="inv-table">
                  <thead>
                    <tr>
                      <th>Nombre</th>
                      <th>Tipo</th>
                      <th>Jugadores</th>
                      <th>Edad mín.</th>
                      <th>Stock</th>
                      <th>Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {juegosOrdenados.map(game => {
                      const c = accent(game.tipo);
                      const stockColor = game.stock === 0 ? "#FF6B6B" : game.stock === 1 ? "#FDCB6E" : "#55EFC4";
                      return (
                        <tr key={game.id}>
                          <td className="inv-td-name">{game.nombre}</td>
                          <td>
                            <span className="inv-tipo-pill" style={{ color: c, borderColor: `${c}40`, background: `${c}10` }}>
                              {game.tipo}
                            </span>
                          </td>
                          <td style={{ textAlign: "center" }}>{game.numeroJugadores}+</td>
                          <td style={{ textAlign: "center" }}>{game.edadMinima}+</td>
                          <td style={{ textAlign: "center" }}>
                            <span className="inv-stock-val" style={{ color: stockColor }}>{game.stock}</span>
                          </td>
                          <td>
                            <span style={{
                              fontSize: 11, fontWeight: 700, letterSpacing: ".08em",
                              textTransform: "uppercase",
                              color: game.disponible ? "#55EFC4" : "#FF6B6B",
                            }}>
                              {game.disponible ? "Disponible" : "No disponible"}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="inv-ft">
            <button className="inv-ft-btn" onClick={onClose}>Cerrar</button>
          </div>

        </div>
      </div>
    </>
  );
}
