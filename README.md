# 🚨 DisasterLink Backend

**DisasterLink** is an offline-first disaster relief coordination platform for Indian district governments. This is a complete Express.js + PostgreSQL + Prisma backend with real-time Socket.io support, SMS integration via Twilio, and comprehensive disaster management features.

## 📋 Features

- **User Management**: Multi-role RBAC (Admin, Tehsil Officer, NGO Coordinator, Volunteer, Citizen)
- **Incident Reporting**: Create, assign, and track disaster incidents in real-time
- **Resource Management**: Allocate and track emergency resources across zones
- **Volunteer Assignments**: Assign volunteers to incidents with status tracking
- **SMS Integration**: Receive disaster alerts via SMS using Twilio
- **Real-time Updates**: Socket.io for live notifications
- **Offline Sync**: Sync endpoint for offline-first mobile apps
- **Analytics**: Comprehensive disaster metrics and analytics dashboard
- **JWT Authentication**: Secure token-based authentication
- **RBAC**: Role-based access control on all endpoints

## 🛠️ Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Authentication**: JWT + bcrypt
- **Real-time**: Socket.io
- **SMS**: Twilio
- **Validation**: Zod
- **Security**: Helmet, CORS

## 📂 Project Structure

```
src/
├── config/
│   ├── db.js           # Database configuration
│   └── env.js          # Environment variables
├── controllers/        # Business logic for each feature
│   ├── authController.js
│   ├── incidentController.js
│   ├── resourceController.js
│   ├── assignmentController.js
│   ├── messageController.js
│   └── smsController.js
├── middleware/         # Express middleware
│   ├── auth.js         # JWT verification
│   ├── rbac.js         # Role-based access control
│   └── errorHandler.js # Global error handling
├── routes/             # API endpoints
│   ├── auth.js
│   ├── incidents.js
│   ├── resources.js
│   ├── assignments.js
│   ├── messages.js
│   ├── sms.js
│   ├── analytics.js
│   └── sync.js
├── services/           # Business logic services
│   ├── smsService.js
│   ├── syncService.js
│   └── notificationService.js
├── prisma/
│   └── schema.prisma   # Database schema
├── seeds/
│   └── seed.js         # Demo data seeding
├── app.js              # Express app configuration
└── server.js           # Server entry point
```

## 🚀 Quick Start

### Prerequisites

- Node.js (v16+)
- PostgreSQL (v12+)
- npm or yarn

### Installation

1. **Clone and setup**:
```bash
cd "Disaster Management App"
npm install
```

2. **Configure environment**:
```bash
cp .env.example .env
```

Edit `.env` with your database credentials:
```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/disasterlink
JWT_SECRET=your_jwt_secret_here
PORT=3000
```

3. **Setup database**:
```bash
npx prisma migrate dev --name init
```

4. **Seed demo data**:
```bash
npm run seed
```

5. **Start server**:
```bash
npm start
```

Server runs on `http://localhost:3000`

## 🔐 Authentication

### Register User
```bash
POST /api/auth/register
Content-Type: application/json

{
  "name": "Volunteer Name",
  "phone": "+919876543215",
  "pin": "1234",
  "role": "VOLUNTEER",
  "zone": "North"
}
```

### Login
```bash
POST /api/auth/login
Content-Type: application/json

{
  "phone": "+919876543215",
  "pin": "1234"
}
```

Response:
```json
{
  "success": true,
  "token": "eyJhbGc...",
  "user": {
    "id": "uuid",
    "name": "Volunteer Name",
    "phone": "+919876543215",
    "role": "VOLUNTEER"
  }
}
```

Use token in headers:
```
Authorization: Bearer <token>
```

## 📡 API Endpoints

### Incidents
- `POST /api/incidents` - Create incident
- `GET /api/incidents` - List incidents (filtered by zone for officers)
- `GET /api/incidents/:id` - Get incident details
- `PATCH /api/incidents/:id` - Update incident
- `DELETE /api/incidents/:id` - Close incident (Admin only)

### Resources
- `POST /api/resources` - Create resource
- `GET /api/resources` - List resources
- `PATCH /api/resources/:id` - Update resource
- `DELETE /api/resources/:id` - Delete resource

### Assignments
- `POST /api/assignments` - Create assignment
- `GET /api/assignments` - List assignments
- `PATCH /api/assignments/:id/status` - Update assignment status

### Messages
- `POST /api/messages` - Send message
- `GET /api/messages` - Get messages

### SMS Webhook
- `POST /api/sms/incoming` - Incoming SMS handler (Twilio webhook)

Format: `HELP [location] [type]`
Example: `HELP Mumbai FLOOD`

Fuzzy matching supports: FLOOD, FIRE, MEDICAL, FOOD, RESCUE, SHELTER, ROAD

### Sync (Offline-first)
- `POST /api/sync` - Sync changes from offline device

Request:
```json
{
  "device_id": "uuid",
  "last_sync_at": "2024-06-11T12:00:00Z",
  "changes": [
    {
      "table": "incidents",
      "action": "UPDATE",
      "record_id": "uuid",
      "payload": { "status": "IN_PROGRESS" }
    }
  ]
}
```

### Analytics
- `GET /api/analytics/summary` - Global analytics (Admin only)
- `GET /api/analytics/zone/:zone` - Zone-specific analytics

