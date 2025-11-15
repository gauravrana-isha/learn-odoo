---
title: "What is Odoo"
parent: "Fundamentals"
nav_order: 1
description: "Introduction to Odoo ERP system and its capabilities"
layout: page
---

# What is Odoo?

*Understanding the world's most popular open-source ERP system*

## Learning Objectives

After this lesson, you will:
- Understand what ERP systems are and why they matter
- Know Odoo's key features and capabilities
- Recognize Odoo's business applications
- Appreciate Odoo's development ecosystem

## What is an ERP System?

**Enterprise Resource Planning (ERP)** systems integrate core business processes into a single, unified system. Think of it as the central nervous system of a business.

### Key ERP Benefits:
- **Data Integration** - Single source of truth
- **Process Automation** - Reduce manual work
- **Real-time Reporting** - Make informed decisions
- **Scalability** - Grow with your business

## Introducing Odoo

Odoo is a comprehensive suite of business applications that covers:

```mermaid
graph TD
    A[Odoo ERP] --> B[Sales & CRM]
    A --> C[Accounting & Finance]
    A --> D[Inventory & Manufacturing]
    A --> E[HR & Payroll]
    A --> F[Project Management]
    A --> G[Website & E-commerce]
    A --> H[Marketing & Events]
```

### **Why Odoo is Special:**

{% include card_grid.html cards="/assets/images/icons/apps.svg:Open Source:Free community edition,Transparent development,No vendor lock-in,Customizable source code|/assets/images/icons/base_icon.svg:All-in-One Solution:30+ integrated applications,Seamless data flow,Unified user experience,Single database|/assets/images/icons/web_studio.svg:Modern Technology:Python-based framework,Web-based interface,Mobile responsive,API-first architecture|/assets/images/icons/settings.svg:Flexible Deployment:Cloud hosting (Odoo.sh),On-premise installation,Hybrid solutions,Docker containers" %}


## Odoo Architecture at a Glance

```mermaid
graph LR
    subgraph "Client Layer"
        A[Web Browser]
        B[Mobile App]
    end
    
    subgraph "Application Layer"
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

### **How Odoo Works: The Request Flow**

When you click a menu item in Odoo, here's what happens:

1. **Menu Click** → Triggers an **Action** (ir.actions.act_window)
2. **Action** → Specifies which **Model** to display and which **Views** to use
3. **Views** → Define how data is presented (list, form, kanban, etc.)
4. **ORM** → Fetches data from PostgreSQL database
5. **Rendering** → Browser displays the formatted data

**Example:**
```xml
<!-- Menu links to Action -->
<menuitem name="Books" action="action_library_book"/>

<!-- Action defines what to show -->
<record id="action_library_book" model="ir.actions.act_window">
    <field name="name">Books</field>
    <field name="res_model">library.book</field>
    <field name="view_mode">kanban,list,form</field>
</record>
```

This simple configuration:
- Opens kanban view by default
- Allows switching to list or form views
- Automatically makes rows clickable to open form view
- All without writing any JavaScript!

*We'll dive deeper into this architecture in the next lesson.*


## Odoo Applications

### **Core Business Apps:**

{% include feature_grid.html features="/assets/images/icons/sale.svg:Sales:CRM, Sales, Point of Sale|/assets/images/icons/account.svg:Finance:Accounting, Invoicing|/assets/images/icons/stock.svg:Operations:Inventory, Manufacturing, Purchase|/assets/images/icons/hr.svg:People:HR, Payroll, Recruitment|/assets/images/icons/mass_mailing.svg:Marketing:Email Marketing, Events, Surveys|/assets/images/icons/website.svg:Website:Website Builder, E-commerce, Blog|/assets/images/icons/project.svg:Project:Project Management, Timesheets, Planning|/assets/images/icons/helpdesk.svg:Services:Helpdesk, Field Service, Appointments|/assets/images/icons/mail.svg:Communication:Discuss, VoIP, SMS Marketing|/assets/images/icons/quality_control.svg:Quality:Quality Control, Maintenance, PLM|/assets/images/icons/board.svg:Analytics:Dashboards, Reporting, BI|/assets/images/icons/web_studio.svg:Technical:Studio, IoT, Barcode" %}
## Odoo Ecosystem

{% include comparison_table.html
   col1="Feature" col2="Community (Free)" col3="Enterprise (Paid)"
   rows="Core Apps:/assets/images/icons/apps.svg All basic apps:/assets/images/icons/check-circle.svg Plus advanced features|Support:Community forums:/assets/images/icons/check-circle.svg Official support|Hosting:Self-hosted:/assets/images/icons/check-circle.svg Odoo.sh cloud|Mobile Apps:Basic:/assets/images/icons/check-circle.svg Full-featured|Advanced Reports:Basic:/assets/images/icons/check-circle.svg Professional" %}

### **Development Ecosystem**
- **Odoo Apps Store** - 30,000+ third-party modules
- **Partner Network** - Certified implementation partners
- **Training Programs** - Official certification courses
- **Annual Conference** - Odoo Experience event

## Real-World Success Stories

{% include case_studies.html cases="/assets/images/icons/point_of_sale.svg:Small Business Example:Local bakery uses Odoo for:Point of Sale for retail transactions,Inventory management for ingredients,Accounting for financial tracking,Website for online orders|/assets/images/icons/mrp.svg:Enterprise Example:Manufacturing company uses Odoo for:MRP for production planning,Quality control processes,Multi-company accounting,Global supply chain management" %}

{% include quiz.html
   title="Test Your Understanding"
   questions="What does ERP stand for?|Name three core Odoo applications|What programming
     language is Odoo built with?|What's the difference between Community and Enterprise editions?"
   answers="Enterprise Resource Planning|Sales, Accounting, Inventory (or any three from the
     list)|Python|Community is free with basic features, Enterprise includes advanced features and
     support" %}
## Key Takeaways

- **Odoo is a comprehensive ERP system** that integrates all business processes
- **Open-source nature** makes it flexible and cost-effective
- **30+ applications** cover every aspect of business operations
- **Strong ecosystem** provides extensive customization options
- **Growing market demand** creates excellent career opportunities

## Additional Resources

- **[Official Odoo Website](https://www.odoo.com)** - Product information
- **[Odoo Apps Store](https://apps.odoo.com)** - Browse available modules
- **[Odoo Documentation](https://www.odoo.com/documentation)** - Technical guides
- **[Community Forum](https://www.odoo.com/forum)** - Get help and share knowledge

---

**Next:** Learn about Odoo's technical architecture and how all the pieces fit together.

{% include lesson_nav.html 
   prev_url="01-fundamentals/main.md" 
   prev_title="Module Overview"
   next_url="01-fundamentals/02-architecture.md" 
   next_title="Architecture" %}
