# DisasterLink API Testing Guide

This document provides curl examples for testing all API endpoints.

## Base URL
```
http://localhost:3000
```

## Authentication
All endpoints (except `/api/auth/register`, `/api/auth/login`, and `/api/sms/incoming`) require a JWT token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

---

## 🔐 Authentication Endpoints

### 1. Register a new user
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Volunteer Name",
    "phone": "+919876543215",
    "pin": "1234",
    "role": "VOLUNTEER",
    "zone": "North"
  }'
```

**Response:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid",
    "name": "Volunteer Name",
    "phone": "+919876543215",
    "role": "VOLUNTEER",
    "zone": "North"
  }
}
```

### 2. Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "+919876543215",
    "pin": "1234"
  }'
```

### 3. Get current user
```bash
curl -X GET http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer <your_token>"
```

---

## 🆘 Incident Endpoints

### 1. Create an incident
```bash
curl -X POST http://localhost:3000/api/incidents \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "FLOOD",
    "location_lat": 17.36,
    "location_lng": 78.47,
    "location_name": "Hyderabad Old City",
    "description": "Severe flooding in residential area",
    "severity": "CRITICAL",
    "zone": "Central"
  }'
```

**Types:** FLOOD, FIRE, MEDICAL, FOOD, RESCUE, SHELTER, ROAD, OTHER
**Severity:** LOW, MEDIUM, HIGH, CRITICAL
**Status:** REPORTED, ASSIGNED, IN_PROGRESS, RESOLVED, CLOSED

### 2. List all incidents
```bash
curl -X GET "http://localhost:3000/api/incidents" \
  -H "Authorization: Bearer <token>"
```

**Query parameters:**
```
?type=FLOOD
?status=IN_PROGRESS
?severity=CRITICAL
?zone=North
?from_date=2024-01-01
?to_date=2024-12-31
```

### 3. Get specific incident
```bash
curl -X GET http://localhost:3000/api/incidents/{incident_id} \
  -H "Authorization: Bearer <token>"
```

### 4. Update incident
```bash
curl -X PATCH http://localhost:3000/api/incidents/{incident_id} \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "IN_PROGRESS",
    "severity": "HIGH",
    "assigned_to": "volunteer_uuid"
  }'
```

**Requires:** ADMIN or TEHSIL_OFFICER role

### 5. Close incident (soft delete)
```bash
curl -X DELETE http://localhost:3000/api/incidents/{incident_id} \
  -H "Authorization: Bearer <token>"
```

**Requires:** ADMIN role

---

## 📦 Resource Endpoints

### 1. Create resource
```bash
curl -X POST http://localhost:3000/api/resources \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "Medical Supplies",
    "name": "First Aid Kits",
    "quantity": 50,
    "location": "Central Warehouse",
    "zone": "Central"
  }'
```

**Requires:** ADMIN or TEHSIL_OFFICER role

### 2. List resources
```bash
curl -X GET "http://localhost:3000/api/resources" \
  -H "Authorization: Bearer <token>"
```

**Query parameters:**
```
?type=Medical%20Supplies
?status=AVAILABLE
?zone=North
```

**Statuses:** AVAILABLE, DEPLOYED, DEPLETED, DAMAGED

### 3. Update resource
```bash
curl -X PATCH http://localhost:3000/api/resources/{resource_id} \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "DEPLOYED",
    "quantity": 40,
    "incident_id": "incident_uuid"
  }'
```

**Requires:** ADMIN or TEHSIL_OFFICER role

### 4. Delete resource
```bash
curl -X DELETE http://localhost:3000/api/resources/{resource_id} \
  -H "Authorization: Bearer <token>"
```

**Requires:** ADMIN role

---

## 👥 Assignment Endpoints

### 1. Create assignment
```bash
curl -X POST http://localhost:3000/api/assignments \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "incident_id": "incident_uuid",
    "volunteer_id": "volunteer_uuid"
  }'
```

**Requires:** ADMIN or TEHSIL_OFFICER role

### 2. List assignments
```bash
curl -X GET http://localhost:3000/api/assignments \
  -H "Authorization: Bearer <token>"
```

For volunteers, returns only their own assignments.

### 3. Update assignment status
```bash
curl -X PATCH http://localhost:3000/api/assignments/{assignment_id}/status \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "ON_SITE",
    "notes": "Arrived at incident location"
  }'
```

**Status transitions:**
```
PENDING → ACCEPTED or DECLINED
ACCEPTED → EN_ROUTE or DECLINED
EN_ROUTE → ON_SITE or DECLINED
ON_SITE → RESOLVED (requires notes) or DECLINED
RESOLVED → (no transitions)
DECLINED → (no transitions)
```

---

## 💬 Message Endpoints

### 1. Send direct message
```bash
curl -X POST http://localhost:3000/api/messages \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Emergency resources needed",
    "receiver_id": "user_uuid"
  }'
```

### 2. Send broadcast message
```bash
curl -X POST http://localhost:3000/api/messages \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "content": "All volunteers in North zone, report immediately",
    "is_broadcast": true,
    "zone": "North"
  }'
