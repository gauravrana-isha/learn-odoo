---
layout: lesson
title: "Computed Fields"
parent: "02-models/main.md"
parent_title: "Models"
nav_order: 4
description: "Create computed fields with @api.depends decorator"
show_toc: true
---

## Learning Objectives

- Create computed fields
- Understand @api.depends decorator
- Implement inverse and search methods
- Work with related fields

---

## What are Computed Fields?

Fields whose values are calculated automatically based on other fields.

```mermaid
graph LR
    A[Field A] --> C[Compute Method]
    B[Field B] --> C
    C --> D[Computed Field]
```

---

## Basic Computed Field

```python
from odoo import models, fields, api

class SaleOrder(models.Model):
    _name = 'sale.order'
    
    line_ids = fields.One2many('sale.order.line', 'order_id')
    
    total = fields.Float(
        string='Total',
        compute='_compute_total',
        store=True  # Store in database
    )
    
    @api.depends('line_ids.subtotal')
    def _compute_total(self):
        for order in self:
            order.total = sum(order.line_ids.mapped('subtotal'))
```

---

## @api.depends Decorator

Specifies which fields trigger recomputation:

```python
# Single field
@api.depends('price')
def _compute_total(self):
    ...

# Multiple fields
@api.depends('price', 'quantity')
def _compute_total(self):
    ...

# Related field
@api.depends('line_ids.price')
def _compute_total(self):
    ...

# Nested related
@api.depends('partner_id.country_id.code')
def _compute_tax(self):
    ...
```

---

## Store vs Non-Store

```python
# Stored (in database)
total = fields.Float(compute='_compute_total', store=True)
# Pros: Faster access, can search/group
# Cons: Takes database space, needs updates

# Non-stored (computed on-the-fly)
total = fields.Float(compute='_compute_total', store=False)
# Pros: Always current, no storage
# Cons: Slower, cannot search/group
```

---

## Complete Example

```python
class SaleOrder(models.Model):
    _name = 'sale.order'
    
    line_ids = fields.One2many('sale.order.line', 'order_id', 'Lines')
    
    # Computed fields
    amount_untaxed = fields.Float(
        'Untaxed Amount',
        compute='_compute_amounts',
        store=True
    )
    
    amount_tax = fields.Float(
        'Tax',
        compute='_compute_amounts',
        store=True
    )
    
    amount_total = fields.Float(
        'Total',
        compute='_compute_amounts',
        store=True
    )
    
    @api.depends('line_ids.price_subtotal', 'line_ids.price_tax')
    def _compute_amounts(self):
        for order in self:
            order.amount_untaxed = sum(order.line_ids.mapped('price_subtotal'))
            order.amount_tax = sum(order.line_ids.mapped('price_tax'))
            order.amount_total = order.amount_untaxed + order.amount_tax
```

---

## Inverse Methods

Make computed fields writable:

```python
class Product(models.Model):
    _name = 'product.product'
    
    price = fields.Float('Price')
    tax_rate = fields.Float('Tax Rate %', default=10.0)
    
    price_with_tax = fields.Float(
        'Price with Tax',
        compute='_compute_price_with_tax',
        inverse='_inverse_price_with_tax',
        store=True
    )
    
    @api.depends('price', 'tax_rate')
    def _compute_price_with_tax(self):
        for product in self:
            product.price_with_tax = product.price * (1 + product.tax_rate / 100)
    
    def _inverse_price_with_tax(self):
        for product in self:
            product.price = product.price_with_tax / (1 + product.tax_rate / 100)
```

---

## Search Methods

Enable searching on computed fields:

```python
class Partner(models.Model):
    _name = 'res.partner'
    
    invoice_ids = fields.One2many('account.invoice', 'partner_id')
    
    total_invoiced = fields.Float(
        'Total Invoiced',
        compute='_compute_total_invoiced',
        search='_search_total_invoiced'
    )
    
    def _compute_total_invoiced(self):
        for partner in self:
            partner.total_invoiced = sum(partner.invoice_ids.mapped('amount_total'))
    
    def _search_total_invoiced(self, operator, value):
        # Return domain
        partners = self.search([])
        partners = partners.filtered(lambda p: p.total_invoiced > value)
        return [('id', 'in', partners.ids)]
```

---

## Related Fields

Shortcut for accessing related record fields:

