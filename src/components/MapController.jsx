import { useEffect } from 'react';
import { useMap } from 'react-leaflet';

function MapController({ targetPos, zoomLevel }) {
  const map = useMap();

  useEffect(() => {
    if (targetPos) {
      map.flyTo(targetPos, zoomLevel, {
        duration: 1.5
      });
    }
  }, [targetPos, zoomLevel, map]);

  return null;
}

export default MapController;