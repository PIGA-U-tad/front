import React, { useEffect, useRef, useState } from 'react';
import {
    LayersControl,
    MapContainer,
    Popup,
    TileLayer,
    WMSTileLayer,
    useMap,
    useMapEvents,
} from 'react-leaflet';
import { GeoSearchControl, OpenStreetMapProvider } from 'leaflet-geosearch';
import 'leaflet/dist/leaflet.css';
import 'leaflet-geosearch/dist/geosearch.css';

import L from 'leaflet';
import iconUrl from 'leaflet/dist/images/marker-icon.png';
import iconRetinaUrl from 'leaflet/dist/images/marker-icon-2x.png';
import shadowUrl from 'leaflet/dist/images/marker-shadow.png';

if (L?.Icon?.Default?.prototype && '_getIconUrl' in L.Icon.Default.prototype) {
    delete L.Icon.Default.prototype._getIconUrl;
}

if (L?.Icon?.Default?.mergeOptions) {
    L.Icon.Default.mergeOptions({
        iconRetinaUrl: iconRetinaUrl,
        iconUrl: iconUrl,
        shadowUrl: shadowUrl,
    });
}

function Buscador() {
    const map = useMap();
    const controlRef = useRef(null);

    useEffect(() => {
        if (controlRef.current) return;

        const provider = new OpenStreetMapProvider({
            params: { countrycodes: 'es' },
        });

        const searchControl = new GeoSearchControl({
            provider: provider,
            style: 'bar',
            showMarker: true,
            showCircle: false,
            autoClose: true,
            retainZoomLevel: false,
            animateZoom: true,
            keepResult: true,
            searchLabel: 'Buscar calle, barrio, pueblo...',
        });

        controlRef.current = searchControl;

        map.addControl(searchControl);

        return () => {
            if (controlRef.current) {
                map.removeControl(controlRef.current);
                controlRef.current = null;
            }
        };
    }, [map]);

    return null;
}

function ClickInfo({ infoClic, setInfoClic }) {
    useMapEvents({
        click(e) {
            const { lat, lng } = e.latlng;
            setInfoClic({ lat, lng, cargando: true });

            fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`)
                .then((res) => res.json())
                .then((data) => {
                    setInfoClic({
                        lat,
                        lng,
                        calle: data.display_name || 'Dirección no encontrada',
                        cargando: false,
                    });
                })
                .catch(() => {
                    setInfoClic({
                        lat,
                        lng,
                        error: 'Error al obtener la dirección',
                        cargando: false,
                    });
                });
        },
    });

    if (!infoClic) return null;

    return (
        <Popup position={[infoClic.lat, infoClic.lng]} onClose={() => setInfoClic(null)}>
            <div className="min-w-[220px] text-sm">
                <div className="mb-2 border-b border-black/10 pb-2 text-base font-semibold">Información</div>
                <div className="space-y-1">
                    <div>
                        <span className="font-semibold">Lat:</span> {infoClic.lat.toFixed(5)}
                    </div>
                    <div>
                        <span className="font-semibold">Lon:</span> {infoClic.lng.toFixed(5)}
                    </div>

                    {infoClic.cargando && <div className="text-black/60">Buscando calle...</div>}

                    {infoClic.calle && (
                        <div>
                            <span className="font-semibold">Dirección:</span> {infoClic.calle}
                        </div>
                    )}

                    {infoClic.error && <div className="text-red-700">{infoClic.error}</div>}
                </div>
            </div>
        </Popup>
    );
}

function App() {
    const centroMadrid = [40.4168, -3.7038];
    const [infoClic, setInfoClic] = useState(null);

    const titilerBaseUrl = import.meta.env.VITE_TITILER_BASE_URL ?? 'http://localhost:8000';
    const rutaVrt = import.meta.env.VITE_VRT_URL ?? 'mosaico.vrt';
    const titilerUrl = `${titilerBaseUrl}/cog/tiles/WebMercatorQuad/{z}/{x}/{y}?url=${encodeURIComponent(rutaVrt)}`;

    return (
        <div className="h-screen w-screen">
            <div className="relative h-full w-full">
                <div className="pointer-events-none absolute left-4 top-4 z-[1000] w-[380px] max-w-[calc(100vw-2rem)]">
                    <div className="pointer-events-auto rounded-3xl border border-black/10 bg-white/85 p-4 shadow-lg shadow-black/5 ring-1 ring-black/5 backdrop-blur">
                        <div>
                            <div className="text-xl font-semibold tracking-tight">Madrid — visor de capas</div>
                            <div className="mt-1 text-sm leading-relaxed text-black/70">
                                Busca una dirección, alterna capas, y haz clic para ver la calle.
                            </div>
                        </div>

                        <div className="mt-4 grid gap-2 text-sm">
                            <div className="rounded-2xl border border-black/10 bg-white/70 px-3 py-2.5">
                                <div className="text-xs font-semibold uppercase tracking-wide text-black/50">Ortofoto</div>
                                <div className="mt-1 break-all font-mono text-[12px] leading-relaxed text-black/75">
                                    {titilerBaseUrl}
                                </div>
                            </div>

                            <div className="rounded-2xl border border-black/10 bg-white/70 px-3 py-2.5">
                                <div className="text-xs font-semibold uppercase tracking-wide text-black/50">Último clic</div>
                                {!infoClic ? (
                                    <div className="mt-1 text-black/70">Sin datos aún</div>
                                ) : (
                                    <div className="mt-1 space-y-1">
                                        <div className="font-mono text-[12px] leading-relaxed text-black/75">
                                            {infoClic.lat.toFixed(5)}, {infoClic.lng.toFixed(5)}
                                        </div>
                                        {infoClic.cargando && <div className="text-black/60">Buscando calle…</div>}
                                        {infoClic.calle && <div className="text-black/80">{infoClic.calle}</div>}
                                        {infoClic.error && <div className="text-red-700">{infoClic.error}</div>}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                <MapContainer center={centroMadrid} zoom={11} className="h-full w-full">
                    <Buscador />
                    <ClickInfo infoClic={infoClic} setInfoClic={setInfoClic} />

                    <LayersControl position="topright">
                        <LayersControl.BaseLayer checked name="OpenStreetMap">
                            <TileLayer
                                attribution="&copy; OpenStreetMap"
                                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                            />
                        </LayersControl.BaseLayer>

                        <LayersControl.BaseLayer name="Catastro Español">
                            <WMSTileLayer
                                url="https://ovc.catastro.meh.es/Cartografia/WMS/ServidorWMS.aspx"
                                layers="Catastro"
                                format="image/png"
                                transparent={true}
                                attribution="Dirección General del Catastro"
                            />
                        </LayersControl.BaseLayer>

                        <LayersControl.Overlay checked name="Mi Ortofoto (350GB)">
                            <TileLayer url={titilerUrl} maxZoom={22} attribution="Mosaico HD" />
                        </LayersControl.Overlay>
                    </LayersControl>
                </MapContainer>
            </div>
        </div>
    );
}

export default App;
