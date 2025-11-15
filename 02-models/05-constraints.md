---
layout: lesson
title: "Constraints"
parent: "02-models/main.md"
parent_title: "Models"
nav_order: 5
description: "Implement SQL and Python constraints for data validation"
show_toc: true
---

## Learning Objectives

- Implement SQL constraints
- Create Python constraints
- Handle constraint violations
- Best practices for data validation

---

## Types of Constraints

```mermaid
graph TD
    A[Constraints] --> B[SQL Constraints]
    A --> C[Python Constraints]
    B --> D[_sql_constraints]
    C --> E[@api.constrains]
    D --> F[Database Level]
    E --> G[Application Level]
```

---

## SQL Constraints

Database-level constraints defined in `_sql_constraints`.

### Basic SQL Constraints

```python
from odoo import models, fields, api
from odoo.exceptions import ValidationError

class Product(models.Model):
    _name = 'product.product'
    
    name = fields.Char(required=True)
    price = fields.Float()
    code = fields.Char()
    
    _sql_constraints = [
        ('unique_code', 'UNIQUE(code)', 'Product code must be unique!'),
        ('positive_price', 'CHECK(price >= 0)', 'Price must be positive!'),
        ('name_not_empty', 'CHECK(LENGTH(name) > 0)', 'Name cannot be empty!'),
    ]
```

### Common SQL Constraint Types

```python
class Employee(models.Model):
    _name = 'hr.employee'
    
    email = fields.Char()
    salary = fields.Float()
    birth_date = fields.Date()
    employee_id = fields.Char()
    
    _sql_constraints = [
        # Uniqueness constraints
        ('unique_email', 'UNIQUE(email)', 'Email must be unique'),
        ('unique_employee_id', 'UNIQUE(employee_id)', 'Employee ID must be unique'),
        
        # Check constraints
        ('positive_salary', 'CHECK(salary > 0)', 'Salary must be positive'),
        ('valid_birth_date', 'CHECK(birth_date < CURRENT_DATE)', 'Birth date must be in the past'),
        
        # Not null constraints (better to use required=True on field)
        ('email_required', 'CHECK(email IS NOT NULL)', 'Email is required'),
    ]
```

---

## Python Constraints

Application-level constraints using `@api.constrains` decorator.

### Basic Python Constraints

```python
class Student(models.Model):
    _name = 'school.student'
    
    name = fields.Char(required=True)
    age = fields.Integer()
    grade = fields.Selection([
        ('a', 'A'), ('b', 'B'), ('c', 'C'), ('d', 'D'), ('f', 'F')
    ])
    email = fields.Char()
    
    @api.constrains('age')
    def _check_age(self):
        for record in self:
            if record.age and (record.age < 5 or record.age > 25):
                raise ValidationError("Student age must be between 5 and 25 years.")
    
    @api.constrains('email')
    def _check_email_format(self):
        import re
        for record in self:
            if record.email and not re.match(r'^[^@]+@[^@]+\.[^@]+$', record.email):
                raise ValidationError("Please enter a valid email address.")
```

### Multi-field Constraints

```python
class ProjectTask(models.Model):
    _name = 'project.task'
    
    name = fields.Char(required=True)
    start_date = fields.Date()
    end_date = fields.Date()
    priority = fields.Selection([
        ('low', 'Low'), ('medium', 'Medium'), ('high', 'High')
    ])
    estimated_hours = fields.Float()
    actual_hours = fields.Float()
    
    @api.constrains('start_date', 'end_date')
    def _check_dates(self):
        for record in self:
            if record.start_date and record.end_date:
                if record.start_date > record.end_date:
                    raise ValidationError("Start date cannot be later than end date.")
    
    @api.constrains('estimated_hours', 'actual_hours')
    def _check_hours(self):
        for record in self:
            if record.estimated_hours and record.estimated_hours < 0:
                raise ValidationError("Estimated hours cannot be negative.")
            if record.actual_hours and record.actual_hours < 0:
                raise ValidationError("Actual hours cannot be negative.")
```

### Complex Business Logic Constraints

