---
title: "Solution Guide"
parent: "Fundamentals"
nav_order: 6
description: "Complete implementation code for Library Management System"
layout: page
---

# Library Management System - Complete Solution

This guide provides the complete, working code for the Library Management System capstone project.

{% include info_box.html type="warning" icon="/assets/images/icons/alert-triangle.svg" content="<strong>Important:</strong> Try implementing the project yourself first using the strategy guide. Use this solution only as a reference when stuck or to compare your approach." %}

## Download Complete Solution

**[📦 Download library_management.zip](/assets/downloads/library_management.zip)** (9.6 KB)

The zip contains the complete module with all files ready to install in your Odoo instance.

**Installation:**
```bash
# Extract to your Odoo addons directory
unzip library_management.zip -d /path/to/odoo/addons/

# Restart Odoo
# Go to Apps > Update Apps List > Search "Library Management" > Install
```

## Module Structure Overview

```
library_management/
├── __init__.py
├── __manifest__.py
├── models/
│   ├── __init__.py
│   ├── library_book.py
│   ├── library_member.py
│   └── library_borrowing.py
├── views/
│   ├── library_book_views.xml
│   ├── library_member_views.xml
│   ├── library_borrowing_views.xml
│   └── library_menus.xml
├── security/
│   ├── library_security.xml
│   └── ir.model.access.csv
└── data/
    └── library_cron.xml
```

## Step 1: Module Foundation

### `__manifest__.py`

```python
{
    'name': 'Library Management',
    'version': '1.0',
    'category': 'Services',
    'summary': 'Manage library books and borrowing',
    'description': """
        Library Management System
        =========================
        * Manage books and members
        * Track borrowing and returns
        * Generate reports
    """,
    'author': 'Your Name',
    'depends': ['base', 'mail'],
    'data': [
        'security/library_security.xml',
        'security/ir.model.access.csv',
        'data/library_cron.xml',
        'views/library_book_views.xml',
        'views/library_member_views.xml',
        'views/library_borrowing_views.xml',
        'views/library_menus.xml',
    ],
    'installable': True,
    'application': True,
    'auto_install': False,
    'license': 'LGPL-3',
}
```

**Key Points:**
- `depends`: Includes 'mail' for activity tracking
- `data`: Includes cron job file for automated tasks
- Files loaded in order during installation

### `__init__.py` (Root)

```python
from . import models
```

**Purpose:** Makes Python treat the directory as a package and imports the models subpackage.

## Step 2: Models

### `models/__init__.py`

```python
from . import library_book
from . import library_member
from . import library_borrowing
```

**Purpose:** Imports all model files so Odoo can discover them.

### `models/library_book.py`

```python
from odoo import models, fields, api

class LibraryBook(models.Model):
    _name = 'library.book'
    _description = 'Library Book'

    name = fields.Char('Name', required=True)
    author = fields.Char('Author', required=True)
    isbn = fields.Char('ISBN', required=True)
    publication_date = fields.Date('Publication Date')
    pages = fields.Integer('Number of Pages')
    status = fields.Selection([
        ('available', 'Available'),
        ('borrowed', 'Borrowed'),
        ('lost', 'Lost'),
        ('reserved', 'Reserved')
    ], string='Status', default='available')
    borrowing_ids = fields.One2many('library.borrowing', 'book_id', string='Borrowings')
    
    _sql_constraints = [
        ('isbn_unique', 'unique(isbn)', 'ISBN must be unique!')
    ]
```

**Key Concepts:**
- `_name`: Unique model identifier
- `Selection`: Dropdown with fixed choices
- `One2many`: Reverse relationship (book has many borrowings)
- `_sql_constraints`: Database-level uniqueness check

### `models/library_member.py`

