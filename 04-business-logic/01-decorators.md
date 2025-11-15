---
layout: lesson
title: "API Decorators"
parent: "04-business-logic/main.md"
parent_title: "Business Logic"
nav_order: 1
description: "Master all @api decorators and their usage"
show_toc: true
---

## Learning Objectives

- Master all @api decorators
- Understand when to use each decorator
- Learn decorator combinations
- Avoid common pitfalls

---

## @api.depends

For computed fields - specifies trigger fields:

```python
from odoo import models, fields, api

class SaleOrder(models.Model):
    _name = 'sale.order'
    
    line_ids = fields.One2many('sale.order.line', 'order_id')
    amount_total = fields.Float(compute='_compute_amount_total', store=True)
    
    @api.depends('line_ids.price_subtotal')
    def _compute_amount_total(self):
        for order in self:
            order.amount_total = sum(order.line_ids.mapped('price_subtotal'))
```

---

## @api.constrains

For validation - triggers when specified fields change:

```python
from odoo.exceptions import ValidationError

class Task(models.Model):
    _name = 'project.task'
    
    start_date = fields.Date()
    end_date = fields.Date()
    
    @api.constrains('start_date', 'end_date')
    def _check_dates(self):
        for task in self:
            if task.end_date and task.start_date:
                if task.end_date < task.start_date:
                    raise ValidationError("End date must be after start date!")
```

---

## @api.onchange

For dynamic form updates:

```python
class SaleOrderLine(models.Model):
    _name = 'sale.order.line'
    
    product_id = fields.Many2one('product.product')
    price_unit = fields.Float()
    
    @api.onchange('product_id')
    def _onchange_product_id(self):
        if self.product_id:
            self.price_unit = self.product_id.list_price
```

---

## @api.model

For class methods (no recordset):

```python
class Partner(models.Model):
    _name = 'res.partner'
    
    @api.model
    def get_default_country(self):
        return self.env.ref('base.us')
    
    @api.model
    def search_customers(self, name):
        return self.search([
            ('customer_rank', '>', 0),
            ('name', 'ilike', name)
        ])
```

---

## @api.model_create_multi

Optimized create for multiple records:

```python
class Product(models.Model):
    _name = 'product.product'
    
    @api.model_create_multi
    def create(self, vals_list):
        for vals in vals_list:
            if not vals.get('code'):
                vals['code'] = self.env['ir.sequence'].next_by_code('product.code')
        return super().create(vals_list)
```

---

## @api.returns

Specify return type:

```python
class SaleOrder(models.Model):
    _name = 'sale.order'
    
    @api.returns('self', lambda value: value.id)
    def copy(self, default=None):
        return super().copy(default)
```

---

## @api.ondelete

Control deletion behavior:

```python
class AccountMove(models.Model):
    _name = 'account.move'
    
    @api.ondelete(at_uninstall=False)
    def _unlink_if_draft(self):
        if any(move.state != 'draft' for move in self):
            raise UserError("You can only delete draft entries!")
```

---

## Decorator Combinations

```python
class SaleOrder(models.Model):
    _name = 'sale.order'
    
    # Computed field with constraint
    total = fields.Float(compute='_compute_total', store=True)
    
    @api.depends('line_ids.price')
    def _compute_total(self):
        for order in self:
            order.total = sum(order.line_ids.mapped('price'))
    
    @api.constrains('total')
    def _check_total(self):
        for order in self:
            if order.total < 0:
                raise ValidationError("Total cannot be negative!")
```

---

## Key Takeaways

- @api.depends for computed fields
- @api.constrains for validation
- @api.onchange for dynamic forms
- @api.model for class methods
- @api.model_create_multi for optimized creation
- Always loop through self in instance methods

---

{% include quiz.html 
   title="Decorators Quiz"
   questions="Which decorator is used for computed fields?|What does @api.model decorator do?|When should you use @api.constrains?|What's the difference between @api.onchange and @api.depends?"
   answers="@api.depends decorator is used for computed fields to specify field dependencies|@api.model makes methods work at model level without requiring record instances|@api.constrains is used for validation methods that check data integrity|@api.onchange triggers when fields change in UI, @api.depends triggers when dependent fields change for computation" %}

---

{% include lesson_nav.html 
   prev_url="04-business-logic/main.md" 
   prev_title="Module Overview"
   up_url="04-business-logic/main.md" 
   up_title="Business Logic Module"
   next_url="04-business-logic/02-onchange-methods.md" 
   next_title="Onchange Methods" %}
