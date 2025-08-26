import React, { useState, useEffect } from 'react';
import io from 'socket.io-client';

const RealTimeNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    const newSocket = io(process.env.REACT_APP_API_URL || 'http://localhost:5000');
    setSocket(newSocket);

    return () => newSocket.close();
  }, []);

  useEffect(() => {
    if (!socket) return;

    const handleNewRequest = (newRequest) => {
      setNotifications(prev => [
        {
          id: Date.now(),
          type: 'request',
          title: 'New Help Request',
          message: `${newRequest.type} request from ${newRequest.user?.name}`,
          urgency: newRequest.urgency,
          timestamp: new Date()
        },
        ...prev.slice(0, 4) // Keep only last 5 notifications
      ]);
    };

    const handleNewResource = (newResource) => {
      setNotifications(prev => [
        {
          id: Date.now(),
          type: 'resource',
          title: 'New Resource Available',
          message: `${newResource.name} (${newResource.type}) from ${newResource.user?.organization || newResource.user?.name}`,
          timestamp: new Date()
        },
        ...prev.slice(0, 4) // Keep only last 5 notifications
      ]);
    };

    socket.on('requestCreated', handleNewRequest);
    socket.on('resourceCreated', handleNewResource);

    return () => {
      socket.off('requestCreated', handleNewRequest);
      socket.off('resourceCreated', handleNewResource);
    };
  }, [socket]);

  const removeNotification = (id) => {
    setNotifications(prev => prev.filter(notif => notif.id !== id));
  };

  const getUrgencyColor = (urgency) => {
    switch (urgency) {
      case 'critical': return 'bg-red-500';
      case 'high': return 'bg-orange-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-green-500';
      default: return 'bg-blue-500';
    }
  };

  const getTypeIcon = (type) => {
    return type === 'request' ? '🚨' : '📦';
  };

  if (notifications.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2 max-w-sm">
      {notifications.map((notification) => (
        <div
          key={notification.id}
          className={`bg-white rounded-lg shadow-lg border-l-4 ${
            notification.type === 'request' 
              ? 'border-red-500' 
              : 'border-green-500'
          } p-4 transform transition-all duration-300 hover:scale-105`}
        >
          <div className="flex items-start justify-between">
            <div className="flex items-start space-x-3">
              <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-white text-sm ${
                notification.urgency ? getUrgencyColor(notification.urgency) : 'bg-blue-500'
              }`}>
                {getTypeIcon(notification.type)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900">
                  {notification.title}
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  {notification.message}
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  {notification.timestamp.toLocaleTimeString()}
                </p>
              </div>
            </div>
            <button
              onClick={() => removeNotification(notification.id)}
              className="flex-shrink-0 ml-2 text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default RealTimeNotifications;
