---
layout: default
title: "Security"
nav_order: 6
has_children: true
description: "Implement access control and permissions"
show_toc: true
---

# Module 5: Security

*Implement access control and permissions*

{% include toc.html %}

## 📋 Module Overview

Security is crucial in any business application. This module covers Odoo's comprehensive security framework including access rights, record rules, and user groups.

```mermaid
graph LR
    A[Access Rights] --> B[Record Rules]
    B --> C[Groups]
```

## Learning Objectives

By the end of this module, you will be able to:
- Configure access rights and permissions
- Implement record-level security rules
- Manage user groups and categories
- Design secure multi-tenant applications
- Handle security in custom modules

## Lessons

{% include lesson_table.html lessons="1:Access Rights:05-security/01-access-rights.md:Model access control • CRUD permissions • Field-level security:25 min:Intermediate|2:Record Rules:05-security/02-record-rules.md:Row-level security • Domain filtering • Multi-company rules:35 min:Intermediate|3:Groups:05-security/03-groups.md:User group management • Permission inheritance • Custom groups:30 min:Intermediate" %}

**Total Duration:** ~1.5 hours

## ✅ Prerequisites

- Completion of Module 4 (Business Logic)
- Understanding of user management concepts
- Knowledge of domain expressions

## Getting Started

Start with the first lesson: [Access Rights](./01-access-rights.md)

---

{% include lesson_nav.html 
   prev_url="04-business-logic/main.md" 
   prev_title="Previous Module: Business Logic"
   up_url="index.md" 
   up_title="Back to Course"
   next_url="05-security/01-access-rights.md" 
   next_title="Start: Access Rights" %}
