---
layout: default
title: "Models"
nav_order: 3
has_children: true
description: "Master Odoo's ORM and data modeling"
show_toc: true
---

# Module 2: Models

*Master Odoo's ORM and data modeling - the foundation of every Odoo application*

{% include toc.html %}

## 📋 Module Overview

Models are the heart of Odoo development. They define your data structure, business logic, and database schema.

```mermaid
graph LR
    A[Basic Models] --> B[Field Types]
    B --> C[Relationships]
    C --> D[Computed Fields]
    D --> E[Constraints]
    E --> F[ORM Methods]
```

## Learning Objectives

By the end of this module, you will:
- Create and configure Odoo models
- Use all major field types effectively
- Implement relationships between models
- Create computed and related fields
- Add validation constraints
- Master ORM CRUD operations

## Lessons

{% include lesson_table.html lessons="1:Basic Models:02-models/01-basic-models.md:Create your first Odoo model • Model attributes • Inheritance types:30 min:Beginner|2:Field Types:02-models/02-field-types.md:Char, Integer, Float, Boolean • Date, Datetime • Text, Html • Selection fields:45 min:Beginner|3:Relationships:02-models/03-relationships.md:Many2one, One2many, Many2many • Foreign keys • Relationship navigation:45 min:Intermediate|4:Computed Fields:02-models/04-computed-fields.md:@api.depends decorator • Computed field methods • Store vs non-store:40 min:Intermediate|5:Constraints:02-models/05-constraints.md:SQL constraints • Python constraints • Validation methods:30 min:Intermediate|6:ORM Methods:02-models/06-orm-methods.md:CRUD operations • Search methods • Recordset operations:45 min:Advanced" %}

**Total Duration:** ~4 hours

## ✅ Prerequisites

- Completed Module 1: Fundamentals
- Basic Python knowledge
- Understanding of database concepts

## Getting Started

Start with the first lesson: [Basic Models](./01-basic-models.md)

---

{% include lesson_nav.html 
   prev_url="01-fundamentals/project.md" 
   prev_title="Previous: Fundamentals Capstone Project"
   next_url="02-models/01-basic-models.md" 
   next_title="Start: Basic Models" %}
