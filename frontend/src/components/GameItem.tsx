import { Game } from "../types";

interface Props {
  game: Game;
  onEdit: () => void;
  onDelete: () => void;
}

const TIPO_ACCENT: Record<string, string> = {
  Estrategia:  "#FF6B6B",
  Familiar:    "#4ECDC4",
  Cooperativo: "#45B7D1",
  Party:       "#F38181",
  Abstracto:   "#A29BFE",
  Rol:         "#E17055",
  Cartas:      "#00CEC9",
  Dados:       "#FDCB6E",
  Trivia:      "#55EFC4",
  Deducción:   "#E84393",
};

function accent(tipo: string) {
  return TIPO_ACCENT[tipo] ?? "#A29BFE";
}

export default function GameItem({ game, onEdit, onDelete }: Props) {
  const color = accent(game.tipo);

  return (
    <>
      <style>{`
        .gi {
          background: #1e1f35;
          border: 1px solid rgba(130,100,255,.12);
          border-radius: 14px;
          display: flex;
          flex-direction: column;
          padding: 0;
          overflow: hidden;
          transition: border-color .25s, box-shadow .25s, transform .25s;
          cursor: default;
          position: relative;
        }
        .gi:hover {
          border-color: rgba(130,100,255,.30);
          box-shadow: 0 12px 40px rgba(0,0,0,.40), 0 0 0 1px rgba(130,100,255,.10);
          transform: translateY(-3px);
        }
        /* accent stripe */
        .gi-stripe {
          height: 4px;
          flex-shrink: 0;
          border-radius: 14px 14px 0 0;
        }
        /* main body */
        .gi-body {
          padding: 22px 24px 18px;
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        /* top row: name + tipo badge */
        .gi-top {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 12px;
        }
        .gi-name {
          font-family: 'Nunito', sans-serif;
          font-weight: 700;
          font-size: 1.15rem;
          line-height: 1.3;
          color: #f0f0f8;
          flex: 1;
        }
        .gi-tipo {
          font-family: 'Nunito', sans-serif;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: .12em;
          text-transform: uppercase;
          padding: 4px 11px;
          border: 1px solid;
          border-radius: 20px;
          flex-shrink: 0;
          margin-top: 2px;
          white-space: nowrap;
        }
        /* stats row */
        .gi-stats {
          display: flex;
          gap: 20px;
          flex-wrap: wrap;
        }
        .gi-stat {
          display: flex;
          flex-direction: column;
          gap: 3px;
        }
        .gi-stat-lbl {
          font-family: 'Nunito', sans-serif;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: .12em;
          text-transform: uppercase;
          color: #6a6aaa;
        }
        .gi-stat-val {
          font-family: 'Nunito', sans-serif;
          font-size: 14px;
          font-weight: 600;
          color: #c0c0e0;
        }
        /* tags */
        .gi-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }
        .gi-tag {
          font-family: 'Nunito', sans-serif;
          font-size: 10px; font-weight: 600;
          letter-spacing: .04em;
          padding: 3px 10px;
          background: rgba(130,100,255,.08);
          border: 1px solid rgba(130,100,255,.15);
          border-radius: 12px;
          color: #9898b8;
        }
        /* description */
        .gi-desc {
          font-family: 'Nunito', sans-serif;
          font-size: 13px;
          line-height: 1.65;
          color: #7a7aa0;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        /* availability pill */
        .gi-avail {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-family: 'Nunito', sans-serif;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: .10em;
          text-transform: uppercase;
        }
        .gi-avail-dot {
          width: 7px; height: 7px;
          border-radius: 50%;
          flex-shrink: 0;
        }
        /* stock bar */
        .gi-stockbar {
          height: 3px;
          background: rgba(130,100,255,.08);
          border-radius: 2px;
          position: relative;
          overflow: hidden;
        }
        .gi-stockfill {
          position: absolute; left: 0; top: 0; height: 100%;
          border-radius: 2px;
          transition: width .4s ease;
        }
        /* divider */
        .gi-div {
          height: 1px;
          background: rgba(130,100,255,.08);
        }
        /* actions */
        .gi-actions {
          display: flex;
          gap: 8px;
          padding: 12px 24px 16px;
        }
        .gi-btn {
          flex: 1;
          padding: 9px 10px;
          border: none;
          cursor: pointer;
          font-family: 'Nunito', sans-serif;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: .08em;
          text-transform: uppercase;
          border-radius: 8px;
          transition: all .2s;
        }
        .gi-btn-edit {
          background: rgba(78,205,196,.08);
          color: #4ECDC4;
          border: 1px solid rgba(78,205,196,.25);
        }
        .gi-btn-edit:hover {
          background: rgba(78,205,196,.15);
          border-color: #4ECDC4;
        }
        .gi-btn-del {
          background: transparent;
          color: #6a6aaa;
          border: 1px solid rgba(130,100,255,.15);
        }
        .gi-btn-del:hover {
          color: #FF6B6B;
          border-color: rgba(255,107,107,.35);
          background: rgba(255,107,107,.06);
        }
      `}</style>

      <article className="gi">
        {/* accent stripe */}
        <div className="gi-stripe" style={{ background: `linear-gradient(90deg, ${color}, ${color}88)` }} />

        <div className="gi-body">
          {/* name + tipo */}
          <div className="gi-top">
            <h2 className="gi-name">{game.nombre}</h2>
            <span className="gi-tipo" style={{ color, borderColor: `${color}40`, background: `${color}10` }}>
              {game.tipo}
            </span>
          </div>

          {/* stats */}
          <div className="gi-stats">
            <div className="gi-stat">
              <span className="gi-stat-lbl">Jugadores</span>
              <span className="gi-stat-val">{game.numeroJugadores}+</span>
            </div>
            <div className="gi-stat">
              <span className="gi-stat-lbl">Edad mín.</span>
              <span className="gi-stat-val">{game.edadMinima}+</span>
            </div>
            <div className="gi-stat">
              <span className="gi-stat-lbl">Stock</span>
              <span className="gi-stat-val" style={{
                color: game.stock > 1 ? "#55EFC4" : game.stock === 1 ? "#FDCB6E" : "#FF6B6B"
              }}>
                {game.stock} ud{game.stock !== 1 ? "s" : ""}
              </span>
            </div>
            <div className="gi-stat">
              <span className="gi-stat-lbl">Estado</span>
              <span className="gi-avail">
                <span className="gi-avail-dot" style={{
                  background: game.disponible ? "#55EFC4" : "#FF6B6B",
                  boxShadow: game.disponible ? "0 0 6px rgba(85,239,196,.4)" : "0 0 6px rgba(255,107,107,.4)"
                }} />
                <span style={{ color: game.disponible ? "#55EFC4" : "#FF6B6B" }}>
                  {game.disponible ? "Disponible" : "Agotado"}
                </span>
              </span>
            </div>
          </div>

          {/* stock bar */}
          <div className="gi-stockbar">
            <div className="gi-stockfill" style={{
              width: `${Math.min(100, (game.stock / 5) * 100)}%`,
              background: game.stock > 1 ? "#55EFC4" : game.stock === 1 ? "#FDCB6E" : "#FF6B6B",
            }} />
          </div>

          {/* tags */}
          {game.tags?.length > 0 && (
            <div className="gi-tags">
              {game.tags.slice(0, 5).map(t => (
                <span key={t} className="gi-tag">{t}</span>
              ))}
              {game.tags.length > 5 && (
                <span className="gi-tag">+{game.tags.length - 5}</span>
              )}
            </div>
          )}

          {/* description */}
          {game.descripcion && (
            <p className="gi-desc">{game.descripcion}</p>
          )}
        </div>

        <div className="gi-div" />

        <div className="gi-actions">
          <button className="gi-btn gi-btn-edit" onClick={onEdit}>Editar</button>
          <button className="gi-btn gi-btn-del" onClick={onDelete}>Eliminar</button>
        </div>
      </article>
    </>
  );
}
