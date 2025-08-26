import React, { useEffect, useMemo, useState, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import axios from 'axios';
import io from 'socket.io-client';
import MapLegend from './MapLegend';

// Fix for default markers in React-Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Resource type icons with specific symbols
const getResourceIcon = (type) => {
  const iconColors = {
    food: '#FF6B6B',
    water: '#4ECDC4',
    shelter: '#45B7D1',
    medicine: '#96CEB4',
    equipment: '#FFEAA7',
    other: '#DDA0DD'
  };

  const iconSymbols = {
    food: '🍽️',
    water: '💧',
    shelter: '🏠',
    medicine: '💊',
    equipment: '🔧',
    other: '📦'
  };

  return L.divIcon({
    className: 'custom-resource-icon',
    html: `
      <div style="
        background-color: ${iconColors[type] || iconColors.other}; 
        width: 32px; 
        height: 32px; 
        border-radius: 50%; 
        border: 3px solid white; 
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 16px;
        color: white;
        text-shadow: 1px 1px 2px rgba(0,0,0,0.5);
      ">
        ${iconSymbols[type] || iconSymbols.other}
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  });
};

// Request urgency icons with colors
const getRequestIcon = (urgency) => {
  const urgencyColors = {
    critical: '#DC2626', // Red
    high: '#EA580C',     // Orange
    medium: '#D97706',   // Yellow
    low: '#059669'       // Green
  };

  const urgencySymbols = {
    critical: '🚨',
    high: '⚠️',
    medium: '📋',
    low: '📝'
  };

  return L.divIcon({
    className: 'custom-request-icon',
    html: `
      <div style="
        background-color: ${urgencyColors[urgency] || urgencyColors.medium}; 
        width: 28px; 
        height: 28px; 
        border-radius: 50%; 
        border: 3px solid white; 
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 14px;
        color: white;
        text-shadow: 1px 1px 2px rgba(0,0,0,0.5);
      ">
        ${urgencySymbols[urgency] || urgencySymbols.medium}
      </div>
    `,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });
};

// User location icon
const getUserLocationIcon = () => {
  return L.divIcon({
    className: 'custom-user-icon',
    html: `
      <div style="
        background-color: #3B82F6; 
        width: 24px; 
        height: 24px; 
        border-radius: 50%; 
        border: 3px solid white; 
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 12px;
        color: white;
        text-shadow: 1px 1px 2px rgba(0,0,0,0.5);
      ">
        👤
      </div>
    `,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
};

const isValidCoordPair = (coords) => {
  if (!Array.isArray(coords) || coords.length !== 2) return false;
  const [lng, lat] = coords;
  const lon = Number(lng);
  const la = Number(lat);
  return Number.isFinite(lon) && Number.isFinite(la) && la >= -90 && la <= 90 && lon >= -180 && lon <= 180;
};

const sanitizePoints = (items, getCoords) => {
  const points = [];
  items.forEach((item) => {
    const coords = getCoords(item);
    if (isValidCoordPair(coords)) {
      const [lng, lat] = coords;
      points.push({ item, lat, lng });
    }
  });
  return points;
};

// Component to handle map updates
const MapUpdater = ({ requestPoints, resourcePoints }) => {
  const map = useMap();

  useEffect(() => {
    // Ensure proper sizing when the map mounts
    setTimeout(() => map.invalidateSize(), 0);
  }, [map]);

  useEffect(() => {
    const bounds = L.latLngBounds([]);
    requestPoints.forEach(p => bounds.extend([p.lat, p.lng]));
    resourcePoints.forEach(p => bounds.extend([p.lat, p.lng]));
    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [20, 20] });
    }
  }, [requestPoints, resourcePoints, map]);

  return null;
};

const Badge = ({ children, className = '' }) => (
  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${className}`}>{children}</span>
);

const MapView = ({ requests = [], resources = [], height = '500px' }) => {
  // Pune, India default center
  const PUNE_CENTER = [18.5204, 73.8567];
  const [userLocation, setUserLocation] = useState(PUNE_CENTER);
  const [socket, setSocket] = useState(null);
  const [realTimeRequests, setRealTimeRequests] = useState(requests);
  const [realTimeResources, setRealTimeResources] = useState(resources);

  // Initialize Socket.IO connection
  useEffect(() => {
    const newSocket = io(process.env.REACT_APP_API_URL || 'http://localhost:5000');
    setSocket(newSocket);

    return () => newSocket.close();
  }, []);

  // Handle real-time updates
  useEffect(() => {
    if (!socket) return;

    socket.on('requestCreated', (newRequest) => {
      setRealTimeRequests(prev => [newRequest, ...prev]);
    });

    socket.on('requestUpdated', (updatedRequest) => {
      setRealTimeRequests(prev => 
        prev.map(req => req._id === updatedRequest._id ? updatedRequest : req)
      );
    });

    socket.on('requestDeleted', ({ id }) => {
      setRealTimeRequests(prev => prev.filter(req => req._id !== id));
    });

    socket.on('resourceCreated', (newResource) => {
      setRealTimeResources(prev => [newResource, ...prev]);
    });

    socket.on('resourceUpdated', (updatedResource) => {
      setRealTimeResources(prev => 
        prev.map(res => res._id === updatedResource._id ? updatedResource : res)
      );
    });

    socket.on('resourceDeleted', ({ id }) => {
      setRealTimeResources(prev => prev.filter(res => res._id !== id));
    });

    return () => {
      socket.off('requestCreated');
      socket.off('requestUpdated');
      socket.off('requestDeleted');
      socket.off('resourceCreated');
      socket.off('resourceUpdated');
      socket.off('resourceDeleted');
    };
  }, [socket]);

  // Update local state when props change
  useEffect(() => {
    setRealTimeRequests(requests);
  }, [requests]);

  useEffect(() => {
    setRealTimeResources(resources);
  }, [resources]);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = Number(position.coords.latitude);
          const lng = Number(position.coords.longitude);
          if (Number.isFinite(lat) && Number.isFinite(lng)) {
            setUserLocation([lat, lng]);
          }
        },
        () => {
          // Keep default Pune if geolocation fails
          setUserLocation(PUNE_CENTER);
        }
      );
    }
  }, []);

  const requestPoints = useMemo(() => sanitizePoints(realTimeRequests, (r) => r?.location?.coordinates), [realTimeRequests]);
  const resourcePoints = useMemo(() => sanitizePoints(realTimeResources, (r) => r?.location?.coordinates), [realTimeResources]);

  return (
    <div className="relative z-0 w-full rounded-xl overflow-hidden shadow-lg ring-1 ring-gray-100" style={{ height }}>
      <MapContainer
        center={userLocation}
        zoom={12}
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        
        <MapUpdater requestPoints={requestPoints} resourcePoints={resourcePoints} />

        {/* User Location Marker */}
        <Marker position={userLocation} icon={getUserLocationIcon()}>
          <Popup>
            <div>
              <h3 className="font-semibold text-blue-600">Your Location</h3>
              <p className="text-sm text-gray-600">Map centered here</p>
            </div>
          </Popup>
        </Marker>

        {/* Request Markers */}
        {requestPoints.map(({ item, lat, lng }) => (
          <Marker key={`request-${item._id}`} position={[lat, lng]} icon={getRequestIcon(item.urgency)}>
            <Popup>
              <div className="min-w-[250px]">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-red-600 capitalize">{item.type} Request</h3>
                  <Badge className={
                    item.status === 'pending' ? 'bg-gray-100 text-gray-800' :
                    item.status === 'in-progress' ? 'bg-blue-100 text-blue-800' :
                    'bg-green-100 text-green-800'
                  }>{item.status}</Badge>
                </div>
                <div className="mb-2">
                  <Badge className={
                    item.urgency === 'critical' ? 'bg-red-100 text-red-800' :
                    item.urgency === 'high' ? 'bg-orange-100 text-orange-800' :
                    item.urgency === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-green-100 text-green-800'
                  }>{item.urgency} urgency</Badge>
                </div>
                <p className="text-sm text-gray-700 mb-2">{item.description}</p>
                {item.location?.address && (
                  <p className="text-xs text-gray-500 mb-1">📍 {item.location.address}</p>
                )}
                {item.contactInfo?.phone && (
                  <p className="text-xs text-gray-500 mb-1">☎️ {item.contactInfo.phone}</p>
                )}
                {item.contactInfo?.email && (
                  <p className="text-xs text-gray-500 mb-1">✉️ {item.contactInfo.email}</p>
                )}
                {item.user?.name && (
                  <p className="text-xs text-gray-500">👤 By: {item.user.name}</p>
                )}
                {item.fulfilledBy && (
                  <p className="text-xs text-green-600 mt-1">
                    ✅ Fulfilled by: {item.fulfilledBy.organization || item.fulfilledBy.name}
                  </p>
                )}
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Resource Markers */}
        {resourcePoints.map(({ item, lat, lng }) => (
          <Marker key={`resource-${item._id}`} position={[lat, lng]} icon={getResourceIcon(item.type)}>
            <Popup>
              <div className="min-w-[250px]">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-green-600">{item.name}</h3>
                  <Badge className={
                    item.status === 'available' ? 'bg-green-100 text-green-800' :
                    item.status === 'in-use' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }>{item.status}</Badge>
                </div>
                <div className="mb-2">
                  <Badge className="bg-emerald-100 text-emerald-800 capitalize">{item.type}</Badge>
                  {item.quantity != null && item.unit && (
                    <span className="ml-2 text-xs text-gray-700">Qty: {item.quantity} {item.unit}</span>
                  )}
                </div>
                <p className="text-sm text-gray-700 mb-2">{item.description}</p>
                {item.location?.address && (
                  <p className="text-xs text-gray-500 mb-1">📍 {item.location.address}</p>
                )}
                {item.contactInfo?.phone && (
                  <p className="text-xs text-gray-500 mb-1">☎️ {item.contactInfo.phone}</p>
                )}
                {item.contactInfo?.email && (
                  <p className="text-xs text-gray-500 mb-1">✉️ {item.contactInfo.email}</p>
                )}
                {item.user && (
                  <p className="text-xs text-gray-500">🏢 Provided by: {item.user.organization || item.user.name}</p>
                )}
                {item.expiryDate && (
                  <p className="text-xs text-orange-600 mt-1">
                    ⏰ Expires: {new Date(item.expiryDate).toLocaleDateString()}
                  </p>
                )}
                {item.notes && (
                  <p className="text-xs text-gray-500 mt-1">📝 {item.notes}</p>
                )}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
      
      {/* Map Legend */}
      <MapLegend />
    </div>
  );
};

export default MapView; 