---
title: "Development Guide"
layout: page
permalink: /guide.html
---

## Development Guide

Complete guide to tools and technologies used in this Odoo course.

## Quick Setup

```bash
# Clone repository
git clone <repo-url>
cd odoo

# Start all services
docker-compose up -d

# Access applications
# Odoo: http://localhost:8069
# Docs: http://localhost:4000
```

## Core Technologies

### Docker
Containerization platform running all services.

**Key Commands:**
```bash
docker-compose up -d      # Start services
docker-compose down       # Stop services
docker-compose logs -f    # View logs
```

[→ Full Docker Guide]({% link docker.md %})

---

### PostgreSQL
Database backend for Odoo.

**Connection:**
- Host: `localhost`
- Port: `5433`
- User: `odoo`
- Password: `odoo`

**Commands:**
```bash
# Access database
docker exec -it odoo-db psql -U odoo -d postgres

# Backup
docker exec odoo-db pg_dump -U odoo odoo_db > backup.sql

# Restore
docker exec -i odoo-db psql -U odoo odoo_db < backup.sql
```

---

### Odoo
Python-based ERP framework.

**Access:** http://localhost:8069

**Module Development:**
```bash
# Create module
docker exec -it odoo-app odoo scaffold module_name /mnt/extra-addons

# Install module
docker exec -it odoo-app odoo -i module_name -d odoo_db

# Update module
docker exec -it odoo-app odoo -u module_name -d odoo_db
```

---

### Jekyll
Static site generator for documentation.

**Access:** http://localhost:4000

**Commands:**
```bash
# Start server
docker-compose up -d jekyll

# Local development
cd learn
bundle exec jekyll serve
```

[→ Full Jekyll Guide]({% link jekyll.md %})

---

### Ruby & Gems
Jekyll dependencies managed via Bundler.

**Installed Gems:**
- `jekyll` - Static site generator
- `just-the-docs` - Documentation theme
- `jekyll-seo-tag` - SEO optimization
- `jekyll-mermaid` - Diagram support
- `jekyll-sitemap` - Sitemap generation
- `jekyll-feed` - RSS feed

**Commands:**
```bash
# Install dependencies
bundle install

# Update gems
bundle update

# Check versions
bundle list
```

---

### Python
Odoo is built with Python 3.10+.

**Key Libraries:**
- `odoo` - Framework
- `psycopg2` - PostgreSQL adapter
- `werkzeug` - WSGI toolkit
- `lxml` - XML processing

**Development:**
```bash
# Access Python shell
docker exec -it odoo-app python3

# Odoo shell
docker exec -it odoo-app odoo shell -d odoo_db
```

---

## Project Structure

```
odoo/
├── docker-compose.yml       # Service definitions
├── odoo.conf               # Odoo configuration
├── addons/                 # Custom modules
│   ├── fleet_custom/
│   └── fleet_portal/
└── learn/                  # Documentation site
    ├── _config.yml         # Jekyll config
    ├── _layouts/           # Page templates
    ├── _includes/          # Components
    ├── assets/             # CSS/JS
    ├── 01-fundamentals/    # Course modules
    ├── 02-models/
    ├── 03-views/
    ├── 04-business-logic/
    ├── 05-security/
    ├── 06-advanced/
    ├── 07-frontend/
    ├── 08-practical-projects/
    └── resources/          # Guides
```

---

## Development Workflow

### 1. Start Environment
```bash
docker-compose up -d
```

### 2. Create Module
```bash
# Scaffold new module
docker exec -it odoo-app odoo scaffold my_module /mnt/extra-addons

# Edit files in addons/my_module/
```

### 3. Install Module
```bash
# Update module list
docker-compose restart odoo

# Install via UI or CLI
docker exec -it odoo-app odoo -i my_module -d odoo_db
```

### 4. Develop & Test
```bash
# Watch logs
docker-compose logs -f odoo

# Update after changes
docker exec -it odoo-app odoo -u my_module -d odoo_db --stop-after-init
docker-compose restart odoo
```

### 5. Document
```bash
# Edit documentation
vim learn/module-docs.md

# Preview at http://localhost:4000
```

---

## 🐛 Troubleshooting

### Services won't start
```bash
# Check status
docker-compose ps

# View logs
docker-compose logs

# Restart
docker-compose restart
```

### Module not appearing
```bash
# Update module list
docker-compose restart odoo

# Check addons path
docker exec -it odoo-app odoo --addons-path=/mnt/extra-addons --stop-after-init
```

### Database issues
```bash
# Reset database
docker-compose down -v
docker-compose up -d
```

### Jekyll build errors
```bash
# Clear cache
rm -rf learn/_site learn/.jekyll-cache

# Rebuild
docker-compose restart jekyll
```

---

## Additional Resources

### Course Materials
- [Cheatsheet]({% link resources/cheatsheet.md %}) - Quick reference
- [Best Practices]({% link resources/best-practices.md %}) - Coding standards
- [Common Patterns]({% link resources/common-patterns.md %}) - Reusable patterns
- [Design System]({% link design.md %}) - UI components

### External Documentation
- [Odoo Documentation](https://www.odoo.com/documentation/17.0/)
- [Docker Documentation](https://docs.docker.com/)
- [Jekyll Documentation](https://jekyllrb.com/docs/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)

### Tools
- [Docker Guide]({% link docker.md %}) - Container management
- [Jekyll Guide]({% link jekyll.md %}) - Site generation

---

## Tips

- **Always restart Odoo** after module changes
- **Use `--dev=all`** for auto-reload during development
- **Backup database** before major changes
- **Check logs** when debugging issues
- **Use Odoo shell** for quick testing

---

{% include lesson_nav.html 
   prev_url="jekyll.md" 
   prev_title="Jekyll Guide"
   next_url="index.md" 
   next_title="Back to Course" %}
