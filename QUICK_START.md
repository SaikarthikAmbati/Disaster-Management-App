# ⚡ DisasterLink Backend - Quick Start Guide

Get the DisasterLink backend running in 5 minutes!

## Prerequisites

- Node.js 16+ ([Download](https://nodejs.org/))
- PostgreSQL 12+ ([Download](https://www.postgresql.org/download/))
- Git ([Download](https://git-scm.com/))

## 🚀 Start in 5 Steps

### Step 1: Clone or Download
```bash
cd "Disaster Management App"
```

### Step 2: Install Dependencies
```bash
npm install
```
⏱️ ~3 minutes

### Step 3: Configure Database

**Edit `.env` file:**
```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/disasterlink
JWT_SECRET=your_secret_key_here
PORT=3000
NODE_ENV=development
```

**Create PostgreSQL database:**
```sql
CREATE DATABASE disasterlink;
```

Or use the helper command:
```bash
psql -U postgres -c "CREATE DATABASE disasterlink;"
```

### Step 4: Setup Database
```bash
npx prisma migrate dev --name init
```

### Step 5: Start Server
```bash
npm start
```

✅ Server running at **http://localhost:3000**

---

## 🧪 Test It Works

### Health Check
```bash
curl http://localhost:3000/api/health
```

Expected response:
```json
{
  "success": true,
  "message": "DisasterLink API is running"
}
```

### Register & Login

**1. Register:**
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "phone": "+919876543299",
    "pin": "1234",
    "role": "VOLUNTEER",
    "zone": "North"
  }'
```

**2. Login (save the token):**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "+919876543299",
    "pin": "1234"
  }'
```

Response:
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": { ... }
}
```

**3. Use token for authenticated requests:**
```bash
curl -X GET http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

## 📊 Load Demo Data (Optional)

To populate test data:
```bash
npm run seed
```

This creates:
- 12 test users (various roles)
- 10 incidents
- 15 resources
- 5 assignments
- Sample messages

### Test Credentials After Seeding:
```
Admin:           +919876543210 / 1234
Volunteer:       +919876543215 / 1234
Tehsil Officer:  +919876543211 / 1234
Citizen:         +919876543220 / 1234
```

---

## 📡 Basic API Usage

### Create an Incident
```bash
TOKEN="your_token_here"

curl -X POST http://localhost:3000/api/incidents \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "FLOOD",
    "location_lat": 17.36,
    "location_lng": 78.47,
    "location_name": "Mumbai Downtown",
    "description": "Severe flooding reported",
    "severity": "CRITICAL",
    "zone": "Central"
  }'
```

### List Incidents
```bash
curl -X GET http://localhost:3000/api/incidents \
  -H "Authorization: Bearer $TOKEN"
```

### Create Assignment
```bash
curl -X POST http://localhost:3000/api/assignments \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "incident_id": "incident-uuid",
    "volunteer_id": "volunteer-uuid"
  }'
```

---

## 🌐 Test with Browser Tools

### Using Postman

1. Download [Postman](https://www.postman.com/downloads/)
2. Create a new request
3. Set URL: `http://localhost:3000/api/health`
4. Click Send

### Using Insomnia

1. Download [Insomnia](https://insomnia.rest/download)
2. Create workspace
3. New request → GET → `http://localhost:3000/api/health`

---

## 🔄 WebSocket Real-time (Optional)

Test Socket.io in Node.js:

```javascript
const io = require('socket.io-client');

const socket = io('http://localhost:3000');

socket.on('connect', () => {
  console.log('Connected!');
  socket.emit('join_zone', 'North');
});

socket.on('new_incident', (incident) => {
  console.log('New incident:', incident);
});

socket.on('disconnect', () => {
  console.log('Disconnected');
});
```

Save as `test-socket.js` and run:
```bash
node test-socket.js
```

---

## 📱 Test SMS Webhook

Mock Twilio SMS:
```bash
curl -X POST http://localhost:3000/api/sms/incoming \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "From=%2B919876543220&Body=HELP%20Mumbai%20FLOOD"
```

This creates an incident from SMS!

---

## 🛠️ Development Commands

```bash
# Start server
npm start

# Run syntax validation
node validate-syntax.js

# Create new migration
npx prisma migrate dev --name migration_name

# Reset database (WARNING: loses data)
npx prisma migrate reset

# Open Prisma Studio (GUI)
npx prisma studio

# Seed database
npm run seed

# View database
npx prisma db pull
```

---

## 📂 Project Structure

```
src/
├── server.js              # Main entry point
├── app.js                 # Express app
├── config/
│   ├── env.js             # Environment config
│   └── db.js              # Database connection
├── controllers/           # Business logic
├── routes/                # API endpoints
├── middleware/            # Auth, RBAC, errors
├── services/              # Services (SMS, Sync)
└── seeds/
    └── seed.js            # Demo data

prisma/
└── schema.prisma          # Database schema
```

---

## 🔒 Environment Variables

**Required:**
```env
DATABASE_URL=postgresql://user:pass@localhost:5432/disasterlink
JWT_SECRET=your_secret_key_here
```

**Optional:**
```env
PORT=3000
NODE_ENV=development
TWILIO_ACCOUNT_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_token
TWILIO_PHONE_NUMBER=+1234567890
```

---

## 🐛 Troubleshooting

### "Port 3000 already in use"
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Mac/Linux
lsof -i :3000
kill -9 <PID>
```

Or use different port:
```env
PORT=3001
```

### "Database connection refused"
```bash
# Check PostgreSQL is running
pg_isready

# Start PostgreSQL
# Windows: Use PostgreSQL installer
# Mac: brew services start postgresql
# Linux: sudo service postgresql start
```

### "Prisma migrations failed"
```bash
# Reset and try again
npx prisma migrate reset

# Or manually:
npx prisma db push
```

### "Token invalid"
- Ensure JWT_SECRET is the same
- Check token hasn't expired
- Include full "Bearer TOKEN" in header

---

## 📖 Full Documentation

- **README.md** - Complete documentation
- **API_TESTING.md** - All endpoint examples
- **DEPLOYMENT.md** - Production setup
- **PROJECT_SUMMARY.md** - Full project overview

---

## 🎯 Common Tasks

### Add new user role
1. Edit `prisma/schema.prisma` - add to Role enum
2. Run migration: `npx prisma migrate dev --name add_role`
3. Update RBAC in route

### Add new incident type
1. Edit `prisma/schema.prisma` - add to IncidentType enum
2. Run migration: `npx prisma migrate dev --name add_type`

### Add new API endpoint
1. Create controller in `src/controllers/`
2. Create route in `src/routes/`
3. Import route in `src/app.js`
4. Test with curl

---

## 📚 Tech Stack

| Component | Technology |
|-----------|------------|
| Server | Node.js + Express.js |
| Database | PostgreSQL + Prisma ORM |
| Auth | JWT + bcrypt |
| Real-time | Socket.io |
| SMS | Twilio |
| Validation | Zod |
| Security | Helmet + CORS |

---

## ✅ Verification Checklist

After starting, verify:

- [x] `curl http://localhost:3000/api/health` returns 200
- [x] Can register user
- [x] Can login and get token
- [x] Can create incident
- [x] Can list incidents
- [x] No errors in console

---

## 🚀 Next Steps

1. ✅ **Setup Complete**
   - Server running
   - Database connected
   - API responding

2. 📖 **Read Documentation**
   - Check README.md for features
   - See API_TESTING.md for endpoints

3. 🧪 **Explore API**
   - Test endpoints with curl/Postman
   - Load seed data
   - Try creating incidents

4. 🔧 **Customize**
   - Add your own users
   - Modify incident types
   - Integrate with frontend

5. 🚢 **Deploy**
   - See DEPLOYMENT.md for production setup

---

## 💬 Get Help

1. Check error messages in console
2. Review README.md
3. Check API_TESTING.md for endpoint examples
4. Review DEPLOYMENT.md for setup issues
5. Verify environment variables in .env

---

## 📞 Support

- GitHub Issues: Create an issue
- Documentation: See README.md
- Testing: See API_TESTING.md
- Deployment: See DEPLOYMENT.md

---

**🎉 You're all set! Start building disaster relief coordination!**

```bash
npm start
```

API running at **http://localhost:3000** 🚀

---

*DisasterLink - Coordinating relief, saving lives. ❤️*
