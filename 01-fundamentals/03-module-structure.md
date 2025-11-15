---
layout: lesson
title: "Module Structure"
parent: "01-fundamentals/main.md"
parent_title: "Fundamentals"
nav_order: 3
description: "Understanding Odoo module structure and components"
show_toc: true
---

## Learning Objectives

- Understand Odoo module structure
- Learn about the manifest file
- Know the purpose of each directory
- Understand module dependencies

---

## Standard Module Structure

Every Odoo module follows this structure:

```
my_module/
├── __init__.py                 # Python package initialization
├── __manifest__.py             # Module metadata and configuration
├── models/                     # Business logic and data models
│   ├── __init__.py
│   ├── my_model.py
│   └── another_model.py
├── views/                      # UI definitions
│   ├── my_model_views.xml
│   ├── menu_views.xml
│   └── templates.xml
├── security/                   # Access control
│   ├── ir.model.access.csv
│   └── security.xml
├── data/                       # Demo and default data
│   ├── data.xml
│   └── demo.xml
├── controllers/                # HTTP controllers
│   ├── __init__.py
│   └── main.py
├── static/                     # Static assets
│   ├── description/
│   │   ├── icon.png
│   │   └── index.html
│   └── src/
│       ├── css/
│       ├── js/
│       └── xml/
├── wizard/                     # Transient models (wizards)
│   ├── __init__.py
│   └── my_wizard.py
├── report/                     # Reports
│   ├── __init__.py
│   ├── report.xml
│   └── report_template.xml
└── tests/                      # Unit tests
    ├── __init__.py
    └── test_my_module.py
```

---

## File Structure Diagram

```mermaid
graph TD
    A[my_module/] --> B[__init__.py]
    A --> C[__manifest__.py]
    A --> D[models/]
    A --> E[views/]
    A --> F[security/]
    A --> G[controllers/]
    A --> H[static/]
    A --> I[data/]
    
    D --> D1[__init__.py]
    D --> D2[*.py files]
    
    E --> E1[*.xml files]
    
    F --> F1[ir.model.access.csv]
    F --> F2[security.xml]
    
    G --> G1[__init__.py]
    G --> G2[*.py files]
    
    H --> H1[description/]
    H --> H2[src/]
```

---

## Essential Files

### 1. `__init__.py` (Root)

Initializes the Python package and imports submodules:

```python
# -*- coding: utf-8 -*-

from . import models
from . import controllers
from . import wizard
```

### 2. `__manifest__.py`

Module metadata and configuration:

```python
# -*- coding: utf-8 -*-
{
    'name': 'My Module',
    'version': '17.0.1.0.0',
    'category': 'Sales',
    'summary': 'Short description of the module',
    'description': """
        Long description of your module.
        Can span multiple lines.
    """,
    'author': 'Your Name',
    'website': 'https://www.yourwebsite.com',
    'license': 'LGPL-3',
    
    # Dependencies
    'depends': ['base', 'sale', 'stock'],
    
    # Data files
    'data': [
        'security/ir.model.access.csv',
        'views/menu_views.xml',
        'views/my_model_views.xml',
        'data/data.xml',
    ],
    
    # Demo data
    'demo': [
        'data/demo.xml',
    ],
    
    # Assets (CSS, JS)
    'assets': {
        'web.assets_backend': [
            'my_module/static/src/js/my_widget.js',
            'my_module/static/src/css/my_styles.css',
        ],
    },
    
    # Module properties
    'installable': True,
    'application': True,  # True if it's a main app
    'auto_install': False,
}
```

---

## Directory Purposes

### models/

Contains Python files defining data models and business logic:

```python
# models/__init__.py
from . import my_model
from . import another_model

# models/my_model.py
from odoo import models, fields, api

class MyModel(models.Model):
    _name = 'my.model'
    _description = 'My Model'
    
    name = fields.Char('Name', required=True)
    description = fields.Text('Description')
```

### views/

Contains XML files defining user interface:

```xml
<!-- views/my_model_views.xml -->
<odoo>
    <record id="view_my_model_form" model="ir.ui.view">
        <field name="name">my.model.form</field>
        <field name="model">my.model</field>
        <field name="arch" type="xml">
            <form>
                <sheet>
                    <group>
                        <field name="name"/>
                        <field name="description"/>
                    </group>
                </sheet>
            </form>
        </field>
    </record>
</odoo>
```

### security/

Access control files:

**ir.model.access.csv:**
```csv
id,name,model_id:id,group_id:id,perm_read,perm_write,perm_create,perm_unlink
access_my_model_user,my.model.user,model_my_model,base.group_user,1,1,1,0
access_my_model_manager,my.model.manager,model_my_model,base.group_system,1,1,1,1
```

**security.xml:**
```xml
<odoo>
    <record id="group_my_module_user" model="res.groups">
        <field name="name">User</field>
        <field name="category_id" ref="base.module_category_sales"/>
    </record>
</odoo>
```

### controllers/

HTTP request handlers:

```python
# controllers/__init__.py
from . import main

# controllers/main.py
from odoo import http

class MyController(http.Controller):
    @http.route('/my/page', auth='public', website=True)
    def my_page(self):
        return http.request.render('my_module.my_template')
```

### static/

Static files (CSS, JS, images):

```
static/
├── description/
│   ├── icon.png              # Module icon (128x128)
│   └── index.html            # Module description page
└── src/
    ├── css/
    │   └── styles.css
    ├── js/
    │   └── widget.js
    └── xml/
        └── templates.xml
```

