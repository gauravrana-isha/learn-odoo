---
layout: lesson
title: "Search Views"
parent: "03-views/main.md"
parent_title: "Views"
nav_order: 4
description: "Implement powerful search with filters and grouping"
show_toc: true
---

## Learning Objectives

- Create search views with filters
- Add group by options
- Implement search fields
- Use filter domains

---

## Basic Search View

```xml
<record id="view_product_search" model="ir.ui.view">
    <field name="name">product.product.search</field>
    <field name="model">product.product</field>
    <field name="arch" type="xml">
        <search>
            <field name="name"/>
            <field name="category_id"/>
            <filter string="Can be Sold" name="sale_ok" domain="[('sale_ok', '=', True)]"/>
            <filter string="Can be Purchased" name="purchase_ok" domain="[('purchase_ok', '=', True)]"/>
            <group expand="0" string="Group By">
                <filter string="Category" name="category" context="{'group_by': 'category_id'}"/>
                <filter string="Product Type" name="type" context="{'group_by': 'type'}"/>
            </group>
        </search>
    </field>
</record>
```

---

## Search Fields

```xml
<search>
    <!-- Basic search field -->
    <field name="name"/>
    
    <!-- Search with filter operator -->
    <field name="name" filter_domain="['|', ('name', 'ilike', self), ('code', 'ilike', self)]"/>
    
    <!-- Search related field -->
    <field name="partner_id" operator="child_of"/>
    
    <!-- Search with string -->
    <field name="date_order" string="Order Date"/>
</search>
```

---

## Filters

```xml
<search>
    <!-- Simple filter -->
    <filter string="Active" name="active" domain="[('active', '=', True)]"/>
    
    <!-- Multiple conditions -->
    <filter string="To Invoice" name="to_invoice" 
            domain="[('state', '=', 'sale'), ('invoice_status', '=', 'to invoice')]"/>
    
    <!-- Date filters -->
    <filter string="Today" name="today" 
            domain="[('date_order', '=', context_today().strftime('%Y-%m-%d'))]"/>
    <filter string="This Month" name="this_month" 
            domain="[('date_order', '&gt;=', context_today().strftime('%Y-%m-01'))]"/>
    
    <!-- Separator -->
    <separator/>
    
    <!-- Filter with context -->
    <filter string="My Orders" name="my_orders" 
            domain="[('user_id', '=', uid)]"/>
</search>
```

---

## Group By

```xml
<search>
    <group expand="0" string="Group By">
        <filter string="Customer" name="customer" context="{'group_by': 'partner_id'}"/>
        <filter string="Salesperson" name="salesperson" context="{'group_by': 'user_id'}"/>
        <filter string="Status" name="status" context="{'group_by': 'state'}"/>
        <separator/>
        <filter string="Order Date" name="order_date" context="{'group_by': 'date_order'}"/>
    </group>
</search>
```

---

## Complete Example

```xml
<record id="view_sale_order_search" model="ir.ui.view">
    <field name="name">sale.order.search</field>
    <field name="model">sale.order</field>
    <field name="arch" type="xml">
        <search>
            <field name="name" string="Order" filter_domain="['|', ('name', 'ilike', self), ('client_order_ref', 'ilike', self)]"/>
            <field name="partner_id" operator="child_of"/>
            <field name="user_id"/>
            <field name="team_id"/>
            
            <filter string="My Orders" name="my_orders" domain="[('user_id', '=', uid)]"/>
            <filter string="My Team" name="my_team" domain="[('team_id.member_ids', 'in', uid)]"/>
            <separator/>
            <filter string="Quotations" name="quotations" domain="[('state', 'in', ('draft', 'sent'))]"/>
            <filter string="Sales Orders" name="sales" domain="[('state', 'in', ('sale', 'done'))]"/>
            <filter string="To Invoice" name="to_invoice" domain="[('invoice_status', '=', 'to invoice')]"/>
            <separator/>
            <filter string="Order Date" name="order_date" date="date_order"/>
            
            <group expand="0" string="Group By">
                <filter string="Customer" name="customer" context="{'group_by': 'partner_id'}"/>
                <filter string="Salesperson" name="salesperson" context="{'group_by': 'user_id'}"/>
                <filter string="Status" name="status" context="{'group_by': 'state'}"/>
                <separator/>
                <filter string="Order Month" name="order_month" context="{'group_by': 'date_order:month'}"/>
            </group>
        </search>
    </field>
</record>
```

---

## Key Takeaways

- Search views provide filtering and grouping
- Filters use domain syntax
- Group by organizes records
- Search fields enable quick lookup
- Date filters support relative dates

---

{% include quiz.html 
   title="Search Views Quiz"
   questions="What element creates a search filter?|How do you create a group by option?|What attribute makes a filter active by default?|Which element allows custom search on specific fields?"
   answers="<filter> element creates search filters with domain conditions|<group> element with context attribute creates group by options|default_focus='1' attribute makes a filter active by default|<field> element allows searching on specific model fields with custom operators" %}

---

{% include lesson_nav.html 
   prev_url="03-views/03-kanban-views.md" 
   prev_title="Kanban Views"
   up_url="03-views/main.md" 
   up_title="Views Module"
   next_url="03-views/05-other-views.md" 
   next_title="Other Views" %}
