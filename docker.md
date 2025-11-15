---
title: "Docker Guide"
layout: page
permalink: /docker.html
---

## Docker Guide

Essential Docker commands for this Odoo course project.

## Quick Start

```bash
# Start all services
docker-compose up -d

# Stop all services
docker-compose down

# View logs
docker-compose logs -f
```

## Services

| Service | Container | Port | Purpose |
|---------|-----------|------|---------|
| **PostgreSQL** | `odoo-db` | 5433 | Database |
| **Odoo** | `odoo-app` | 8069 | Application |
| **Jekyll** | `odoo-docs` | 4000 | Documentation |

## Common Commands

### Container Management

```bash
# Start specific service
docker-compose up -d odoo

# Restart service
docker-compose restart odoo

# Stop service
docker-compose stop odoo

# Remove containers and volumes
docker-compose down -v
```

### Logs & Debugging

```bash
# View all logs
docker-compose logs

# Follow logs
docker-compose logs -f odoo

# Last 100 lines
docker-compose logs --tail=100 odoo
```

### Execute Commands

```bash
# Odoo shell
docker exec -it odoo-app odoo shell -d odoo_db

# PostgreSQL
docker exec -it odoo-db psql -U odoo -d postgres

# Container bash
docker exec -it odoo-app bash
```

### Module Management

```bash
# Update module list
docker exec -it odoo-app odoo -u all -d odoo_db --stop-after-init

# Install module
docker exec -it odoo-app odoo -i module_name -d odoo_db --stop-after-init

# Upgrade module
docker exec -it odoo-app odoo -u module_name -d odoo_db --stop-after-init
```

## Database Operations

```bash
# Backup database
docker exec odoo-db pg_dump -U odoo odoo_db > backup.sql

# Restore database
docker exec -i odoo-db psql -U odoo odoo_db < backup.sql

# List databases
docker exec odoo-db psql -U odoo -c "\l"
```

## Troubleshooting

### Container won't start
```bash
# Check status
docker-compose ps

# View errors
docker-compose logs odoo

# Rebuild
docker-compose up -d --build odoo
```

### Port already in use
```bash
# Find process
lsof -i :8069

# Kill process
kill -9 <PID>
```

### Reset everything
```bash
# Stop and remove all
docker-compose down -v

# Remove images
docker-compose down --rmi all

# Start fresh
docker-compose up -d
```

## 🔗 Access URLs

- **Odoo**: http://localhost:8069
- **Documentation**: http://localhost:4000
- **PostgreSQL**: localhost:5433

---

{% include lesson_nav.html 
   prev_url="index.md" 
   prev_title="Back to Course"
   next_url="guide.md" 
   next_title="Development Guide" %}
