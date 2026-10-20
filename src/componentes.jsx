/**
 * componentes.jsx
 * Piezas de UI compartidas por las dos vistas.
 *
 * El simulador y los badges estaban duplicados —con estilos distintos—
 * en cada comparador. Acá viven una sola vez.
 */

import { formatARS, formatPct, DIAS_AVISO_ANTIGUEDAD } from "./api-argentina.js";

// ─────────────────────────────────────────────
// SIMULADOR (capital + horizonte)
// ─────────────────────────────────────────────

export const HORIZONTES = [
  { dias: 30, label: "30 días" },
  { dias: 60, label: "60 días" },
  { dias: 90, label: "90 días" },
  { dias: 180, label: "180 días" },
  { dias: 365, label: "1 año" },
];

export function Simulador({ capital, setCapital, horizonte, setHorizonte, nota }) {
  return (
    <div className="panel">
      <div className="campo">
        <label htmlFor="sim-capital">Capital inicial</label>
        <input
          id="sim-capital"
          className="input"
          type="number"
          inputMode="numeric"
          min={1000}
          step={10000}
          value={capital}
          // Borrar el campo daba NaN, que se propagaba a toda la tabla como
          // "NaN" o "$ NaN". Se conserva lo tipeado y se valida al salir.
          onChange={(e) => {
            const v = e.target.value;
            setCapital(v === "" ? "" : Math.min(1e12, Math.max(0, Number(v) || 0)));
          }}
          onBlur={(e) => {
            const v = Number(e.target.value);
            if (!Number.isFinite(v) || v < 1000) setCapital(100000);
          }}
        />
      </div>

      <div className="campo">
        <label htmlFor="sim-plazo">Plazo</label>
        <select
          id="sim-plazo"
          className="select"
          value={horizonte}
          onChange={(e) => setHorizonte(Number(e.target.value))}
        >
          {HORIZONTES.map((h) => (
            <option key={h.dias} value={h.dias}>
              {h.label}
            </option>
          ))}
        </select>
      </div>

      {nota && <p className="panel-nota">{nota}</p>}
    </div>
  );
}

// ─────────────────────────────────────────────
// BADGES
// ─────────────────────────────────────────────

/** Rendimiento real contra la inflación. */
export function BadgeReal({ rr }) {
  if (!rr) return <span style={{ color: "var(--txt-tenue)" }}>—</span>;
  return (
    <span className={`badge ${rr.ganaInflacion ? "badge-ok" : "badge-mal"}`}>
      {rr.ganaInflacion ? "▲" : "▼"} {formatPct(rr.real)}
    </span>
  );
}

/**
 * Advierte cuando el dato no es de hoy.
 * La versión anterior mostraba tasas de marzo de 2025 sin ninguna marca,
 * ordenadas primeras por ser las más altas.
 */
export function BadgeAntiguedad({ dias, vencido }) {
  if (vencido) return <span className="badge badge-aviso">sin conexión</span>;
  if (dias == null || dias <= DIAS_AVISO_ANTIGUEDAD) return null;
  return (
    <span className="badge badge-aviso" title={`Último dato publicado hace ${dias} días`}>
      hace {dias}d
    </span>
  );
}

export function Badge({ tipo = "neutral", children, title }) {
  return (
    <span className={`badge badge-${tipo}`} title={title}>
      {children}
    </span>
  );
}

// ─────────────────────────────────────────────
// RESULTADO DE UNA SIMULACIÓN
// ─────────────────────────────────────────────

export function Resultado({ simulacion, horizonte }) {
  if (!simulacion) return <span style={{ color: "var(--txt-tenue)" }}>—</span>;
  return (
    <>
      <div className="destacado">{formatARS(simulacion.final)}</div>
      <div className="ganancia">
        +{formatARS(simulacion.ganancia)} en {horizonte}d
      </div>
    </>
  );
}

// ─────────────────────────────────────────────
// ESTADOS
// ─────────────────────────────────────────────

export function SkeletonPanorama() {
  return (
    <div aria-busy="true" aria-label="Cargando cotizaciones">
      <div className="cards">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="skel skel-card" />
        ))}
      </div>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="skel skel-fila" />
      ))}
    </div>
  );
}

export function PanelError({ mensaje, onReintentar }) {
  return (
    <div className="aviso aviso-error" role="alert">
      <span aria-hidden="true">✕</span>
      <div>
        <strong>No se pudieron cargar los datos.</strong>
        <div style={{ marginTop: 4, opacity: 0.85 }}>{mensaje}</div>
        {onReintentar && (
          <button className="btn" style={{ marginTop: 10 }} onClick={onReintentar}>
            Reintentar
          </button>
        )}
      </div>
    </div>
  );
}

/** Se muestra cuando algunas fuentes respondieron y otras no. */
/** Total de fuentes que consulta la app; si caen todas, no queda "resto". */
const TOTAL_FUENTES = 7;

