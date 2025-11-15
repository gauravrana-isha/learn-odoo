# Odoo Development Cheatsheet
layout: page

[← Back to Course](../index.md)

---

## Quick Reference

This cheatsheet provides quick access to commonly used Odoo development patterns, methods, and configurations.

---

## Model Basics

### Model Definition
```python
from odoo import models, fields, api

class MyModel(models.Model):
    _name = 'my.model'
    _description = 'My Model Description'
    _order = 'name'
    _rec_name = 'name'
    
    name = fields.Char(required=True)
    active = fields.Boolean(default=True)
```

### Field Types
```python
# Basic Fields
name = fields.Char(string='Name', required=True)
description = fields.Text()
amount = fields.Float(digits=(10, 2))
quantity = fields.Integer()
is_active = fields.Boolean(default=True)
date = fields.Date()
datetime = fields.Datetime()

# Selection Field
state = fields.Selection([
    ('draft', 'Draft'),
    ('confirmed', 'Confirmed'),
    ('done', 'Done')
], default='draft')

# Relational Fields
partner_id = fields.Many2one('res.partner')
line_ids = fields.One2many('my.line', 'parent_id')
tag_ids = fields.Many2many('my.tag')

# Computed Fields
total = fields.Float(compute='_compute_total', store=True)

@api.depends('line_ids.amount')
def _compute_total(self):
    for record in self:
        record.total = sum(record.line_ids.mapped('amount'))
```

---

## API Decorators

### Common Decorators
```python
# Model methods
@api.model
def create_default_records(self):
    pass

# Computed fields
@api.depends('field1', 'field2')
def _compute_field(self):
    pass

# Constraints
@api.constrains('field1', 'field2')
def _check_constraint(self):
    pass

# Onchange methods
@api.onchange('field1')
def _onchange_field1(self):
    pass
```

---

## CRUD Operations

### Create
```python
# Single record
record = self.env['model.name'].create({'name': 'Test'})

# Multiple records
records = self.env['model.name'].create([
    {'name': 'Test 1'},
    {'name': 'Test 2'}
])
```

### Read/Search
```python
# Search
records = self.env['model.name'].search([('active', '=', True)])
records = self.env['model.name'].search([], limit=10, order='name')

# Browse
record = self.env['model.name'].browse(record_id)

# Search and read
data = self.env['model.name'].search_read([('active', '=', True)], ['name', 'date'])
```

### Update
```python
# Single record
record.write({'name': 'New Name'})

# Multiple records
records.write({'active': False})
```

### Delete
```python
records.unlink()
```

---

## Recordset Operations

### Filtering
```python
# Filter by condition
active_records = records.filtered(lambda r: r.active)
active_records = records.filtered('active')

# Filter by field value
high_priority = records.filtered(lambda r: r.priority == 'high')
```

### Mapping
```python
# Extract field values
names = records.mapped('name')
partner_names = records.mapped('partner_id.name')

# Transform records
data = records.mapped(lambda r: {'name': r.name, 'id': r.id})
```

### Sorting
```python
# Sort by field
sorted_records = records.sorted('name')
sorted_records = records.sorted(lambda r: r.create_date, reverse=True)
```

### Set Operations
```python
# Union
all_records = records1 | records2

# Intersection
common_records = records1 & records2

# Difference
unique_records = records1 - records2
```

---

## Views

### Form View
```xml
<form>
    <header>
        <button name="action_confirm" type="object" string="Confirm"/>
        <field name="state" widget="statusbar"/>
    </header>
    <sheet>
        <group>
            <field name="name"/>
            <field name="partner_id"/>
        </group>
    </sheet>
</form>
```

### Tree View
```xml
<tree editable="bottom">
    <field name="name"/>
    <field name="date"/>
    <field name="amount" sum="Total"/>
</tree>
```

### Search View
```xml
<search>
    <field name="name"/>
    <filter name="active" string="Active" domain="[('active', '=', True)]"/>
    <group expand="0" string="Group By">
        <filter name="group_partner" string="Partner" context="{'group_by': 'partner_id'}"/>
    </group>
</search>
```

---

## Security

### Access Rights (CSV)
```csv
id,name,model_id:id,group_id:id,perm_read,perm_write,perm_create,perm_unlink
access_model_user,model.user,model_my_model,base.group_user,1,1,1,0
access_model_manager,model.manager,model_my_model,base.group_system,1,1,1,1
```

