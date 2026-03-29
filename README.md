# E-Commerce Platform - Full Documentation

Welcome to the E-Commerce Platform! 🚀

## 📚 Documentation

All project documentation has been organized in the `docs/` folder. **Start here:**

- **[📖 Documentation Index](./docs/DOCUMENTATION_INDEX.md)** ← Start here for complete guide
- **[🚀 README](./docs/README.md)** - Project overview  
- **[⚙️ Setup Guide](./docs/SETUP.md)** - Installation & quick start
- **[📚 API Reference](./docs/API.md)** - All endpoints
- **[🏗️ Architecture](./docs/ARCHITECTURE.md)** - System design
- **[🚀 Deployment](./docs/DEPLOYMENT.md)** - Production guide
- **[🐛 Troubleshooting](./docs/TROUBLESHOOTING.md)** - Common issues & fixes

## ⚡ Quick Start

```bash
# Using Docker (recommended)
docker-compose up

# Access at: http://localhost:3000
```

### Run backend integration tests (PostgreSQL + MongoDB)

With Docker installed:

```bash
./scripts/run-tests.sh
```

This starts only the database containers, runs `dbSetup.js`, then `npm test` in `backend/`. CI runs the same checks on push via [`.github/workflows/ci.yml`](./.github/workflows/ci.yml).

## 📂 Project Structure

```
interviewTest/
├── 📁 docs/              ← All documentation
├── 📁 backend/           ← Node.js + Express API
├── 📁 frontend/          ← Next.js + React App
├── docker-compose.yml    ← Multi-container setup
└── README.md             ← This file
```

## 🔗 Quick Links

| Need | Link |
|------|------|
| **Getting started** | [SETUP.md](./docs/SETUP.md) |
| **API endpoints** | [API.md](./docs/API.md) |
| **System design** | [ARCHITECTURE.md](./docs/ARCHITECTURE.md) |
| **Deploy to production** | [DEPLOYMENT.md](./docs/DEPLOYMENT.md) |
| **Troubleshooting** | [TROUBLESHOOTING.md](./docs/TROUBLESHOOTING.md) |
| **All documentation** | [DOCUMENTATION_INDEX.md](./docs/DOCUMENTATION_INDEX.md) |

---

**For complete information, see [docs/README.md](./docs/README.md)**
