---
layout: lesson
title: "Basic Models"
parent: "02-models/main.md"
parent_title: "Models"
nav_order: 1
description: "Deep dive into models by enhancing your Library Management System"
show_toc: true
---

## Learning Objectives

- Understand what happened under the hood in your Library Management models
- Learn advanced model attributes and configurations
- Enhance the library system with new models
- Master model inheritance patterns
- Create transient models (wizards)

---

## Recap: What You Built

In Module 1, you created three models:

```python
# library.book - Books in the library
# library.member - Library members
# library.borrowing - Borrowing records
```

When you installed the module, Odoo automatically:
1. Created PostgreSQL tables: `library_book`, `library_member`, `library_borrowing`
2. Added columns for each field you defined
3. Added system fields (`id`, `create_date`, `write_date`, `create_uid`, `write_uid`)
4. Created indexes on foreign keys and fields marked with `index=True`
5. Applied SQL constraints you defined

Let's understand this deeper and enhance the system.

---

## Understanding Your Models

### What Happened with library.book?

```python
class LibraryBook(models.Model):
    _name = 'library.book'
    _description = 'Library Book'
    
    name = fields.Char('Name', required=True)
    author = fields.Char('Author', required=True)
    isbn = fields.Char('ISBN', required=True)
```

**Behind the scenes:**

```mermaid
graph LR
    A[Python Class] -->|ORM| B[SQL CREATE TABLE]
    B --> C[library_book table]
    C --> D[Columns: id, name, author, isbn, create_date, write_date...]
```

**Generated SQL (simplified):**
```sql
CREATE TABLE library_book (
    id SERIAL PRIMARY KEY,
    name VARCHAR,
    author VARCHAR,
    isbn VARCHAR,
    create_date TIMESTAMP,
    write_date TIMESTAMP,
    create_uid INTEGER REFERENCES res_users(id),
    write_uid INTEGER REFERENCES res_users(id)
);

CREATE UNIQUE INDEX library_book_isbn_unique ON library_book(isbn);
```

---

## Model Attributes You Didn't Use Yet

### _rec_name - Custom Display Name

By default, Odoo uses the `name` field to display records. But what if your model doesn't have a `name` field?

```python
class LibraryBorrowing(models.Model):
    _name = 'library.borrowing'
    _description = 'Library Borrowing'
    _rec_name = 'book_id'  # Use book name instead
    
    book_id = fields.Many2one('library.book', string='Book')
    member_id = fields.Many2one('library.member', string='Member')
```

**Or compute a custom display name:**

```python
class LibraryBorrowing(models.Model):
    _name = 'library.borrowing'
    _rec_name = 'display_name'
    
    display_name = fields.Char(compute='_compute_display_name', store=True)
    
    @api.depends('book_id', 'member_id')
    def _compute_display_name(self):
        for record in self:
            record.display_name = f"{record.book_id.name} - {record.member_id.name}"
```

### _order - Smart Sorting

You used basic ordering, but you can do more:

```python
class LibraryBook(models.Model):
    _name = 'library.book'
    _order = 'status, name'  # Available books first, then by name
    
    # Or descending
    _order = 'publication_date desc, name'  # Newest first
```

### _table - Custom Table Name

By default: `library.book` → `library_book`

But you can override:

```python
class LibraryBook(models.Model):
    _name = 'library.book'
    _table = 'lib_books'  # Custom table name
```

**When to use:** Legacy database integration, shorter table names for performance.

---

## Enhancement 1: Add Book Categories

Let's add a category system with hierarchy:

```python
# models/library_category.py
from odoo import models, fields, api

class LibraryCategory(models.Model):
    _name = 'library.category'
    _description = 'Book Category'
    _order = 'parent_id, sequence, name'
    _parent_store = True  # Enables efficient hierarchy queries
    
    name = fields.Char('Category Name', required=True, translate=True)
    parent_id = fields.Many2one('library.category', string='Parent Category', ondelete='cascade')
    child_ids = fields.One2many('library.category', 'parent_id', string='Subcategories')
    parent_path = fields.Char(index=True)  # Required for _parent_store
    
    sequence = fields.Integer('Sequence', default=10)
    active = fields.Boolean('Active', default=True)
    
    # Computed field for full path
    complete_name = fields.Char('Complete Name', compute='_compute_complete_name', store=True)
    
    @api.depends('name', 'parent_id.complete_name')
    def _compute_complete_name(self):
        for category in self:
            if category.parent_id:
                category.complete_name = f"{category.parent_id.complete_name} / {category.name}"
            else:
                category.complete_name = category.name
    
    @api.constrains('parent_id')
    def _check_parent_recursion(self):
        if not self._check_recursion():
            raise ValidationError('You cannot create recursive categories.')
```