```

### 3. Get messages
```bash
curl -X GET "http://localhost:3000/api/messages" \
  -H "Authorization: Bearer <token>"
```

**Query parameters:**
```
?user_id=specific_user_uuid  # Get conversation with specific user
```

---

## 📱 SMS Webhook Endpoint

### Incoming SMS
```bash
curl -X POST http://localhost:3000/api/sms/incoming \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "From=%2B919876543220&Body=HELP%20Mumbai%20FLOOD"
```

**Format:** `HELP [location] [type]`

**Examples:**
- `HELP Mumbai FLOOD`
- `HELP Delhi FIRE`
- `HELP Bangalore MEDICAL`
- `HELP Hyderabad FLOD` (fuzzy matches FLOOD)

**Response:** SMS sent back with request ID and confirmation

---

## 🔄 Sync Endpoint (Offline-first)

### Sync changes
```bash
curl -X POST http://localhost:3000/api/sync \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "device_id": "device_uuid",
    "last_sync_at": "2024-01-01T12:00:00Z",
    "changes": [
      {
        "table": "incidents",
        "action": "UPDATE",
        "record_id": "incident_uuid",
        "payload": {
          "status": "IN_PROGRESS"
        }
      },
      {
        "table": "assignments",
        "action": "UPDATE",
        "record_id": "assignment_uuid",
        "payload": {
          "status": "ACCEPTED"
        }
      }
    ]
  }'
```

**Response:**
```json
{
  "success": true,
  "server_changes": [
    {
      "table": "incidents",
      "record": { ...incident data... }
    },
    {
      "table": "assignments",
      "record": { ...assignment data... }
    }
  ],
  "synced_at": "2024-01-01T12:30:00Z"
}
```

---

## 📊 Analytics Endpoints

### 1. Global analytics
```bash
curl -X GET http://localhost:3000/api/analytics/summary \
  -H "Authorization: Bearer <admin_token>"
```

**Requires:** ADMIN role

**Response:**
```json
{
  "success": true,
  "analytics": {
    "total_incidents": 10,
    "by_status": {
      "REPORTED": 2,
      "ASSIGNED": 1,
      "IN_PROGRESS": 3,
      "RESOLVED": 4,
      "CLOSED": 0
    },
    "by_type": {
      "FLOOD": 4,
      "FIRE": 2,
      "MEDICAL": 2,
      "FOOD": 1,
      "RESCUE": 1,
      "SHELTER": 0,
      "ROAD": 0,
      "OTHER": 0
    },
    "by_severity": {
      "LOW": 2,
      "MEDIUM": 4,
      "HIGH": 3,
      "CRITICAL": 1
    },
    "total_resources": 15,
    "resources_deployed": 5,
    "active_volunteers": 8,
    "avg_resolution_time_hours": 2.5
  }
}
```

### 2. Zone-specific analytics
```bash
curl -X GET http://localhost:3000/api/analytics/zone/North \
  -H "Authorization: Bearer <token>"
```

---

## ⚕️ Health Check

```bash
curl -X GET http://localhost:3000/api/health
```

**Response:**
```json
{
  "success": true,
  "message": "DisasterLink API is running"
}
```

---

## Test Workflow

### 1. Register and login
```bash
# Register
REGISTER=$(curl -s -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Volunteer",
    "phone": "+919876543299",
    "pin": "1234",
    "role": "VOLUNTEER",
    "zone": "North"
  }')

# Extract token
TOKEN=$(echo $REGISTER | grep -o '"token":"[^"]*' | cut -d'"' -f4)
echo "Token: $TOKEN"
```

### 2. Create incident
```bash
curl -X POST http://localhost:3000/api/incidents \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "FLOOD",
    "location_lat": 17.36,
    "location_lng": 78.47,
    "location_name": "Test Location",
    "severity": "HIGH",
    "zone": "North"
  }'
```

### 3. List incidents
```bash
curl -X GET http://localhost:3000/api/incidents \
  -H "Authorization: Bearer $TOKEN"
```

### 4. Get current user
```bash
curl -X GET http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer $TOKEN"
```

---

## Error Responses

### 401 Unauthorized
```json
{
  "success": false,
  "error": "Missing authentication token"
}
```

### 403 Forbidden
```json
{
  "success": false,
  "error": "Insufficient permissions"
}
```

### 400 Bad Request
```json
{
  "success": false,
  "error": "Invalid Indian phone number. Use +91XXXXXXXXXX format"
}
```

### 404 Not Found
```json
{
  "success": false,
  "error": "Incident not found"
}
```

### 500 Server Error
```json
{
  "success": false,
  "error": "Internal server error"
}
```

---

## Tips

1. **Use Postman or Insomnia** for easier API testing with UI
2. **Save tokens** in environment variables for repeated requests
3. **Test SMS** with [Twilio Test Credentials](https://www.twilio.com/docs/iam/test-credentials)
4. **Monitor WebSocket events** using browser DevTools or Socket.io client
5. **Check logs** in terminal for detailed request/response information

---

For more details, see `README.md`
