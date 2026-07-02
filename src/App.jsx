import { useState, useEffect } from "react";
import "./App.css";

const SERVICIOS_SUGERIDOS = [
  "Manicure",
  "Pedicure",
  "Uñas acrílicas",
  "Cejas y pestañas",
  "Maquillaje",
  "Peinado",
];

const CAMPOS_INICIALES = {
  nombre: "",
  telefono: "",
  servicio: "",
  fecha: "",
  hora: "",
};

function App() {
  const [form, setForm] = useState(CAMPOS_INICIALES);
  const [buscar, setBuscar] = useState("");
  const [mensaje, setMensaje] = useState(null); // { tipo: "error" | "exito", texto: string }

  const [citas, setCitas] = useState(() => {
    try {
      const datos = localStorage.getItem("citas");
      return datos ? JSON.parse(datos) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("citas", JSON.stringify(citas));
  }, [citas]);

  // Oculta el mensaje de confirmación/error automáticamente
  useEffect(() => {
    if (!mensaje) return;
    const temporizador = setTimeout(() => setMensaje(null), 3500);
    return () => clearTimeout(temporizador);
  }, [mensaje]);

  const actualizarCampo = (campo) => (e) =>
    setForm((prev) => ({ ...prev, [campo]: e.target.value }));

  const guardarCita = (e) => {
    e.preventDefault();

    const { nombre, telefono, servicio, fecha, hora } = form;

    if (!nombre.trim() || !telefono.trim() || !servicio.trim() || !fecha || !hora) {
      setMensaje({ tipo: "error", texto: "Completa todos los campos para agendar la cita." });
      return;
    }

    const nuevaCita = {
      id: Date.now(),
      nombre: nombre.trim(),
      telefono: telefono.trim(),
      servicio: servicio.trim(),
      fecha,
      hora,
    };

    setCitas((prev) =>
      [...prev, nuevaCita].sort(
        (a, b) => new Date(`${a.fecha}T${a.hora}`) - new Date(`${b.fecha}T${b.hora}`)
      )
    );
    setForm(CAMPOS_INICIALES);
    setMensaje({ tipo: "exito", texto: `Cita de ${nuevaCita.nombre} registrada correctamente.` });
  };

  const eliminarCita = (id, nombre) => {
    const confirmar = window.confirm(`¿Deseas eliminar la cita de ${nombre}?`);
    if (confirmar) {
      setCitas((prev) => prev.filter((cita) => cita.id !== id));
    }
  };

  const citasFiltradas = citas.filter((cita) =>
    cita.nombre.toLowerCase().includes(buscar.toLowerCase())
  );

  const formatearFecha = (fecha) =>
    new Date(`${fecha}T00:00:00`).toLocaleDateString("es-CO", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  return (
    <div className="page">
      <div className="container">
        <header className="marca">
          <div className="monograma">KJ</div>
          <h1>KJ Glamour</h1>
          <div className="divisor" />
          <p>Sistema de agendamiento de citas</p>
        </header>

        <div className="cuerpo">
          <p className="seccion-titulo">Nueva cita</p>

          <form onSubmit={guardarCita} noValidate>
            <div className="campo">
              <label htmlFor="nombre">Nombre del cliente</label>
              <input
                id="nombre"
                type="text"
                placeholder="Ej. Karen Jiménez"
                value={form.nombre}
                onChange={actualizarCampo("nombre")}
              />
            </div>

            <div className="campo">
              <label htmlFor="telefono">Teléfono</label>
              <input
                id="telefono"
                type="tel"
                placeholder="Ej. 300 123 4567"
                value={form.telefono}
                onChange={actualizarCampo("telefono")}
              />
            </div>

            <div className="campo">
              <label htmlFor="servicio">Servicio</label>
              <input
                id="servicio"
                type="text"
                list="servicios-sugeridos"
                placeholder="Ej. Manicure"
                value={form.servicio}
                onChange={actualizarCampo("servicio")}
              />
              <datalist id="servicios-sugeridos">
                {SERVICIOS_SUGERIDOS.map((s) => (
                  <option key={s} value={s} />
                ))}
              </datalist>
            </div>

            <div className="campo">
              <label htmlFor="fecha">Fecha</label>
              <input
                id="fecha"
                type="date"
                value={form.fecha}
                onChange={actualizarCampo("fecha")}
              />
            </div>

            <div className="campo">
              <label htmlFor="hora">Hora</label>
              <input
                id="hora"
                type="time"
                value={form.hora}
                onChange={actualizarCampo("hora")}
              />
            </div>

            {mensaje && (
              <div className={`mensaje ${mensaje.tipo === "error" ? "error" : "exito"}`} role="alert">
                {mensaje.tipo === "error" ? "⚠ " : "✓ "}
                {mensaje.texto}
              </div>
            )}

            <button type="submit" className="btn-primario">
              Registrar cita
            </button>
          </form>

          <div className="barra">
            <div className="buscador">
              <input
                type="text"
                placeholder="Buscar cliente..."
                value={buscar}
                onChange={(e) => setBuscar(e.target.value)}
                aria-label="Buscar cliente"
              />
            </div>
            <div className="contador">
              <strong>{citasFiltradas.length}</strong>
              <span>{citasFiltradas.length === 1 ? "cita" : "citas"}</span>
            </div>
          </div>

          {citasFiltradas.length === 0 ? (
            <div className="vacio">
              <div className="icono">🗓️</div>
              <p>{buscar ? "Sin resultados" : "Aún no hay citas registradas"}</p>
              <p>
                {buscar
                  ? "Intenta con otro nombre de cliente."
                  : "Usa el formulario de arriba para agendar la primera."}
              </p>
            </div>
          ) : (
            <div className="tabla-envoltorio">
              <table>
                <thead>
                  <tr>
                    <th>Cliente</th>
                    <th>Teléfono</th>
                    <th>Servicio</th>
                    <th>Fecha</th>
                    <th>Hora</th>
                    <th>Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {citasFiltradas.map((cita) => (
                    <tr key={cita.id}>
                      <td data-label="Cliente">{cita.nombre}</td>
                      <td data-label="Teléfono">{cita.telefono}</td>
                      <td data-label="Servicio">
                        <span className="etiqueta-servicio">{cita.servicio}</span>
                      </td>
                      <td data-label="Fecha">{formatearFecha(cita.fecha)}</td>
                      <td data-label="Hora">{cita.hora}</td>
                      <td data-label="Acción">
                        <button
                          className="btn-eliminar"
                          onClick={() => eliminarCita(cita.id, cita.nombre)}
                        >
                          Eliminar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;