**Update library.book to use categories:**

```python
class LibraryBook(models.Model):
    _inherit = 'library.book'
    
    category_id = fields.Many2one('library.category', string='Category', ondelete='restrict')
```

**Key concepts:**
- `_parent_store = True` - Optimizes hierarchy queries using materialized path
- `parent_path` - Stores the path (e.g., "1/5/12/")
- `translate=True` - Makes field translatable
- `_check_recursion()` - Prevents circular references

---

## Enhancement 2: Separate Author Model

Instead of just a Char field, create a proper Author model:

```python
# models/library_author.py
from odoo import models, fields

class LibraryAuthor(models.Model):
    _name = 'library.author'
    _description = 'Book Author'
    _order = 'name'
    
    name = fields.Char('Name', required=True, index=True)
    birth_date = fields.Date('Date of Birth')
    country_id = fields.Many2one('res.country', string='Country')
    biography = fields.Html('Biography')
    photo = fields.Binary('Photo', attachment=True)
    
    # Computed field
    book_count = fields.Integer('Number of Books', compute='_compute_book_count')
    
    @api.depends('book_ids')
    def _compute_book_count(self):
        for author in self:
            author.book_count = len(author.book_ids)
    
    # Reverse relationship
    book_ids = fields.One2many('library.book', 'author_id', string='Books')
    
    _sql_constraints = [
        ('name_unique', 'UNIQUE(name)', 'Author name must be unique!')
    ]
```

**Update library.book:**

```python
class LibraryBook(models.Model):
    _inherit = 'library.book'
    
    # Replace Char field with Many2one
    author_id = fields.Many2one('library.author', string='Author', required=True, ondelete='restrict')
    
    # Keep old field for backward compatibility (optional)
    # author = fields.Char(related='author_id.name', store=True, readonly=True)
```

---

## Enhancement 3: Add Publisher Model

```python
# models/library_publisher.py
from odoo import models, fields

class LibraryPublisher(models.Model):
    _name = 'library.publisher'
    _description = 'Book Publisher'
    _order = 'name'
    
    name = fields.Char('Publisher Name', required=True)
    country_id = fields.Many2one('res.country', string='Country')
    website = fields.Char('Website')
    email = fields.Char('Email')
    phone = fields.Char('Phone')
    
    # Address fields (using delegation inheritance)
    partner_id = fields.Many2one('res.partner', string='Related Partner', ondelete='restrict')
    
    book_ids = fields.One2many('library.book', 'publisher_id', string='Published Books')
    book_count = fields.Integer('Books Published', compute='_compute_book_count')
    
    @api.depends('book_ids')
    def _compute_book_count(self):
        for publisher in self:
            publisher.book_count = len(publisher.book_ids)
```

**Update library.book:**

```python
class LibraryBook(models.Model):
    _inherit = 'library.book'
    
    publisher_id = fields.Many2one('library.publisher', string='Publisher', ondelete='restrict')
```

---

## Model Inheritance Deep Dive

You already used **Extension Inheritance** with `mail.thread`:

```python
class LibraryBorrowing(models.Model):
    _name = 'library.borrowing'
    _inherit = ['mail.thread', 'mail.activity.mixin']
```

This added chatter and activity features without creating new tables.

### Classical Inheritance - Create Reusable Base

Create an abstract model for common fields:

```python
# models/library_abstract.py
from odoo import models, fields

class LibraryAbstract(models.AbstractModel):
    _name = 'library.abstract'
    _description = 'Library Abstract Model'
    
    active = fields.Boolean('Active', default=True)
    notes = fields.Text('Notes')
    color = fields.Integer('Color Index')
    
    # Common methods
    def action_archive(self):
        self.write({'active': False})
    
    def action_unarchive(self):
        self.write({'active': True})
```

**Use in multiple models:**

```python
class LibraryBook(models.Model):
    _name = 'library.book'
    _inherit = ['library.abstract', 'mail.thread']
    # Now has: active, notes, color, action_archive, action_unarchive

class LibraryAuthor(models.Model):
    _name = 'library.author'
    _inherit = 'library.abstract'
    # Also has the same fields and methods
```