### data/

Default and demo data:

```xml
<!-- data/data.xml -->
<odoo>
    <record id="default_category" model="my.category">
        <field name="name">Default Category</field>
    </record>
</odoo>
```

### wizard/

Transient models for wizards:

```python
from odoo import models, fields

class MyWizard(models.TransientModel):
    _name = 'my.wizard'
    _description = 'My Wizard'
    
    name = fields.Char('Name')
    
    def action_confirm(self):
        # Wizard logic
        pass
```

---

## Module Loading Order

```mermaid
graph TD
    A[Module Installation] --> B[Load __manifest__.py]
    B --> C[Check Dependencies]
    C --> D[Load Python Code]
    D --> E[Load Data Files]
    E --> F[Load Demo Data]
    F --> G[Module Ready]
    
    C -->|Missing Deps| H[Error: Install Dependencies]
```

### Loading Sequence

1. **Manifest:** Read module metadata
2. **Dependencies:** Check and load required modules
3. **Python:** Import models, controllers, etc.
4. **Data:** Load XML/CSV files in order specified
5. **Demo:** Load demo data if enabled
6. **Assets:** Register CSS/JS files

---

## Manifest File Deep Dive

### Version Numbering

Format: `{odoo_version}.{major}.{minor}.{patch}`

Example: `17.0.1.2.3`
- `17.0` - Odoo version
- `1` - Major version (breaking changes)
- `2` - Minor version (new features)
- `3` - Patch version (bug fixes)

### Categories

Common categories:
- `Sales`
- `Accounting`
- `Inventory`
- `Human Resources`
- `Manufacturing`
- `Website`
- `Productivity`
- `Marketing`
- `Services`
- `Extra Tools`

### License Options

- `LGPL-3` - Most common for community modules
- `OPL-1` - Odoo Proprietary License
- `GPL-3` - GNU General Public License
- `AGPL-3` - Affero GPL

---

## Module Dependencies

```mermaid
graph TD
    A[base] --> B[sale]
    A --> C[stock]
    B --> D[sale_stock]
    C --> D
    D --> E[my_custom_module]
```

### Dependency Rules

1. **base** is always required (implicit)
2. List direct dependencies only
3. Order matters for data loading
4. Circular dependencies are not allowed

Example:
```python
'depends': [
    'base',           # Core functionality
    'sale',           # Sales module
    'stock',          # Inventory
    'account',        # Accounting
],
```

---

## Data File Loading Order

Order in manifest matters:

```python
'data': [
    # 1. Security first
    'security/security.xml',
    'security/ir.model.access.csv',
    
    # 2. Master data
    'data/data.xml',
    
    # 3. Views
    'views/menu_views.xml',
    'views/my_model_views.xml',
    
    # 4. Reports
    'report/report.xml',
    
    # 5. Wizards
    'wizard/wizard_views.xml',
],
```

---

## Minimal Module Example

The absolute minimum for a working module:

```
minimal_module/
├── __init__.py                 # Empty or imports
├── __manifest__.py             # Metadata
└── models/
    ├── __init__.py
    └── my_model.py
```

**__manifest__.py:**
```python
{
    'name': 'Minimal Module',
    'version': '17.0.1.0.0',
    'depends': ['base'],
    'installable': True,
}
```

---

## Key Takeaways

- Every module needs `__init__.py` and `__manifest__.py`
- Structure is standardized for consistency
- Models go in `models/`, views in `views/`, security in `security/`
- Dependencies must be declared in manifest
- Data files load in the order specified
- Module icon should be 128x128 PNG

---

## Practice Exercise

Create a basic module structure for a "Library Management" system:

{% include step_by_step.html 
   title="Create Library Module"
   steps="Create main directory|Add package initialization|Write manifest file|Create models directory|Add basic model file|Create views directory|Add security directory"
   details="mkdir library_management|touch library_management/__init__.py|Create __manifest__.py with name, version, depends=['base']|mkdir library_management/models && touch library_management/models/__init__.py|Create library_book.py with basic Book model|mkdir library_management/views for XML files|mkdir library_management/security for access rules" %}

<details>
<summary>Click to see solution structure</summary>

<pre>
library_management/
├── __init__.py
├── __manifest__.py
├── models/
│   ├── __init__.py
│   └── library_book.py
├── views/
│   └── library_book_views.xml
└── security/
    └── ir.model.access.csv
</pre>

</details>

---

{% include quiz.html 
   title="Module Structure Quiz"
   questions="What are the two essential files every Odoo module must have?|Which directory contains Python files for business logic?|What file format is used for access control rules?|In which directory would you place CSS and JavaScript files?"
   answers="__init__.py and __manifest__.py - these are required for Python package initialization and module metadata|models/ directory - contains Python classes that define data models and business logic|CSV format in security/ir.model.access.csv - defines which groups can access which models|static/ directory - contains CSS, JavaScript, images and other static assets" %}

---

## Best Practices

- Follow the standard structure
- Use meaningful file names
- Group related views in same XML file
- Keep security files separate
- Document your manifest thoroughly
- Use semantic versioning

---

{% include lesson_nav.html 
   prev_url="01-fundamentals/02-architecture.md" 
   prev_title="Architecture"
   up_url="01-fundamentals/main.md" 
   up_title="Module Overview"
   next_url="01-fundamentals/04-development-environment.md" 
   next_title="Development Environment" %}
