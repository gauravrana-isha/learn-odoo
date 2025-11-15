---
layout: lesson
title: "Development Environment"
parent: "01-fundamentals/main.md"
parent_title: "Fundamentals"
nav_order: 4
description: "Setting up Odoo development environment and tools"
show_toc: true
---

# Development Environment

*Setting up your Odoo development workspace*

## Learning Objectives

- Set up Odoo development environment
- Configure development mode
- Learn essential development tools
- Understand debugging techniques

---

## Development Setup Options

```mermaid
graph TD
    A[Development Setup] --> B[Docker Compose]
    A --> C[Local Installation]
    A --> D[Odoo.sh]
    
    B --> B1[Quick Setup]
    B --> B2[Isolated]
    B --> B3[Easy Reset]
    
    C --> C1[Full Control]
    C --> C2[Better Performance]
    C --> C3[Direct Debugging]
    
    D --> D1[Cloud-based]
    D --> D2[Production-like]
    D --> D3[Automated Deployment]
```

---

## Option 1: Docker Compose (Recommended)

### Setup

You already have this! Your `docker-compose.yml`:

```yaml
version: "3.8"

services:
  db:
    image: postgres:15
    container_name: odoo-db
    environment:
      - POSTGRES_USER=odoo
      - POSTGRES_PASSWORD=odoo
      - POSTGRES_DB=postgres
    ports:
      - "5433:5432"
    volumes:
      - db-data:/var/lib/postgresql/data

  odoo:
    image: odoo:17
    container_name: odoo-app
    depends_on:
      - db
    ports:
      - "8069:8069"
    environment:
      - HOST=db
      - USER=odoo
      - PASSWORD=odoo
    volumes:
      - ./addons:/mnt/extra-addons
      - ./odoo.conf:/etc/odoo/odoo.conf
      - odoo-data:/var/lib/odoo

volumes:
  db-data:
  odoo-data:
```

### Commands

```bash
# Start services
docker-compose up -d

# View logs
docker-compose logs -f odoo

# Restart Odoo (after code changes)
docker-compose restart odoo

# Stop services
docker-compose down

# Reset everything
docker-compose down -v
```

---

## Option 2: Local Installation

### Prerequisites

```bash
# Ubuntu/Debian
sudo apt-get update
sudo apt-get install -y python3-pip python3-dev libxml2-dev libxslt1-dev \
    libldap2-dev libsasl2-dev libjpeg-dev libpq-dev postgresql

# macOS
brew install postgresql python3
```

### Install Odoo

```bash
# Clone Odoo
git clone https://github.com/odoo/odoo.git --depth 1 --branch 17.0
cd odoo

# Install Python dependencies
pip3 install -r requirements.txt

# Create PostgreSQL user
createuser -s odoo

# Run Odoo
./odoo-bin --addons-path=addons,../my_custom_addons --db-filter=^mydb$
```

---

## Configuration File

### odoo.conf

```ini
[options]
# Database
db_host = localhost
db_port = 5432
db_user = odoo
db_password = odoo
db_name = False

# Addons
addons_path = /mnt/extra-addons,/usr/lib/python3/dist-packages/odoo/addons

# Server
http_port = 8069
workers = 2

# Logging
log_level = debug
log_handler = :DEBUG

# Development
dev_mode = reload,qweb,werkzeug,xml

# Security (development only!)
admin_passwd = admin
list_db = True

# Performance
limit_time_cpu = 600
limit_time_real = 1200
```

### Configuration Options Explained

| Option | Description |
|--------|-------------|
| `addons_path` | Comma-separated paths to addon directories |
| `dev_mode` | Enable development features (auto-reload, etc.) |
| `log_level` | Logging verbosity (debug, info, warn, error) |
| `workers` | Number of worker processes (0 for development) |
| `db_filter` | Regex to filter database list |

---

## Development Mode

Enable developer mode for additional features:

```mermaid
graph LR
    A[Settings] --> B[Activate Developer Mode]
    B --> C[Developer Menu]
    C --> D[Edit Views]
    C --> E[View Metadata]
    C --> F[Technical Menu]
    C --> G[Debug Assets]
```

