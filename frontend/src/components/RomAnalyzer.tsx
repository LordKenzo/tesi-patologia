import { useState, useRef, useEffect, useCallback } from 'react'

interface Marker {
  x: number
  y: number
  area: number
}

interface DetectionResult {
  markers: Marker[]
  count: number
  image_size: { width: number; height: number }
}

interface RomResult {
  angle: number
  markers_used: Marker[]
}

type MarkerColor = 'green' | 'yellow' | 'pink'

const CV_SERVICE_URL = 'http://localhost:8000'

export default function RomAnalyzer() {
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imageUrl, setImageUrl] = useState<string | null>(null)
  const [markers, setMarkers] = useState<Marker[]>([])
  const [angle, setAngle] = useState<number | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [markerColor, setMarkerColor] = useState<MarkerColor>('green')

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const imageRef = useRef<HTMLImageElement | null>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setImageFile(file)
      setImageUrl(URL.createObjectURL(file))
      setMarkers([])
      setAngle(null)
      setError(null)
    }
  }

  const detectMarkers = async () => {
    if (!imageFile) return

    setLoading(true)
    setError(null)

    try {
      const formData = new FormData()
      formData.append('file', imageFile)

      const response = await fetch(
        `${CV_SERVICE_URL}/detect-markers?color=${markerColor}`,
        {
          method: 'POST',
          body: formData,
        }
      )

      if (!response.ok) {
        throw new Error('Errore nel rilevamento dei marker')
      }

      const data: DetectionResult = await response.json()
      setMarkers(data.markers)

      // Se abbiamo almeno 3 marker, calcoliamo l'angolo
      if (data.markers.length >= 3) {
        const romResponse = await fetch(`${CV_SERVICE_URL}/calculate-rom`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data.markers.slice(0, 3)),
        })

        if (romResponse.ok) {
          const romData: RomResult = await romResponse.json()
          setAngle(romData.angle)
        }
      } else {
        setAngle(null)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Errore sconosciuto')
    } finally {
      setLoading(false)
    }
  }

  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    const img = imageRef.current

    if (!canvas || !ctx || !img || !imageUrl) return

    // Imposta le dimensioni del canvas
    canvas.width = img.naturalWidth
    canvas.height = img.naturalHeight

    // Disegna l'immagine
    ctx.drawImage(img, 0, 0)

    if (markers.length === 0) return

    // Colori per i marker
    const colors = ['#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF']

    // Disegna i marker
    markers.forEach((marker, index) => {
      ctx.beginPath()
      ctx.arc(marker.x, marker.y, 15, 0, 2 * Math.PI)
      ctx.fillStyle = colors[index % colors.length]
      ctx.fill()
      ctx.strokeStyle = '#FFFFFF'
      ctx.lineWidth = 3
      ctx.stroke()

      // Numero del marker
      ctx.fillStyle = '#FFFFFF'
      ctx.font = 'bold 16px Arial'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText((index + 1).toString(), marker.x, marker.y)
    })

    // Disegna i vettori se abbiamo almeno 3 marker
    if (markers.length >= 3) {
      ctx.beginPath()
      ctx.moveTo(markers[0].x, markers[0].y)
      ctx.lineTo(markers[1].x, markers[1].y)
      ctx.lineTo(markers[2].x, markers[2].y)
      ctx.strokeStyle = '#FFFF00'
      ctx.lineWidth = 4
      ctx.stroke()

      // Disegna l'angolo
      if (angle !== null) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)'
        ctx.fillRect(markers[1].x + 20, markers[1].y - 40, 120, 40)
        ctx.fillStyle = '#FFFFFF'
        ctx.font = 'bold 24px Arial'
        ctx.textAlign = 'left'
        ctx.textBaseline = 'middle'
        ctx.fillText(`${angle.toFixed(1)}°`, markers[1].x + 30, markers[1].y - 20)
      }
    }
  }, [markers, angle, imageUrl])

  useEffect(() => {
    if (imageUrl) {
      const img = new Image()
      img.onload = () => {
        imageRef.current = img
        drawCanvas()
      }
      img.src = imageUrl
    }
  }, [imageUrl, drawCanvas])

  useEffect(() => {
    drawCanvas()
  }, [markers, drawCanvas])

  return (
    <div className="rom-analyzer">
      <h1>ROM Analyzer - PoC</h1>
      <p className="subtitle">Proof of Concept per il calcolo del Range of Motion</p>

      <div className="controls">
        <div className="control-group">
          <label htmlFor="file-input">Carica foto:</label>
          <input
            id="file-input"
            type="file"
            accept="image/*"
            onChange={handleFileChange}
          />
        </div>

        <div className="control-group">
          <label htmlFor="color-select">Colore marker:</label>
          <select
            id="color-select"
            value={markerColor}
            onChange={e => setMarkerColor(e.target.value as MarkerColor)}
          >
            <option value="green">Verde</option>
            <option value="yellow">Giallo</option>
            <option value="pink">Fucsia</option>
          </select>
        </div>

        <button
          onClick={detectMarkers}
          disabled={!imageFile || loading}
          className="detect-button"
        >
          {loading ? 'Analisi in corso...' : 'Rileva Marker'}
        </button>
      </div>

      {error && <div className="error">{error}</div>}

      <div className="results">
        {markers.length > 0 && (
          <div className="stats">
            <p>
              <strong>Marker rilevati:</strong> {markers.length}
            </p>
            {angle !== null && (
              <p className="angle-result">
                <strong>Angolo ROM:</strong> {angle.toFixed(1)}°
              </p>
            )}
            {markers.length < 3 && (
              <p className="warning">
                Servono almeno 3 marker per calcolare l'angolo
              </p>
            )}
          </div>
        )}
      </div>

      <div className="canvas-container">
        {imageUrl ? (
          <canvas ref={canvasRef} />
        ) : (
          <div className="placeholder">
            Carica un'immagine con marker colorati per iniziare l'analisi
          </div>
        )}
      </div>

      <div className="instructions">
        <h3>Istruzioni</h3>
        <ol>
          <li>Posiziona 3 marker colorati sull'articolazione da misurare</li>
          <li>Il marker 1 e 3 vanno sui segmenti ossei, il marker 2 sull'articolazione</li>
          <li>Scatta una foto con i marker ben visibili</li>
          <li>Carica la foto e seleziona il colore dei marker</li>
          <li>Clicca "Rileva Marker" per calcolare l'angolo ROM</li>
        </ol>
      </div>
    </div>
  )
}
