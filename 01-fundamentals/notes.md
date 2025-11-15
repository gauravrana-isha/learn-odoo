---
title: "Module 1 Notes"
parent: "Fundamentals"
nav_order: 6
description: "Notes of Fundamentals Module"
layout: page
---

# Module 1: Fundamentals

Notes

Odoo is an Enterprise Resource Planning software that provides readymate solution for some of the most common industry usecases like
- CRM
- Sales
- Inventory
- HR 
- Website & E-commerce 
- Marketting & Events 


Odoo integrates all the business processes into one software and acts as nervous system of business 

## How does odoo work?

```mermaid
graph LR
    subgraph "Client Layer"
        A[Web Browser]
        B[Mobile App]
    end 

    subgraph "Applciation Layer"
        C[Odoo Server]
        D[Business Logic]
        E[ORM]
    end 
    
    subgraph "Data Layer"
        F[PostgreSQL]
    end 

    A --> C
    B --> C
    C --> D
    D --> E
    E --> F
```