### Delegation Inheritance - Embed Partner

Make Author a specialized Partner:

```python
class LibraryAuthor(models.Model):
    _name = 'library.author'
    _inherits = {'res.partner': 'partner_id'}
    
    partner_id = fields.Many2one('res.partner', required=True, ondelete='cascade')
    biography = fields.Html('Biography')
    
    # Can access partner fields directly:
    # author.name, author.email, author.phone (from res.partner)
```

**Difference:**
- `_inherit` - Extends model (same table or abstract)
- `_inherits` - Embeds model (creates link, accesses fields via delegation)

---

## Transient Models - Create a Wizard

Create a wizard for bulk book import:

```python
# models/library_book_import_wizard.py
from odoo import models, fields, api
from odoo.exceptions import UserError
import base64
import csv
from io import StringIO

class LibraryBookImportWizard(models.TransientModel):
    _name = 'library.book.import.wizard'
    _description = 'Book Import Wizard'
    
    file = fields.Binary('CSV File', required=True)
    filename = fields.Char('Filename')
    category_id = fields.Many2one('library.category', string='Default Category')
    
    def action_import(self):
        if not self.file:
            raise UserError('Please upload a CSV file.')
        
        # Decode file
        data = base64.b64decode(self.file).decode('utf-8')
        csv_data = csv.DictReader(StringIO(data))
        
        books_created = 0
        for row in csv_data:
            # Find or create author
            author = self.env['library.author'].search([('name', '=', row['author'])], limit=1)
            if not author:
                author = self.env['library.author'].create({'name': row['author']})
            
            # Create book
            self.env['library.book'].create({
                'name': row['title'],
                'author_id': author.id,
                'isbn': row.get('isbn', ''),
                'category_id': self.category_id.id,
            })
            books_created += 1
        
        return {
            'type': 'ir.actions.client',
            'tag': 'display_notification',
            'params': {
                'title': 'Success',
                'message': f'{books_created} books imported successfully',
                'type': 'success',
            }
        }
```

**Wizard view:**

```xml
<record id="view_library_book_import_wizard_form" model="ir.ui.view">
    <field name="name">library.book.import.wizard.form</field>
    <field name="model">library.book.import.wizard</field>
    <field name="arch" type="xml">
        <form>
            <group>
                <field name="file" filename="filename"/>
                <field name="filename" invisible="1"/>
                <field name="category_id"/>
            </group>
            <footer>
                <button name="action_import" string="Import" type="object" class="btn-primary"/>
                <button string="Cancel" class="btn-secondary" special="cancel"/>
            </footer>
        </form>
    </field>
</record>

<record id="action_library_book_import_wizard" model="ir.actions.act_window">
    <field name="name">Import Books</field>
    <field name="res_model">library.book.import.wizard</field>
    <field name="view_mode">form</field>
    <field name="target">new</field>
</record>
```

**Key concepts:**
- `models.TransientModel` - Data auto-deleted after a period
- `target="new"` - Opens in popup
- Perfect for wizards, temporary data, multi-step processes

---

## Advanced Model Attributes

### _log_access - Disable Audit Fields

```python
class LibraryStatistics(models.Model):
    _name = 'library.statistics'
    _log_access = False  # No create_date, write_date, etc.
    
    date = fields.Date('Date')
    books_borrowed = fields.Integer('Books Borrowed')
```

**When to use:** High-volume data, statistics, logs where audit trail isn't needed.

### _auto - Manual Table Creation

```python
class LibraryReport(models.Model):
    _name = 'library.report'
    _auto = False  # Don't create table automatically
    
    def init(self):
        # Create custom SQL view
        self.env.cr.execute("""
            CREATE OR REPLACE VIEW library_report AS (
                SELECT 
                    b.id,
                    b.name,
                    COUNT(br.id) as borrow_count
                FROM library_book b
                LEFT JOIN library_borrowing br ON br.book_id = b.id
                GROUP BY b.id, b.name
            )
        """)
```

**When to use:** SQL views, complex reports, read-only data.

---

## Complete Enhanced Structure

After all enhancements, here's your new database structure:

