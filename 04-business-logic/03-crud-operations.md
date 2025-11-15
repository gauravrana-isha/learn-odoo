---
layout: lesson
title: "CRUD Operations"
parent: "04-business-logic/main.md"
parent_title: "Business Logic"
nav_order: 3
description: "Master Create, Read, Update, Delete operations"
show_toc: true
---

## Learning Objectives

- Override create method
- Override write method
- Override unlink method
- Add custom logic to CRUD operations

---

## Override Create

```python
class SaleOrder(models.Model):
    _name = 'sale.order'
    
    name = fields.Char(default='New')
    
    @api.model_create_multi
    def create(self, vals_list):
        for vals in vals_list:
            if vals.get('name', 'New') == 'New':
                vals['name'] = self.env['ir.sequence'].next_by_code('sale.order')
        
        orders = super().create(vals_list)
        
        # Post-creation logic
        for order in orders:
            order.message_post(body="Order created")
        
        return orders
```

---

## Override Write

```python
class SaleOrder(models.Model):
    _name = 'sale.order'
    
    def write(self, vals):
        # Pre-write logic
        if 'state' in vals and vals['state'] == 'cancel':
            for order in self:
                if order.invoice_ids:
                    raise UserError("Cannot cancel order with invoices!")
        
        # Call super
        result = super().write(vals)
        
        # Post-write logic
        if 'partner_id' in vals:
            self.message_post(body="Customer changed")
        
        return result
```

---

## Override Unlink

```python
class SaleOrder(models.Model):
    _name = 'sale.order'
    
    def unlink(self):
        # Check before delete
        for order in self:
            if order.state not in ('draft', 'cancel'):
                raise UserError("Cannot delete confirmed orders!")
        
        # Delete related records
        self.mapped('line_ids').unlink()
        
        # Call super
        return super().unlink()
```

---

## Complete Example

```python
from odoo import models, fields, api
from odoo.exceptions import UserError, ValidationError

class LibraryBook(models.Model):
    _name = 'library.book'
    _inherit = ['mail.thread', 'mail.activity.mixin']
    
    name = fields.Char('Title', required=True, tracking=True)
    code = fields.Char('Code', copy=False)
    state = fields.Selection([
        ('draft', 'Draft'),
        ('available', 'Available'),
        ('borrowed', 'Borrowed'),
    ], default='draft', tracking=True)
    
    @api.model_create_multi
    def create(self, vals_list):
        # Generate code if not provided
        for vals in vals_list:
            if not vals.get('code'):
                vals['code'] = self.env['ir.sequence'].next_by_code('library.book')
        
        # Create records
        books = super().create(vals_list)
        
        # Post-creation actions
        for book in books:
            book.message_post(
                body=f"Book '{book.name}' added to library",
                subject="New Book"
            )
        
        return books
    
    def write(self, vals):
        # Validate state changes
        if 'state' in vals:
            for book in self:
                if book.state == 'borrowed' and vals['state'] == 'available':
                    # Check if actually returned
                    if not book.return_date:
                        raise UserError("Please set return date first!")
        
        # Track important changes
        if 'name' in vals:
            self.message_post(body=f"Title changed to: {vals['name']}")
        
        # Call super
        result = super().write(vals)
        
        # Post-write actions
        if 'state' in vals and vals['state'] == 'borrowed':
            self._send_borrow_notification()
        
        return result
    
    def unlink(self):
        # Prevent deletion of borrowed books
        for book in self:
            if book.state == 'borrowed':
                raise UserError(f"Cannot delete borrowed book: {book.name}")
        
        # Archive instead of delete
        if self.env.context.get('force_delete'):
            return super().unlink()
        else:
            return self.write({'active': False})
    
    def _send_borrow_notification(self):
        """Send notification when book is borrowed"""
        template = self.env.ref('library.email_template_book_borrowed')
        for book in self:
            template.send_mail(book.id)
```

---

## Best Practices

```python
# ✅ DO: Use model_create_multi
@api.model_create_multi
def create(self, vals_list):
    return super().create(vals_list)

# ❌ DON'T: Use old create signature
@api.model
def create(self, vals):
    return super().create(vals)

# ✅ DO: Always call super()
def write(self, vals):
    result = super().write(vals)
    return result

# ❌ DON'T: Skip super call
def write(self, vals):
    self.custom_logic()
    # Missing super() call!

# ✅ DO: Check conditions before operations
def unlink(self):
    if any(r.state == 'done' for r in self):
        raise UserError("Cannot delete!")
    return super().unlink()
```

---

## Key Takeaways

- Override create for initialization logic
- Override write for validation and tracking
- Override unlink for deletion checks
- Always call super() to maintain inheritance chain
- Use @api.model_create_multi for create
- Add business logic before or after super call

---

{% include quiz.html 
   title="CRUD Operations Quiz"
   questions="Which method is called when creating records?|What's the difference between write() and create()?|How do you override the unlink method safely?|When should you use @api.model_create_multi?"
   answers="create() method is called when creating new records, can be overridden for custom logic|write() updates existing records, create() makes new records from scratch|Override unlink() and add validation before calling super().unlink() to prevent deletion|Use @api.model_create_multi for batch record creation to improve performance" %}

---

{% include lesson_nav.html 
   prev_url="04-business-logic/02-onchange-methods.md" 
   prev_title="Onchange Methods"
   up_url="04-business-logic/main.md" 
   up_title="Business Logic Module"
   next_url="04-business-logic/04-recordsets.md" 
   next_title="Recordsets" %}
