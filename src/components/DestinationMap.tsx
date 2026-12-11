import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import 'mapbox-gl/dist/mapbox-gl.css'

type Region = 'pantanal' | 'bodoquena'
type Position = [number, number]

const STYLE = 'mapbox://styles/iagoisi09/cmj4imuam00az01s2h11g3vyd'
const LATAM_BOUNDS: [Position, Position] = [[-118, -56], [-34, 33]]
const REGIONAL_BOUNDS: [Position, Position] = [[-58.1687203, -22.1817031], [-55.0638512, -17.1663486]]
const REGION_IDS = ['pantanal', 'bodoquena'] as const
const REGION_COLORS: Record<Region, string> = { pantanal: '#285641', bodoquena: '#ac613c' }
const regions: Record<Region, { bounds: [Position, Position] }> = {
  pantanal: {
    bounds: [[-58.1687203, -20.9488495], [-55.0638512, -17.1663486]],
  },
  bodoquena: {
    bounds: [[-58.0083836, -22.1817031], [-55.4861152, -20.1792417]],
  },
}

function highlightRegion(map: import('mapbox-gl').Map, active: Region) {
  for (const id of REGION_IDS) {
    if (!map.getLayer(`${id}-border`)) return
    const selected = id === active
    map.setPaintProperty(`${id}-fill`, 'fill-opacity', selected ? .18 : .07)
    map.setPaintProperty(`${id}-halo`, 'line-opacity', selected ? .9 : 0)
    map.setPaintProperty(`${id}-border`, 'line-width', selected ? 3.4 : 2)
    map.setPaintProperty(`${id}-border`, 'line-opacity', selected ? 1 : .75)
    map.setPaintProperty(`${id}-marker`, 'circle-opacity', selected ? 1 : .7)
  }
}

