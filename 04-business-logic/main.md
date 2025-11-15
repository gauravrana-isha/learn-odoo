---
layout: default
title: "Business Logic"
nav_order: 5
has_children: true
description: "Implement complex business rules and workflows"
show_toc: true
---

# Module 4: Business Logic

*Implement complex business rules and workflows*

{% include toc.html %}

## 📋 Module Overview

Business logic is the heart of any Odoo application. This module covers decorators, onchange methods, CRUD operations, and recordset manipulation to implement complex business rules.

```mermaid
graph LR
    A[Decorators] --> B[Onchange Methods]
    B --> C[CRUD Operations]
    C --> D[Recordsets]
```

## Learning Objectives

By the end of this module, you will be able to:
- Use API decorators effectively
- Implement onchange methods for dynamic forms
- Master CRUD operations and business workflows
- Work with recordsets and collections
- Handle complex business logic scenarios

## Lessons

{% include lesson_table.html lessons="1:Decorators:04-business-logic/01-decorators.md:@api.model, @api.depends • @api.constrains • Method types:30 min:Intermediate|2:Onchange Methods:04-business-logic/02-onchange-methods.md:Dynamic field updates • Domain manipulation • Warning messages:35 min:Intermediate|3:CRUD Operations:04-business-logic/03-crud-operations.md:Business logic in CRUD • Workflow implementation • State management:40 min:Intermediate|4:Recordsets:04-business-logic/04-recordsets.md:Recordset operations • Filtering and mapping • Performance optimization:35 min:Advanced" %}

**Total Duration:** ~2.5 hours

## ✅ Prerequisites

- Completion of Module 3 (Views)
- Understanding of Python programming
- Knowledge of Odoo model structure

## Getting Started

Start with the first lesson: [Decorators](./01-decorators.md)

---

{% include lesson_nav.html 
   prev_url="03-views/main.md" 
   prev_title="Previous Module: Views"
   up_url="index.md" 
   up_title="Back to Course"
   next_url="04-business-logic/01-decorators.md" 
   next_title="Start: Decorators" %}
