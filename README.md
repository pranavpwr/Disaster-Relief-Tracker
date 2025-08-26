# Disaster Relief Tracker

A MERN stack application that connects citizens in need with NGOs and volunteers during disasters. Citizens can submit requests for help (food, water, shelter, medicine) with their location, while NGOs can post available resources and fulfill requests. **Now with real-time updates and enhanced map visualization!**

## ✨ New Features (Latest Update)

### 🗺️ Enhanced Map Visualization
- **Resource-specific icons**: Each resource type (food, water, shelter, medicine, equipment) has its own distinctive icon and color
- **Urgency-based request markers**: Help requests are color-coded and symbolized based on urgency level (critical, high, medium, low)
- **Interactive map legend**: Collapsible legend explaining all map symbols and colors
- **Improved popups**: Enhanced information display with better formatting and icons

### ⚡ Real-Time Updates
- **Live notifications**: Instant pop-up notifications when new requests or resources are added
- **Real-time map updates**: Map markers appear instantly without page refresh
- **Connection status indicator**: Visual indicator showing real-time connection status
- **WebSocket integration**: Powered by Socket.IO for seamless real-time communication

### 🎨 Visual Improvements
- **Color-coded urgency levels**: 
  - 🚨 Critical (Red)
  - ⚠️ High (Orange) 
  - 📋 Medium (Yellow)
  - 📝 Low (Green)
- **Resource type icons**:
  - 🍽️ Food (Red)
  - 💧 Water (Teal)
  - 🏠 Shelter (Blue)
  - 💊 Medicine (Green)
  - 🔧 Equipment (Yellow)
  - 📦 Other (Purple)
- **Status indicators**: Visual badges showing request/resource status

## Features

### For Citizens
- Submit help requests with location and urgency levels
- View available resources from NGOs with real-time updates
- Track request status (pending, in-progress, fulfilled)
- Interactive map showing requests and resources with enhanced visualization
- Real-time notifications for new resources and request updates

### For NGOs/Volunteers
- Post available resources with location and quantity
- View and manage help requests with urgency-based prioritization
- Update request status (start helping, mark fulfilled)
- Interactive map for resource and request visualization
- Real-time updates when citizens submit new requests

### Technical Features
- JWT-based authentication with role-based access
- Real-time map integration with React-Leaflet and Socket.IO
- Responsive design with Tailwind CSS
- MongoDB with geospatial indexing
- RESTful API with Express.js
- WebSocket-based real-time communication

## Tech Stack

- **Frontend**: React.js, Tailwind CSS, React-Leaflet, Socket.IO Client
- **Backend**: Node.js, Express.js, MongoDB, Socket.IO
- **Authentication**: JWT (JSON Web Tokens)
- **Maps**: OpenStreetMap with Leaflet
- **Real-time**: Socket.IO
- **Styling**: Tailwind CSS


## License

This project is licensed under the MIT License.

## Support

For support and questions, please open an issue in the repository. 
