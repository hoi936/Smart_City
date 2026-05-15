import React, { useEffect, useState } from 'react';

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup
} from 'react-leaflet';

import { useNavigate } from 'react-router-dom';

import 'leaflet/dist/leaflet.css';
import './App.css';

import PendingModal from './components/PendingModal';
import MapController from './components/MapController';
import ZoomTracker from './components/ZoomTracker';

import { LOCATION_DATA } from './data/locationData';

import { getCustomIcon } from './utils/mapIcons';

function App() {

  const [assets, setAssets] = useState([]);

  const [mapTarget, setMapTarget] = useState([
    16.0748,
    108.1497
  ]);

  const [mapZoom, setMapZoom] = useState(14);

  const [currentZoomLevel, setCurrentZoomLevel] =
    useState(14);

  const [showPending, setShowPending] = useState(false);

  const [pendingIncidents, setPendingIncidents] =
    useState([]);

  const navigate = useNavigate();

  const token = localStorage.getItem('token');

  useEffect(() => {
    if (!token) {
      navigate('/login');
    }
  }, [token]);

  const loadPendingIncidents = async () => {
    setShowPending(true);

    const res = await fetch(
      'http://localhost:5000/api/incidents/pending'
    );

    setPendingIncidents(await res.json());
  };

  return (
    <div className="dashboard-layout">

      <div className="map-panel">

        <button onClick={loadPendingIncidents}>
          🔔 Duyệt
        </button>

        <MapContainer
          center={[16.0748, 108.1497]}
          zoom={14}
          style={{
            height: '100vh',
            width: '100%'
          }}
        >

          <MapController
            targetPos={mapTarget}
            zoomLevel={mapZoom}
          />

          <ZoomTracker
            onZoomChange={setCurrentZoomLevel}
          />

          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {assets.map((asset) => (
            <Marker
              key={asset.id}
              position={[asset.lat, asset.lng]}
              icon={getCustomIcon(
                asset.category_name,
                asset.status,
                false,
                currentZoomLevel
              )}
            >

              <Popup>
                <div>
                  <h4>{asset.name}</h4>

                  <p>
                    Loại:
                    {asset.category_name}
                  </p>
                </div>
              </Popup>

            </Marker>
          ))}

        </MapContainer>

      </div>

      {showPending && (
        <PendingModal
          incidents={pendingIncidents}
          onClose={() => setShowPending(false)}
          onApprove={(id) =>
            console.log('Approve:', id)
          }
        />
      )}

    </div>
  );
}

export default App;