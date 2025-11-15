---
layout: default
title: "Views"
nav_order: 4
has_children: true
description: "Create beautiful and functional user interfaces"
show_toc: true
---

# Module 3: Views

*Master creating user interfaces in Odoo*

{% include toc.html %}

## 📋 Module Overview

Views define how users interact with your data. Learn to create beautiful, functional interfaces that make your Odoo applications user-friendly and efficient.

```mermaid
graph LR
    A[Form Views] --> B[Tree Views]
    B --> C[Kanban Views]
    C --> D[Search Views]
    D --> E[Other Views]
```

## Learning Objectives

By the end of this module, you will:
- Create comprehensive form views with proper layouts
- Design efficient tree/list views for data browsing
- Build engaging kanban views for visual workflows
- Implement powerful search views with filters and grouping
- Use specialized views like calendar, pivot, and graph views

## Lessons

{% include lesson_table.html lessons="1:Form Views:03-views/01-form-views.md:Create detailed record forms • Field layouts • Notebooks and pages • Actions and buttons:45 min:Beginner|2:Tree Views:03-views/02-tree-views.md:List and table views • Column configuration • Actions and decorations:30 min:Beginner|3:Kanban Views:03-views/03-kanban-views.md:Card-based views • QWeb templates • Drag and drop • Visual workflows:40 min:Intermediate|4:Search Views:03-views/04-search-views.md:Filters and grouping • Search domains • Custom filters:35 min:Intermediate|5:Other Views:03-views/05-other-views.md:Calendar, Pivot, Graph views • Specialized interfaces • Reporting views:30 min:Advanced" %}

**Total Duration:** ~3-4 hours

## ✅ Prerequisites

- Completed Module 2: Models
- Understanding of XML structure
- Basic knowledge of web interfaces

## Getting Started

Start with the first lesson: [Form Views](./01-form-views.md)

---

{% include lesson_nav.html 
   prev_url="02-models/main.md" 
   prev_title="Previous Module: Models"
   up_url="index.md" 
   up_title="Back to Course"
   next_url="03-views/01-form-views.md" 
   next_title="Start: Form Views" %}
