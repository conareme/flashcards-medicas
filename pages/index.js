import { useState, useEffect } from "react";

function Flashcard({ pregunta, respuesta }) {
  return (
    <div className="bg-[#1e1e1e] p-4 rounded border border-[#333] mb-3">
      <p className="text-blue-400 font-semibold">Pregunta:</p>
      <p className="mb-2 break-words">{pregunta}</p>
      <p className="text-green-400 font-semibold">Respuesta:</p>
      <p className="break-words">{respuesta}</p>
    </div>
  );
}

export default function Home() {
  const [tema, setTema] = useState("");
  const [subtema, setSubtema] = useState("");
  const [pregunta, setPregunta] = useState("");
  const [respuesta, setRespuesta] = useState("");
  const [flashcardsPorTema, setFlashcardsPorTema] = useState({});
  const [nuevoTema, setNuevoTema] = useState("");
  const [nuevoSubtema, setNuevoSubtema] = useState("");
  const [mostrarInputNuevoTema, setMostrarInputNuevoTema] = useState(false);
  const [mostrarInputNuevoSubtema, setMostrarInputNuevoSubtema] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [temaActivo, setTemaActivo] = useState("");
  const [subtemaActivo, setSubtemaActivo] = useState("");
  const [vista, setVista] = useState("crear");

  useEffect(() => {
    const guardadas = localStorage.getItem("flashcardsPorTema");
    if (guardadas) {
      const data = JSON.parse(guardadas);
      setFlashcardsPorTema(data);
      const temas = Object.keys(data);
      if (temas.length > 0) {
        setTemaActivo(temas[0]);
        // Establecer el primer subtema como activo
        const subtemas = Object.keys(data[temas[0]]);
        if (subtemas.length > 0) {
          setSubtemaActivo(subtemas[0]);
        }
      }
    }
  }, []);

  const mostrarMensaje = (texto, duracion = 3000) => {
    setMensaje(texto);
    setTimeout(() => setMensaje(""), duracion);
  };

  function guardarFlashcard() {
    const temaFinal = mostrarInputNuevoTema ? nuevoTema.trim() : tema.trim();
    const subtemaFinal = mostrarInputNuevoSubtema ? nuevoSubtema.trim() : subtema.trim();

    if (!temaFinal || !subtemaFinal || !pregunta.trim() || !respuesta.trim()) {
      mostrarMensaje("❗ Completa tema, subtema, pregunta y respuesta");
      return;
    }

    const nuevaFlashcard = { pregunta, respuesta };
    const nuevasFlashcardsPorTema = {
      ...flashcardsPorTema,
      [temaFinal]: {
        ...(flashcardsPorTema[temaFinal] || {}),
        [subtemaFinal]: flashcardsPorTema[temaFinal]?.[subtemaFinal]
          ? [...flashcardsPorTema[temaFinal][subtemaFinal], nuevaFlashcard]
          : [nuevaFlashcard],
      },
    };

    setFlashcardsPorTema(nuevasFlashcardsPorTema);
    localStorage.setItem("flashcardsPorTema", JSON.stringify(nuevasFlashcardsPorTema));

    setTema("");
    setNuevoTema("");
    setSubtema("");
    setNuevoSubtema("");
    setMostrarInputNuevoTema(false);
    setMostrarInputNuevoSubtema(false);
    setPregunta("");
    setRespuesta("");

    if (!temaActivo) {
      setTemaActivo(temaFinal);
      setSubtemaActivo(subtemaFinal);
    }

    mostrarMensaje(`✅ Flashcard guardada en ${temaFinal} > ${subtemaFinal}`);
  }

  function borrarTodo() {
    if (confirm("¿Seguro que quieres borrar todas las flashcards?")) {
      localStorage.removeItem("flashcardsPorTema");
      setFlashcardsPorTema({});
      setTemaActivo("");
      setSubtemaActivo("");
      mostrarMensaje("🗑️ Flashcards eliminadas");
    }
  }

  const cambiarTema = (t) => {
    setTemaActivo(t);
    // Establecer el primer subtema como activo al cambiar de tema
    const subtemas = Object.keys(flashcardsPorTema[t]);
    if (subtemas.length > 0) {
      setSubtemaActivo(subtemas[0]);
    }
  };

  return (
    <div className="min-h-screen bg-[#121212] text-white p-4 sm:p-6 font-sans">
      <h1 className="text-2xl sm:text-3xl font-bold mb-6 text-center">📚 Flashcards Médicas</h1>

      {vista === "crear" && (
        <>
          <div className="max-w-xl mx-auto bg-[#1e1e1e] p-4 sm:p-6 rounded-lg shadow-lg space-y-4 border border-[#333]">
            {/* Selector de Tema */}
            <label className="block font-semibold">Tema</label>
            <select
              className="w-full p-3 rounded bg-[#2c2c2c] text-white"
              value={mostrarInputNuevoTema ? "nuevo" : tema}
              onChange={(e) => {
                const value = e.target.value;
                setMostrarInputNuevoTema(value === "nuevo");
                setTema(value !== "nuevo" ? value : "");
                setSubtema(""); // Resetear subtema al cambiar de tema
              }}
            >
              <option value="">-- Selecciona un tema --</option>
              {Object.keys(flashcardsPorTema).map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
              <option value="nuevo">+ Agregar nuevo tema</option>
            </select>

            {mostrarInputNuevoTema && (
              <input
                type="text"
                placeholder="Nuevo tema"
                value={nuevoTema}
                onChange={(e) => setNuevoTema(e.target.value)}
                className="w-full p-3 rounded bg-[#2c2c2c] text-white"
              />
            )}

            {/* Selector de Subtema */}
            {(tema || (mostrarInputNuevoTema && nuevoTema)) && (
              <>
                <label className="block font-semibold">Subtema</label>
                <select
                  className="w-full p-3 rounded bg-[#2c2c2c] text-white"
                  value={mostrarInputNuevoSubtema ? "nuevo" : subtema}
                  onChange={(e) => {
                    const value = e.target.value;
                    setMostrarInputNuevoSubtema(value === "nuevo");
                    setSubtema(value !== "nuevo" ? value : "");
                  }}
                  disabled={!tema && !nuevoTema}
                >
                  <option value="">-- Selecciona un subtema --</option>
                  {flashcardsPorTema[tema || nuevoTema] &&
                    Object.keys(flashcardsPorTema[tema || nuevoTema]).map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  <option value="nuevo" disabled={!tema && !nuevoTema}>
                    + Agregar nuevo subtema
                  </option>
                </select>

                {mostrarInputNuevoSubtema && (
                  <input
                    type="text"
                    placeholder="Nuevo subtema"
                    value={nuevoSubtema}
                    onChange={(e) => setNuevoSubtema(e.target.value)}
                    className="w-full p-3 rounded bg-[#2c2c2c] text-white"
                  />
                )}
              </>
            )}

            {/* Pregunta y Respuesta */}
            <input
              type="text"
              placeholder="Pregunta"
              value={pregunta}
              onChange={(e) => setPregunta(e.target.value)}
              className="w-full p-3 rounded bg-[#2c2c2c] text-white"
            />

            <textarea
              placeholder="Respuesta"
              value={respuesta}
              onChange={(e) => setRespuesta(e.target.value)}
              className="w-full p-3 rounded bg-[#2c2c2c] text-white"
              rows={4}
            />

            {/* Botones */}
            <button
              onClick={guardarFlashcard}
              className="w-full bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded text-white font-semibold"
            >
              Guardar Flashcard
            </button>

            {Object.keys(flashcardsPorTema).length > 0 && (
              <button
                onClick={borrarTodo}
                className="w-full bg-red-600 hover:bg-red-700 px-4 py-2 rounded text-white font-semibold"
              >
                🗑️ Borrar todas las flashcards
              </button>
            )}

            {mensaje && (
              <div className="text-center text-yellow-400 mt-2 animate-pulse">{mensaje}</div>
            )}
          </div>

          {Object.keys(flashcardsPorTema).length > 0 && (
            <div className="max-w-xl mx-auto mt-6 text-center">
              <button
                onClick={() => setVista("visualizar")}
                className="bg-green-600 hover:bg-green-700 px-6 py-2 rounded font-semibold"
              >
                📖 Ver Flashcards
              </button>
            </div>
          )}
        </>
      )}

      {vista === "visualizar" && (
        <div className="max-w-4xl mx-auto">
          {/* Selector de Temas */}
          <div className="flex flex-wrap gap-2 mb-6 justify-center">
            {Object.keys(flashcardsPorTema).map((t) => (
              <button
                key={t}
                onClick={() => cambiarTema(t)}
                className={`px-4 py-2 rounded font-semibold text-sm ${
                  temaActivo === t
                    ? "bg-blue-600 text-white"
                    : "bg-[#2c2c2c] text-gray-300 hover:bg-[#333]"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {temaActivo && flashcardsPorTema[temaActivo] && (
            <div className="bg-[#1e1e1e] p-4 rounded-lg border border-[#333]">
              {/* Pestañas de Subtemas */}
              <div className="flex flex-wrap gap-2 mb-4 border-b border-[#333] pb-2">
                {Object.keys(flashcardsPorTema[temaActivo]).map((sub) => (
                  <button
                    key={sub}
                    onClick={() => setSubtemaActivo(sub)}
                    className={`px-4 py-2 rounded-t font-semibold text-sm ${
                      subtemaActivo === sub
                        ? "bg-green-600 text-white"
                        : "bg-[#2c2c2c] text-gray-300 hover:bg-[#333]"
                    }`}
                  >
                    {sub}
                  </button>
                ))}
              </div>

              {/* Contenido del Subtema Activo */}
              {subtemaActivo && (
                <div>
                  <h3 className="text-lg font-semibold mb-4 text-green-400">
                    📑 {subtemaActivo}
                  </h3>
                  <div className="space-y-3">
                    {flashcardsPorTema[temaActivo][subtemaActivo].map((card, i) => (
                      <Flashcard key={i} pregunta={card.pregunta} respuesta={card.respuesta} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="mt-8 text-center">
            <button
              onClick={() => setVista("crear")}
              className="bg-gray-600 hover:bg-gray-700 px-6 py-2 rounded font-semibold"
            >
              🔙 Volver a Crear
            </button>
          </div>
        </div>
      )}
    </div>
  );
}