```mermaid
erDiagram
    LIBRARY_BOOK ||--o{ LIBRARY_BORROWING : "borrowed in"
    LIBRARY_MEMBER ||--o{ LIBRARY_BORROWING : "borrows"
    LIBRARY_CATEGORY ||--o{ LIBRARY_BOOK : "categorizes"
    LIBRARY_CATEGORY ||--o{ LIBRARY_CATEGORY : "parent/child"
    LIBRARY_AUTHOR ||--o{ LIBRARY_BOOK : "writes"
    LIBRARY_PUBLISHER ||--o{ LIBRARY_BOOK : "publishes"
    RES_COUNTRY ||--o{ LIBRARY_AUTHOR : "from"
    RES_COUNTRY ||--o{ LIBRARY_PUBLISHER : "located in"
    
    LIBRARY_BOOK {
        int id PK
        string name
        string isbn UK
        int author_id FK
        int publisher_id FK
        int category_id FK
        date publication_date
        int pages
        string status
        datetime create_date
        datetime write_date
    }
    
    LIBRARY_AUTHOR {
        int id PK
        string name UK
        date birth_date
        int country_id FK
        text biography
        binary photo
        datetime create_date
    }
    
    LIBRARY_PUBLISHER {
        int id PK
        string name
        int country_id FK
        string website
        string email
        string phone
    }
    
    LIBRARY_CATEGORY {
        int id PK
        string name
        int parent_id FK
        string parent_path
        string complete_name
        int sequence
        boolean active
    }
    
    LIBRARY_MEMBER {
        int id PK
        string name
        string email
        string membership_number UK
        date join_date
    }
    
    LIBRARY_BORROWING {
        int id PK
        int book_id FK
        int member_id FK
        date borrow_date
        date due_date
        date return_date
        string status
        int days_overdue
        float fine_amount
    }
    
    RES_COUNTRY {
        int id PK
        string name
        string code
    }
```

**What changed from Module 1:**
- ✅ Added `library_category` with hierarchical structure
- ✅ Added `library_author` with detailed profile
- ✅ Added `library_publisher` with contact info
- ✅ `library_book` now links to author, publisher, and category
- ✅ Relationships to `res_country` for localization

```
library_management/
├── models/
│   ├── __init__.py
│   ├── library_book.py          # Enhanced with category, author, publisher
│   ├── library_member.py        # Original
│   ├── library_borrowing.py     # Original
│   ├── library_category.py      # NEW - Hierarchical categories
│   ├── library_author.py        # NEW - Author profiles
│   ├── library_publisher.py     # NEW - Publisher info
│   ├── library_abstract.py      # NEW - Reusable base
│   └── library_book_import_wizard.py  # NEW - Import wizard
```

---

## Practical Exercise

Enhance your Library Management System:

{% include step_by_step.html 
   title="Add Book Categories"
   steps="Create library_category.py|Add hierarchical structure|Update library_book|Create views|Test hierarchy"
   details="Create new file with LibraryCategory model|Add parent_id, child_ids, _parent_store=True|Add category_id field to library.book|Create list and form views for categories|Create parent and child categories, assign to books" %}

---

## Key Takeaways

- **Model attributes** control behavior (_rec_name, _order, _parent_store, _log_access)
- **Extension inheritance** (_inherit only) adds features to existing models
- **Classical inheritance** (_inherit + _name) creates new models with copied features
- **Delegation inheritance** (_inherits) embeds another model
- **Abstract models** provide reusable templates
- **Transient models** are perfect for wizards and temporary data
- Always consider **performance** (indexes, _parent_store, computed fields)

---

## What's Next?

Now that you understand models deeply, let's explore:
- **Field Types** - All field types in detail
- **Relationships** - Many2one, One2many, Many2many mastery
- **Computed Fields** - Dynamic calculations
- **Constraints** - Data validation
- **ORM Methods** - CRUD operations and more

---

{% include quiz.html 
   title="Understanding Your Models"
   questions="What SQL table was created for library.book?|What fields did Odoo add automatically?|What's the difference between _inherit and _inherits?|When should you use TransientModel?"
   answers="library_book - Odoo converts dots to underscores in table names|id, create_date, write_date, create_uid, write_uid - These are automatic audit fields|_inherit extends a model (same or no table), _inherits embeds another model (creates link)|For wizards and temporary data that should be auto-deleted - like import wizards, configuration dialogs" %}

---

{% include lesson_nav.html 
   prev_url="02-models/main.md" 
   prev_title="Module Overview"
   up_url="02-models/main.md" 
   up_title="Models Module"
   next_url="02-models/02-field-types.md" 
   next_title="Field Types" %}
