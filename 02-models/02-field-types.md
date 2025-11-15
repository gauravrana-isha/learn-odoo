---
layout: lesson
title: "Field Types"
parent: "02-models/main.md"
parent_title: "Models"
nav_order: 2
description: "Master all Odoo field types and their usage"
show_toc: true
---

## Learning Objectives

- Master all Odoo field types
- Understand when to use each field type
- Learn field parameters and options
- Work with special field types

---

## Field Types Overview

```mermaid
graph TD
    A[Field Types] --> B[Simple Fields]
    A --> C[Relational Fields]
    A --> D[Special Fields]
    
    B --> B1[Char, Text, Html]
    B --> B2[Integer, Float, Monetary]
    B --> B3[Boolean, Date, Datetime]
    B --> B4[Selection, Binary]
    
    C --> C1[Many2one]
    C --> C2[One2many]
    C --> C3[Many2many]
    
    D --> D1[Computed, Related]
    D --> D2[Reference, Image]
```

---

## Simple Fields

### Char - Short Text

```python
name = fields.Char(
    string='Name',
    size=64,              # Max length (optional)
    required=True,
    translate=True,       # Multi-language support
    trim=True,           # Remove whitespace (default)
)

# Examples
email = fields.Char('Email', size=100)
phone = fields.Char('Phone', size=20)
code = fields.Char('Code', size=10, copy=False)
```

### Text - Long Text

```python
description = fields.Text(
    string='Description',
    translate=True,
)

notes = fields.Text('Internal Notes')
address = fields.Text('Full Address')
```

### Html - Rich Text

```python
content = fields.Html(
    string='Content',
    sanitize=True,        # Remove dangerous HTML
    sanitize_style=True,  # Remove inline styles
    strip_classes=True,   # Remove CSS classes
)

# Examples
product_description = fields.Html('Description')
email_body = fields.Html('Email Body')
```

---

## Numeric Fields

### Integer

```python
quantity = fields.Integer(
    string='Quantity',
    default=0,
    group_operator='sum',  # How to aggregate in groups
)

# Examples
age = fields.Integer('Age')
stock_quantity = fields.Integer('Stock', default=0)
priority = fields.Integer('Priority', default=1)
```

### Float

```python
price = fields.Float(
    string='Price',
    digits=(10, 2),       # (total digits, decimal places)
    default=0.0,
    group_operator='avg',
)

# Examples
weight = fields.Float('Weight (kg)', digits=(8, 3))
discount = fields.Float('Discount %', digits=(5, 2))
```

### Monetary

```python
amount = fields.Monetary(
    string='Amount',
    currency_field='currency_id',  # Required
)

currency_id = fields.Many2one(
    'res.currency',
    string='Currency',
    default=lambda self: self.env.company.currency_id
)

# Automatically formats based on currency
```

---

## Boolean

```python
active = fields.Boolean(
    string='Active',
    default=True,
)

# Examples
is_published = fields.Boolean('Published', default=False)
is_paid = fields.Boolean('Paid')
allow_comments = fields.Boolean('Allow Comments', default=True)
```

---

## Date and Time

### Date

```python
date = fields.Date(
    string='Date',
    default=fields.Date.today,  # Current date
)

# Examples
birth_date = fields.Date('Date of Birth')
deadline = fields.Date('Deadline')
start_date = fields.Date('Start Date', default=fields.Date.today)
```

### Datetime

```python
datetime = fields.Datetime(
    string='Date Time',
    default=fields.Datetime.now,  # Current datetime
)

# Examples
appointment = fields.Datetime('Appointment')
created_at = fields.Datetime('Created At', default=fields.Datetime.now)
```

### Working with Dates

```python
from datetime import datetime, timedelta
from odoo import fields

# Get current date/time
today = fields.Date.today()
now = fields.Datetime.now()

# Date arithmetic
tomorrow = today + timedelta(days=1)
next_week = today + timedelta(weeks=1)

# Convert between date and datetime
date_obj = fields.Date.from_string('2024-01-15')
datetime_obj = fields.Datetime.from_string('2024-01-15 10:30:00')

# Convert to string
date_str = fields.Date.to_string(date_obj)
datetime_str = fields.Datetime.to_string(datetime_obj)
```