```python
from odoo import models, fields, api

class LibraryMember(models.Model):
    _name = 'library.member'
    _description = 'Library Member' 

    name = fields.Char('Name', required=True)
    email = fields.Char('Email', required=True)
    membership_number = fields.Char('Membership Number', required=True, readonly=True, copy=False, default='New')
    join_date = fields.Date('Join Date', default=fields.Date.today)
    active_borrowing_count = fields.Integer('Active Borrowing Count', compute='_compute_active_borrowing_count')
    borrowing_ids = fields.One2many('library.borrowing', 'member_id', string='Borrowings')

    @api.model_create_multi
    def create(self, vals_list):
        """Override create to generate membership number"""
        for vals in vals_list:
            if vals.get('membership_number', 'New') == 'New':
                vals['membership_number'] = self.env['ir.sequence'].next_by_code('library.member') or 'New'
        return super().create(vals_list)

    @api.depends('borrowing_ids.status')
    def _compute_active_borrowing_count(self):
        for record in self:
            record.active_borrowing_count = len(record.borrowing_ids.filtered(lambda x: x.status == 'borrowed'))
```

**Key Concepts:**
- `@api.model_create_multi`: Method for creating multiple records
- `create()`: Override to customize record creation
- `@api.depends`: Triggers recomputation when dependencies change
- `compute`: Field calculated from other data
- `filtered()`: Filter recordset with lambda function

### `models/library_borrowing.py`

```python
from datetime import timedelta
from odoo import models, fields, api
from odoo.exceptions import ValidationError 

class LibraryBorrowing(models.Model):
    _name = 'library.borrowing'
    _description = 'Library Borrowing'
    _inherit = ['mail.thread', 'mail.activity.mixin']

    book_id = fields.Many2one('library.book', string='Book', required=True)
    member_id = fields.Many2one('library.member', string='Member', required=True)
    borrow_date = fields.Date('Borrow Date', default=fields.Date.today)
    due_date = fields.Date('Due Date', required=True)
    return_date = fields.Date('Return Date')
    status = fields.Selection([
        ('draft', 'Draft'),
        ('borrowed', 'Borrowed'),
        ('returned', 'Returned'),
        ('overdue', 'Overdue')
    ], string='Status', default='draft', required=True)
    is_overdue = fields.Boolean('Is Overdue', compute='_compute_is_overdue', store=True)
    days_overdue = fields.Integer('Days Overdue', compute='_compute_fine', store=True)
    fine_amount = fields.Float('Fine Amount', compute='_compute_fine', store=True)

    @api.depends('due_date', 'return_date', 'status')
    def _compute_is_overdue(self):
        """ Check if borrowing is overdue """
        today = fields.Date.today()
        for record in self:
            record.is_overdue = (
                record.status == 'borrowed' and 
                record.due_date and 
                record.due_date < today
            )
            if record.is_overdue:
                record.status = 'overdue'

    @api.depends('due_date', 'return_date')
    def _compute_fine(self):
        """ Calculate fine for late returns (₹5 per day) """
        for record in self:
            if record.due_date:
                end_date = record.return_date or fields.Date.today()
                if end_date > record.due_date:
                    record.days_overdue = (end_date - record.due_date).days
                    record.fine_amount = record.days_overdue * 5.0
                else:
                    record.days_overdue = 0
                    record.fine_amount = 0.0
            else:
                record.days_overdue = 0
                record.fine_amount = 0.0

    @api.onchange('borrow_date')
    def _onchange_borrow_date(self):
        """ Set due date to 30 days from borrow date """
        if self.borrow_date:
            self.due_date = self.borrow_date + timedelta(days=30)
    
    @api.onchange('return_date')
    def _onchange_return_date(self):
        """ Update status when return date is set """
        if self.return_date:
            self.status = 'returned'
            self.book_id.status = 'available'
    
    @api.constrains('return_date')
    def _check_return_date(self):
        for record in self:
            if record.return_date and record.return_date > fields.Date.today():
                raise ValidationError("Return date cannot be in the future.")
    
    @api.constrains('member_id')
    def _check_member_borrowing_limit(self):
        for record in self:
            if record.member_id.active_borrowing_count >= 3:
                raise ValidationError("Member has reached the maximum borrowing limit of 3 books.")

    def action_borrow(self):
        """ Confirm borrowing and update book status """
        for record in self:
            if record.book_id.status == 'borrowed':
                raise ValidationError('This book is not available for borrowing.')
            record.status = 'borrowed'
            record.book_id.status = 'borrowed'
        return {
            'type': 'ir.actions.client',
            'tag': 'display_notification',
            'params': {
                'title': 'Success',
                'message': 'Book borrowed successfully',
                'type': 'success',
                'next': {
                    'type': 'ir.actions.act_window',
                    'res_model': 'library.borrowing',
                    'view_mode': 'list,form',
                    'views': [(False, 'list'), (False, 'form')],
                    'target': 'current',
                },
            }
        }
    
    def action_return(self):
        """ Confirm return and update book status """
        for record in self:
            record.status = 'returned'
            record.book_id.status = 'available'
            record.return_date = fields.Date.today()
        return {
            'type': 'ir.actions.client',
            'tag': 'display_notification',
            'params': {
                'title': 'Success',
                'message': 'Book returned successfully',
                'type': 'success',
                'next': {
                    'type': 'ir.actions.act_window',
                    'res_model': 'library.borrowing',
                    'view_mode': 'list,form',
                    'views': [(False, 'list'), (False, 'form')],
                    'target': 'current',
                },
            }
        }

    def cron_check_overdue_borrowings(self):
        """ Scheduled action to mark overdue borrowings """
        today = fields.Date.today()
        overdue_records = self.search([
            ('status', '=', 'borrowed'),
            ('due_date', '<', today)
        ])
        overdue_records.write({'status': 'overdue'})
```

