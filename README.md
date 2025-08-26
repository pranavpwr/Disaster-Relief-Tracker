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

## Prerequisites

Before running this application, make sure you have the following installed:

- **Node.js** (v14 or higher)
- **MongoDB** (v4.4 or higher)
- **npm** or **yarn**

## Installation & Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd disaster-relief-tracker
```

### 2. Install Dependencies

Install all dependencies for both frontend and backend:

```bash
npm run install-all
```

Or install manually:

```bash
# Install root dependencies
npm install

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 3. Environment Configuration

Create a `.env` file in the backend directory:

```bash
cd backend
```

Create `.env` file with the following content:

```env
MONGO_URI=mongodb://localhost:27017/disaster-relief-tracker
JWT_SECRET=your_jwt_secret_key_here
PORT=5000
FRONTEND_URL=http://localhost:3000
```

**Important**: Replace `your_jwt_secret_key_here` with a strong, unique secret key.

### 4. Start MongoDB

Make sure MongoDB is running on your system:

**Windows:**
```bash
# If MongoDB is installed as a service, it should start automatically
# Otherwise, start it manually:
"C:\Program Files\MongoDB\Server\{version}\bin\mongod.exe"
```

**macOS/Linux:**
```bash
# Start MongoDB service
sudo systemctl start mongod

# Or if using Homebrew on macOS:
brew services start mongodb-community
```

### 5. Run the Application

#### Option 1: Run Both Frontend and Backend Together

```bash
# From the root directory
npm run dev
```

This will start both the backend server (port 5000) and frontend development server (port 3000).

#### Option 2: Run Separately

**Backend:**
```bash
cd backend
npm run dev
```

**Frontend (in a new terminal):**
```bash
cd frontend
npm start
```

### 6. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile (protected)

### Requests
- `GET /api/requests` - Get all requests (protected)
- `POST /api/requests` - Create a new request (protected)
- `GET /api/requests/:id` - Get request by ID (protected)
- `PUT /api/requests/:id/status` - Update request status (NGO only)
- `GET /api/requests/user/me` - Get user's requests (protected)
- `DELETE /api/requests/:id` - Delete request (protected)

### Resources
- `GET /api/resources` - Get all resources (protected)
- `POST /api/resources` - Create a new resource (NGO only)
- `GET /api/resources/:id` - Get resource by ID (protected)
- `PUT /api/resources/:id` - Update resource (protected)
- `GET /api/resources/user/me` - Get user's resources (protected)
- `DELETE /api/resources/:id` - Delete resource (protected)

### WebSocket Events
- `requestCreated` - Emitted when a new request is created
- `requestUpdated` - Emitted when a request status is updated
- `requestDeleted` - Emitted when a request is deleted
- `resourceCreated` - Emitted when a new resource is created
- `resourceUpdated` - Emitted when a resource is updated
- `resourceDeleted` - Emitted when a resource is deleted

## Usage Guide

### For Citizens

1. **Register/Login**: Create an account or login with existing credentials
2. **Submit Request**: Click "Submit Help Request" and fill in the form
   - Select the type of help needed (food, water, shelter, medicine)
   - Describe your specific needs
   - Set urgency level (critical, high, medium, low)
   - Provide your location (use current location or enter manually)
   - Add contact information
3. **Track Requests**: View your submitted requests and their status
4. **View Resources**: See available resources from NGOs on the map with real-time updates
5. **Real-time Updates**: Receive instant notifications when new resources become available

### For NGOs/Volunteers

1. **Register/Login**: Create an account with NGO role or login
2. **Add Resources**: Click "Add Resource" to post available resources
   - Specify resource type, name, and description
   - Set quantity and unit
   - Provide location and contact information
   - Add expiry date if applicable
3. **View Requests**: See help requests from citizens with urgency-based prioritization
4. **Fulfill Requests**: Update request status as you help
   - "Start Helping" to change status to in-progress
   - "Mark Fulfilled" when assistance is complete
5. **Real-time Updates**: Receive instant notifications when citizens submit new requests

## Map Features

### Enhanced Visualization
- **Resource Icons**: 
  - 🍽️ Food (Red) - 🍽️
  - 💧 Water (Teal) - 💧
  - 🏠 Shelter (Blue) - 🏠
  - 💊 Medicine (Green) - 💊
  - 🔧 Equipment (Yellow) - 🔧
  - 📦 Other (Purple) - 📦