```python
class SaleOrderLine(models.Model):
    _name = 'sale.order.line'
    
    order_id = fields.Many2one('sale.order', 'Order')
    
    # Instead of compute method
    partner_id = fields.Many2one(
        'res.partner',
        related='order_id.partner_id',
        string='Customer',
        store=True,  # Optional
        readonly=False  # Make writable
    )
    
    # Equivalent to:
    # @api.depends('order_id.partner_id')
    # def _compute_partner_id(self):
    #     for line in self:
    #         line.partner_id = line.order_id.partner_id
```

---

## Common Patterns

### Count Related Records

```python
book_count = fields.Integer(
    'Number of Books',
    compute='_compute_book_count'
)

@api.depends('book_ids')
def _compute_book_count(self):
    for author in self:
        author.book_count = len(author.book_ids)
```

### Concatenate Fields

```python
full_name = fields.Char(
    'Full Name',
    compute='_compute_full_name',
    store=True
)

@api.depends('first_name', 'last_name')
def _compute_full_name(self):
    for record in self:
        record.full_name = f"{record.first_name} {record.last_name}"
```

### Calculate Age

```python
age = fields.Integer(
    'Age',
    compute='_compute_age'
)

@api.depends('birth_date')
def _compute_age(self):
    today = fields.Date.today()
    for record in self:
        if record.birth_date:
            record.age = (today - record.birth_date).days // 365
        else:
            record.age = 0
```

---

{% include quiz.html 
   title="Computed Fields Quiz"
   questions="What decorator is used to define dependencies for computed fields?|What parameter makes a computed field searchable in the database?|What method allows users to write to a computed field?|What's the difference between computed and related fields?"
   answers="@api.depends decorator - it specifies which fields trigger the computation when they change|store=True parameter stores the computed value in database making it searchable and groupable|inverse method - it defines how to reverse the computation when users modify the computed field|Computed fields use custom logic with @api.depends, related fields are shortcuts to access fields from related records" %}

---

## Practice Exercise

Create an Order model with computed fields:

{% include step_by_step.html 
   title="Create Order with Computed Fields"
   steps="Create Order model|Add order lines|Add computed total|Add stored computed field|Add related field|Test computations"
   details="Define Order model with date and customer fields|Create OrderLine model with product, quantity, price|Add total_amount computed field that sums line amounts|Add line_count stored computed field for performance|Add customer_email related field from customer|Verify fields update automatically when dependencies change" %}

<details>
<summary>Click to see solution</summary>

<pre>
from odoo import models, fields, api

class Order(models.Model):
    _name = 'sale.order'
    _description = 'Sales Order'
    
    name = fields.Char('Order Number', required=True)
    customer_id = fields.Many2one('res.partner', 'Customer')
    order_line_ids = fields.One2many('sale.order.line', 'order_id', 'Lines')
    
    # Computed field (not stored)
    total_amount = fields.Float('Total', compute='_compute_total')
    
    # Stored computed field
    line_count = fields.Integer('Line Count', compute='_compute_line_count', store=True)
    
    # Related field
    customer_email = fields.Char('Customer Email', related='customer_id.email')
    
    @api.depends('order_line_ids.subtotal')
    def _compute_total(self):
        for order in self:
            order.total_amount = sum(line.subtotal for line in order.order_line_ids)
    
    @api.depends('order_line_ids')
    def _compute_line_count(self):
        for order in self:
            order.line_count = len(order.order_line_ids)

class OrderLine(models.Model):
    _name = 'sale.order.line'
    _description = 'Sales Order Line'
    
    order_id = fields.Many2one('sale.order', 'Order')
    product_id = fields.Many2one('product.product', 'Product')
    quantity = fields.Float('Quantity', default=1.0)
    price = fields.Float('Price')
    subtotal = fields.Float('Subtotal', compute='_compute_subtotal', store=True)
    
    @api.depends('quantity', 'price')
    def _compute_subtotal(self):
        for line in self:
            line.subtotal = line.quantity * line.price
</pre>

</details>

---

## Key Takeaways

- Use @api.depends to specify trigger fields
- store=True for searchable/groupable fields
- Inverse methods make computed fields writable
- Related fields are shortcuts for accessing related data
- Always handle empty recordsets in compute methods

---

{% include lesson_nav.html 
   prev_url="02-models/03-relationships.md" 
   prev_title="Relationships"
   up_url="02-models/main.md" 
   up_title="Models Module"
   next_url="02-models/05-constraints.md" 
   next_title="Constraints" %}
