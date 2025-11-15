---
layout: default
title: "Advanced"
nav_order: 7
has_children: true
description: "Master workflows, automation, and advanced features"
show_toc: true
---

# Module 6: Advanced Topics

*Master workflows, automation, and advanced Odoo features*

{% include toc.html %}

## 📋 Module Overview

Advanced Odoo development covers workflows, automated actions, scheduled tasks, and wizards. These features enable sophisticated business process automation and user interactions.

```mermaid
graph LR
    A[Workflows] --> B[Automated Actions]
    B --> C[Scheduled Actions]
    C --> D[Wizards]
```

## Learning Objectives

By the end of this module, you will be able to:
- Design and implement business workflows
- Create automated actions and triggers
- Schedule background tasks and cron jobs
- Build interactive wizards and dialogs
- Integrate external systems and APIs

## Lessons

{% include lesson_table.html lessons="1:Workflows:06-advanced/01-workflows.md:State management • Workflow design • Business process automation:45 min:Advanced|2:Automated Actions:06-advanced/02-automated-actions.md:Server actions • Triggers • Email automation • Code execution:40 min:Advanced|3:Scheduled Actions:06-advanced/03-scheduled-actions.md:Cron jobs • Background tasks • Data processing • Performance optimization:35 min:Advanced|4:Wizards:06-advanced/04-wizards.md:TransientModel • Multi-step processes • Data collection • User interaction:40 min:Advanced" %}

**Total Duration:** ~2.5 hours

## ✅ Prerequisites

- Completed Module 5: Security
- Strong Python programming skills
- Understanding of business processes
- Knowledge of Odoo architecture

## Getting Started

Start with the first lesson: [Workflows](./01-workflows.md)

---

{% include lesson_nav.html 
   prev_url="05-security/main.md" 
   prev_title="Previous Module: Security"
   up_url="index.md" 
   up_title="Back to Course"
   next_url="06-advanced/01-workflows.md" 
   next_title="Start: Workflows" %}
