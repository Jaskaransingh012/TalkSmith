# 05: Deployment & Production Setup

**Last Updated:** March 31, 2026

---

## 🚀 Local Development

### Prerequisites
- Node.js 18+
- MongoDB running locally or MongoDB Atlas connection
- Git

### Setup
```bash
# Clone repository
git clone https://github.com/yourname/talksmith.git
cd talksmith

# Backend setup
cd server
npm install
cp .env.example .env

# Edit .env with your credentials
# - MONGO_URI
# - ELEVENLABS_API_KEY
# - OPENAI_API_KEY
# - JWT_SECRET
# - etc.

# Start backend
npm start
# → Backend runs on http://localhost:4000

# In another terminal: Frontend
cd ../frontend
npm install
npm run dev
# → Frontend runs on http://localhost:3000
```

---

## ☁️ Production Deployment

### Option 1: Heroku (Easiest)

```bash
# Install Heroku CLI
npm install -g heroku

# Login
heroku login

# Create app
heroku create talksmith-backend

# Set environment variables
heroku config:set MONGO_URI=mongodb+srv://...
heroku config:set ELEVENLABS_API_KEY=...
heroku config:set OPENAI_API_KEY=...
heroku config:set JWT_SECRET=...

# Deploy
git push heroku main

# Check logs
heroku logs --tail
```

### Option 2: AWS EC2 + Node.js

```bash
# SSH into EC2 instance
ssh -i your-key.pem ec2-user@your-ip

# Install Node + MongoDB
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
sudo yum install nodejs

# Clone repository
git clone https://github.com/yourname/talksmith.git
cd talksmith/server

# Install & configure
npm install
cp .env.example .env
# Edit .env

# Use PM2 for process management
npm install -g pm2
pm2 start index.js --name "talksmith"
pm2 startup
pm2 save

# Check status
pm2 status
```

### Option 3: Docker + Kubernetes

```dockerfile
# Dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 4000
CMD ["node", "index.js"]
```

```bash
# Build & run
docker build -t talksmith-backend .
docker run -p 4000:4000 \
  -e MONGO_URI=mongodb+srv://... \
  -e JWT_SECRET=... \
  talksmith-backend
```

---

## 🔒 Environment Variables

Create `.env` file in server directory:

```
# Server
PORT=4000
NODE_ENV=production
CORS_ORIGIN=https://yourdomain.com

# Database
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/talksmith?retryWrites=true&w=majority

# Authentication
JWT_SECRET=your-super-secret-key-min-32-chars
JWT_EXPIRY=7d

# APIs
OPENAI_API_KEY=sk-...
ELEVENLABS_API_KEY=...
GOOGLE_CLOUD_KEY={"type":"service_account",...}
HUGGINGFACE_API_KEY=hf_...

# Provider Selection
LLM_PROVIDER=openai
STT_PROVIDER=elevenlabs
TTS_PROVIDER=elevenlabs

# Logging
LOG_LEVEL=info
```

---

## ✅ Pre-Production Checklist

- [ ] All environment variables configured
- [ ] Database backups enabled (MongoDB Atlas)
- [ ] HTTPS/SSL certificate installed
- [ ] CORS properly configured (not `*`)
- [ ] JWT secret is strong (> 32 chars)
- [ ] API keys stored securely (not in code)
- [ ] Rate limiting enabled
- [ ] Error handling middleware active
- [ ] Logging configured
- [ ] Monitoring/alerts setup (optional but recommended)

---

## 📊 Monitoring & Observability

### Application Health

```bash
# Check health endpoint
curl https://api.yourdomain.com/health

# Response (should be 2xx)
{
  "status": "ok",
  "ts": "2026-03-31T..."
}
```

### Database Monitoring

```bash
# MongoDB Atlas Dashboard
# → Metrics
#   ├─ Query Performance
#   ├─ Connection Pools
#   ├─ Disk Usage
#   └─ CPU Usage
```

### Log Analysis

```bash
# View logs
heroku logs --tail              # Heroku
pm2 logs                        # PM2
docker logs container-id       # Docker
```

---

## 🔄 Updates & Rollback

### Deploy New Version

```bash
# Test locally first
npm test

# Commit code
git add .
git commit -m "Feature: Add real-time feedback"
git push origin main

# Deploy (automatically triggered if CI/CD configured)
# OR manually:
git push heroku main
```

### Rollback

```bash
# Heroku rollback
heroku releases
heroku rollback v5

# Manual rollback
git revert <commit-hash>
git push heroku main
```

---

## 📈 Scaling

### Database Scaling

```
MongoDB Atlas → Cluster Tier
├─ M0 (Free): Dev/test only
├─ M2: ~500 MB, 1,000 connections
├─ M5: ~5 GB, 3,000 connections
├─ M10: ~10 GB, 5,000 connections
└─ M30+: Production
```

### Application Scaling

```
Heroku:
├─ Free Dyno: Single process, sleeps after 30min
├─ Standard 1X: 512 MB RAM
├─ Standard 2X: 1 GB RAM
└─ Performance: Multi-core, 2.5 GB RAM

AWS:
├─ t2.micro: 1 vCPU, 1 GB RAM
├─ t2.small: 1 vCPU, 2 GB RAM
└─ t2.medium: 2 vCPU, 4 GB RAM
```

---

## 🚨 Troubleshooting Deployment

| Issue | Cause | Fix |
|-------|-------|-----|
| **503 Service Unavailable** | Backend down | Restart dyno: `heroku restart` |
| **Connection refused** | Port not exposed | Check PORT env var, update Dockerfile |
| **Database connection failed** | Invalid MONGO_URI | Update MONGO_URI, verify IP whitelist |
| **Memory exceeded** | Memory leak or spike | Scale up dyno type, check logs |
| **Rate limiting 429** | Too many requests | Increase rate limits or add caching |

---

## 📚 Additional Resources

- [Heroku Node.js Guide](https://devcenter.heroku.com/articles/nodejs-support)
- [AWS EC2 Setup](https://docs.aws.amazon.com/ec2/)
- [MongoDB Atlas Docs](https://docs.atlas.mongodb.com/)
- [Docker Best Practices](https://docs.docker.com/develop/dev-best-practices/)

---

**Next Doc:** [06-TROUBLESHOOTING.md](06-TROUBLESHOOTING.md) — Common issues & fixes
