---
layout: lesson
title: "Relationships"
parent: "02-models/main.md"
parent_title: "Models"
nav_order: 3
description: "Master Many2one, One2many, and Many2many relationships"
show_toc: true
---

## Learning Objectives

- Master Many2one, One2many, and Many2many relationships
- Understand relationship domains and contexts
- Learn relationship navigation
- Implement complex relationships

---

## Relationship Types

```mermaid
graph TD
    A[Relationships] --> B[Many2one]
    A --> C[One2many]
    A --> D[Many2many]
    
    B --> B1[Book → Author<br/>Many books, one author]
    C --> C1[Author → Books<br/>One author, many books]
    D --> D1[Book ↔ Category<br/>Many books, many categories]
```

---

## Many2one - Many to One

Links to a single record of another model.

```python
# Book belongs to one Author
class Book(models.Model):
    _name = 'library.book'
    
    author_id = fields.Many2one(
        comodel_name='library.author',  # Target model
        string='Author',
        ondelete='restrict',            # What happens on delete
        domain=[('active', '=', True)], # Filter options
        context={'default_type': 'author'},  # Context for creation
        index=True,                     # Database index
    )
```

### ondelete Options

```python
author_id = fields.Many2one('library.author', ondelete='restrict')
# 'set null' - Set to NULL (default)
# 'restrict' - Prevent deletion
# 'cascade' - Delete this record too
```

### Domain Filtering

```python
# Only active partners
partner_id = fields.Many2one(
    'res.partner',
    domain=[('active', '=', True)]
)

# Only customers
customer_id = fields.Many2one(
    'res.partner',
    domain=[('customer_rank', '>', 0)]
)

# Dynamic domain
category_id = fields.Many2one(
    'product.category',
    domain="[('type', '=', product_type)]"
)
```

---

## One2many - One to Many

Inverse of Many2one. Shows all records linking to this one.

```python
# Author has many Books
class Author(models.Model):
    _name = 'library.author'
    
    name = fields.Char('Name')
    
    book_ids = fields.One2many(
        comodel_name='library.book',    # Target model
        inverse_name='author_id',       # Field in target model
        string='Books',
    )

# Book model needs the Many2one
class Book(models.Model):
    _name = 'library.book'
    
    author_id = fields.Many2one('library.author', 'Author')
```

### Complete Example

```python
# Sale Order → Order Lines
class SaleOrder(models.Model):
    _name = 'sale.order'
    
    name = fields.Char('Order Reference')
    partner_id = fields.Many2one('res.partner', 'Customer')
    
    line_ids = fields.One2many(
        'sale.order.line',
        'order_id',
        string='Order Lines'
    )

class SaleOrderLine(models.Model):
    _name = 'sale.order.line'
    
    order_id = fields.Many2one('sale.order', 'Order', required=True)
    product_id = fields.Many2one('product.product', 'Product')
    quantity = fields.Float('Quantity')
    price = fields.Float('Price')
```

---

## Many2many - Many to Many

Both sides can have multiple records.

```python
# Books can have multiple Categories
# Categories can have multiple Books
class Book(models.Model):
    _name = 'library.book'
    
    category_ids = fields.Many2many(
        comodel_name='library.category',
        relation='library_book_category_rel',  # Junction table name
        column1='book_id',                     # This model's column
        column2='category_id',                 # Other model's column
        string='Categories',
    )

class Category(models.Model):
    _name = 'library.category'
    
    name = fields.Char('Name')
    
    book_ids = fields.Many2many(
        'library.book',
        'library_book_category_rel',
        'category_id',
        'book_id',
        string='Books'
    )
```

### Simplified Many2many

```python
# Odoo auto-generates relation table name
tag_ids = fields.Many2many('product.tag', string='Tags')
```

### Database Structure

```mermaid
erDiagram
    BOOK ||--o{ BOOK_CATEGORY_REL : has
    CATEGORY ||--o{ BOOK_CATEGORY_REL : has
    
    BOOK {
        int id PK
        string name
    }
    
    CATEGORY {
        int id PK
        string name
    }
    
    BOOK_CATEGORY_REL {
        int book_id FK
        int category_id FK
    }
```

---

## Relationship Navigation

### Accessing Related Records

```python
# Many2one - Direct access
book = self.env['library.book'].browse(1)
author_name = book.author_id.name
author_email = book.author_id.email

# One2many - Recordset
author = self.env['library.author'].browse(1)
for book in author.book_ids:
    print(book.name)

# Many2many - Recordset
book = self.env['library.book'].browse(1)
for category in book.category_ids:
    print(category.name)
```

### Recordset Operations

```python
# Count
book_count = author.book_ids.count()  # or len(author.book_ids)

# Filter
available_books = author.book_ids.filtered(lambda b: b.state == 'available')

# Map
book_names = author.book_ids.mapped('name')

# Sort
sorted_books = author.book_ids.sorted(key=lambda b: b.name)

# Check if empty
if author.book_ids:
    print("Has books")
```

---

## Complete Relationship Example