---

## Selection

Fixed list of options:

```python
state = fields.Selection(
    selection=[
        ('draft', 'Draft'),
        ('confirmed', 'Confirmed'),
        ('done', 'Done'),
        ('cancelled', 'Cancelled'),
    ],
    string='State',
    default='draft',
    required=True,
    copy=False,
)

# Dynamic selection
def _get_types(self):
    return [
        ('type1', 'Type 1'),
        ('type2', 'Type 2'),
    ]

type = fields.Selection(
    selection='_get_types',
    string='Type'
)

# Examples
priority = fields.Selection([
    ('0', 'Low'),
    ('1', 'Normal'),
    ('2', 'High'),
], default='1')

gender = fields.Selection([
    ('male', 'Male'),
    ('female', 'Female'),
    ('other', 'Other'),
], string='Gender')
```

---

## Binary and Image

### Binary

```python
file = fields.Binary(
    string='File',
    attachment=True,  # Store in ir.attachment
)

# Examples
document = fields.Binary('Document')
attachment = fields.Binary('Attachment', attachment=True)
```

### Image

```python
image = fields.Image(
    string='Image',
    max_width=1024,
    max_height=1024,
)

# Automatic variants
image_medium = fields.Image(
    'Medium Image',
    related='image',
    max_width=256,
    max_height=256,
    store=True
)

image_small = fields.Image(
    'Small Image',
    related='image',
    max_width=64,
    max_height=64,
    store=True
)

# Examples
avatar = fields.Image('Avatar', max_width=512, max_height=512)
logo = fields.Image('Company Logo')
```

---

## Reference

Points to any model:

```python
reference = fields.Reference(
    selection=[
        ('res.partner', 'Contact'),
        ('product.product', 'Product'),
        ('sale.order', 'Sale Order'),
    ],
    string='Reference'
)

# Usage
record.reference = 'res.partner,5'  # Partner with ID 5
```

---

## Field Parameters

### Common Parameters

```python
field = fields.FieldType(
    # Display
    string='Label',              # UI label
    help='Help text',            # Tooltip
    
    # Behavior
    required=True,               # Mandatory
    readonly=True,               # Cannot edit
    copy=True,                   # Copy on duplicate (default)
    index=True,                  # Database index
    store=True,                  # Store in DB (default)
    
    # Default
    default=value,               # Static default
    default=lambda self: value,  # Dynamic default
    
    # Computed
    compute='_compute_field',    # Compute method
    inverse='_inverse_field',    # Inverse method
    search='_search_field',      # Search method
    
    # Related
    related='partner_id.name',   # Related field
    
    # Access
    groups='base.group_user',    # Access groups
    
    # UI
    widget='specific_widget',    # Custom widget
)
```

### Field-Specific Parameters

**Char:**
```python
name = fields.Char(
    size=100,           # Max length
    translate=True,     # Multi-language
    trim=True,         # Trim whitespace
)
```

**Float/Monetary:**
```python
price = fields.Float(
    digits=(10, 2),           # Precision
    group_operator='sum',     # Aggregation
)
```

**Selection:**
```python
state = fields.Selection(
    selection=[...],
    selection_add=[...],      # Extend in inheritance
    ondelete={'draft': 'set default'},  # On delete behavior
)
```

**Binary:**
```python
file = fields.Binary(
    attachment=True,          # Store as attachment
    prefetch=False,          # Don't prefetch
)
```

---

## Complete Example

