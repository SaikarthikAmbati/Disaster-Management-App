# DisasterLink Backend - Deployment Guide

This guide covers deploying the DisasterLink backend to production.

## Pre-Deployment Checklist

- [ ] All tests passing
- [ ] Database backups configured
- [ ] Environment variables set for production
- [ ] SSL/TLS certificates obtained
- [ ] Twilio credentials configured
- [ ] Database migrations tested
- [ ] Security headers configured

## Environment Setup

### Production .env Variables

```env
# Database
DATABASE_URL=postgresql://prod_user:secure_password@prod-db-host:5432/disasterlink

# JWT
JWT_SECRET=use_a_very_secure_random_string_minimum_32_chars
JWT_EXPIRES_IN=7d

# MSG91 SMS
MSG91_AUTH_KEY=your_production_msg91_auth_key
MSG91_TEMPLATE_ID=your_production_msg91_flow_template_id
MSG91_SENDER_ID=your_production_msg91_sender_id
MSG91_TEST_PHONE=919999999999

# Server
PORT=3000
NODE_ENV=production

# Optional: Sentry for error tracking
SENTRY_DSN=https://your_sentry_dsn@sentry.io/project

# Optional: CloudFlare
CLOUDFLARE_ZONE_ID=your_zone_id
CLOUDFLARE_API_TOKEN=your_api_token
```

## Database Setup

### PostgreSQL Configuration

1. **Create production database:**
```sql
CREATE DATABASE disasterlink_prod;
CREATE USER disasterlink_user WITH PASSWORD 'secure_password';
GRANT ALL PRIVILEGES ON DATABASE disasterlink_prod TO disasterlink_user;
```

2. **Performance tuning:**
```sql
-- Increase connection pool
ALTER SYSTEM SET max_connections = 200;

-- Enable logging
ALTER SYSTEM SET log_statement = 'all';

-- Set up backups
pg_dump disasterlink_prod > backup.sql
```

3. **Run migrations:**
```bash
NODE_ENV=production npx prisma migrate deploy
```

4. **Seed initial data:**
```bash
NODE_ENV=production npm run seed
```

## Deployment Options

### Option 1: Docker Deployment

**Dockerfile:**
```dockerfile
FROM node:18-alpine

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm ci --only=production

# Generate Prisma Client
COPY prisma ./prisma
RUN npx prisma generate

# Copy source code
COPY src ./src

# Expose port
EXPOSE 3000

# Start server
CMD ["node", "src/server.js"]
```

**docker-compose.yml:**
```yaml
version: '3.8'

services:
  api:
    build: .
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgresql://user:password@db:5432/disasterlink
      JWT_SECRET: ${JWT_SECRET}
      NODE_ENV: production
    depends_on:
      - db
    restart: always

  db:
    image: postgres:15
    environment:
      POSTGRES_DB: disasterlink
      POSTGRES_USER: user
      POSTGRES_PASSWORD: password
    volumes:
      - postgres_data:/var/lib/postgresql/data
    restart: always

volumes:
  postgres_data:
```

**Deploy:**
```bash
docker-compose up -d
```

### Option 2: Heroku Deployment

1. **Login to Heroku:**
```bash
heroku login
heroku create disasterlink-api
```

2. **Set environment variables:**
```bash
heroku config:set DATABASE_URL=postgresql://...
heroku config:set JWT_SECRET=your_secret
heroku config:set NODE_ENV=production
```

3. **Deploy:**
```bash
git push heroku main
```

4. **Run migrations:**
```bash
heroku run npx prisma migrate deploy
heroku run npm run seed
```

### Option 3: AWS EC2 Deployment

1. **Launch EC2 instance:**
   - Ubuntu 22.04 LTS
   - t3.medium or larger
   - Security groups: Allow 80, 443, 3000

2. **SSH into instance:**
```bash
ssh -i your-key.pem ubuntu@your-instance-ip
```

3. **Install dependencies:**
```bash
sudo apt update
sudo apt install -y nodejs npm postgresql postgresql-contrib nginx
```

4. **Setup application:**
```bash
git clone https://github.com/your-org/disasterlink-backend.git
cd disasterlink-backend
npm ci --only=production
```

5. **Configure Nginx reverse proxy:**
```nginx
server {
    listen 80;
    server_name api.disasterlink.in;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

6. **Enable HTTPS with Let's Encrypt:**
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d api.disasterlink.in
```

