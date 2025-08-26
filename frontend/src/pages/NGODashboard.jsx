import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import MapView from '../components/MapView';
import ResourceForm from '../components/ResourceForm';

const NGODashboard = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [resources, setResources] = useState([]);
  const [myResources, setMyResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showResourceForm, setShowResourceForm] = useState(false);
  const [activeTab, setActiveTab] = useState('map');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [requestsRes, resourcesRes, myResourcesRes] = await Promise.all([
        axios.get('/api/requests'),
        axios.get('/api/resources'),
        axios.get('/api/resources/user/me')
      ]);

      setRequests(requestsRes.data);
      setResources(resourcesRes.data);
      setMyResources(myResourcesRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleResourceCreated = (newResource) => {
    setMyResources(prev => [newResource, ...prev]);
    setResources(prev => [newResource, ...prev]);
  };

  const handleUpdateRequestStatus = async (requestId, status, notes = '') => {
    try {
      const response = await axios.put(`/api/requests/${requestId}/status`, {
        status,
        notes
      });
      
      // Update the request in both lists
      setRequests(prev => 
        prev.map(req => req._id === requestId ? response.data : req)
      );
    } catch (error) {
      console.error('Error updating request status:', error);
    }
  };

  const handleDeleteResource = async (resourceId) => {
    try {
      await axios.delete(`/api/resources/${resourceId}`);
      setMyResources(prev => prev.filter(res => res._id !== resourceId));
      setResources(prev => prev.filter(res => res._id !== resourceId));
    } catch (error) {
      console.error('Error deleting resource:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">NGO Dashboard</h1>
            <p className="text-gray-600">Welcome back, {user?.organization || user?.name}</p>
          </div>
          <button
            onClick={() => setShowResourceForm(true)}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md font-medium"
          >
            Add Resource
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8 px-6">
            <button
              onClick={() => setActiveTab('map')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'map'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Map View
            </button>
            <button
              onClick={() => setActiveTab('requests')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'requests'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Help Requests ({requests.filter(r => r.status !== 'fulfilled').length})
            </button>
            <button
              onClick={() => setActiveTab('resources')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'resources'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              My Resources ({myResources.length})
            </button>
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'map' && (
            <div className="h-96">
              <MapView requests={requests} resources={resources} height="100%" />
            </div>
          )}

          {activeTab === 'requests' && (
            <div className="space-y-4">
              {requests.filter(r => r.status !== 'fulfilled').length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-500">No pending requests at the moment.</p>
                </div>
              ) : (
                requests
                  .filter(request => request.status !== 'fulfilled')
                  .sort((a, b) => {
                    const urgencyOrder = { critical: 4, high: 3, medium: 2, low: 1 };
                    return urgencyOrder[b.urgency] - urgencyOrder[a.urgency];
                  })
                  .map((request) => (
                    <div key={request._id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <h3 className="font-semibold text-lg">{request.type}</h3>
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              request.urgency === 'critical' ? 'bg-red-100 text-red-800' :
                              request.urgency === 'high' ? 'bg-orange-100 text-orange-800' :
                              request.urgency === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-green-100 text-green-800'
                            }`}>
                              {request.urgency}
                            </span>
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              request.status === 'pending' ? 'bg-gray-100 text-gray-800' :
                              'bg-blue-100 text-blue-800'
                            }`}>
                              {request.status}
                            </span>
                          </div>
                          <p className="text-gray-600 mb-2">{request.description}</p>
                          <p className="text-sm text-gray-500">
                            Location: {request.location?.address || 'Not specified'}
                          </p>
                          <p className="text-sm text-gray-500">
                            Requested by: {request.user?.name}
                          </p>
                          {request.contactInfo?.phone && (
                            <p className="text-sm text-gray-500">
                              Contact: {request.contactInfo.phone}
                            </p>
                          )}
                        </div>
                        <div className="flex flex-col space-y-2 ml-4">
                          {request.status === 'pending' && (
                            <button
                              onClick={() => handleUpdateRequestStatus(request._id, 'in-progress')}
                              className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-sm"
                            >
                              Start Helping
                            </button>
                          )}
                          {request.status === 'in-progress' && (
                            <button
                              onClick={() => handleUpdateRequestStatus(request._id, 'fulfilled')}
                              className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded text-sm"
                            >
                              Mark Fulfilled
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
              )}
            </div>
          )}

          {activeTab === 'resources' && (
            <div className="space-y-4">
              {myResources.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-500">No resources added yet.</p>
                  <button
                    onClick={() => setShowResourceForm(true)}
                    className="mt-2 text-green-600 hover:text-green-700"
                  >
                    Add your first resource
                  </button>
                </div>
              ) : (
                myResources.map((resource) => (
                  <div key={resource._id} className="border rounded-lg p-4">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <h3 className="font-semibold text-lg">{resource.name}</h3>
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            {resource.type}
                          </span>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            resource.status === 'available' ? 'bg-green-100 text-green-800' :
                            resource.status === 'in-use' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {resource.status}
                          </span>
                        </div>
                        <p className="text-gray-600 mb-2">{resource.description}</p>
                        <p className="text-sm text-gray-500">
                          Quantity: {resource.quantity} {resource.unit}
                        </p>
                        <p className="text-sm text-gray-500">
                          Location: {resource.location?.address || 'Not specified'}
                        </p>
                        {resource.expiryDate && (
                          <p className="text-sm text-gray-500">
                            Expires: {new Date(resource.expiryDate).toLocaleDateString()}
                          </p>
                        )}
                        {resource.notes && (
                          <p className="text-sm text-gray-500">
                            Notes: {resource.notes}
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => handleDeleteResource(resource._id)}
                        className="text-red-600 hover:text-red-700 ml-4"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* Resource Form Modal */}
      {showResourceForm && (
        <ResourceForm
          onResourceCreated={handleResourceCreated}
          onClose={() => setShowResourceForm(false)}
        />
      )}
    </div>
  );
};

export default NGODashboard; 