export function DestinationMap({ region, title, onSelectRegion }: { region: Region; title: string; onSelectRegion: (region: Region) => void }) {
  const { t } = useTranslation()
  const frame = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLDivElement>(null)
  const mapRef = useRef<import('mapbox-gl').Map | null>(null)
  const regionRef = useRef(region)
  const selectRef = useRef(onSelectRegion)
  regionRef.current = region
  selectRef.current = onSelectRegion
  const [nearby, setNearby] = useState(false)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const [overview, setOverview] = useState(true)
  const focus = (showOverview: boolean) => {
    const map = mapRef.current
    if (!map) return
    map.fitBounds(showOverview ? LATAM_BOUNDS : REGIONAL_BOUNDS, {
      padding: showOverview ? 24 : 40,
      duration: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1700,
    })
    setOverview(showOverview)
  }

  useEffect(() => {
    const element = frame.current
    if (!element) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setNearby(true); observer.disconnect() }
    }, { rootMargin: '450px' })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (mapRef.current) highlightRegion(mapRef.current, region)
  }, [region])

  useEffect(() => {
    if (!nearby || !canvas.current) return
    let disposed = false
    let map: import('mapbox-gl').Map | undefined
    let resizeObserver: ResizeObserver | undefined
    let focusObserver: IntersectionObserver | undefined
    let focusTimer: ReturnType<typeof setTimeout> | undefined
    const start = async () => {
      try {
        const response = await fetch('/api/mapbox', { cache: 'no-store' })
        if (!response.ok) throw new Error('Mapbox token unavailable')
        const { token } = await response.json() as { token?: string }
        if (!token?.startsWith('pk.')) throw new Error('Invalid Mapbox token')
        const mapboxgl = (await import('mapbox-gl')).default
        if (disposed || !canvas.current) return
        if (!mapboxgl.supported()) { setFailed(true); return }
        map = new mapboxgl.Map({
          container: canvas.current,
          accessToken: token,
          style: STYLE,
          localFontFamily: 'Nunito Sans, sans-serif',
          bounds: LATAM_BOUNDS,
          fitBoundsOptions: { padding: 24 },
          attributionControl: true,
          cooperativeGestures: true,
          scrollZoom: false,
          dragRotate: false,
          pitchWithRotate: false,
          minZoom: 1,
          maxZoom: 14,
        })
        const instance = map
        mapRef.current = instance
        instance.touchZoomRotate.disableRotation()
        instance.addControl(new mapboxgl.NavigationControl({ showCompass: false }), 'top-right')
        instance.once('style.load', () => {
          if (disposed) return
          instance.setTerrain(null)
          const firstLabel = instance.getStyle().layers?.find(layer => layer.type === 'symbol')?.id
          for (const id of REGION_IDS) {
            const bounds = regions[id].bounds
            instance.addSource(id, { type: 'geojson', data: `/geo/${id}.geojson` })
            instance.addLayer({ id: `${id}-fill`, type: 'fill', source: id, paint: { 'fill-color': REGION_COLORS[id], 'fill-opacity': .07 } }, firstLabel)
            instance.addLayer({ id: `${id}-halo`, type: 'line', source: id, paint: { 'line-color': '#f4f0e7', 'line-width': 6, 'line-opacity': 0 } }, firstLabel)
            instance.addLayer({ id: `${id}-border`, type: 'line', source: id, paint: { 'line-color': REGION_COLORS[id], 'line-width': 2, 'line-opacity': .75, 'line-dasharray': [2.2, 1.6] } }, firstLabel)
            instance.addSource(`${id}-location`, { type: 'geojson', data: { type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: [(bounds[0][0] + bounds[1][0]) / 2, (bounds[0][1] + bounds[1][1]) / 2] } } })
            instance.addLayer({ id: `${id}-marker`, type: 'circle', source: `${id}-location`, paint: { 'circle-color': REGION_COLORS[id], 'circle-stroke-color': '#f4f0e7', 'circle-stroke-width': 2, 'circle-radius': ['interpolate', ['linear'], ['zoom'], 2, 8, 5, 0] } }, firstLabel)
            for (const layer of [`${id}-fill`, `${id}-marker`]) {
              instance.on('click', layer, () => { if (id !== regionRef.current) selectRef.current(id) })
              instance.on('mouseenter', layer, () => { instance.getCanvas().style.cursor = id === regionRef.current ? '' : 'pointer' })
              instance.on('mouseleave', layer, () => { instance.getCanvas().style.cursor = '' })
            }
          }
          highlightRegion(instance, regionRef.current)
        })
        instance.once('idle', () => {
          if (disposed) return
          setReady(true)
          if (!frame.current) return
          focusObserver = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return
            focusObserver?.disconnect()
            focusTimer = setTimeout(() => {
              if (!disposed) {
                instance.fitBounds(REGIONAL_BOUNDS, { padding: 40, duration: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1700 })
                setOverview(false)
              }
            }, 900)
          }, { threshold: .5 })
          focusObserver.observe(frame.current)
        })
        resizeObserver = new ResizeObserver(() => instance.resize())
        resizeObserver.observe(canvas.current)
      } catch {
        if (!disposed) setFailed(true)
      }
    }
    void start()
    return () => { disposed = true; resizeObserver?.disconnect(); focusObserver?.disconnect(); clearTimeout(focusTimer); mapRef.current = null; map?.remove() }
  }, [nearby])

  return <div className="destination-map-wrap" ref={frame} role="group" aria-label={t('destinations.mapAria', { region: title })}>
    <div className="destination-map-key" role="group" aria-label={t('destinations.mapRegions')}><span className="destination-map-key-title">{t('destinations.mapRegions')}</span>{REGION_IDS.map(id => <button type="button" className={region === id ? 'is-active' : ''} aria-pressed={region === id} onClick={() => { if (id !== region) onSelectRegion(id) }} key={id}><span className={`destination-map-swatch is-${id}`} aria-hidden="true" /><span>{t(`destinations.${id}`)}<small>{t(region === id ? 'destinations.mapActive' : 'destinations.mapSelect')}</small></span></button>)}</div>
    <div className={`destination-map${ready ? ' is-ready' : ''}`}>
    <img className="destination-map-poster" src={`/media/${region}-map.jpg`} alt="" loading="lazy" />
    <div className="destination-map-canvas" ref={canvas} />
    {ready && <div className="destination-map-controls"><button type="button" className={overview ? 'is-active' : ''} aria-pressed={overview} onClick={() => focus(true)}>{t('destinations.mapOverview')}</button><button type="button" className={!overview ? 'is-active' : ''} aria-pressed={!overview} onClick={() => focus(false)}>{t('destinations.mapCloseup')}</button></div>}
    {!ready && <span className="destination-map-status" role="status">{t(failed ? 'destinations.mapUnavailable' : 'destinations.mapLoading')}</span>}
    </div>
  </div>
}