### Enabling Developer Mode

**Method 1: UI**
1. Go to Settings
2. Scroll to bottom
3. Click "Activate the developer mode"

**Method 2: URL**
Add `?debug=1` to URL: `http://localhost:8069/web?debug=1`

**Method 3: Assets Debug**
Add `?debug=assets` for unminified JS/CSS

### Developer Mode Features

- **Edit Views:** Directly edit XML views from UI
- **View Metadata:** See technical information
- **Technical Menu:** Access to all technical settings
- **Field Information:** See field technical names
- **View Inheritance:** See view inheritance chain

---

## Essential Tools

### 1. IDE Setup (VS Code)

**Recommended Extensions:**
```json
{
  "recommendations": [
    "ms-python.python",
    "ms-python.vscode-pylance",
    "redhat.vscode-xml",
    "odoo.odoo-snippets",
    "jigar-patel.odoosnippets"
  ]
}
```

**settings.json:**
```json
{
  "python.linting.enabled": true,
  "python.linting.pylintEnabled": true,
  "python.formatting.provider": "black",
  "files.associations": {
    "*.xml": "xml"
  },
  "[python]": {
    "editor.tabSize": 4
  },
  "[xml]": {
    "editor.tabSize": 2
  }
}
```

### 2. Database Management

**pgAdmin** or **DBeaver** for PostgreSQL:

```bash
# Connection details
Host: localhost
Port: 5433 (or 5432)
Database: your_db_name
Username: odoo
Password: odoo
```

### 3. Browser DevTools

Essential for frontend debugging:
- **Console:** JavaScript errors
- **Network:** API calls
- **Elements:** DOM inspection
- **Sources:** JavaScript debugging

---

## Debugging Techniques

### Python Debugging

**Method 1: Print Statements**
```python
import logging
_logger = logging.getLogger(__name__)

class MyModel(models.Model):
    _name = 'my.model'
    
    def my_method(self):
        _logger.info('Debug: %s', self.name)
        print(f"Debug: {self.name}")  # Also works
```

**Method 2: pdb (Python Debugger)**
```python
def my_method(self):
    import pdb; pdb.set_trace()
    # Execution will pause here
    result = self.calculate_something()
    return result
```

**Method 3: VS Code Debugger**

Create `.vscode/launch.json`:
```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Odoo",
      "type": "python",
      "request": "launch",
      "program": "/usr/bin/odoo",
      "args": [
        "--config=/etc/odoo/odoo.conf",
        "--dev=all"
      ],
      "console": "integratedTerminal"
    }
  ]
}
```

### XML Debugging

**View Inheritance Chain:**
```python
# In developer mode, on any view
# Click bug icon → View Inheritance
```

**Check XML Syntax:**
```bash
# Validate XML file
xmllint --noout your_file.xml
```

---

## Development Workflow

```mermaid
graph TD
    A[Write Code] --> B[Restart Server]
    B --> C[Update Module]
    C --> D[Test Changes]
    D --> E{Works?}
    E -->|No| F[Check Logs]
    F --> A
    E -->|Yes| G[Commit Changes]
    G --> H[Next Feature]
```

### Typical Development Cycle

1. **Write Code:** Edit Python/XML files
2. **Restart Server:** `docker-compose restart odoo`
3. **Update Module:** Apps → Update (or `-u module_name`)
4. **Test:** Verify functionality
5. **Debug:** Check logs if issues
6. **Commit:** Save working changes

---

## Module Update Methods

### Method 1: UI
```
Apps → Search module → Update
```

### Method 2: Command Line
```bash
# Docker
docker exec -it odoo-app odoo -u my_module -d mydb --stop-after-init

# Local
./odoo-bin -u my_module -d mydb --stop-after-init
```

### Method 3: Auto-reload (Development)
```ini
# In odoo.conf
dev_mode = reload,qweb,werkzeug,xml
```

---

## Logging and Monitoring

### Log Levels

