import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import { Maximize2, Minimize2, Map as MapIcon, Satellite, AlertCircle, ExternalLink } from 'lucide-react'
import { usePreferences } from '../context/PreferencesContext'
import { loadGoogleMapsApi } from '../utils/loadGoogleMaps'

// Esri World Imagery fallback satellite provider (used only if Google Maps fails to load)
const SATELLITE_TILE_LAYER = {
  url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
  attribution: 'Tiles &copy; Esri — Source: Esri, Maxar, Earthstar Geographics',
}

const GOOGLE_MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '').trim()

/**
 * Lightweight HTML OverlayView marker for Google Maps so flight price pills,
 * origin pin, and destination dots render identically in both Map and Satellite views.
 */
function createHtmlOverlay(googleMaps, position, htmlContent, onClick, zIndex = 10) {
  class PriceOverlay extends googleMaps.OverlayView {
    constructor() {
      super()
      this.div = null
    }
    onAdd() {
      const div = document.createElement('div')
      div.style.position = 'absolute'
      div.style.cursor = 'pointer'
      div.style.zIndex = String(zIndex)
      div.innerHTML = htmlContent
      if (onClick) {
        div.addEventListener('click', (e) => {
          e.stopPropagation()
          onClick()
        })
      }
      this.div = div
      this.getPanes().overlayMouseTarget.appendChild(div)
    }
    draw() {
      if (!this.div) return
      const projection = this.getProjection()
      if (!projection) return
      const point = projection.fromLatLngToDivPixel(position)
      if (!point) return
      this.div.style.left = `${point.x}px`
      this.div.style.top = `${point.y}px`
    }
    onRemove() {
      if (this.div?.parentNode) {
        this.div.parentNode.removeChild(this.div)
      }
      this.div = null
    }
  }
  return new PriceOverlay()
}

