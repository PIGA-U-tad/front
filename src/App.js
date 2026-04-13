import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, LayersControl, WMSTileLayer, useMap, useMapEvents, Popup } from 'react-leaflet';
import { GeoSearchControl, OpenStreetMapProvider } from 'leaflet-geosearch';
import 'leaflet/dist/leaflet.css';
import 'leaflet-geosearch/dist/geosearch.css';
import './App.css';

import L from 'leaflet';
import iconUrl from 'leaflet/dist/images/marker-icon.png';
import iconRetinaUrl from 'leaflet/dist/images/marker-icon-2x.png';
import shadowUrl from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: iconRetinaUrl,
    iconUrl: iconUrl,
    shadowUrl: shadowUrl,
});

function Buscador() {
    const map = useMap();

    useEffect(() => {
        const provider = new OpenStreetMapProvider({
            params: { countrycodes: 'es' }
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
            searchLabel: 'Buscar calle, barrio, pueblo...'
        });

        map.addControl(searchControl);
        return () => map.removeControl(searchControl);
    }, [map]);

    return null;
}

function ClickInfo() {
    const [infoClic, setInfoClic] = useState(null);

    useMapEvents({
        click(e) {
            const { lat, lng } = e.latlng;
            setInfoClic({ lat, lng, cargando: true });

            fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`)
                .then(res => res.json())
                .then(data => {
                    setInfoClic({
                        lat,
                        lng,
                        calle: data.display_name || "Dirección no encontrada",
                        cargando: false
                    });
                })
                .catch(() => {
                    setInfoClic({
                        lat,
                        lng,
                        error: "Error al obtener la dirección",
                        cargando: false
                    });
                });
        }
    });

    if (!infoClic) return null;

    return (
        <Popup position={[infoClic.lat, infoClic.lng]} onClose={() => setInfoClic(null)}>
            <div style={{ minWidth: '200px' }}>
                <h4 style={{ margin: '0 0 10px 0', borderBottom: '1px solid #ccc' }}>Información</h4>
                <p style={{ margin: '5px 0' }}><b>Lat:</b> {infoClic.lat.toFixed(5)}</p>
                <p style={{ margin: '5px 0' }}><b>Lon:</b> {infoClic.lng.toFixed(5)}</p>

                {infoClic.cargando && <p style={{ margin: '5px 0', color: '#666' }}>Buscando calle...</p>}

                {infoClic.calle && (
                    <p style={{ margin: '5px 0' }}><b>Dirección:</b> {infoClic.calle}</p>
                )}

                {infoClic.error && (
                    <p style={{ margin: '5px 0', color: 'red' }}>{infoClic.error}</p>
                )}
            </div>
        </Popup>
    );
}

function App() {
    const centroMadrid = [40.4168, -3.7038];
    const rutaVrt = "mosaico.vrt";
    const titilerUrl = `http://localhost:8000/cog/tiles/WebMercatorQuad/{z}/{x}/{y}?url=${rutaVrt}`;

    return (
        <div style={{ height: '100vh', width: '100vw' }}>
            <MapContainer
                center={centroMadrid}
                zoom={11}
                style={{ height: '100%', width: '100%' }}
            >
                <Buscador />

                <ClickInfo />

                <LayersControl position="topright">
                    <LayersControl.BaseLayer checked name="OpenStreetMap">
                        <TileLayer
                            attribution='&copy; OpenStreetMap'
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
                        <TileLayer
                            url={titilerUrl}
                            maxZoom={22}
                            attribution='Mosaico HD'
                        />
                    </LayersControl.Overlay>
                </LayersControl>
            </MapContainer>
        </div>
    );
}

export default App;