**Key Concepts:**
- `_inherit`: Adds mail tracking and activity features
- `Many2one`: Foreign key relationship
- `@api.onchange`: Triggers when field changes in UI
- `@api.constrains`: Validates data before saving
- `@api.depends`: Recomputes when dependencies change
- `compute`: Calculated fields (overdue status, fines)
- `store=True`: Saves computed value to database
- Custom action methods return notifications with redirects
- Cron method for automated overdue checking

## Step 3: Security

### `security/library_security.xml`

```xml
<?xml version="1.0" encoding="utf-8"?>
<odoo>
    <!-- Create Module Category -->
    <record id="module_category_library" model="ir.module.category">
        <field name="name">Library</field>
        <field name="description">Library Management System</field>
        <field name="sequence">10</field>
    </record>

    <!-- Create Privilege linked to Category -->
    <record id="privilege_library" model="res.groups.privilege">
        <field name="name">Library</field>
        <field name="description">Access to library management features</field>
        <field name="category_id" ref="module_category_library"/>
        <field name="sequence">10</field>
    </record>

    <!-- Member Group -->
    <record id="group_library_member" model="res.groups">
        <field name="name">Member</field>
        <field name="privilege_id" ref="privilege_library"/>
        <field name="comment">Can view books and their borrowing history</field>
    </record>

    <!-- Librarian Group (inherits Member) -->
    <record id="group_library_librarian" model="res.groups">
        <field name="name">Librarian</field>
        <field name="privilege_id" ref="privilege_library"/>
        <field name="implied_ids" eval="[(4, ref('group_library_member'))]"/>
        <field name="comment">Can manage books, members, and all library operations</field>
    </record>

    <!-- Sequence for Membership Numbers -->
    <record id="seq_library_member" model="ir.sequence">
        <field name="name">Library Member Sequence</field>
        <field name="code">library.member</field>
        <field name="prefix">MEM</field>
        <field name="padding">5</field>
        <field name="number_next">1</field>
        <field name="number_increment">1</field>
    </record>
</odoo>
```

**Key Concepts (Odoo 17+):**
- `ir.module.category`: Groups privileges in Settings UI
- `res.groups.privilege`: Parent model that links to category
- `res.groups`: User groups with `privilege_id` (not `category_id`)
- `category_id`: Links privilege to category (on privilege, not group)
- `implied_ids`: Group inheritance (Librarian includes Member permissions)
- `ir.sequence`: Auto-generates sequential numbers

### `security/ir.model.access.csv`