Response:
```json
{
  "success": true,
  "analytics": {
    "total_incidents": 10,
    "by_status": {
      "REPORTED": 2,
      "IN_PROGRESS": 3,
      "RESOLVED": 5
    },
    "by_type": {
      "FLOOD": 4,
      "FIRE": 2,
      "MEDICAL": 4
    },
    "total_resources": 15,
    "resources_deployed": 8,
    "active_volunteers": 10,
    "avg_resolution_time_hours": 2.5
  }
}
```

## 🔑 Test Credentials

After seeding, use these to test:

| Role | Phone | PIN |
|------|-------|-----|
| Admin | +919876543210 | 1234 |
| Volunteer | +919876543215 | 1234 |
| Tehsil Officer | +919876543211 | 1234 |
| Citizen | +919876543220 | 1234 |

## 🌐 Real-time Events (Socket.io)

### Client-side connections:
```javascript
const socket = io('http://localhost:3000');

socket.on('new_incident', (incident) => {
  console.log('New incident:', incident);
});

socket.on('incident_updated', (incident) => {
  console.log('Incident updated:', incident);
});

socket.on('new_assignment', (assignment) => {
  console.log('New assignment:', assignment);
});

socket.on('assignment_updated', (assignment) => {
  console.log('Assignment updated:', assignment);
});
```

### Join zone-specific channels:
```javascript
socket.emit('join_zone', 'North');
socket.on('zone_message_North', (message) => {
  console.log('Zone message:', message);
});
```

## 📊 Database Schema

### Users
- Multi-role support (ADMIN, TEHSIL_OFFICER, NGO_COORDINATOR, VOLUNTEER, CITIZEN)
- PIN-based authentication (4 digits, bcrypt hashed)
- Zone assignment for officers

### Incidents
- Type: FLOOD, FIRE, MEDICAL, FOOD, RESCUE, SHELTER, ROAD, OTHER
- Severity: LOW, MEDIUM, HIGH, CRITICAL
- Status: REPORTED, ASSIGNED, IN_PROGRESS, RESOLVED, CLOSED
- Geographic coordinates (India bounds validation)
- Support for SMS and app submissions

### Resources
- Quantity tracking per type
- Status: AVAILABLE, DEPLOYED, DEPLETED, DAMAGED
- Zone and incident assignment

### Assignments
- Volunteer-to-incident mapping
- Status transitions with validation
- Timeline tracking (accepted_at, resolved_at)
- Required notes on resolution

### Messages
- Direct and broadcast messaging
- Zone-based broadcasts
- Sender/receiver tracking

### SyncLog
- Offline change tracking
- Conflict resolution ready

## 🔒 RBAC Rules

- **ADMIN**: Full access to all resources and data
- **TEHSIL_OFFICER**: Zone-specific access, can update incidents
- **NGO_COORDINATOR**: Can view available resources
- **VOLUNTEER**: Can accept/update own assignments
- **CITIZEN**: Can report incidents

## 📱 Validation Rules

- **Phone**: Must be `+91XXXXXXXXXX` (Indian format)
- **PIN**: Exactly 4 digits
- **Coordinates**: Latitude 8-37°, Longitude 68-97° (India bounds)
- **Severity**: Must be enum value
- **All updates**: Only whitelisted fields accepted

## 🐛 Error Handling

All responses follow this format:

Success:
```json
{
  "success": true,
  "data": { ... }
}
```

Error:
```json
{
  "success": false,
  "error": "Error message"
}
```

## 🚢 Deployment

### Production setup:
```bash
# Build
npm run prisma:generate

# Migrate
npm run migrate:prod

# Seed (optional)
npm run seed

# Start
NODE_ENV=production npm start
```

### Environment variables for production:
```env
DATABASE_URL=your_production_postgres_url
JWT_SECRET=your_secure_random_secret
TWILIO_ACCOUNT_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_token
TWILIO_PHONE_NUMBER=your_twilio_number
PORT=3000
NODE_ENV=production
```

## 📝 API Examples

### Create an incident
```bash
curl -X POST http://localhost:3000/api/incidents \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "FLOOD",
    "location_lat": 17.36,
    "location_lng": 78.47,
    "location_name": "Hyderabad Old City",
    "description": "Severe flooding reported",
    "severity": "CRITICAL",
    "zone": "Central"
  }'
```

### Assign volunteer
```bash
curl -X POST http://localhost:3000/api/assignments \
  -H "Authorization: Bearer <admin_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "incident_id": "uuid",
    "volunteer_id": "uuid"
  }'
```

### Update assignment status
```bash
curl -X PATCH http://localhost:3000/api/assignments/uuid/status \
  -H "Authorization: Bearer <volunteer_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "ON_SITE",
    "notes": "Arrived at location"
  }'
```

## 📚 Documentation

- [Express.js Docs](https://expressjs.com/)
- [Prisma ORM Docs](https://www.prisma.io/docs/)
- [Socket.io Docs](https://socket.io/docs/)
- [Zod Validation](https://zod.dev/)
- [Twilio SMS API](https://www.twilio.com/docs/sms)

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Submit a pull request

## 📄 License

MIT - See LICENSE file

## 🆘 Support

For issues, questions, or suggestions:
- Create an issue in the repository
- Contact the development team

---

**DisasterLink** - Coordinating relief, saving lives. 🚨❤️