export function InteractiveFlightMap({
  origin,
  destinations = [],
  selectedCity = '',
  scope = 'INTERNATIONAL',
  activeRegion = 'All',
  regionView = null,
  onSelectDestination,
  onViewFlights,
}) {
  const wrapperRef = useRef(null)

  // Unified Google Maps instance refs (handles both ROADMAP and HYBRID Satellite!)
  const googleContainerRef = useRef(null)
  const googleMapRef = useRef(null)
  const googleOverlaysRef = useRef([])
  const googlePolylineRef = useRef(null)
  const googleInfoWindowRef = useRef(null)
  const [gmapsReady, setGmapsReady] = useState(false)
  const [gmapsError, setGmapsError] = useState('')
  const [currentZoom, setCurrentZoom] = useState(scope === 'DOMESTIC' ? 5 : 2)

  // Fallback Leaflet + Esri Satellite refs (mounted ONLY if Google Maps fails)
  const satContainerRef = useRef(null)
  const satMapRef = useRef(null)
  const satTileLayerRef = useRef(null)
  const satMarkersRef = useRef(null)
  const satRouteRef = useRef(null)

  const [layerMode, setLayerMode] = useState('map') // 'map' = ROADMAP | 'satellite' = HYBRID Satellite
  const [expanded, setExpanded] = useState(false)
  const { formatPrice } = usePreferences()

  const useFallbackSatellite = !gmapsReady && Boolean(gmapsError) && layerMode === 'satellite'

  // 1. Load & initialize official Google Maps API (English labels)
  useEffect(() => {
    if (!GOOGLE_MAPS_API_KEY) {
      setGmapsError('VITE_GOOGLE_MAPS_API_KEY is not configured in .env.')
      return
    }

    let cancelled = false
    loadGoogleMapsApi(GOOGLE_MAPS_API_KEY)
      .then((googleMaps) => {
        if (cancelled || !googleContainerRef.current) return

        if (!googleMapRef.current) {
          const initialCenter =
            scope === 'DOMESTIC' ? { lat: 21.5, lng: 78.9 } : { lat: 18, lng: 25 }
          const initialZoom = scope === 'DOMESTIC' ? 5 : 2

          googleMapRef.current = new googleMaps.Map(googleContainerRef.current, {
            center: initialCenter,
            zoom: initialZoom,
            minZoom: 1,
            maxZoom: 18,
            mapTypeId:
              layerMode === 'satellite'
                ? googleMaps.MapTypeId.HYBRID
                : googleMaps.MapTypeId.ROADMAP,
            disableDefaultUI: true,
            zoomControl: true,
            zoomControlOptions: {
              position: googleMaps.ControlPosition.RIGHT_BOTTOM,
            },
            gestureHandling: 'greedy',
            clickableIcons: false,
            backgroundColor: '#aadaff',
          })

          googleMapRef.current.addListener('zoom_changed', () => {
            const z = googleMapRef.current?.getZoom()
            if (typeof z === 'number') setCurrentZoom(z)
          })

          googleInfoWindowRef.current = new googleMaps.InfoWindow({
            pixelOffset: new googleMaps.Size(0, -14),
          })
        }
        setGmapsError('')
        setGmapsReady(true)
      })
      .catch((err) => {
        if (!cancelled) {
          setGmapsError(err.message || 'Unable to load Google Maps JavaScript API.')
        }
      })

    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scope])

  // 2. Switch Google Maps between ROADMAP and HYBRID (Satellite + English labels) instantaneously
  useEffect(() => {
    const map = googleMapRef.current
    const googleMaps = window.google?.maps
    if (!gmapsReady || !map || !googleMaps) return

    if (layerMode === 'satellite') {
      map.setMapTypeId(googleMaps.MapTypeId.HYBRID)
      map.setOptions({ backgroundColor: '#0b1b3f' })
    } else {
      map.setMapTypeId(googleMaps.MapTypeId.ROADMAP)
      map.setOptions({ backgroundColor: '#aadaff' })
    }
  }, [layerMode, gmapsReady])

  // 3. Fallback Leaflet + Esri Satellite (mounts freshly at full dimensions only when Google Maps fails)
  useEffect(() => {
    if (!useFallbackSatellite || !satContainerRef.current) return
    if (satMapRef.current) {
      satMapRef.current.remove()
      satMapRef.current = null
    }

    const initialCenter = scope === 'DOMESTIC' ? [21.5, 78.9] : [22, 55]
    const initialZoom = scope === 'DOMESTIC' ? 5 : 3

    const map = L.map(satContainerRef.current, {
      center: initialCenter,
      zoom: initialZoom,
      minZoom: 2,
      maxZoom: 12,
      zoomControl: false,
      worldCopyJump: true,
    })

    L.control.zoom({ position: 'bottomright' }).addTo(map)

    satTileLayerRef.current = L.tileLayer(SATELLITE_TILE_LAYER.url, {
      attribution: SATELLITE_TILE_LAYER.attribution,
      maxZoom: 18,
    }).addTo(map)

    satRouteRef.current = L.layerGroup().addTo(map)
    satMarkersRef.current = L.layerGroup().addTo(map)
    satMapRef.current = map

    const t1 = setTimeout(() => {
      map.invalidateSize({ animate: false })
      satTileLayerRef.current?.redraw()
    }, 100)

    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize({ animate: false })
    })
    resizeObserver.observe(satContainerRef.current)

    return () => {
      clearTimeout(t1)
      resizeObserver.disconnect()
      map.remove()
      satMapRef.current = null
      satTileLayerRef.current = null
    }
  }, [useFallbackSatellite, scope])

  // Resize/recenter active map cleanly on Full Screen toggle
  useEffect(() => {
    const triggerResize = () => {
      if (googleMapRef.current && window.google?.maps) {
        const center = googleMapRef.current.getCenter()
        window.google.maps.event.trigger(googleMapRef.current, 'resize')
        if (center) googleMapRef.current.setCenter(center)
      }
      if (satMapRef.current) {
        satMapRef.current.invalidateSize({ animate: false })
        satTileLayerRef.current?.redraw()
      }
    }
    const t1 = setTimeout(triggerResize, 60)
    const t2 = setTimeout(triggerResize, 240)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, [expanded, layerMode])

  // Pan/zoom map smoothly when Region filter pill changes
  useEffect(() => {
    if (!regionView || selectedCity) return
    if (googleMapRef.current) {
      googleMapRef.current.setCenter(regionView.center)
      googleMapRef.current.setZoom(regionView.zoom)
    }
    if (satMapRef.current) {
      satMapRef.current.setView([regionView.center.lat, regionView.center.lng], regionView.zoom, { animate: true })
    }
  }, [activeRegion, regionView, selectedCity])

  // Smart zoom-aware label visibility so 117+ Indian airports / 195 countries never overlap awkwardly
  const shouldShowPriceBubble = (dest, isSelected) => {
    if (isSelected) return true
    if (scope === 'DOMESTIC') {
      if (destinations.length <= 12) return true
      if (currentZoom <= 5) return Boolean(dest.globalAnchor)
      if (currentZoom === 6) return Boolean(dest.featured || dest.hub)
      return true
    }
    if (destinations.length <= 14) return true
    if (activeRegion !== 'All' && dest.featured) return true
    if (currentZoom <= 2) return Boolean(dest.globalAnchor)
    if (currentZoom <= 4) return Boolean(dest.showLabelDefault || dest.featured)
    return currentZoom >= 5
  }
  useEffect(() => {
    const isDom = scope === 'DOMESTIC'
    if (googleMapRef.current) {
      googleMapRef.current.setCenter(isDom ? { lat: 21.5, lng: 78.9 } : { lat: 18, lng: 60 })
      googleMapRef.current.setZoom(isDom ? 5 : 3)
    }
    if (satMapRef.current) {
      satMapRef.current.setView(isDom ? [21.5, 78.9] : [22, 62], isDom ? 5 : 3, { animate: true })
    }
  }, [scope])

  // Fullscreen API + Escape key sync
  useEffect(() => {
    const onFullscreenChange = () => {
      if (!document.fullscreenElement && expanded) {
        setExpanded(false)
      }
      setTimeout(() => {
        if (googleMapRef.current && window.google?.maps) {
          window.google.maps.event.trigger(googleMapRef.current, 'resize')
        }
        satMapRef.current?.invalidateSize({ animate: false })
      }, 120)
    }
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && expanded) setExpanded(false)
    }
    document.addEventListener('fullscreenchange', onFullscreenChange)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('fullscreenchange', onFullscreenChange)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [expanded])

  const handleToggleFullscreen = async () => {
    const el = wrapperRef.current
    if (!expanded) {
      setExpanded(true)
      try {
        if (el?.requestFullscreen) await el.requestFullscreen()
      } catch {
        // CSS full-viewport fallback stays active
      }
    } else {
      try {
        if (document.fullscreenElement && document.exitFullscreen) {
          await document.exitFullscreen()
        }
      } catch {
        // ignore exit error
      }
      setExpanded(false)
    }
  }

  // Shared HTML popup content for both Google Maps InfoWindow and Leaflet Popup
  const buildDestPopupElement = (dest, priceText) => {
    const popupEl = document.createElement('div')
    popupEl.style.minWidth = '210px'
    popupEl.style.fontFamily = 'Inter, sans-serif'
    popupEl.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
        <span style="font-size:10px;font-weight:800;text-transform:uppercase;color:${dest.scope === 'INTERNATIONAL' ? '#4f46e5' : '#059669'}">
          ${dest.scope === 'INTERNATIONAL' ? 'International' : 'Domestic'} · ${dest.code}
        </span>
        <span style="font-size:10px;font-weight:600;color:#64748b">${dest.flightCount} flights</span>
      </div>
      <div style="font-size:15px;font-weight:800;color:#0f172a;margin-top:3px">${dest.city}, ${dest.country}</div>
      <div style="font-size:11px;color:#64748b;margin-top:1px">${dest.airport}</div>
      ${dest.distanceLabel ? `<div style="margin-top:5px;font-size:11px;font-weight:700;color:#0369a1">${dest.originCity} → ${dest.city} • ${dest.distanceLabel}</div>` : ''}
      <div style="margin-top:8px;padding-top:8px;border-top:1px solid #e2e8f0;display:flex;align-items:baseline;justify-content:space-between">
        <span style="font-size:11px;color:#475569">Starting fare</span>
        <span style="font-size:16px;font-weight:800;color:#1d4ed8">${priceText}</span>
      </div>
      <div style="font-size:10.5px;color:#475569;margin-top:4px">
        <strong>Airlines:</strong> ${dest.airlines.slice(0, 4).join(', ')}
      </div>
      <button type="button" data-view-flights="${dest.city}" style="margin-top:10px;width:100%;border:none;border-radius:10px;background:#2563eb;color:#fff;font-size:12px;font-weight:700;padding:8px 12px;cursor:pointer">
        View Flights to ${dest.city}
      </button>
    `
    const btn = popupEl.querySelector('[data-view-flights]')
    if (btn) {
      btn.addEventListener('click', () => onViewFlights?.(dest))
    }
    return popupEl
  }

  // 4. Render markers, price labels & dashed geodesic route on Google Maps (both ROADMAP & HYBRID Satellite)
  useEffect(() => {
    const map = googleMapRef.current
    const googleMaps = window.google?.maps
    if (!gmapsReady || !map || !googleMaps) return

    googleOverlaysRef.current.forEach((ov) => ov.setMap(null))
    googleOverlaysRef.current = []
    if (googlePolylineRef.current) {
      googlePolylineRef.current.setMap(null)
      googlePolylineRef.current = null
    }
    const infoWindow = googleInfoWindowRef.current
    if (infoWindow) infoWindow.close()

    if (origin) {
      const originPos = new googleMaps.LatLng(origin.lat, origin.lng)
      const originOverlay = createHtmlOverlay(
        googleMaps,
        originPos,
        `<div class="te-price-label"><span class="te-pin-dot is-origin"></span></div>`,
        () => {
          infoWindow?.setContent(
            `<div style="min-width:170px;font-family:Inter,sans-serif">
              <div style="font-size:10px;font-weight:700;text-transform:uppercase;color:#16a34a">Origin Airport</div>
              <div style="font-size:14px;font-weight:800;color:#0f172a;margin-top:2px">${origin.city} (${origin.code})</div>
              <div style="font-size:11px;color:#64748b;margin-top:2px">${origin.airport}</div>
            </div>`
          )
          infoWindow?.setPosition(originPos)
          infoWindow?.open(map)
        },
        400
      )
      originOverlay.setMap(map)
      googleOverlaysRef.current.push(originOverlay)
    }

    let selectedDest = null
    destinations.forEach((dest) => {
      const isSelected = Boolean(selectedCity && dest.city.toLowerCase() === selectedCity.toLowerCase())
      if (isSelected) selectedDest = dest

      const showBubble = shouldShowPriceBubble(dest, isSelected)
      const priceText = formatPrice(dest.startingPrice, { showApprox: true })
      const pos = new googleMaps.LatLng(dest.lat, dest.lng)

      const html = showBubble
        ? `<div class="te-price-label">
             <div class="te-price-bubble ${isSelected ? 'is-selected' : ''}">
               <div style="font-weight:800;line-height:1.15">${dest.city}</div>
               <div style="font-size:10.5px;opacity:${isSelected ? '0.95' : '0.8'}">${priceText}${isSelected && dest.distanceLabel ? ` · ${dest.distanceLabel}` : ''}</div>
             </div>
             <span class="te-pin-dot ${isSelected ? 'is-selected' : ''}"></span>
           </div>`
        : `<div class="te-price-label"><span class="te-pin-dot"></span></div>`

      const openPopup = () => {
        infoWindow?.setContent(buildDestPopupElement(dest, priceText))
        infoWindow?.setPosition(pos)
        infoWindow?.open(map)
      }

      const overlay = createHtmlOverlay(
        googleMaps,
        pos,
        html,
        () => {
          onSelectDestination?.(dest)
          openPopup()
        },
        isSelected ? 600 : showBubble ? 200 : 10
      )
      overlay.setMap(map)
      googleOverlaysRef.current.push(overlay)

      if (isSelected) {
        setTimeout(() => openPopup(), 120)
      }
    })

    if (origin && selectedDest) {
      googlePolylineRef.current = new googleMaps.Polyline({
        path: [
          { lat: origin.lat, lng: origin.lng },
          { lat: selectedDest.lat, lng: selectedDest.lng },
        ],
        geodesic: true,
        strokeColor: layerMode === 'satellite' ? '#38bdf8' : '#0284c7',
        strokeOpacity: 0,
        icons: [
          {
            icon: { path: 'M 0,-1 0,1', strokeOpacity: 1, scale: 3.2 },
            offset: '0',
            repeat: '14px',
          },
        ],
        map,
      })

      const bounds = new googleMaps.LatLngBounds()
      bounds.extend({ lat: origin.lat, lng: origin.lng })
      bounds.extend({ lat: selectedDest.lat, lng: selectedDest.lng })
      map.fitBounds(bounds, 90)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gmapsReady, origin, destinations, selectedCity, formatPrice, layerMode, currentZoom, activeRegion])

  // 5. Render markers & route on fallback Leaflet Esri Satellite (only when Google Maps fails)
  useEffect(() => {
    const map = satMapRef.current
    const markersLayer = satMarkersRef.current
    const routeLayer = satRouteRef.current
    if (!useFallbackSatellite || !map || !markersLayer || !routeLayer) return

    markersLayer.clearLayers()
    routeLayer.clearLayers()

    if (origin) {
      const originIcon = L.divIcon({
        className: 'te-map-pin-icon',
        html: `<div class="te-price-label"><span class="te-pin-dot is-origin"></span></div>`,
        iconSize: [20, 20],
        iconAnchor: [10, 10],
      })
      L.marker([origin.lat, origin.lng], { icon: originIcon })
        .bindPopup(
          `<div style="min-width:170px;font-family:Inter,sans-serif">
            <div style="font-size:10px;font-weight:700;text-transform:uppercase;color:#16a34a">Origin Airport</div>
            <div style="font-size:14px;font-weight:800;color:#0f172a;margin-top:2px">${origin.city} (${origin.code})</div>
            <div style="font-size:11px;color:#64748b;margin-top:2px">${origin.airport}</div>
          </div>`
        )
        .addTo(markersLayer)
    }

    let selectedDest = null
    destinations.forEach((dest) => {
      const isSelected = Boolean(selectedCity && dest.city.toLowerCase() === selectedCity.toLowerCase())
      if (isSelected) selectedDest = dest

      const showBubble = shouldShowPriceBubble(dest, isSelected)
      const priceText = formatPrice(dest.startingPrice, { showApprox: true })

      const iconHtml = showBubble
        ? `<div class="te-price-label">
             <div class="te-price-bubble ${isSelected ? 'is-selected' : ''}">
               <div style="font-weight:800;line-height:1.15">${dest.city}</div>
               <div style="font-size:10.5px;opacity:${isSelected ? '0.95' : '0.8'}">${priceText}</div>
             </div>
             <span class="te-pin-dot ${isSelected ? 'is-selected' : ''}"></span>
           </div>`
        : `<div class="te-price-label"><span class="te-pin-dot"></span></div>`

      const marker = L.marker([dest.lat, dest.lng], {
        icon: L.divIcon({
          className: 'te-map-pin-icon',
          html: iconHtml,
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        }),
        zIndexOffset: isSelected ? 600 : showBubble ? 200 : 10,
      })

      marker.bindPopup(buildDestPopupElement(dest, priceText))
      marker.on('click', () => onSelectDestination?.(dest))
      marker.addTo(markersLayer)
    })

    if (origin && selectedDest) {
      const midLat = (origin.lat + selectedDest.lat) / 2 + Math.abs(origin.lng - selectedDest.lng) * 0.12
      const midLng = (origin.lng + selectedDest.lng) / 2
      L.polyline(
        [
          [origin.lat, origin.lng],
          [midLat, midLng],
          [selectedDest.lat, selectedDest.lng],
        ],
        {
          color: '#38bdf8',
          weight: 3,
          dashArray: '8 6',
          opacity: 0.95,
        }
      ).addTo(routeLayer)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [useFallbackSatellite, origin, destinations, selectedCity, formatPrice])

  return (
    <div
      ref={wrapperRef}
      className={`relative overflow-hidden ${
        layerMode === 'map' ? 'bg-[#aadaff]' : 'bg-[#0b1b3f]'
      } ${
        expanded ? 'fixed inset-0 z-[1000] h-screen w-screen' : 'h-full w-full min-h-[360px]'
      }`}
    >
      {/* Map / Satellite Toggle Pill */}
      <div className="absolute left-3 top-3 z-[450] inline-flex overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg">
        <button
          type="button"
          onClick={() => setLayerMode('map')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
            layerMode === 'map'
              ? 'bg-slate-900 text-white'
              : 'bg-white text-slate-700 hover:bg-slate-100'
          }`}
        >
          <MapIcon className="h-3.5 w-3.5" />
          Map
        </button>
        <button
          type="button"
          onClick={() => setLayerMode('satellite')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold border-l border-slate-200 transition-colors cursor-pointer ${
            layerMode === 'satellite'
              ? 'bg-slate-900 text-white'
              : 'bg-white text-slate-700 hover:bg-slate-100'
          }`}
        >
          <Satellite className="h-3.5 w-3.5" />
          Satellite
        </button>
      </div>

      {/* Full Screen / Exit Full Screen Button */}
      <button
        type="button"
        onClick={handleToggleFullscreen}
        aria-label={expanded ? 'Exit Full Screen' : 'Full Screen'}
        className="absolute right-3 top-3 z-[450] inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-bold text-slate-800 shadow-lg hover:bg-slate-100 transition-colors cursor-pointer"
      >
        {expanded ? (
          <>
            <Minimize2 className="h-4 w-4" />
            <span>Exit Full Screen</span>
          </>
        ) : (
          <>
            <Maximize2 className="h-4 w-4" />
            <span className="hidden sm:inline">Full Screen</span>
          </>
        )}
      </button>

      {/* Legend Badge */}
      <div className="absolute bottom-3 left-3 z-[450] flex flex-wrap items-center gap-3 rounded-lg border border-white/20 bg-slate-950/75 px-3 py-1.5 text-[10.5px] font-semibold text-white backdrop-blur-md">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 border border-white" />
          Origin ({origin?.code || 'DEL'})
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-blue-500 border border-white" />
          Destination
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-orange-500 border border-white" />
          Selected
        </span>
        <span className="text-amber-300">
          {gmapsReady
            ? layerMode === 'map'
              ? 'Google Maps · Roadmap (English)'
              : 'Google Maps · Satellite Hybrid'
            : 'Satellite · Esri Imagery'}
        </span>
      </div>

      {/* Unified Google Maps Canvas (ROADMAP <-> HYBRID Satellite) */}
      <div
        ref={googleContainerRef}
        className={`absolute inset-0 h-full w-full ${useFallbackSatellite ? 'hidden' : 'block'}`}
      />

      {/* Setup notice only when Map mode is active and Google Maps API key missing/failed */}
      {layerMode === 'map' && gmapsError && (
        <div className="absolute inset-0 z-[420] flex items-center justify-center bg-sky-50/95 p-6">
          <div className="max-w-md rounded-2xl border border-blue-200 bg-white p-6 text-center shadow-xl">
            <AlertCircle className="mx-auto h-9 w-9 text-amber-500" />
            <h3 className="mt-3 font-display text-lg font-extrabold text-slate-900">
              Google Maps setup required
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{gmapsError}</p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => setLayerMode('satellite')}
                className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 cursor-pointer"
              >
                Switch to Satellite View
              </button>
              <a
                href="https://mapsplatform.google.com/maps-demo-key/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-blue-700 hover:bg-blue-50"
              >
                Get Free Demo Key <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Fallback Leaflet + Esri Satellite (mounted ONLY if Google Maps fails) */}
      {useFallbackSatellite && (
        <div
          ref={satContainerRef}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', zIndex: 2 }}
        />
      )}
    </div>
  )
}