```csv
id,name,model_id:id,group_id:id,perm_read,perm_write,perm_create,perm_unlink
access_library_book_member,library.book.member,model_library_book,group_library_member,1,0,0,0
access_library_book_librarian,library.book.librarian,model_library_book,group_library_librarian,1,1,1,1
access_library_member_member,library.member.member,model_library_member,group_library_member,1,0,0,0
access_library_member_librarian,library.member.librarian,model_library_member,group_library_librarian,1,1,1,1
access_library_borrowing_member,library.borrowing.member,model_library_borrowing,group_library_member,1,0,0,0
access_library_borrowing_librarian,library.borrowing.librarian,model_library_borrowing,group_library_librarian,1,1,1,1
```

**Format:**
- `id`: Unique identifier
- `model_id:id`: Model reference (model_library_book)
- `group_id:id`: Group reference
- `perm_read/write/create/unlink`: 1=allowed, 0=denied

**Logic:**
- Members: Read-only access to all models
- Librarians: Full CRUD access to all models

## Step 4: Automated Tasks

### `data/library_cron.xml`

```xml
<?xml version="1.0" encoding="utf-8"?>
<odoo>
    <record id="cron_check_overdue_borrowings" model="ir.cron">
        <field name="name">Check Overdue Borrowings</field>
        <field name="model_id" ref="model_library_borrowing"/>
        <field name="state">code</field>
        <field name="code">model.cron_check_overdue_borrowings()</field>
        <field name="interval_number">1</field>
        <field name="interval_type">days</field>
        <field name="active">True</field>
    </record>
</odoo>
```

**Key Concepts:**
- `ir.cron`: Scheduled actions that run automatically
- `interval_number` + `interval_type`: Runs daily
- `code`: Python code to execute
- Automatically marks borrowed books as overdue when past due date

## Step 5: Views

### `views/library_book_views.xml`

```xml
<?xml version="1.0" encoding="utf-8"?>
<odoo>
    <!-- List View with Color Decorations -->
    <record id="view_library_book_list" model="ir.ui.view">
        <field name="name">library.book.list</field>
        <field name="model">library.book</field>
        <field name="arch" type="xml">
            <list decoration-success="status == 'available'" 
                  decoration-warning="status == 'borrowed'" 
                  decoration-danger="status == 'lost'">
                <field name="name"/>
                <field name="author"/>
                <field name="isbn"/>
                <field name="publication_date"/>
                <field name="pages"/>
                <field name="status"/>
            </list>
        </field>
    </record>

    <!-- Kanban View: Card Layout -->
    <record id="view_library_book_kanban" model="ir.ui.view">
        <field name="name">library.book.kanban</field>
        <field name="model">library.book</field>
        <field name="arch" type="xml">
            <kanban default_group_by="status">
                <field name="name"/>
                <field name="author"/>
                <field name="isbn"/>
                <field name="status"/>
                <templates>
                    <t t-name="card">
                        <div class="oe_kanban_card">
                            <div class="oe_kanban_content">
                                <strong><field name="name"/></strong>
                                <div>by <field name="author"/></div>
                                <div class="text-muted">ISBN: <field name="isbn"/></div>
                            </div>
                        </div>
                    </t>
                </templates>
            </kanban>
        </field>
    </record>

    <!-- Form View -->
    <record id="view_library_book_form" model="ir.ui.view">
        <field name="name">library.book.form</field>
        <field name="model">library.book</field>
        <field name="arch" type="xml">
            <form>
                <sheet>
                    <group>
                        <group>
                            <field name="name"/>
                            <field name="author"/>
                            <field name="isbn"/>
                        </group>
                        <group>
                            <field name="publication_date"/>
                            <field name="pages"/>
                            <field name="status"/>
                        </group>
                    </group>
                    <notebook>
                        <page string="Borrowing History">
                            <field name="borrowing_ids">
                                <list>
                                    <field name="member_id"/>
                                    <field name="borrow_date"/>
                                    <field name="due_date"/>
                                    <field name="return_date"/>
                                    <field name="status"/>
                                </list>
                            </field>
                        </page>
                    </notebook>
                </sheet>
            </form>
        </field>
    </record>

    <!-- Search View -->
    <record id="view_library_book_search" model="ir.ui.view">
        <field name="name">library.book.search</field>
        <field name="model">library.book</field>
        <field name="arch" type="xml">
            <search>
                <field name="name"/>
                <field name="author"/>
                <field name="isbn"/>
                <filter string="Available" name="available" domain="[('status', '=', 'available')]"/>
                <filter string="Borrowed" name="borrowed" domain="[('status', '=', 'borrowed')]"/>
            </search>
        </field>
    </record>

    <!-- Action -->
    <record id="action_library_book" model="ir.actions.act_window">
        <field name="name">Books</field>
        <field name="res_model">library.book</field>
        <field name="view_mode">kanban,list,form</field>
    </record>
</odoo>
```

