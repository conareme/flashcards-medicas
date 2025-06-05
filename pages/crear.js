import { useState, useEffect } from 'react'

export default function CrearFlashcard() {
  const [pregunta, setPregunta] = useState('')
  const [respuesta, setRespuesta] = useState('')
  const [tema, setTema] = useState('')
  const [flashcards, setFlashcards] = useState([])
  const [editIndex, setEditIndex] = useState(null)
  const [mostrarRespuestas, setMostrarRespuestas] = useState([])

  useEffect(() => {
    const guardadas = localStorage.getItem('flashcards')
    if (guardadas) {
      setFlashcards(JSON.parse(guardadas))
    }
  }, [])

  useEffect(() => {
    localStorage.setItem('flashcards', JSON.stringify(flashcards))
  }, [flashcards])

  const temasUnicos = [...new Set(flashcards.map((card) => card.tema || 'Sin tema'))]

  const limpiarFormulario = () => {
    setPregunta('')
    setRespuesta('')
    setTema('')
    setEditIndex(null)
  }

  const guardarFlashcard = () => {
    const preguntaTrim = pregunta.trim()
    const respuestaTrim = respuesta.trim()
    const temaTrim = tema.trim() || 'Sin tema'

    if (!preguntaTrim || !respuestaTrim) {
      alert('❗ Escribe pregunta y respuesta')
      return
    }

    const yaExiste = flashcards.some(
      (card, idx) =>
        card.pregunta.toLowerCase() === preguntaTrim.toLowerCase() &&
        idx !== editIndex
    )
    if (yaExiste) {
      alert('⚠️ Ya existe una flashcard con esa pregunta.')
      return
    }

    const nueva = { pregunta: preguntaTrim, respuesta: respuestaTrim, tema: temaTrim }

    if (editIndex !== null) {
      const nuevas = [...flashcards]
      nuevas[editIndex] = nueva
      setFlashcards(nuevas)
    } else {
      setFlashcards([...flashcards, nueva])
    }

    limpiarFormulario()
    alert('✅ Flashcard guardada')
  }

  const eliminarFlashcard = (index) => {
    const nuevas = flashcards.filter((_, i) => i !== index)
    setFlashcards(nuevas)
    setMostrarRespuestas((prev) => prev.filter((i) => i !== index))
  }

  const editarFlashcard = (index) => {
    const card = flashcards[index]
    setPregunta(card.pregunta)
    setRespuesta(card.respuesta)
    setTema(card.tema)
    setEditIndex(index)
  }

  const toggleRespuesta = (index) => {
    if (mostrarRespuestas.includes(index)) {
      setMostrarRespuestas(mostrarRespuestas.filter((i) => i !== index))
    } else {
      setMostrarRespuestas([...mostrarRespuestas, index])
    }
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white p-6">
      <h1 className="text-3xl font-bold mb-6">Crear Flashcard Médica</h1>

      <input
        type="text"
        placeholder="Pregunta"
        value={pregunta}
        onChange={(e) => setPregunta(e.target.value)}
        className="w-full p-3 mb-4 rounded bg-gray-800 text-white border border-gray-700"
      />

      <textarea
        placeholder="Respuesta"
        value={respuesta}
        onChange={(e) => setRespuesta(e.target.value)}
        className="w-full p-3 mb-4 rounded bg-gray-800 text-white border border-gray-700"
      />

      <input
        type="text"
        placeholder="Tema (Ej: Cardiología, Farmacología...)"
        value={tema}
        onChange={(e) => setTema(e.target.value)}
        className="w-full p-3 mb-4 rounded bg-gray-800 text-white border border-gray-700"
      />

      <button
        onClick={guardarFlashcard}
        className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded text-white"
      >
        {editIndex !== null ? 'Actualizar Flashcard' : 'Guardar Flashcard'}
      </button>

      <div className="mt-10">
        <h2 className="text-2xl font-semibold mb-4">Flashcards por tema</h2>

        {temasUnicos.length === 0 ? (
          <p className="text-gray-400">No hay flashcards guardadas.</p>
        ) : (
          temasUnicos.map((temaGrupo) => (
            <div key={temaGrupo} className="mb-8">
              <h3 className="text-xl font-bold text-blue-400 mb-2">
                {temaGrupo}
              </h3>
              {flashcards
                .map((card, index) => ({ ...card, index }))
                .filter((card) => (card.tema || 'Sin tema') === temaGrupo)
                .map((card) => (
                  <div
                    key={card.index}
                    className="bg-gray-800 p-4 mb-3 rounded border border-gray-700"
                  >
                    <div
                      className="cursor-pointer"
                      onClick={() => toggleRespuesta(card.index)}
                    >
                      <p className="font-bold text-lg">{card.pregunta}</p>
                      {mostrarRespuestas.includes(card.index) && (
                        <p className="text-gray-300 mt-2">{card.respuesta}</p>
                      )}
                    </div>
                    <div className="mt-3 flex gap-2">
                      <button
                        onClick={() => editarFlashcard(card.index)}
                        className="bg-yellow-600 hover:bg-yellow-700 px-3 py-1 rounded text-white text-sm"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => eliminarFlashcard(card.index)}
                        className="bg-red-600 hover:bg-red-700 px-3 py-1 rounded text-white text-sm"
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          ))
        )}
      </div>
    </div>
  )
}
