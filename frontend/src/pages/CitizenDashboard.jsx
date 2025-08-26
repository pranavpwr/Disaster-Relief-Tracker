import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import MapView from '../components/MapView';
import RequestForm from '../components/RequestForm';

const CitizenDashboard = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [resources, setResources] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [activeTab, setActiveTab] = useState('map');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [requestsRes, resourcesRes, myRequestsRes] = await Promise.all([
        axios.get('/api/requests'),
        axios.get('/api/resources'),
        axios.get('/api/requests/user/me')
      ]);

      setRequests(requestsRes.data);
      setResources(resourcesRes.data);
      setMyRequests(myRequestsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRequestCreated = (newRequest) => {
    setMyRequests(prev => [newRequest, ...prev]);
    setRequests(prev => [newRequest, ...prev]);
  };

  const handleDeleteRequest = async (requestId) => {
    try {
      await axios.delete(`/api/requests/${requestId}`);
      setMyRequests(prev => prev.filter(req => req._id !== requestId));
      setRequests(prev => prev.filter(req => req._id !== requestId));
    } catch (error) {
      console.error('Error deleting request:', error);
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
            <h1 className="text-2xl font-bold text-gray-900">Citizen Dashboard</h1>
            <p className="text-gray-600">Welcome back, {user?.name}</p>
          </div>
          <button
            onClick={() => setShowRequestForm(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium"
          >
            Submit Help Request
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
              My Requests ({myRequests.length})
            </button>
            <button
              onClick={() => setActiveTab('resources')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'resources'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Available Resources ({resources.length})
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
              {myRequests.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-500">No requests submitted yet.</p>
                  <button
                    onClick={() => setShowRequestForm(true)}
                    className="mt-2 text-blue-600 hover:text-blue-700"
                  >
                    Submit your first request
                  </button>
                </div>
              ) : (
                myRequests.map((request) => (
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
                            request.status === 'in-progress' ? 'bg-blue-100 text-blue-800' :
                            'bg-green-100 text-green-800'
                          }`}>
                            {request.status}
                          </span>
                        </div>
                        <p className="text-gray-600 mb-2">{request.description}</p>
                        <p className="text-sm text-gray-500">
                          Location: {request.location?.address || 'Not specified'}
                        </p>
                        {request.fulfilledBy && (
                          <p className="text-sm text-green-600 mt-1">
                            Fulfilled by: {request.fulfilledBy.organization || request.fulfilledBy.name}
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => handleDeleteRequest(request._id)}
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

          {activeTab === 'resources' && (
            <div className="space-y-4">
              {resources.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-500">No resources available at the moment.</p>
                </div>
              ) : (
                resources.map((resource) => (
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
                        <p className="text-sm text-gray-500">
                          Provided by: {resource.user?.organization || resource.user?.name}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* Request Form Modal */}
      {showRequestForm && (
        <RequestForm
          onRequestCreated={handleRequestCreated}
          onClose={() => setShowRequestForm(false)}
        />
      )}
    </div>
  );
};

export default CitizenDashboard; 