**Key Concepts:**
- `list`: Table view (Odoo 17+ uses `list` instead of `tree`)
- `decoration-*`: Color-code rows based on conditions
- `kanban`: Card-based view with drag-and-drop
- `default_group_by`: Groups cards by field
- `form`: Detail view with `<sheet>`, `<group>`, `<notebook>`
- `search`: Filters and search fields
- `ir.actions.act_window`: Opens views

### `views/library_member_views.xml`

```xml
<?xml version="1.0" encoding="utf-8"?>
<odoo>
    <record id="view_library_member_list" model="ir.ui.view">
        <field name="name">library.member.list</field>
        <field name="model">library.member</field>
        <field name="arch" type="xml">
            <list>
                <field name="name"/>
                <field name="membership_number"/>
                <field name="email"/>
                <field name="join_date"/>
            </list>
        </field>
    </record>

    <record id="view_library_member_form" model="ir.ui.view">
        <field name="name">library.member.form</field>
        <field name="model">library.member</field>
        <field name="arch" type="xml">
            <form>
                <sheet>
                    <group>
                        <group>
                            <field name="name"/>
                            <field name="membership_number"/>
                        </group>
                        <group>
                            <field name="email"/>
                            <field name="join_date"/>
                        </group>
                    </group>
                    <notebook>
                        <page string="Borrowing History">
                            <field name="borrowing_ids">
                                <list>
                                    <field name="book_id"/>
                                    <field name="borrow_date"/>
                                    <field name="due_date"/>
                                    <field name="return_date"/>
                                    <field name="status"/>
                                    <field name="fine_amount"/>
                                </list>
                            </field>
                        </page>
                    </notebook>
                </sheet>
            </form>
        </field>
    </record>

    <record id="action_library_member" model="ir.actions.act_window">
        <field name="name">Members</field>
        <field name="res_model">library.member</field>
        <field name="view_mode">list,form</field>
    </record>
</odoo>
```

### `views/library_borrowing_views.xml`

