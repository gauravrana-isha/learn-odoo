---
layout: lesson
title: "Recordsets"
parent: "04-business-logic/main.md"
parent_title: "Business Logic"
nav_order: 4
description: "Master recordset operations and performance"
show_toc: true
---

## Learning Objectives

- Master recordset operations
- Use filtering, mapping, sorting
- Understand recordset performance
- Apply set operations

---

## Recordset Basics

```python
# Recordset is a collection of records
partners = self.env['res.partner'].search([])

# Single record
partner = partners[0]

# Empty recordset
empty = self.env['res.partner']

# Check if empty
if partners:
    print("Has records")
```

---

## Filtering

```python
# Filter with lambda
active_partners = partners.filtered(lambda p: p.active)

# Filter by field
customers = partners.filtered('customer_rank')

# Complex filter
vip_customers = partners.filtered(
    lambda p: p.customer_rank > 10 and p.total_invoiced > 10000
)
```

---

## Mapping

```python
# Get field values
names = partners.mapped('name')
# Returns: ['John', 'Jane', 'Bob']

# Get related field
countries = partners.mapped('country_id.name')

# Map with function
emails = partners.mapped(lambda p: p.email.lower() if p.email else '')
```

---

## Sorting

```python
# Sort by field
sorted_partners = partners.sorted(key=lambda p: p.name)

# Sort by multiple fields
sorted_partners = partners.sorted(key=lambda p: (p.country_id.name, p.name))

# Reverse sort
sorted_partners = partners.sorted(key=lambda p: p.create_date, reverse=True)
```

---

## Set Operations

```python
# Union
all_partners = partners1 | partners2

# Intersection
common = partners1 & partners2

# Difference
unique = partners1 - partners2

# Check membership
if partner in partners:
    print("Found")
```

---

## Other Operations

```python
# Length
count = len(partners)

# Exists (remove deleted records)
partners = partners.exists()

# Ensure one (raise error if not exactly 1)
partner = partners.ensure_one()

# Slice
first_10 = partners[:10]
last_5 = partners[-5:]
```

---

## Performance Tips

```python
# ✅ GOOD: Single query
totals = orders.mapped('amount_total')

# ❌ BAD: Multiple queries
totals = [order.amount_total for order in orders]

# ✅ GOOD: Batch operation
orders.write({'state': 'done'})

# ❌ BAD: Individual operations
for order in orders:
    order.write({'state': 'done'})

# ✅ GOOD: Use mapped
partner_ids = orders.mapped('partner_id.id')

# ❌ BAD: Loop
partner_ids = [order.partner_id.id for order in orders]
```

---

## Complete Example

```python
class SaleOrder(models.Model):
    _name = 'sale.order'
    
    def process_pending_orders(self):
        """Process all pending orders"""
        # Search
        orders = self.search([('state', '=', 'draft')])
        
        # Filter valid orders
        valid_orders = orders.filtered(
            lambda o: o.partner_id and o.line_ids and o.amount_total > 0
        )
        
        # Sort by priority
        sorted_orders = valid_orders.sorted(
            key=lambda o: (o.priority, o.date_order),
            reverse=True
        )
        
        # Get unique customers
        customers = sorted_orders.mapped('partner_id')
        
        # Process in batches
        batch_size = 50
        for i in range(0, len(sorted_orders), batch_size):
            batch = sorted_orders[i:i+batch_size]
            batch.action_confirm()
            self.env.cr.commit()
        
        return {
            'type': 'ir.actions.client',
            'tag': 'display_notification',
            'params': {
                'message': f'{len(valid_orders)} orders processed',
                'type': 'success',
            }
        }
```

---

## Key Takeaways

- Recordsets are collections of records
- Use filtered() for conditions
- Use mapped() to extract values
- Use sorted() for ordering
- Set operations: |, &, -
- Batch operations for performance
- Always consider query optimization

---

{% include quiz.html 
   title="Recordsets Quiz"
   questions="What method filters recordsets based on conditions?|How do you combine two recordsets?|What's the difference between mapped() and filtered()?|Which operation is more efficient for large datasets?"
   answers="filtered() method filters recordsets based on lambda functions or field conditions|Use | (union) operator to combine recordsets: recordset1 | recordset2|filtered() selects records matching conditions, mapped() extracts/transforms field values|Batch operations with search() domains are more efficient than filtering large recordsets in Python" %}

---

**Congratulations!** You've completed Module 4: Business Logic.

{% include lesson_nav.html 
   prev_url="04-business-logic/03-crud-operations.md" 
   prev_title="CRUD Operations"
   up_url="04-business-logic/main.md" 
   up_title="Business Logic Module"
   next_url="05-security/main.md" 
   next_title="Next Module: Security" %}