7. **Setup PM2 for process management:**
```bash
npm install -g pm2
pm2 start src/server.js --name "disasterlink-api"
pm2 startup
pm2 save
```

### Option 4: Google Cloud Run Deployment

1. **Create Dockerfile** (see Docker option above)

2. **Build and push to Container Registry:**
```bash
gcloud auth configure-docker
docker build -t gcr.io/PROJECT_ID/disasterlink-api .
docker push gcr.io/PROJECT_ID/disasterlink-api
```

3. **Deploy to Cloud Run:**
```bash
gcloud run deploy disasterlink-api \
  --image gcr.io/PROJECT_ID/disasterlink-api \
  --platform managed \
  --region us-central1 \
  --set-env-vars DATABASE_URL=postgresql://...,JWT_SECRET=... \
  --allow-unauthenticated
```

## Database Backup Strategy

### Automated backups

**Using pg_dump:**
```bash
#!/bin/bash
BACKUP_DIR="/backups/disasterlink"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")

pg_dump disasterlink_prod | gzip > $BACKUP_DIR/backup_$TIMESTAMP.sql.gz

# Keep only last 30 days of backups
find $BACKUP_DIR -name "backup_*.sql.gz" -mtime +30 -delete
```

**Via cron:**
```bash
0 2 * * * /usr/local/bin/backup-db.sh
```

## Monitoring & Logging

### Application Monitoring

Use New Relic or DataDog:
```bash
npm install newrelic
```

### Logging

Configure Winston:
```bash
npm install winston winston-daily-rotate-file
```

### Error Tracking

```bash
npm install @sentry/node
```

In `src/server.js`:
```javascript
import * as Sentry from "@sentry/node";

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
});
```

## Performance Optimization

### Database
- Add indexes for frequently queried columns ✅ (already in schema)
- Use connection pooling with PgBouncer
- Regular VACUUM and ANALYZE

### Application
- Enable gzip compression
- Implement caching (Redis)
- Use CDN for static files
- Rate limiting on public endpoints

### Redis Setup

```bash
docker run -d -p 6379:6379 redis:latest
```

Install in app:
```bash
npm install redis
```

## Security Hardening

### CORS Configuration
Already configured in `src/app.js` - adjust for production:
```javascript
app.use(cors({
  origin: ['https://app.disasterlink.in'],
  credentials: true
}));
```

### Rate Limiting
```bash
npm install express-rate-limit
```

### SQL Injection Prevention
✅ Already protected via Prisma ORM

### XSS Protection
✅ Already enabled via Helmet middleware

## Monitoring Dashboard

### Create health check endpoint
Already implemented at `GET /api/health`

### Monitor with:
- New Relic
- Datadog
- Prometheus + Grafana
- CloudWatch (AWS)

## Scaling Strategy

### Horizontal Scaling
1. Load balancer (AWS ALB, Nginx)
2. Multiple app instances
3. Shared database
4. Redis for sessions

### Vertical Scaling
- Increase EC2 instance size
- Increase database resources
- Increase memory allocation

## CI/CD Pipeline

### GitHub Actions Example

```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: npm ci --only=production
      
      - name: Generate Prisma Client
        run: npx prisma generate
      
      - name: Run migrations
        run: npx prisma migrate deploy
        env:
          DATABASE_URL: ${{ secrets.PROD_DATABASE_URL }}
      
      - name: Deploy
        run: npm run deploy
        env:
          HEROKU_API_KEY: ${{ secrets.HEROKU_API_KEY }}
```

## Rollback Procedure

If deployment fails:

1. **Revert code:**
```bash
git revert <commit-hash>
git push heroku main
```

2. **Rollback database:**
```bash
# Restore from backup
psql disasterlink_prod < backup.sql
```

3. **Verify:**
```bash
curl https://api.disasterlink.in/api/health
```

## Post-Deployment

- [ ] Test all endpoints
- [ ] Verify database connectivity
- [ ] Check logs for errors
- [ ] Monitor performance metrics
- [ ] Test SMS webhook
- [ ] Test Socket.io connections
- [ ] Verify backups running
- [ ] Configure monitoring alerts

## Support

For deployment issues:
- Check logs: `pm2 logs disasterlink-api`
- Verify environment variables
- Check database connectivity
- Review firewall rules
- Monitor resource usage

---

**Deployment completed successfully! 🚀**
