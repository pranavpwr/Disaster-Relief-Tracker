import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';

// Fix for default markers in React-Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const PUNE_CENTER = [18.5204, 73.8567];

const ClickHandler = ({ onClick }) => {
  useMapEvents({
    click(e) {
      onClick([e.latlng.lat, e.latlng.lng]);
    }
  });
  return null;
};

const LocationPicker = ({ initialCoordinates, onCancel, onSelect }) => {
  // Store selection as [lat, lng]
  const [selection, setSelection] = useState(null);
  const [center, setCenter] = useState(PUNE_CENTER);

  useEffect(() => {
    if (Array.isArray(initialCoordinates) && initialCoordinates.length === 2) {
      // initialCoordinates arrive as [lng, lat] per GeoJSON
      const [lng, lat] = initialCoordinates;
      if (Number.isFinite(lat) && Number.isFinite(lng)) {
        setCenter([lat, lng]);
        setSelection([lat, lng]);
      }
    } else if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = Number(pos.coords.latitude);
          const lng = Number(pos.coords.longitude);
          if (Number.isFinite(lat) && Number.isFinite(lng)) {
            setCenter([lat, lng]);
            setSelection([lat, lng]);
          }
        },
        () => {
          setCenter(PUNE_CENTER);
        }
      );
    }
  }, [initialCoordinates]);

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude);
        const lng = Number(pos.coords.longitude);
        if (Number.isFinite(lat) && Number.isFinite(lng)) {
          setCenter([lat, lng]);
          setSelection([lat, lng]);
        }
      },
      () => {}
    );
  };

  const handleSave = () => {
    if (!selection) return;
    const [lat, lng] = selection;
    // Return as GeoJSON order [lng, lat]
    onSelect([lng, lat]);
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-[10000]">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-indigo-50">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Locate on Map</h3>
            <button onClick={onCancel} className="text-gray-400 hover:text-gray-600" aria-label="Close">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <div className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-600">Click on the map to set the exact location.</p>
            <button
              type="button"
              onClick={handleUseMyLocation}
              className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded hover:bg-blue-200"
            >
              Use My Location
            </button>
          </div>

          <div className="relative rounded-lg overflow-hidden ring-1 ring-gray-100" style={{ height: '380px' }}>
            <MapContainer center={center} zoom={13} style={{ height: '100%', width: '100%' }}>
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              />
              <ClickHandler onClick={setSelection} />
              {selection && <Marker position={selection} />}
            </MapContainer>
          </div>

          <div className="flex items-center justify-between">
            <div className="text-xs text-gray-500">
              {selection ? (
                <span>Selected: {selection[0].toFixed(5)}, {selection[1].toFixed(5)}</span>
              ) : (
                <span>No location selected</span>
              )}
            </div>
            <div className="flex space-x-2">
              <button
                type="button"
                onClick={onCancel}
                className="px-4 py-2 border border-gray-200 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={!selection}
                className="px-4 py-2 rounded-md text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
              >
                Save Location
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LocationPicker;