```python
# models/library_author.py
from odoo import models, fields

class Author(models.Model):
    _name = 'library.author'
    _description = 'Author'
    
    name = fields.Char('Name', required=True)
    email = fields.Char('Email')
    country_id = fields.Many2one('res.country', 'Country')
    
    book_ids = fields.One2many('library.book', 'author_id', 'Books')
    book_count = fields.Integer('Number of Books', compute='_compute_book_count')
    
    @api.depends('book_ids')
    def _compute_book_count(self):
        for author in self:
            author.book_count = len(author.book_ids)

# models/library_book.py
class Book(models.Model):
    _name = 'library.book'
    _description = 'Book'
    
    name = fields.Char('Title', required=True)
    isbn = fields.Char('ISBN')
    
    # Many2one
    author_id = fields.Many2one(
        'library.author',
        'Author',
        required=True,
        ondelete='restrict'
    )
    
    publisher_id = fields.Many2one('library.publisher', 'Publisher')
    
    # Many2many
    category_ids = fields.Many2many('library.category', string='Categories')
    tag_ids = fields.Many2many('library.tag', string='Tags')

# models/library_category.py
class Category(models.Model):
    _name = 'library.category'
    _description = 'Book Category'
    
    name = fields.Char('Name', required=True)
    parent_id = fields.Many2one('library.category', 'Parent Category')
    child_ids = fields.One2many('library.category', 'parent_id', 'Subcategories')
    
    book_ids = fields.Many2many('library.book', string='Books')
```

---

## Hierarchical Relationships

Self-referencing for tree structures:

```python
class Category(models.Model):
    _name = 'product.category'
    _parent_name = 'parent_id'
    _parent_store = True  # Optimized hierarchy
    
    name = fields.Char('Name')
    parent_id = fields.Many2one('product.category', 'Parent')
    parent_path = fields.Char(index=True)  # Auto-generated
    child_ids = fields.One2many('product.category', 'parent_id', 'Children')
```

---

## Advanced Domains

### Static Domain

```python
partner_id = fields.Many2one(
    'res.partner',
    domain=[
        ('customer_rank', '>', 0),
        ('active', '=', True)
    ]
)
```

### Dynamic Domain

```python
product_id = fields.Many2one(
    'product.product',
    domain="[('categ_id', '=', category_id)]"
)
```

### Domain with OR/AND

```python
# OR condition
domain=[
    '|',
    ('type', '=', 'customer'),
    ('type', '=', 'supplier')
]

# Complex: (A AND B) OR C
domain=[
    '|',
    '&',
    ('type', '=', 'customer'),
    ('active', '=', True),
    ('is_company', '=', True)
]
```

---

## Context in Relationships

```python
partner_id = fields.Many2one(
    'res.partner',
    context={
        'default_customer_rank': 1,
        'default_country_id': 1,
        'show_address': 1,
    }
)
```

---

## Key Takeaways

- Many2one: Single related record
- One2many: Multiple related records (inverse of Many2one)
- Many2many: Multiple records on both sides
- Use domains to filter relationship options
- Navigate relationships using dot notation
- Use recordset operations for filtering and mapping

---

{% include quiz.html 
   title="Relationships Quiz"
   questions="What's the difference between Many2one and One2many fields?|Which relationship type requires a junction table?|What parameter is used to filter related records?|How do you navigate from a Many2one field to its related record?"
   answers="Many2one stores foreign key on current model, One2many is virtual field showing reverse relationship|Many2many relationship requires a junction table to store the connections between records|domain parameter is used to filter related records with conditions|Use dot notation: record.many2one_field.field_name to access related record fields" %}

---

## Practice Exercise

Create models for a school system:

{% include step_by_step.html 
   title="Create School System with Relationships"
   steps="Create Student model|Create Teacher model|Create Course model|Add Many2one relationships|Add One2many relationships|Add Many2many relationships"
   details="Define Student model with basic fields (name, email)|Define Teacher model with basic fields (name, department)|Define Course model with name field|Add teacher_id (Many2one) to Course model|Add course_ids (One2many) to Teacher model|Add student_ids (Many2many) to Course and course_ids to Student" %}

<details>
<summary>Click to see solution</summary>

<pre>
class Student(models.Model):
    _name = 'school.student'
    _description = 'Student'
    
    name = fields.Char('Name', required=True)
    course_ids = fields.Many2many('school.course', string='Courses')

class Teacher(models.Model):
    _name = 'school.teacher'
    _description = 'Teacher'
    
    name = fields.Char('Name', required=True)
    course_ids = fields.One2many('school.course', 'teacher_id', 'Courses')

class Course(models.Model):
    _name = 'school.course'
    _description = 'Course'
    
    name = fields.Char('Name', required=True)
    teacher_id = fields.Many2one('school.teacher', 'Teacher', required=True)
    student_ids = fields.Many2many('school.student', string='Students')
</pre>

</details>

---

{% include lesson_nav.html 
   prev_url="02-models/02-field-types.md" 
   prev_title="Field Types"
   up_url="02-models/main.md" 
   up_title="Models Module"
   next_url="02-models/04-computed-fields.md" 
   next_title="Computed Fields" %}
