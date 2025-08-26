import React, { useState } from 'react';

const MapLegend = () => {
  const [isExpanded, setIsExpanded] = useState(false);

  const requestUrgencies = [
    { level: 'critical', color: '#DC2626', symbol: '🚨', label: 'Critical' },
    { level: 'high', color: '#EA580C', symbol: '⚠️', label: 'High' },
    { level: 'medium', color: '#D97706', symbol: '📋', label: 'Medium' },
    { level: 'low', color: '#059669', symbol: '📝', label: 'Low' }
  ];

  const resourceTypes = [
    { type: 'food', color: '#FF6B6B', symbol: '🍽️', label: 'Food' },
    { type: 'water', color: '#4ECDC4', symbol: '💧', label: 'Water' },
    { type: 'shelter', color: '#45B7D1', symbol: '🏠', label: 'Shelter' },
    { type: 'medicine', color: '#96CEB4', symbol: '💊', label: 'Medicine' },
    { type: 'equipment', color: '#FFEAA7', symbol: '🔧', label: 'Equipment' },
    { type: 'other', color: '#DDA0DD', symbol: '📦', label: 'Other' }
  ];

  return (
    <div className="absolute top-4 left-4 z-40 bg-white rounded-lg shadow-lg border border-gray-200">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-4 py-2 text-left text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-t-lg flex items-center justify-between"
      >
        <span>Map Legend</span>
        <span className="text-gray-400">{isExpanded ? '−' : '+'}</span>
      </button>
      
      {isExpanded && (
        <div className="p-4 border-t border-gray-200">
          {/* User Location */}
          <div className="mb-4">
            <h4 className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">
              Your Location
            </h4>
            <div className="flex items-center space-x-2">
              <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center text-white text-xs">
                👤
              </div>
              <span className="text-sm text-gray-700">Your current location</span>
            </div>
          </div>

          {/* Request Urgencies */}
          <div className="mb-4">
            <h4 className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">
              Help Requests (by urgency)
            </h4>
            <div className="space-y-1">
              {requestUrgencies.map((urgency) => (
                <div key={urgency.level} className="flex items-center space-x-2">
                  <div 
                    className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs"
                    style={{ backgroundColor: urgency.color }}
                  >
                    {urgency.symbol}
                  </div>
                  <span className="text-sm text-gray-700">{urgency.label} urgency</span>
                </div>
              ))}
            </div>
          </div>

          {/* Resource Types */}
          <div>
            <h4 className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">
              Available Resources (by type)
            </h4>
            <div className="space-y-1">
              {resourceTypes.map((resource) => (
                <div key={resource.type} className="flex items-center space-x-2">
                  <div 
                    className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs"
                    style={{ backgroundColor: resource.color }}
                  >
                    {resource.symbol}
                  </div>
                  <span className="text-sm text-gray-700">{resource.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Status Indicators */}
          <div className="mt-4 pt-4 border-t border-gray-200">
            <h4 className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">
              Status Indicators
            </h4>
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full bg-green-500"></div>
                <span className="text-xs text-gray-600">Available/Fulfilled</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                <span className="text-xs text-gray-600">In Progress/In Use</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full bg-gray-500"></div>
                <span className="text-xs text-gray-600">Pending</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MapLegend;