```python
from odoo import models, fields

class Product(models.Model):
    _name = 'product.product'
    _description = 'Product'
    
    # Basic fields
    name = fields.Char('Name', required=True, translate=True)
    code = fields.Char('Internal Reference', size=20, copy=False)
    
    # Text fields
    description = fields.Text('Description', translate=True)
    description_sale = fields.Html('Sales Description')
    notes = fields.Text('Internal Notes')
    
    # Numeric fields
    list_price = fields.Float('Sales Price', digits=(10, 2), default=0.0)
    standard_price = fields.Float('Cost', digits=(10, 2))
    weight = fields.Float('Weight', digits=(8, 3))
    volume = fields.Float('Volume', digits=(8, 3))
    
    # Monetary
    price = fields.Monetary('Price', currency_field='currency_id')
    currency_id = fields.Many2one('res.currency', 'Currency')
    
    # Boolean
    active = fields.Boolean('Active', default=True)
    sale_ok = fields.Boolean('Can be Sold', default=True)
    purchase_ok = fields.Boolean('Can be Purchased', default=True)
    
    # Date
    create_date = fields.Datetime('Created on', readonly=True)
    
    # Selection
    type = fields.Selection([
        ('consu', 'Consumable'),
        ('service', 'Service'),
        ('product', 'Storable Product'),
    ], string='Product Type', default='consu', required=True)
    
    # Binary
    image_1920 = fields.Image('Image', max_width=1920, max_height=1920)
    image_128 = fields.Image('Image 128', related='image_1920', 
                             max_width=128, max_height=128, store=True)
```

---

## Field Type Selection Guide

| Use Case | Field Type | Example |
|----------|-----------|---------|
| Short text | Char | Name, Email, Phone |
| Long text | Text | Description, Notes |
| Rich text | Html | Product description, Email body |
| Whole number | Integer | Quantity, Age |
| Decimal number | Float | Weight, Discount % |
| Money | Monetary | Price, Amount |
| Yes/No | Boolean | Active, Published |
| Date only | Date | Birth date, Deadline |
| Date + Time | Datetime | Appointment, Created at |
| Fixed options | Selection | State, Priority, Type |
| File upload | Binary | Document, Attachment |
| Picture | Image | Avatar, Logo |
| Link to record | Many2one | Customer, Product |
| Any record | Reference | Related Document |

---

{% include quiz.html 
   title="Field Types Quiz"
   questions="Which field type should you use for storing currency amounts?|What's the difference between Char and Text fields?|Which field type automatically handles image resizing and thumbnails?|What parameter makes a field mandatory?"
   answers="Monetary field - it handles currency conversion, formatting, and works with multi-currency setups|Char is for short text (limited length), Text is for long text without length restrictions|Image field - it automatically creates thumbnails and handles different image formats|required=True parameter makes a field mandatory and shows validation errors if empty" %}

---

## Key Takeaways

- Choose the right field type for your data
- Use Monetary for currency amounts
- Use Html for rich text content
- Selection for fixed options
- Image for pictures (auto-generates variants)
- Always specify string parameter for clarity

---

## Practice Exercise

Create a "Product" model with these fields:

{% include step_by_step.html 
   title="Create Product Model with Field Types"
   steps="Create model class|Add text fields|Add numeric fields|Add selection field|Add special fields|Add constraints"
   details="Define class Product(models.Model) with _name='my.product'|Add name (Char, required, translatable), code (Char, 10 max), description (Html)|Add price (Monetary), weight (Float, 3 decimals)|Add type (Selection: physical/digital/service)|Add active (Boolean, default=True), image (Image), available_from (Date)|Add SQL constraint for unique code" %}

<details>
<summary>Click to see solution</summary>

<pre>
from odoo import models, fields

class Product(models.Model):
    _name = 'my.product'
    _description = 'Product'
    
    _sql_constraints = [
        ('code_unique', 'UNIQUE(code)', 'Code must be unique!'),
    ]
    
    name = fields.Char('Name', required=True, translate=True)
    code = fields.Char('Code', size=10, required=True)
    description = fields.Html('Description')
    
    price = fields.Monetary('Price', currency_field='currency_id')
    currency_id = fields.Many2one('res.currency', 'Currency',
        default=lambda self: self.env.company.currency_id)
    
    weight = fields.Float('Weight (kg)', digits=(8, 3))
    
    type = fields.Selection([
        ('physical', 'Physical'),
        ('digital', 'Digital'),
        ('service', 'Service'),
    ], string='Type', required=True, default='physical')
    
    active = fields.Boolean('Active', default=True)
    image = fields.Image('Image')
    available_from = fields.Date('Available From')
</pre>

</details>

---

{% include lesson_nav.html 
   prev_url="02-models/01-basic-models.md" 
   prev_title="Basic Models"
   up_url="02-models/main.md" 
   up_title="Models Module"
   next_url="02-models/03-relationships.md" 
   next_title="Relationships" %}
