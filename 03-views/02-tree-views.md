---
layout: lesson
title: "Tree Views"
parent: "03-views/main.md"
parent_title: "Views"
nav_order: 2
description: "Create list and table views for data browsing"
show_toc: true
---

## Learning Objectives

- Create list/tree views
- Make editable trees
- Add colors and decorations
- Use buttons in tree views
- Implement aggregations

---

## Basic Tree View

```xml
<record id="view_product_tree" model="ir.ui.view">
    <field name="name">product.product.tree</field>
    <field name="model">product.product</field>
    <field name="arch" type="xml">
        <tree>
            <field name="name"/>
            <field name="category_id"/>
            <field name="list_price"/>
            <field name="qty_available"/>
        </tree>
    </field>
</record>
```

---

## Editable Trees

```xml
<!-- Edit inline at bottom -->
<tree editable="bottom">
    <field name="product_id"/>
    <field name="quantity"/>
    <field name="price_unit"/>
    <field name="price_subtotal"/>
</tree>

<!-- Edit inline at top -->
<tree editable="top">
    <field name="name"/>
    <field name="email"/>
</tree>
```

---

## Colors and Decorations

```xml
<tree decoration-info="state == 'draft'"
      decoration-success="state == 'done'"
      decoration-danger="state == 'cancel'"
      decoration-warning="state == 'pending'"
      decoration-muted="active == False"
      decoration-bf="priority == 'high'">
    <field name="name"/>
    <field name="state"/>
    <field name="priority" invisible="1"/>
    <field name="active" invisible="1"/>
</tree>
```

---

## Buttons in Tree

```xml
<tree>
    <field name="name"/>
    <field name="state"/>
    <button name="action_confirm" string="Confirm" 
            type="object" icon="fa-check"
            attrs="{'invisible': [('state', '!=', 'draft')]}"/>
    <button name="action_cancel" string="Cancel" 
            type="object" icon="fa-times"
            attrs="{'invisible': [('state', '=', 'cancel')]}"/>
</tree>
```

---

## Aggregations

```xml
<tree>
    <field name="product_id"/>
    <field name="quantity" sum="Total Quantity"/>
    <field name="price_unit" avg="Average Price"/>
    <field name="price_subtotal" sum="Total"/>
</tree>
```

---

## Complete Example

```xml
<record id="view_sale_order_line_tree" model="ir.ui.view">
    <field name="name">sale.order.line.tree</field>
    <field name="model">sale.order.line</field>
    <field name="arch" type="xml">
        <tree editable="bottom" 
              decoration-info="state == 'draft'"
              decoration-success="state == 'sale'">
            <field name="sequence" widget="handle"/>
            <field name="product_id"/>
            <field name="name"/>
            <field name="quantity"/>
            <field name="price_unit"/>
            <field name="discount"/>
            <field name="tax_id" widget="many2many_tags"/>
            <field name="price_subtotal" sum="Subtotal"/>
            <field name="state" invisible="1"/>
        </tree>
    </field>
</record>
```

---

## Key Takeaways

- Tree views display records in list format
- Use editable="bottom" or "top" for inline editing
- Decorations add colors based on conditions
- Buttons can trigger actions directly from list
- Aggregations show sum/avg/count at bottom

---

{% include quiz.html 
   title="Tree Views Quiz"
   questions="What attribute controls if records can be created from tree view?|How do you make a column non-sortable?|What decoration changes row color based on conditions?|Which attribute limits the number of records displayed?"
   answers="create='false' attribute prevents record creation from tree view|sortable='False' attribute makes a column non-sortable|decoration-* attributes like decoration-danger change row colors based on field conditions|limit attribute controls the number of records displayed per page" %}

---

{% include lesson_nav.html 
   prev_url="03-views/01-form-views.md" 
   prev_title="Form Views"
   up_url="03-views/main.md" 
   up_title="Views Module"
   next_url="03-views/03-kanban-views.md" 
   next_title="Kanban Views" %}