```xml
<?xml version="1.0" encoding="utf-8"?>
<odoo>
    <!-- List View with Decorations -->
    <record id="view_library_borrowing_list" model="ir.ui.view">
        <field name="name">library.borrowing.list</field>
        <field name="model">library.borrowing</field>
        <field name="arch" type="xml">
            <list decoration-info="status == 'draft'" 
                  decoration-success="status == 'returned'" 
                  decoration-warning="status == 'borrowed'" 
                  decoration-danger="status == 'overdue'">
                <field name="member_id"/>
                <field name="book_id"/>
                <field name="borrow_date"/>
                <field name="due_date"/>
                <field name="return_date"/>
                <field name="status" widget="badge"/>
            </list>
        </field>
    </record>

    <!-- Form View -->
    <record id="view_library_borrowing_form" model="ir.ui.view">
        <field name="name">library.borrowing.form</field>
        <field name="model">library.borrowing</field>
        <field name="arch" type="xml">
            <form>
                <header>
                    <field name="status" widget="statusbar" statusbar_visible="draft,borrowed,returned"/>
                </header>
                <sheet>
                    <group>
                        <group>
                            <field name="book_id"/>
                            <field name="member_id"/>
                            <field name="borrow_date"/>
                        </group>
                        <group>
                            <field name="due_date" widget="date" options="{'min_date': 'today'}"/>
                            <field name="return_date" invisible="status == 'draft'" widget="date" options="{'max_date': 'today'}"/>
                        </group>
                    </group>
                    <group invisible="days_overdue == 0">
                        <group>
                            <field name="days_overdue"/>
                            <field name="fine_amount"/>
                        </group>
                    </group>
                    <div class="oe_button_box" style="text-align: right; margin-top: 20px;">
                        <button name="action_borrow" 
                                string="Confirm Borrow" 
                                type="object" 
                                class="btn-primary" 
                                invisible="status != 'draft'"
                                confirm="Are you sure you want to confirm this borrowing?"/>
                        <button name="action_return" 
                                string="Return Book" 
                                type="object" 
                                class="btn-primary" 
                                invisible="status not in ['borrowed', 'overdue']"
                                confirm="Are you sure you want to return this book?"/>
                    </div>
                </sheet>
            </form>
        </field>
    </record>

    <!-- Calendar View -->
    <record id="view_library_borrowing_calendar" model="ir.ui.view">
        <field name="name">library.borrowing.calendar</field>
        <field name="model">library.borrowing</field>
        <field name="arch" type="xml">
            <calendar string="Borrowings" date_start="due_date" color="status" mode="month">
                <field name="member_id"/>
                <field name="book_id"/>
                <field name="status"/>
            </calendar>
        </field>
    </record>

    <!-- Pivot View -->
    <record id="view_library_borrowing_pivot" model="ir.ui.view">
        <field name="name">library.borrowing.pivot</field>
        <field name="model">library.borrowing</field>
        <field name="arch" type="xml">
            <pivot string="Borrowing Analysis">
                <field name="member_id" type="row"/>
                <field name="status" type="col"/>
                <field name="fine_amount" type="measure"/>
            </pivot>
        </field>
    </record>

    <!-- Graph View -->
    <record id="view_library_borrowing_graph" model="ir.ui.view">
        <field name="name">library.borrowing.graph</field>
        <field name="model">library.borrowing</field>
        <field name="arch" type="xml">
            <graph string="Borrowing Statistics" type="bar">
                <field name="status"/>
                <field name="fine_amount" type="measure"/>
            </graph>
        </field>
    </record>

    <!-- Activity View -->
    <record id="view_library_borrowing_activity" model="ir.ui.view">
        <field name="name">library.borrowing.activity</field>
        <field name="model">library.borrowing</field>
        <field name="arch" type="xml">
            <activity string="Borrowings">
                <field name="member_id"/>
                <templates>
                    <div t-name="activity-box">
                        <field name="book_id"/>
                        <field name="due_date"/>
                    </div>
                </templates>
            </activity>
        </field>
    </record>

    <!-- Search View -->
    <record id="view_library_borrowing_search" model="ir.ui.view">
        <field name="name">library.borrowing.search</field>
        <field name="model">library.borrowing</field>
        <field name="arch" type="xml">
            <search>
                <field name="member_id"/>
                <field name="book_id"/>
                <filter string="Borrowed" name="borrowed" domain="[('status', '=', 'borrowed')]"/>
                <filter string="Returned" name="returned" domain="[('status', '=', 'returned')]"/>
            </search>
        </field>
    </record>

    <!-- Action -->
    <record id="action_library_borrowing" model="ir.actions.act_window">
        <field name="name">Borrowings</field>
        <field name="res_model">library.borrowing</field>
        <field name="view_mode">list,form,calendar,pivot,graph,activity</field>
    </record>
</odoo>
```

**Key Concepts:**
- `decoration-*`: Color-code rows (info=blue, success=green, warning=orange, danger=red)
- `widget="badge"`: Display status as colored badge
- `widget="statusbar"`: Visual status progression
- `invisible`: Conditional field visibility (Odoo 17+ syntax)
- `options`: Widget-specific options (date restrictions)
- `confirm`: Confirmation dialog before action
- `calendar`: Calendar view with color coding
- `pivot`: Pivot table for data analysis
- `graph`: Charts (bar, line, pie)
- `activity`: Activity timeline view

### `views/library_menus.xml`