```python
class SaleOrder(models.Model):
    _name = 'sale.order'
    
    partner_id = fields.Many2one('res.partner')
    order_line = fields.One2many('sale.order.line', 'order_id')
    state = fields.Selection([
        ('draft', 'Draft'), ('sent', 'Sent'), ('sale', 'Sale'), ('cancel', 'Cancelled')
    ])
    amount_total = fields.Float(compute='_compute_amount_total')
    
    @api.constrains('order_line')
    def _check_order_lines(self):
        for record in self:
            if not record.order_line:
                raise ValidationError("Order must have at least one line.")
    
    @api.constrains('partner_id', 'state')
    def _check_partner_credit_limit(self):
        for record in self:
            if record.state == 'sale' and record.partner_id:
                if record.partner_id.credit_limit > 0:
                    total_due = sum(record.partner_id.invoice_ids.filtered(
                        lambda inv: inv.state == 'posted' and inv.payment_state != 'paid'
                    ).mapped('amount_residual'))
                    
                    if total_due + record.amount_total > record.partner_id.credit_limit:
                        raise ValidationError(
                            f"Customer credit limit ({record.partner_id.credit_limit}) "
                            f"would be exceeded. Current due: {total_due}"
                        )
```

---

## Constraint Best Practices

### 1. Choose the Right Type

```python
class BestPracticeModel(models.Model):
    _name = 'example.model'
    
    # Use SQL constraints for simple validations
    code = fields.Char()
    price = fields.Float()
    
    _sql_constraints = [
        ('unique_code', 'UNIQUE(code)', 'Code must be unique'),
        ('positive_price', 'CHECK(price >= 0)', 'Price must be positive'),
    ]
    
    # Use Python constraints for complex logic
    start_date = fields.Date()
    end_date = fields.Date()
    
    @api.constrains('start_date', 'end_date')
    def _check_date_logic(self):
        for record in self:
            if record.start_date and record.end_date:
                # Complex date validation logic
                if self._is_weekend(record.start_date):
                    raise ValidationError("Start date cannot be on weekend")
```

### 2. Performance Considerations

```python
class PerformantConstraints(models.Model):
    _name = 'example.performance'
    
    name = fields.Char()
    category_id = fields.Many2one('product.category')
    
    @api.constrains('name', 'category_id')
    def _check_unique_name_per_category(self):
        # Efficient database query instead of Python loops
        for record in self:
            if record.name and record.category_id:
                existing = self.search([
                    ('name', '=', record.name),
                    ('category_id', '=', record.category_id.id),
                    ('id', '!=', record.id)
                ], limit=1)
                if existing:
                    raise ValidationError(
                        f"Name '{record.name}' already exists in this category"
                    )
```

### 3. User-Friendly Error Messages

```python
class UserFriendlyErrors(models.Model):
    _name = 'example.friendly'
    
    quantity = fields.Integer()
    unit_price = fields.Float()
    
    @api.constrains('quantity', 'unit_price')
    def _check_business_rules(self):
        for record in self:
            if record.quantity and record.quantity <= 0:
                raise ValidationError(
                    "Quantity must be greater than zero.\n"
                    "Please enter a positive number."
                )
            
            if record.unit_price and record.unit_price < 0:
                raise ValidationError(
                    f"Unit price cannot be negative.\n"
                    f"Current value: {record.unit_price}\n"
                    f"Please enter a positive amount."
                )
```

---

## Handling Constraint Violations

### In Controllers

```python
from odoo import http
from odoo.exceptions import ValidationError
from odoo.http import request

class ProductController(http.Controller):
    
    @http.route('/create_product', type='json', auth='user')
    def create_product(self, **kwargs):
        try:
            product = request.env['product.product'].create(kwargs)
            return {'success': True, 'id': product.id}
        except ValidationError as e:
            return {'success': False, 'error': str(e)}
```

### In Business Logic

```python
class ProductManager(models.Model):
    _name = 'product.manager'
    
    def safe_create_product(self, vals):
        try:
            return self.env['product.product'].create(vals)
        except ValidationError as e:
            # Log the error
            _logger.warning(f"Product creation failed: {e}")
            # Return error information
            return {'error': str(e)}
```

---

{% include quiz.html 
   title="Constraints Quiz"
   questions="What's the difference between SQL and Python constraints?|Which decorator is used for Python constraints?|When should you use SQL constraints vs Python constraints?|What happens when a constraint is violated?"
   answers="SQL constraints are enforced at database level and faster, Python constraints allow complex business logic and custom validation|@api.constrains decorator is used to define Python constraint methods|Use SQL constraints for simple validations (unique, not null), Python constraints for complex business rules and multi-field validations|Odoo raises ValidationError with the constraint message, preventing the operation from completing" %}