export function AvisoFuentesCaidas({ fuentes }) {
  if (!fuentes?.length) return null;
  const nombres = {
    dolares: "cotizaciones del dólar",
    plazoFijo: "plazos fijos",
    cuentas: "cuentas remuneradas",
    inflacion: "inflación",
    riesgoPais: "riesgo país",
    crypto: "crypto",
    exchanges: "rendimientos de exchanges",
  };
  // Con todas caídas, "el resto de la página está actualizado" es falso:
  // no hay resto. Conviene decir qué pasó y qué hacer.
  const todasCaidas = fuentes.length >= TOTAL_FUENTES;

  return (
    <div className="aviso aviso-warn" role="status">
      <span aria-hidden="true">⚠</span>
      <div>
        {todasCaidas ? (
          <>
            No se pudo contactar ninguna fuente de datos. Puede ser tu conexión o una caída
            momentánea de los servicios. Probá con <strong>Actualizar</strong> en un rato.
          </>
        ) : (
          <>
            Sin respuesta de: {fuentes.map((f) => nombres[f] ?? f).join(", ")}. El resto de la
            página está actualizado.
          </>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// UTILIDADES DE PRESENTACIÓN
// ─────────────────────────────────────────────

// ─────────────────────────────────────────────
// ENLACE DE REFERIDO (Balanz)
//
// Para quitarlo alcanza con borrar <AperturaBalanz /> de App.jsx.
//
// Va arriba de todo, a todo el ancho del contenido. Es un bloque aparte, fuera
// de las tablas y de los rankings, a propósito:
// el comparador ordena por rendimiento real y este enlace tiene una comisión
// de por medio, así que no puede confundirse con un resultado de la
// comparación ni parecer una recomendación. Balanz no figura en los datos y
// el pie lo dice. La etiqueta "Enlace con comisión" va junto al título del
// bloque y el aviso completo está al final de la página (AvisoComisionBalanz,
// que se muestra en el pie). Si se quita este bloque, hay que quitar también
// ese aviso.
// ─────────────────────────────────────────────

const BALANZ_APERTURA_URL =
  "https://www.balanz.com/abrir-cuenta-2.aspx?reference=st10746@balanz.work";

// Instrumentos que el formulario público de apertura de Balanz deja elegir
// (balanz.com/abrir-cuenta-2.aspx). Se listan sin cifras a propósito: precios,
// tasas y costos cambian todos los días y los informa Balanz, no esta página.
const BALANZ_INSTRUMENTOS = [
  "Dólares",
  "Acciones",
  "Fondos",
  "Títulos públicos",
  "Fideicomisos",
  "Opciones",
  "Futuros",
];

export function AperturaBalanz() {
  return (
    <aside className="referido" aria-labelledby="referido-titulo">
      <div className="referido-principal">
        <div className="referido-texto">
          <div className="referido-cabecera">
            <h2 id="referido-titulo">Abrí tu cuenta en Balanz</h2>
            <Badge tipo="neutral" title="Si abrís tu cuenta desde este enlace, este sitio recibe una comisión">
              Enlace con comisión
            </Badge>
          </div>
          <p>
            Es online: con tu DNI y una selfie desde la app de Balanz, o en sus oficinas. Te lleva
            al sitio de Balanz: ahí ves precios, tasas y costos, y te atienden y responden tus
            consultas.
          </p>

          <div className="referido-instrumentos">
            <span className="referido-rotulo" id="referido-opera">
              Podés operar
            </span>
            <ul aria-labelledby="referido-opera">
              {BALANZ_INSTRUMENTOS.map((nombre) => (
                <li key={nombre}>
                  <Badge tipo="neutral">{nombre}</Badge>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <a
          className="referido-cta"
          href={BALANZ_APERTURA_URL}
          target="_blank"
          rel="sponsored noopener noreferrer"
        >
          Abrir cuenta en Balanz <span aria-hidden="true">→</span>
          <span className="sr-only"> (se abre en otra pestaña)</span>
        </a>
      </div>
    </aside>
  );
}

/** Aviso completo de la comisión. Va al final de la página, en el pie. */
export function AvisoComisionBalanz() {
  return (
    <p className="pie-comision" id="aviso-comision">
      <strong>
        Si abrís tu cuenta desde el enlace de Balanz de arriba, este sitio recibe una comisión de
        Balanz.
      </strong>{" "}
      A vos no te cuesta nada. Esta página es informativa: no te asesora ni te dice qué comprar, y
      Balanz no está en las comparaciones ni cambia su orden. Toda inversión tiene riesgos.
    </p>
  );
}

export function haceCuanto(ts) {
  if (!ts) return "—";
  const min = Math.floor((Date.now() - ts) / 60000);
  if (min < 1) return "recién";
  if (min < 60) return `hace ${min} min`;
  const h = Math.floor(min / 60);
  return h < 24 ? `hace ${h} h` : `hace ${Math.floor(h / 24)} d`;
}
