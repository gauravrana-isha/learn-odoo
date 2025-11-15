---
layout: default
title: "Fundamentals"
nav_order: 2
has_children: true
description: "Learn the basics of Odoo architecture and development environment"
show_toc: true
---

# Module 1: Fundamentals

*Master the foundational concepts of Odoo development*

{% include toc.html %}

## Module Content

```mermaid
graph LR
    A[What is Odoo?] --> B[Architecture]
    B --> C[Module Structure]
    C --> D[Dev Environment]
    D --> E[First Module]
```

{% include lesson_table.html lessons="1:What is Odoo?:01-fundamentals/01-what-is-odoo.md:ERP basics • Odoo ecosystem • Key features and benefits:30 min:Beginner|2:Architecture:01-fundamentals/02-architecture.md:MVC pattern • Framework structure • Three-tier architecture:45 min:Beginner|3:Module Structure:01-fundamentals/03-module-structure.md:Files and folders • Manifest configuration • Best practices:45 min:Beginner|4:Development Environment:01-fundamentals/04-development-environment.md:Setup and tools • Debugging techniques • Development workflow:60 min:Beginner|5:Capstone Project:01-fundamentals/project.md:Build a complete Library Management System • Apply all fundamentals concepts:3-4 hours:Beginner" %}

## What You'll Build

In this module, you'll create your first Odoo module:
- **Hello World Module** - Basic module structure
- **Custom Menu Item** - Navigation and views
- **Simple Model** - Database interaction
- **Basic View** - User interface

## Key Concepts

{% include concept_grid.html concepts="ERP Fundamentals:Business process automation,Integrated application suite,Data consistency and workflow|Odoo Framework:Python-based architecture,PostgreSQL database,Web-based interface,Modular design|Development Approach:Module-based development,MVC architecture pattern,Configuration over coding,Extensibility and customization" %}


## Quick Links

- **[Course Home]({% link index.md %})** - Return to main course
- **[Capstone Project]({% link 01-fundamentals/project.md %})** - Library Management System
- **[Next Module: Models]({% link 02-models/main.md %})** - Continue learning
- **[Resources]({% link resources/cheatsheet.md %})** - Reference materials

---

**Ready to start?** Complete the 4 lessons, then build the capstone project to apply your knowledge.

{% include lesson_nav.html 
   prev_url="index.md" 
   prev_title="Course Home"
   next_url="01-fundamentals/01-what-is-odoo.md" 
   next_title="Begin: What is Odoo?" %}
