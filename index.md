---
title: "Odoo Course"
nav_order: 1
description: "Learn Odoo development from basics to advanced"
permalink: /
layout: default
show_toc: true
---


# Odoo Course
A project-based guide to the fundamentals of Odoo development.
{% include toc.html %}

## What You'll Learn

This comprehensive course takes you from **complete beginner** to **Odoo developer** through hands-on projects and practical examples. By the end, you'll be able to build custom Odoo modules, integrate with external systems, and deploy production-ready applications.

### Key Skills
- **Backend Development**: Models, Views, Controllers, Business Logic
- **Frontend Development**: QWeb Templates, JavaScript Framework, Portal Development  
- **Database Design**: ORM, Relationships, Constraints, Performance Optimization
- **Security**: Access Rights, Record Rules, User Management
- **Integration**: APIs, Webhooks, External System Connections
- **Deployment**: Docker, Production Setup, Performance Tuning

## Course Structure

This course is structured into 8 progressive modules with hands-on projects. Each lesson builds upon the previous one, so it's recommended to follow them in order.

```mermaid
graph LR
    A[01 Fundamentals] --> B[02 Models]
    B --> C[03 Views]
    C --> D[04 Business Logic]
    D --> E[05 Security]
    E --> F[06 Advanced]
    F --> G[07 Frontend]
    G --> H[08 Practical Projects]
```

## Learning Path

{% include lesson_table.html lessons="1:Fundamentals:01-fundamentals/main.md:What is Odoo • Architecture overview • Module structure • Development environment setup:2-3 hours:Beginner|2:Models:02-models/main.md:Basic models • Field types • Relationships (Many2one, One2many, Many2many) • Computed fields • Constraints • ORM methods:4-5 hours:Beginner to Intermediate|3:Views:03-views/main.md:Form views • Tree/List views • Kanban views • Search views • Other view types:3-4 hours:Intermediate|4:Business Logic:04-business-logic/main.md:API decorators • Onchange methods • CRUD operations • Recordset operations:3-4 hours:Intermediate|5:Security:05-security/main.md:Access rights • Record rules • Groups and permissions:2-3 hours:Intermediate|6:Advanced Topics:06-advanced/main.md:Workflows and state management • Automated actions • Scheduled actions • Wizards:4-5 hours:Advanced|7:Frontend Development:07-frontend/main.md:Controllers and routing • Portal development • QWeb templates • JavaScript framework:4-5 hours:Advanced|8:Practical Projects:08-practical-projects/main.md:Simple Todo App • Library Management System • Fleet Maintenance System:8-10 hours:All levels" %}


## Quick Start Guide

### Option 1: Docker Setup (Recommended)
```bash
git clone https://github.com/your-username/odoo-course.git
cd odoo-course
docker-compose up -d
```
**Access:** http://localhost:8069

### Option 2: Local Installation
```bash
pip install odoo
odoo --addons-path=./addons --db-filter=^odoo_course$
```
**Access:** http://localhost:8069

---

## Additional Resources

### Development Tools
- [Development Guide]({% link guide.md %}) - Complete setup and workflow guide
- [Docker Guide]({% link docker.md %}) - Container management
- [Jekyll Guide]({% link jekyll.md %}) - Documentation site

### Learning Resources
- [Cheatsheet]({% link resources/cheatsheet.md %}) - Quick reference guide
- [Best Practices]({% link resources/best-practices.md %}) - Coding standards and patterns
- [Common Patterns]({% link resources/common-patterns.md %}) - Reusable code patterns

## Getting Started

1. Make sure you have Odoo running (Docker or local installation)
2. Start with [Module 1: Fundamentals]({% link 01-fundamentals/main.md %})
3. Follow each lesson in order
4. Complete the exercises in each lesson
5. Build the practical projects to solidify your learning

## How to Use This Course

- **Read** the theory and examples
- **Type** the code yourself (don't copy-paste)
- **Experiment** with variations
- **Build** the projects
- **Reference** the cheatsheet when needed

---

## Prerequisites

- Basic Python knowledge
- Understanding of MVC architecture
- Familiarity with XML
- Basic SQL knowledge (helpful but not required)

## Development Environment

This course assumes you have:
- Odoo 17+ running (Docker or local)
- A code editor (VS Code recommended)
- PostgreSQL database
- Git for version control

---

## Required Knowledge

- **Python**: Basic to intermediate (functions, classes, decorators)
- **Web Development**: HTML, CSS, basic JavaScript
- **Databases**: Basic SQL and relational database concepts
- **Command Line**: Basic terminal/command prompt usage

---

**Ready to start your Odoo development journey?** 

{% include lesson_nav.html 
   next_url="01-fundamentals/main.md" 
   next_title="Begin Module 1: Fundamentals" %}


