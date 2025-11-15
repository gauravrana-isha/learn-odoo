# Project: Library Management System
layout: page

[← Previous: Todo App](./01-simple-todo.md) | [Module Overview](./main.md) | [Next: Fleet Maintenance →](./03-fleet-maintenance.md)

---

## Project Goals

Build a complete library system with:
- Book management
- Author management
- Borrowing workflow
- Overdue tracking
- Reports

---

## Models Overview

```python
# models/library_book.py
class LibraryBook(models.Model):
    _name = 'library.book'
    _inherit = ['mail.thread', 'mail.activity.mixin']
    
    name = fields.Char('Title', required=True, tracking=True)
    isbn = fields.Char('ISBN', copy=False)
    author_id = fields.Many2one('library.author', 'Author', required=True)
    publisher_id = fields.Many2one('res.partner', 'Publisher')
    publication_date = fields.Date('Publication Date')
    pages = fields.Integer('Pages')
    price = fields.Monetary('Price', currency_field='currency_id')
    currency_id = fields.Many2one('res.currency', default=lambda self: self.env.company.currency_id)
    
    state = fields.Selection([
        ('draft', 'Draft'),
        ('available', 'Available'),
        ('borrowed', 'Borrowed'),
        ('lost', 'Lost'),
    ], default='draft', tracking=True)
    
    borrower_id = fields.Many2one('res.partner', 'Current Borrower')
    borrow_date = fields.Date('Borrow Date')
    return_date = fields.Date('Expected Return Date')
    
    category_ids = fields.Many2many('library.category', string='Categories')
    
    _sql_constraints = [
        ('isbn_unique', 'UNIQUE(isbn)', 'ISBN must be unique!'),
    ]
    
    def action_make_available(self):
        self.write({'state': 'available'})
    
    def action_borrow(self):
        return {
            'name': 'Borrow Book',
            'type': 'ir.actions.act_window',
            'res_model': 'library.book.borrow.wizard',
            'view_mode': 'form',
            'target': 'new',
            'context': {'default_book_id': self.id}
        }
    
    def action_return(self):
        self.write({
            'state': 'available',
            'borrower_id': False,
            'borrow_date': False,
            'return_date': False,
        })

# models/library_author.py
class LibraryAuthor(models.Model):
    _name = 'library.author'
    
    name = fields.Char('Name', required=True)
    birth_date = fields.Date('Birth Date')
    country_id = fields.Many2one('res.country', 'Country')
    book_ids = fields.One2many('library.book', 'author_id', 'Books')
    book_count = fields.Integer('Number of Books', compute='_compute_book_count')
    
    @api.depends('book_ids')
    def _compute_book_count(self):
        for author in self:
            author.book_count = len(author.book_ids)
```

---

## Wizard for Borrowing

```python
# wizard/library_book_borrow_wizard.py
class LibraryBookBorrowWizard(models.TransientModel):
    _name = 'library.book.borrow.wizard'
    
    book_id = fields.Many2one('library.book', 'Book', required=True)
    borrower_id = fields.Many2one('res.partner', 'Borrower', required=True)
    borrow_date = fields.Date('Borrow Date', default=fields.Date.today, required=True)
    return_date = fields.Date('Expected Return Date', required=True)
    
    def action_confirm(self):
        self.book_id.write({
            'state': 'borrowed',
            'borrower_id': self.borrower_id.id,
            'borrow_date': self.borrow_date,
            'return_date': self.return_date,
        })
        return {'type': 'ir.actions.act_window_close'}
```

---

## Scheduled Action

```xml
<record id="ir_cron_check_overdue_books" model="ir.cron">
    <field name="name">Library: Check Overdue Books</field>
    <field name="model_id" ref="model_library_book"/>
    <field name="state">code</field>
    <field name="code">model._cron_check_overdue_books()</field>
    <field name="interval_number">1</field>
    <field name="interval_type">days</field>
    <field name="numbercall">-1</field>
</record>
```

---

## Key Features

- Complete book and author management
- Borrowing workflow with wizard
- Overdue tracking with cron
- Multi-relational data
- Email notifications
- Activity tracking

---

[← Previous: Todo App](./01-simple-todo.md) | [Module Overview](./main.md) | [Next: Fleet Maintenance →](./03-fleet-maintenance.md)