```xml
<?xml version="1.0" encoding="utf-8"?>
<odoo>
    <!-- Root Menu -->
    <menuitem id="menu_library_root" name="Library" sequence="10"/>
    
    <!-- Sub Menus -->
    <menuitem id="menu_library_books" 
              name="Books" 
              parent="menu_library_root" 
              action="action_library_book" 
              sequence="10"/>
    
    <menuitem id="menu_library_members" 
              name="Members" 
              parent="menu_library_root" 
              action="action_library_member" 
              sequence="20"/>
    
    <menuitem id="menu_library_borrowings" 
              name="Borrowings" 
              parent="menu_library_root" 
              action="action_library_borrowing" 
              sequence="30"/>
</odoo>
```

**Structure:**
- Root menu: Top-level app menu
- Sub menus: Link to actions
- `sequence`: Display order

## Installation Steps

1. **Copy module to addons folder**
   ```bash
   cp -r library_management /path/to/odoo/addons/
   ```

2. **Restart Odoo with dev mode**
   ```bash
   ./odoo-bin --dev=all
   ```

3. **Update Apps List**
   - Go to Apps menu
   - Click "Update Apps List"

4. **Install Module**
   - Search for "Library Management"
   - Click Install

5. **Assign User Groups**
   - Go to Settings > Users & Companies > Users
   - Edit your user
   - Add "Library / Librarian" group

## Testing the Module

1. **Create Books**
   - Library > Books > Create
   - Add title, author, ISBN
   - Status defaults to "Available"
   - View in Kanban or List view

2. **Create Members**
   - Library > Members > Create
   - Add name and email
   - Membership number auto-generates (MEM00001)

3. **Create Borrowing**
   - Library > Borrowings > Create
   - Select book and member
   - Due date auto-calculates (30 days)
   - Click "Confirm Borrow"
   - Notification appears and redirects to list

4. **Test Constraints**
   - Try creating 4th borrowing for same member (should fail)
   - Try borrowing unavailable book (should fail)
   - Try duplicate ISBN (should fail)
   - Try setting future return date (should fail)

5. **Return Book**
   - Open borrowing record
   - Click "Return Book"
   - Book status changes to "Available"
   - Fine calculated if overdue

6. **View Analytics**
   - Switch to Calendar view to see due dates
   - Use Pivot view to analyze borrowing patterns
   - Check Graph view for fine statistics

## Module Features Summary

**Core Functionality:**
- ✅ Book management with ISBN uniqueness
- ✅ Member management with auto-generated membership numbers
- ✅ Borrowing workflow with status tracking
- ✅ Automatic overdue detection and status updates
- ✅ Fine calculation (₹5 per day overdue)
- ✅ Return date validation (cannot be future date)
- ✅ Member borrowing limit (3 books maximum)
- ✅ Daily cron job for automated overdue checking

**View Types:**
- ✅ List views with color decorations
- ✅ Kanban view for books (grouped by status)
- ✅ Calendar view for borrowings (by due date)
- ✅ Pivot view for data analysis
- ✅ Graph view for statistics
- ✅ Activity view for tracking
- ✅ Form views with proper layouts and notebooks

**Advanced Features:**
- ✅ Computed fields (overdue status, fine amounts, days overdue)
- ✅ Borrowing history in notebook tabs
- ✅ Notifications on borrow/return actions
- ✅ Mail tracking and activity integration
- ✅ Security groups (Member, Librarian)
- ✅ Validation constraints
- ✅ Onchange methods for auto-calculations

## Common Customizations

**Add Book Cover Image:**
```python
cover_image = fields.Binary(string='Cover Image')
```

**Add Late Fee Calculation:**
```python
@api.depends('due_date', 'return_date', 'status')
def _compute_late_fee(self):
    for record in self:
        if record.status == 'returned' and record.return_date > record.due_date:
            days_late = (record.return_date - record.due_date).days
            record.late_fee = days_late * 5  # $5 per day
```

**Add Email Notification:**
```python
def action_borrow(self):
    super().action_borrow()
    template = self.env.ref('library_management.email_template_borrow')
    template.send_mail(self.id, force_send=True)
```

---

{% include info_box.html type="success" icon="/assets/images/icons/check-circle.svg" content="You now have a complete, working Library Management System! Use this as a reference for building your own Odoo modules." %}

{% include lesson_nav.html prev_url="01-fundamentals/project.md" prev_title="Back to Project" next_url="02-models/main.md" next_title="Next Module: Models" %}
