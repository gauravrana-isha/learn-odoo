---
layout: lesson
title: "Onchange Methods"
parent: "04-business-logic/main.md"
parent_title: "Business Logic"
nav_order: 2
description: "Implement dynamic form behavior"
show_toc: true
---

## Learning Objectives

- Create onchange methods
- Update multiple fields
- Set domains dynamically
- Show warnings
- Return values properly

---

## Basic Onchange

```python
class SaleOrderLine(models.Model):
    _name = 'sale.order.line'
    
    product_id = fields.Many2one('product.product')
    quantity = fields.Float(default=1.0)
    price_unit = fields.Float()
    
    @api.onchange('product_id')
    def _onchange_product_id(self):
        if self.product_id:
            self.price_unit = self.product_id.list_price
```

---

## Update Multiple Fields

```python
@api.onchange('product_id')
def _onchange_product_id(self):
    if self.product_id:
        self.name = self.product_id.name
        self.price_unit = self.product_id.list_price
        self.tax_id = self.product_id.taxes_id
```

---

## Dynamic Domains

```python
@api.onchange('partner_id')
def _onchange_partner_id(self):
    if self.partner_id:
        return {
            'domain': {
                'contact_id': [('parent_id', '=', self.partner_id.id)]
            }
        }
```

---

## Warnings

```python
@api.onchange('quantity')
def _onchange_quantity(self):
    if self.quantity > 100:
        return {
            'warning': {
                'title': 'Large Quantity',
                'message': 'You are ordering more than 100 units!'
            }
        }
```

---

## Complete Example

```python
class SaleOrderLine(models.Model):
    _name = 'sale.order.line'
    
    order_id = fields.Many2one('sale.order')
    product_id = fields.Many2one('product.product')
    quantity = fields.Float(default=1.0)
    price_unit = fields.Float()
    discount = fields.Float()
    
    @api.onchange('product_id')
    def _onchange_product_id(self):
        if not self.product_id:
            return
        
        # Update fields
        self.name = self.product_id.name
        self.price_unit = self.product_id.list_price
        
        # Set domain
        result = {}
        if self.order_id.partner_id:
            result['domain'] = {
                'product_id': [
                    ('sale_ok', '=', True),
                    ('company_id', 'in', [self.order_id.company_id.id, False])
                ]
            }
        
        # Warning for discontinued products
        if not self.product_id.active:
            result['warning'] = {
                'title': 'Discontinued Product',
                'message': 'This product is discontinued!'
            }
        
        return result
    
    @api.onchange('quantity', 'discount')
    def _onchange_discount(self):
        if self.discount > 50:
            return {
                'warning': {
                    'title': 'High Discount',
                    'message': 'Discount exceeds 50%! Manager approval required.'
                }
            }
```

---

## Key Takeaways

- Onchange updates form dynamically
- Can update multiple fields
- Return dict with domain/warning
- Runs in UI only (not on create/write)
- Use for user experience, not business logic

---

{% include quiz.html 
   title="Onchange Methods Quiz"
   questions="What decorator is used for onchange methods?|How do you return a warning message in onchange?|What's the difference between domain and context in onchange?|When do onchange methods execute?"
   answers="@api.onchange decorator is used to define onchange methods|Return {'warning': {'title': 'Title', 'message': 'Warning text'}} dictionary|Domain filters available options, context passes additional data to related fields|Onchange methods execute when specified fields change in the user interface" %}

---

{% include lesson_nav.html 
   prev_url="04-business-logic/01-decorators.md" 
   prev_title="Decorators"
   up_url="04-business-logic/main.md" 
   up_title="Business Logic Module"
   next_url="04-business-logic/03-crud-operations.md" 
   next_title="CRUD Operations" %}