### Record Rules
```xml
<record id="my_model_rule" model="ir.rule">
    <field name="name">My Model Rule</field>
    <field name="model_id" ref="model_my_model"/>
    <field name="domain_force">[('user_id', '=', user.id)]</field>
    <field name="groups" eval="[(4, ref('base.group_user'))]"/>
</record>
```

### Groups
```xml
<record id="group_my_user" model="res.groups">
    <field name="name">My User</field>
    <field name="category_id" ref="base.module_category_sales_management"/>
    <field name="implied_ids" eval="[(4, ref('base.group_user'))]"/>
</record>
```

---

## Common Patterns

### Sequence Generation
```python
@api.model
def create(self, vals):
    if vals.get('name', 'New') == 'New':
        vals['name'] = self.env['ir.sequence'].next_by_code('my.model') or 'New'
    return super().create(vals)
```

### State Management
```python
def action_confirm(self):
    self.write({'state': 'confirmed'})

def action_cancel(self):
    self.write({'state': 'cancelled'})
```

### Email Sending
```python
def send_email(self):
    template = self.env.ref('module.email_template_id')
    template.send_mail(self.id, force_send=True)
```

### Wizard Pattern
```python
class MyWizard(models.TransientModel):
    _name = 'my.wizard'
    
    def action_process(self):
        # Process logic here
        return {'type': 'ir.actions.act_window_close'}
```

---

## Useful Methods

### Environment Methods
```python
# Current user
self.env.user

# Current company
self.env.company

# Database cursor
self.env.cr

# Context
self.env.context

# Reference to external ID
self.env.ref('module.xml_id')
```

### Record Methods
```python
# Ensure single record
self.ensure_one()

# Check if record exists
if record.exists():
    pass

# Copy record
new_record = record.copy()

# Get external ID
xml_id = record.get_external_id()
```

### Date/Time Utilities
```python
from odoo import fields
from datetime import datetime, timedelta

# Current date/time
today = fields.Date.today()
now = fields.Datetime.now()

# Date calculations
next_week = today + timedelta(days=7)
```

---

## Debugging Tips

### Logging
```python
import logging
_logger = logging.getLogger(__name__)

_logger.info('Info message')
_logger.warning('Warning message')
_logger.error('Error message')
```

### Debugging
```python
# Print to console
print(f"Debug: {variable}")

# Raise exception with info
from odoo.exceptions import UserError
raise UserError(f"Debug info: {variable}")

# Use debugger
import pdb; pdb.set_trace()
```

### SQL Queries
```python
# Execute raw SQL
self.env.cr.execute("SELECT * FROM my_table WHERE id = %s", (record_id,))
results = self.env.cr.fetchall()

# Get SQL from ORM
query = records._where_calc([('active', '=', True)])
```

---

## Performance Tips

### Efficient Queries
```python
# Prefetch related data
records.mapped('partner_id.name')

# Use search_count for counting
count = self.env['model'].search_count([('active', '=', True)])

# Batch operations
for batch in tools.split_every(1000, large_recordset):
    batch.process()
```

### Memory Management
```python
# Process large datasets in chunks
def process_large_dataset(self):
    offset = 0
    limit = 1000
    while True:
        records = self.search([], offset=offset, limit=limit)
        if not records:
            break
        records.process()
        offset += limit
```

---

## Testing

### Basic Test Structure
```python
from odoo.tests.common import TransactionCase

class TestMyModel(TransactionCase):
    
    def setUp(self):
        super().setUp()
        self.model = self.env['my.model']
    
    def test_create_record(self):
        record = self.model.create({'name': 'Test'})
        self.assertEqual(record.name, 'Test')
```

---

## Module Structure

### Basic Module Files
```
my_module/
├── __init__.py
├── __manifest__.py
├── models/
│   ├── __init__.py
│   └── my_model.py
├── views/
│   └── my_model_views.xml
├── security/
│   ├── ir.model.access.csv
│   └── security.xml
├── data/
│   └── data.xml
└── static/
    └── description/
        └── icon.png
```

### Manifest File
```python
{
    'name': 'My Module',
    'version': '1.0',
    'depends': ['base'],
    'data': [
        'security/ir.model.access.csv',
        'views/my_model_views.xml',
    ],
    'installable': True,
    'auto_install': False,
}
```

---

[← Back to Course](../index.md)