---

## 🏋️ Practice Exercises

### Exercise 1: Basic Constraints
Create a `library.book` model with appropriate constraints:

{% include step_by_step.html 
   title="Add Constraints to Library Book Model"
   steps="Create basic model|Add SQL constraint|Add Python constraint|Test constraints|Handle errors"
   details="Define LibraryBook model with title, isbn, pages, publication_year, price fields|Add _sql_constraints for unique ISBN|Add @api.constrains method for positive pages validation|Try creating records that violate constraints|Add proper error messages for user feedback" %}

### Exercise 2: Complex Validation
Create constraints for a booking system:

{% include step_by_step.html 
   title="Add Complex Constraints to Room Booking"
   steps="Create booking model|Add date validation|Add room availability check|Add capacity validation|Test all constraints"
   details="Define RoomBooking model with room_id, guest_name, check_in, check_out, guests_count|Add @api.constrains for check-out after check-in and no past dates|Add constraint to prevent overlapping bookings for same room|Add constraint to check guests don't exceed room capacity|Verify all validation rules work correctly" %}

---

## Solutions

<details>
<summary>Exercise 1 Solution</summary>

<pre>
from datetime import datetime
from odoo import models, fields, api
from odoo.exceptions import ValidationError

class LibraryBook(models.Model):
    _name = 'library.book'
    
    title = fields.Char(required=True)
    isbn = fields.Char()
    pages = fields.Integer()
    publication_year = fields.Integer()
    price = fields.Float()
    
    _sql_constraints = [
        ('unique_isbn', 'UNIQUE(isbn)', 'ISBN must be unique!'),
        ('positive_pages', 'CHECK(pages > 0)', 'Pages must be positive!'),
        ('positive_price', 'CHECK(price >= 0)', 'Price cannot be negative!'),
    ]
    
    @api.constrains('publication_year')
    def _check_publication_year(self):
        current_year = datetime.now().year
        for record in self:
            if record.publication_year:
                if record.publication_year < 1800 or record.publication_year > current_year:
                    raise ValidationError(
                        f"Publication year must be between 1800 and {current_year}"
                    )
</pre>
</details>

<details>
<summary>Exercise 2 Solution</summary>

<pre>
from datetime import date
from odoo import models, fields, api
from odoo.exceptions import ValidationError

class RoomBooking(models.Model):
    _name = 'room.booking'
    
    room_id = fields.Many2one('hotel.room', required=True)
    guest_name = fields.Char(required=True)
    check_in = fields.Date(required=True)
    check_out = fields.Date(required=True)
    guests_count = fields.Integer(default=1)
    
    @api.constrains('check_in', 'check_out')
    def _check_dates(self):
        for record in self:
            if record.check_in >= record.check_out:
                raise ValidationError("Check-out date must be after check-in date")
            
            if record.check_in < date.today():
                raise ValidationError("Cannot book dates in the past")
    
    @api.constrains('room_id', 'check_in', 'check_out')
    def _check_room_availability(self):
        for record in self:
            overlapping = self.search([
                ('room_id', '=', record.room_id.id),
                ('id', '!=', record.id),
                ('check_in', '<', record.check_out),
                ('check_out', '>', record.check_in),
            ])
            if overlapping:
                raise ValidationError("Room is already booked for these dates")
    
    @api.constrains('guests_count', 'room_id')
    def _check_room_capacity(self):
        for record in self:
            if record.guests_count > record.room_id.capacity:
                raise ValidationError(
                    f"Room capacity is {record.room_id.capacity}, "
                    f"but {record.guests_count} guests requested"
                )
</pre>
</details>

---

## Key Takeaways

- **SQL constraints** are faster and enforced at database level
- **Python constraints** allow complex business logic validation
- Always provide clear, user-friendly error messages
- Consider performance when writing constraints
- Use appropriate constraint type for the validation needed
- Test constraint violations thoroughly

---

{% include lesson_nav.html 
   prev_url="02-models/04-computed-fields.md" 
   prev_title="Computed Fields"
   up_url="02-models/main.md" 
   up_title="Models Module"
   next_url="02-models/06-orm-methods.md" 
   next_title="ORM Methods" %}