```python
import logging
_logger = logging.getLogger(__name__)

_logger.debug('Detailed information')
_logger.info('General information')
_logger.warning('Warning message')
_logger.error('Error occurred')
_logger.exception('Error with traceback')
```

### View Logs

```bash
# Docker
docker-compose logs -f odoo

# Filter by level
docker-compose logs -f odoo | grep ERROR

# Local
tail -f /var/log/odoo/odoo.log
```

---

## Common Development Issues

### Issue 1: Module Not Appearing

**Solution:**
```bash
# Update app list
Apps → Update Apps List

# Or restart with update
docker-compose restart odoo
```

### Issue 2: Changes Not Reflecting

**Solution:**
```bash
# Clear browser cache
# Restart Odoo
docker-compose restart odoo

# Update module
Apps → Update module
```

### Issue 3: Database Lock

**Solution:**
```sql
-- Connect to PostgreSQL
SELECT pg_terminate_backend(pid) 
FROM pg_stat_activity 
WHERE datname = 'your_db_name';
```

### Issue 4: Import Errors

**Solution:**
```python
# Check __init__.py files
# Verify import order
# Check for circular imports
```

---

## Performance Tips

### Development

```ini
# odoo.conf for development
workers = 0              # Single process for debugging
max_cron_threads = 0     # Disable cron during dev
dev_mode = all           # Enable all dev features
```

### Production

```ini
# odoo.conf for production
workers = 4              # Multiple workers
max_cron_threads = 2     # Enable cron
dev_mode = False         # Disable dev features
log_level = info         # Less verbose logging
```

---

## Useful Commands

```bash
# Create new database
docker exec -it odoo-app odoo -d newdb -i base --stop-after-init

# Install module
docker exec -it odoo-app odoo -d mydb -i my_module --stop-after-init

# Update module
docker exec -it odoo-app odoo -d mydb -u my_module --stop-after-init

# Shell access
docker exec -it odoo-app odoo shell -d mydb

# Database backup
docker exec -it odoo-db pg_dump -U odoo mydb > backup.sql

# Database restore
docker exec -i odoo-db psql -U odoo mydb < backup.sql
```

---

## Key Takeaways

- Docker Compose is easiest for development
- Enable developer mode for additional features
- Use proper logging instead of print statements
- Restart server after Python changes
- Update module after XML changes
- Use IDE debugger for complex issues

---

## Practice Exercise

Set up your development environment:

1. ✅ Verify Docker setup is working
2. ✅ Enable developer mode
3. ✅ Configure VS Code with extensions
4. ✅ Create a test module
5. ✅ Practice updating the module
6. ✅ View logs and debug

---

{% include quiz.html 
   title="Development Environment Quiz"
   questions="What is the recommended development setup for Odoo?|Which parameter enables developer mode in Odoo?|What command updates a module via command line?|Which log level shows the most detailed information?"
   answers="Docker Compose - provides quick setup, isolation, and easy reset capabilities|--dev=all parameter enables developer mode with auto-reload and additional debugging features|odoo -u module_name -d database_name updates a specific module|DEBUG log level shows the most detailed information including SQL queries and detailed execution flow" %}

---

## Pro Tips

- Use `--dev=all` for auto-reload during development
- Keep separate databases for development and testing
- Use git for version control from day one
- Create database backups before major changes
- Use meaningful commit messages

---

## 🔗 Additional Resources

- [Odoo Documentation](https://www.odoo.com/documentation/17.0/)
- [Odoo Developer Tutorials](https://www.odoo.com/documentation/17.0/developer/tutorials.html)
- [VS Code Odoo Extensions](https://marketplace.visualstudio.com/search?term=odoo&target=VSCode)

---

**Congratulations!** You've completed the Fundamentals lessons. Ready to apply what you've learned?

{% include lesson_nav.html 
   prev_url="01-fundamentals/03-module-structure.md" 
   prev_title="Module Structure"
   up_url="01-fundamentals/main.md" 
   up_title="Module Overview"
   next_url="01-fundamentals/project.md" 
   next_title="Capstone Project: Library Management" %}