- **Request Urgency Icons**:
  - 🚨 Critical (Red) - 🚨
  - ⚠️ High (Orange) - ⚠️
  - 📋 Medium (Yellow) - 📋
  - 📝 Low (Green) - 📝

- **User Location**: 👤 Blue marker showing your current location

### Interactive Features
- **Collapsible Legend**: Click to expand/collapse map legend
- **Enhanced Popups**: Detailed information with icons and better formatting
- **Real-time Updates**: Markers appear instantly without page refresh
- **Auto-fit**: Map automatically adjusts to show all markers

### Real-time Notifications
- **New Request Alerts**: Instant notifications when citizens submit help requests
- **New Resource Alerts**: Notifications when NGOs add new resources
- **Connection Status**: Visual indicator showing real-time connection status
- **Dismissible Notifications**: Click X to dismiss individual notifications

## Database Schema

### User Model
- name, email, password (hashed)
- role (citizen/ngo)
- organization (for NGOs)
- phone, location (geospatial)

### Request Model
- user (reference), type, description
- urgency, status (pending/in-progress/fulfilled)
- location (geospatial), contactInfo
- fulfilledBy, fulfilledAt, notes

### Resource Model
- user (reference), type, name, description
- quantity, unit, status (available/in-use/depleted)
- location (geospatial), contactInfo
- expiryDate, notes

## Development

### Project Structure
```
disaster-relief-tracker/
├── backend/
│   ├── server.js
│   ├── config/db.js
│   ├── models/
│   ├── routes/
│   ├── controllers/
│   └── middleware/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── MapView.jsx (Enhanced with real-time updates)
│   │   │   ├── MapLegend.jsx (New - Map legend component)
│   │   │   ├── RealTimeNotifications.jsx (New - Real-time notifications)
│   │   │   ├── ConnectionStatus.jsx (New - Connection status)
│   │   │   ├── ResourceForm.jsx
│   │   │   ├── RequestForm.jsx
│   │   │   ├── Navbar.jsx
│   │   │   └── PrivateRoute.jsx
│   │   ├── pages/
│   │   ├── context/
│   │   └── App.jsx
│   └── package.json
└── package.json
```

### Available Scripts

**Root Directory:**
- `npm run dev` - Start both frontend and backend
- `npm run server` - Start backend only
- `npm run client` - Start frontend only
- `npm run install-all` - Install all dependencies
- `npm run build` - Build frontend for production

**Backend:**
- `npm run dev` - Start development server with nodemon
- `npm start` - Start production server

**Frontend:**
- `npm start` - Start development server
- `npm run build` - Build for production
- `npm test` - Run tests

## Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Ensure MongoDB is running
   - Check MONGO_URI in .env file
   - Verify MongoDB port (default: 27017)

2. **Port Already in Use**
   - Change PORT in .env file
   - Kill processes using the ports

3. **JWT Secret Error**
   - Ensure JWT_SECRET is set in .env
   - Use a strong, unique secret key

4. **Map Not Loading**
   - Check internet connection
   - Verify OpenStreetMap tiles are accessible
   - Check browser console for errors

5. **Geolocation Not Working**
   - Ensure HTTPS in production
   - Check browser permissions
   - Use manual location entry as fallback

6. **Real-time Updates Not Working**
   - Check Socket.IO connection status indicator
   - Verify backend server is running
   - Check browser console for WebSocket errors
   - Ensure CORS is properly configured

### Development Tips

- Use browser developer tools to debug frontend issues
- Check server logs for backend errors
- Use MongoDB Compass for database inspection
- Test API endpoints with Postman or similar tools
- Monitor WebSocket connections in browser Network tab

## Security Considerations

- JWT tokens expire after 30 days
- Passwords are hashed using bcrypt
- Role-based access control implemented
- Input validation on both frontend and backend
- CORS configured for development
- WebSocket connections are secured in production

## Deployment

### Backend Deployment
1. Set up MongoDB Atlas or similar cloud database
2. Update MONGO_URI in production environment
3. Set strong JWT_SECRET
4. Configure CORS for production domain
5. Deploy to Heroku, Railway, or similar platform

### Frontend Deployment
1. Build the application: `npm run build`
2. Set REACT_APP_API_URL environment variable
3. Deploy build folder to Netlify, Vercel, or similar
4. Update API base URL for production

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please open an issue in the repository. 