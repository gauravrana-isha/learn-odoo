---
layout: lesson
title: "Architecture Overview"
parent: "01-fundamentals/main.md"
parent_title: "Fundamentals"
nav_order: 2
description: "Understanding Odoo's technical foundation and design patterns"
show_toc: true
---


## Learning Objectives

By the end of this lesson, you will:
- **Understand** Odoo's three-tier architecture
- **Grasp** the MVC pattern implementation
- **Know** how the ORM layer works
- **Trace** request flow through the system
- **Recognize** the modular system design

## ️Three-Tier Architecture

Odoo follows a classic three-tier architecture:

```mermaid
graph TB
    subgraph "Presentation Layer"
        A[Web Browser]
        B[Mobile App]
        C[XML Views]
        D[QWeb Templates]
    end
    
    subgraph "Business Logic Layer"
        E[Controllers]
        F[Models/ORM]
        G[Business Logic]
        H[Workflows]
    end
    
    subgraph "Data Layer"
        I[PostgreSQL Database]
        J[File Storage]
    end
    
    A --> E
    B --> E
    C --> F
    D --> E
    E --> F
    F --> G
    G --> H
    F --> I
    G --> J
```

{% include concept_grid.html concepts="Presentation Layer:Web Interface (HTML, CSS, JavaScript),Views (XML definitions),QWeb templating engine,Reusable UI widgets|Business Logic Layer:Models (Python classes),ORM (Object-Relational Mapping),Business methods and workflows,HTTP request controllers|Data Layer:PostgreSQL relational database,Filestore for binary data,Document attachments,Data integrity and constraints" %}

## MVC Pattern in Odoo

Odoo implements the Model-View-Controller pattern:

```mermaid
graph LR
    A[User] -->|Interacts| B[View/XML]
    B -->|User Action| C[Controller]
    C -->|Updates| D[Model/Python]
    D -->|Queries| E[Database]
    E -->|Returns Data| D
    D -->|Updates| B
    B -->|Displays| A
```

### **MVC Components:**

{% include code_example.html 
   title="Model Example" 
   file="models/product.py"
   language="python"
   description="Models define data structure and business logic"
   code="from odoo import models, fields

class Product(models.Model):
    _name = 'product.product'
    _description = 'Product'
    
    name = fields.Char('Name', required=True)
    price = fields.Float('Price')
    category_id = fields.Many2one('product.category', 'Category')"
   explanation="This creates a Product model with name, price, and category fields" %}

{% include code_example.html 
   title="View Example" 
   file="views/product_views.xml"
   language="xml"
   description="Views define the user interface"
   code="&lt;record id='view_product_form' model='ir.ui.view'&gt;
    &lt;field name='name'&gt;product.form&lt;/field&gt;
    &lt;field name='model'&gt;product.product&lt;/field&gt;
    &lt;field name='arch' type='xml'&gt;
        &lt;form&gt;
            &lt;sheet&gt;
                &lt;group&gt;
                    &lt;field name='name'/&gt;
                    &lt;field name='price'/&gt;
                    &lt;field name='category_id'/&gt;
                &lt;/group&gt;
            &lt;/sheet&gt;
        &lt;/form&gt;
    &lt;/field&gt;
&lt;/record&gt;"
   explanation="This creates a form view for the Product model" %}

{% include code_example.html 
   title="Controller Example" 
   file="controllers/product_controller.py"
   language="python"
   description="Controllers handle HTTP requests"
   code="from odoo import http

class ProductController(http.Controller):
    @http.route('/products', auth='public', website=True)
    def products_page(self):
        products = http.request.env['product.product'].search([])
        return http.request.render('my_module.products_template', {
            'products': products
        })"
   explanation="This creates a web page that displays all products" %}

---

## The ORM Layer

Odoo's ORM (Object-Relational Mapping) abstracts database operations:

```mermaid
graph LR
    A[Python Code] -->|ORM Methods| B[ORM Layer]
    B -->|Translates to| C[SQL Queries]
    C -->|Executes on| D[PostgreSQL]
    D -->|Returns| E[Python Objects]
```

### ORM Benefits

1. **No SQL Required:** Work with Python objects
2. **Database Agnostic:** ORM handles SQL generation
3. **Security:** Automatic SQL injection prevention
4. **Caching:** Built-in query optimization
5. **Relationships:** Easy navigation between related records

### Common ORM Operations

```python
# Create
product = env['product.product'].create({
    'name': 'Laptop',
    'price': 999.99
})

# Read/Search
products = env['product.product'].search([('price', '>', 500)])

# Update
product.write({'price': 899.99})

# Delete
product.unlink()

# Browse by ID
product = env['product.product'].browse(1)
```

---

## Request Flow

Understanding how a request flows through Odoo:

```mermaid
sequenceDiagram
    participant U as User
    participant B as Browser
    participant S as Odoo Server
    participant C as Controller
    participant M as Model
    participant D as Database
    
    U->>B: Click button
    B->>S: HTTP Request
    S->>C: Route to controller
    C->>M: Call model method
    M->>D: Execute query
    D->>M: Return data
    M->>C: Process & return
    C->>S: Render view
    S->>B: HTTP Response
    B->>U: Display result
```

### Step-by-Step Flow

1. **User Action:** User clicks a button or submits a form
2. **HTTP Request:** Browser sends request to Odoo server
3. **Routing:** Server routes to appropriate controller
4. **Controller Logic:** Controller processes the request
5. **Model Operations:** Business logic and database queries
6. **Database Query:** ORM translates to SQL and executes
7. **Response:** Data flows back through the layers
8. **Rendering:** View is rendered with data
9. **Display:** Browser displays the result

---

## Module System

Odoo's modular architecture:

```mermaid
graph TD
    A[Base Module] --> B[Sales Module]
    A --> C[Accounting Module]
    A --> D[Inventory Module]
    B --> E[Custom Sales Module]
    C --> F[Custom Accounting Module]
    D --> G[Custom Inventory Module]
```

### Key Concepts

- **Base Module:** Core functionality all modules depend on
- **Dependencies:** Modules can depend on other modules
- **Inheritance:** Extend existing modules without modifying them
- **Modularity:** Install only what you need

---

## Server Architecture

```mermaid
graph LR
    subgraph "Odoo Server"
        A[HTTP Server]
        B[RPC Server]
        C[Cron Service]
        D[Module Registry]
        E[Session Manager]
    end
    
    F[Web Clients] --> A
    G[External Apps] --> B
    H[Scheduled Jobs] --> C
    A --> D
    B --> D
    C --> D
    D --> E
```

### Components

1. **HTTP Server:** Handles web requests
2. **RPC Server:** XML-RPC and JSON-RPC for external integrations
3. **Cron Service:** Scheduled tasks and automated actions
4. **Module Registry:** Manages loaded modules
5. **Session Manager:** User sessions and authentication

---

## Data Flow Example

Let's trace creating a sales order:

```mermaid
sequenceDiagram
    participant U as User
    participant V as Form View
    participant M as sale.order Model
    participant L as sale.order.line Model
    participant D as Database
    
    U->>V: Fill form & click Save
    V->>M: create() method
    M->>M: Validate data
    M->>D: INSERT sale_order
    D->>M: Return ID
    M->>L: Create order lines
    L->>D: INSERT sale_order_line
    D->>L: Return IDs
    L->>M: Lines created
    M->>V: Order created
    V->>U: Show success message
```


---

## Core System Models

Odoo's framework is built on a foundation of core models that power everything. Understanding these is crucial for advanced development.

### **ir.* (Internal Registry)**

Framework infrastructure models that define how Odoo works:

```mermaid
graph TD
    A[ir.model] -->|Defines| B[Your Models]
    C[ir.model.fields] -->|Defines| D[Model Fields]
    E[ir.ui.view] -->|Renders| F[User Interface]
    G[ir.actions.*] -->|Triggers| H[User Actions]
    I[ir.cron] -->|Schedules| J[Background Jobs]
```

#### **Model & Field Registry**

**ir.model** - Stores all model definitions
```python
# When you create a model, Odoo automatically creates an ir.model record
class LibraryBook(models.Model):
    _name = 'library.book'
    # This creates: ir.model with name='library.book', model='library.book'
```

**ir.model.fields** - Stores all field definitions
```python
# Each field creates an ir.model.fields record
name = fields.Char('Name')
# Creates: ir.model.fields with name='name', ttype='char', model_id=library.book
```

**When used:**
- Odoo Studio uses these to dynamically create models/fields
- Export/Import functionality reads field definitions
- API introspection queries these models
- Module upgrades sync these with Python code

#### **View System**

**ir.ui.view** - All view definitions (form, list, kanban, etc.)
```xml
<record id="view_library_book_form" model="ir.ui.view">
    <field name="name">library.book.form</field>
    <field name="model">library.book</field>
    <field name="arch" type="xml">
        <form>...</form>
    </field>
</record>
```

**How it works:**
1. XML views are stored as records in `ir.ui.view`
2. `arch` field contains the XML structure
3. `inherit_id` links to parent view for inheritance
4. `priority` determines which view is used when multiple exist
5. Views are cached and compiled at runtime

**When used:**
- Every time you open a form, list, or any view
- View inheritance system merges parent and child views
- Odoo Studio modifies these records to customize UI

#### **Action System**

**ir.actions.act_window** - Window actions (opens views)
```xml
<record id="action_library_book" model="ir.actions.act_window">
    <field name="name">Books</field>
    <field name="res_model">library.book</field>
    <field name="view_mode">list,form</field>
</record>
```

**ir.actions.server** - Server actions (automated actions)
```xml
<record id="action_send_email" model="ir.actions.server">
    <field name="name">Send Welcome Email</field>
    <field name="model_id" ref="model_res_partner"/>
    <field name="state">email</field>
    <field name="template_id" ref="email_template_welcome"/>
</record>
```

**ir.actions.report** - Report definitions
```xml
<record id="action_report_invoice" model="ir.actions.report">
    <field name="name">Invoice</field>
    <field name="model">account.move</field>
    <field name="report_type">qweb-pdf</field>
    <field name="report_name">account.report_invoice</field>
</record>
```

**When used:**
- Menu clicks trigger `ir.actions.act_window`
- Automated actions use `ir.actions.server`
- Print buttons use `ir.actions.report`
- Workflow transitions can trigger any action type

#### **Automation & Scheduling**

**ir.cron** - Scheduled tasks/cron jobs
```xml
<record id="cron_check_overdue" model="ir.cron">
    <field name="name">Check Overdue Borrowings</field>
    <field name="model_id" ref="model_library_borrowing"/>
    <field name="state">code</field>
    <field name="code">model.cron_check_overdue_borrowings()</field>
    <field name="interval_number">1</field>
    <field name="interval_type">days</field>
</record>
```

**How it works:**
1. Odoo's cron worker checks `ir.cron` every 60 seconds
2. Runs jobs where `nextcall` <= current time
3. Executes the code/method specified
4. Updates `nextcall` based on interval
5. Logs execution in `ir.logging`

**When used:**
- Daily/hourly automated tasks
- Email sending queues
- Data synchronization
- Cleanup operations
- Report generation

**ir.sequence** - Auto-number sequences
```xml
<record id="seq_library_member" model="ir.sequence">
    <field name="name">Library Member</field>
    <field name="code">library.member</field>
    <field name="prefix">MEM</field>
    <field name="padding">5</field>
    <field name="number_next">1</field>
</record>
```

**Usage in code:**
```python
membership_number = self.env['ir.sequence'].next_by_code('library.member')
# Returns: MEM00001, MEM00002, MEM00003...
```

**When used:**
- Invoice numbers
- Order numbers
- Membership IDs
- Any sequential numbering

#### **Security & Access**

**ir.rule** - Record-level security rules
```xml
<record id="library_book_user_rule" model="ir.rule">
    <field name="name">User can only see available books</field>
    <field name="model_id" ref="model_library_book"/>
    <field name="domain_force">[('status', '=', 'available')]</field>
    <field name="groups" eval="[(4, ref('group_library_member'))]"/>
</record>
```

**How it works:**
1. Applied automatically to all queries
2. Adds domain filter to SQL WHERE clause
3. Different rules for different groups
4. Can be global or group-specific

**When used:**
- Multi-company record filtering
- User-specific data access
- Department-based restrictions
- Status-based visibility

#### **Module Management**

**ir.module.module** - Installed modules
```python
# Check if module is installed
sale_installed = self.env['ir.module.module'].search([
    ('name', '=', 'sale'),
    ('state', '=', 'installed')
])
```

**ir.module.category** - Module categories
```xml
<record id="module_category_library" model="ir.module.category">
    <field name="name">Library</field>
    <field name="description">Library Management</field>
</record>
```

**When used:**
- Apps menu displays modules
- Dependency checking during installation
- Feature availability checks
- Module upgrade process

#### **File & Configuration**

**ir.attachment** - File attachments
```python
# Attach file to record
attachment = self.env['ir.attachment'].create({
    'name': 'book_cover.jpg',
    'type': 'binary',
    'datas': base64_encoded_data,
    'res_model': 'library.book',
    'res_id': book.id,
})
```

**When used:**
- Document attachments
- Image uploads
- Report storage
- Email attachments

**ir.config_parameter** - System parameters
```python
# Set system parameter
self.env['ir.config_parameter'].set_param('library.max_borrow_days', '30')

# Get system parameter
max_days = self.env['ir.config_parameter'].get_param('library.max_borrow_days')
```

**When used:**
- Module configuration
- API keys storage
- Feature flags
- System-wide settings

---

### **res.* (Resources)**

User and company-related models:

```mermaid
graph TD
    A[res.users] -->|Belongs to| B[res.groups]
    A -->|Links to| C[res.partner]
    A -->|Works in| D[res.company]
    B -->|Has| E[res.groups.privilege]
    D -->|Uses| F[res.currency]
    C -->|Located in| G[res.country]
```

#### **User Management**

**res.users** - System users
```python
# Current user
current_user = self.env.user

# Create user
user = self.env['res.users'].create({
    'name': 'John Doe',
    'login': 'john@example.com',
    'groups_id': [(4, self.env.ref('base.group_user').id)]
})

# Check user access
if self.env.user.has_group('library_management.group_library_librarian'):
    # User is librarian
```

**When used:**
- Authentication and login
- Permission checking
- Activity assignment
- Audit trails (create_uid, write_uid)

**res.groups** - Security groups
```xml
<record id="group_library_librarian" model="res.groups">
    <field name="name">Librarian</field>
    <field name="privilege_id" ref="privilege_library"/>
    <field name="implied_ids" eval="[(4, ref('group_library_member'))]"/>
</record>
```

**How it works:**
1. Users belong to multiple groups
2. Groups grant access rights (CRUD)
3. Groups can imply other groups (inheritance)
4. Menu items can be restricted to groups

**res.groups.privilege** - Group privileges (Odoo 17+)
```xml
<record id="privilege_library" model="res.groups.privilege">
    <field name="name">Library</field>
    <field name="category_id" ref="module_category_library"/>
</record>
```

**When used:**
- Organizing groups in Settings > Users
- Linking groups to module categories
- UI display in user form

#### **Partner System**

**res.partner** - Contacts/customers/suppliers
```python
# Create customer
customer = self.env['res.partner'].create({
    'name': 'ABC Company',
    'email': 'contact@abc.com',
    'phone': '+1234567890',
    'customer_rank': 1,  # Is a customer
    'supplier_rank': 0,  # Not a supplier
})

# Link to user
user.partner_id = customer
```

**When used:**
- Customer/supplier management
- Contact information
- Invoicing addresses
- User profiles (every user has a partner)

#### **Multi-Company**

**res.company** - Companies (multi-company)
```python
# Current company
current_company = self.env.company

# Multi-company domain
domain = [('company_id', 'in', self.env.companies.ids)]
```

**How it works:**
1. Each user can access multiple companies
2. Records can be company-specific or shared
3. `company_id` field links records to companies
4. Security rules filter by company

**When used:**
- Multi-company setups
- Company-specific settings
- Separate accounting per company
- Branch management

#### **Localization**

**res.currency** - Currencies
```python
# Get currency
usd = self.env['res.currency'].search([('name', '=', 'USD')])

# Convert amount
amount_eur = usd._convert(100, eur, company, date)
```

**res.country** - Countries
```python
# Get country
usa = self.env['res.country'].search([('code', '=', 'US')])
```

**res.lang** - Languages
```python
# Get user language
user_lang = self.env.user.lang

# Translate
translated = _('Hello')  # Uses user's language
```

**When used:**
- Multi-currency transactions
- Address formatting
- Tax calculations
- Translations

---

### **mail.* (Communication)**

Communication and tracking system:

```mermaid
graph LR
    A[mail.thread] -->|Adds| B[Chatter]
    C[mail.activity.mixin] -->|Adds| D[Activities]
    B -->|Contains| E[mail.message]
    D -->|Contains| F[mail.activity]
    E -->|Has| G[mail.followers]
```

#### **Messaging Mixins**

**mail.thread** - Mixin for chatter/messaging
```python
class LibraryBorrowing(models.Model):
    _name = 'library.borrowing'
    _inherit = ['mail.thread']  # Adds chatter
    
    status = fields.Selection(tracking=True)  # Track changes
```

**What it adds:**
- Chatter widget in form view
- Message posting
- Activity scheduling
- Follower management
- Email sending
- Change tracking

**mail.activity.mixin** - Mixin for activities
```python
class LibraryBorrowing(models.Model):
    _inherit = ['mail.thread', 'mail.activity.mixin']
```

**What it adds:**
- Activity scheduling
- Activity view
- Due date tracking
- Activity types
- Reminders

**When used:**
```python
# Post message
self.message_post(body='Book borrowed successfully', subject='Borrowing')

# Schedule activity
self.activity_schedule(
    'mail.mail_activity_data_todo',
    summary='Follow up on overdue book',
    user_id=librarian.id,
    date_deadline=fields.Date.today()
)

# Add follower
self.message_subscribe(partner_ids=[user.partner_id.id])
```

#### **Message System**

**mail.message** - Messages/notes
```python
# Get messages
messages = record.message_ids

# Post internal note
record.message_post(
    body='Internal note',
    message_type='comment',
    subtype_xmlid='mail.mt_note'
)
```

**mail.activity** - Scheduled activities
```python
# Get pending activities
activities = self.env['mail.activity'].search([
    ('res_model', '=', 'library.borrowing'),
    ('user_id', '=', self.env.user.id)
])
```

**mail.followers** - Record followers
```python
# Check if following
is_follower = self.env.user.partner_id in record.message_partner_ids
```

**mail.template** - Email templates
```xml
<record id="email_template_overdue" model="mail.template">
    <field name="name">Overdue Book Reminder</field>
    <field name="model_id" ref="model_library_borrowing"/>
    <field name="subject">Your book is overdue</field>
    <field name="body_html"><![CDATA[
        <p>Dear ${object.member_id.name},</p>
        <p>Book "${object.book_id.name}" is overdue.</p>
    ]]></field>
</record>
```

**Usage:**
```python
# Send email
template = self.env.ref('library_management.email_template_overdue')
template.send_mail(borrowing.id, force_send=True)
```

---

### **base.* (Base Module)**

**base.automation** - Automated actions
```xml
<record id="automation_send_welcome" model="base.automation">
    <field name="name">Send Welcome Email</field>
    <field name="model_id" ref="model_res_partner"/>
    <field name="trigger">on_create</field>
    <field name="action_server_id" ref="action_send_email"/>
</record>
```

**Triggers:**
- `on_create` - When record is created
- `on_write` - When record is updated
- `on_create_or_write` - Both
- `on_unlink` - When record is deleted
- `on_time` - Time-based (like cron)

**base.import.mapping** - Import mappings
- Used by import/export functionality
- Stores field mappings
- Remembers import configurations

---

## How They All Work Together

Real-world example: Creating a borrowing record

```mermaid
sequenceDiagram
    participant U as User (res.users)
    participant V as View (ir.ui.view)
    participant M as Model (library.borrowing)
    participant S as Sequence (ir.sequence)
    participant R as Rules (ir.rule)
    participant A as Activity (mail.activity)
    participant C as Cron (ir.cron)
    
    U->>V: Open form view
    V->>R: Check access rules
    R->>V: User has access
    V->>U: Display form
    
    U->>M: Save record
    M->>S: Get next sequence number
    S->>M: Return BOR00001
    M->>R: Apply record rules
    R->>M: Record visible to user
    M->>A: Create follow-up activity
    A->>M: Activity scheduled
    M->>V: Record created
    
    Note over C: Daily at midnight
    C->>M: Check overdue records
    M->>A: Create overdue activities
```

**The flow:**
1. **User** (res.users) opens a view
2. **View** (ir.ui.view) is loaded and rendered
3. **Access rules** (ir.rule) filter visible records
4. **Model** creates record with **sequence** (ir.sequence)
5. **Mail system** tracks changes and sends notifications
6. **Cron job** (ir.cron) runs automated checks
7. **Activities** (mail.activity) remind users of tasks

---

## Practical Usage Examples

### Example 1: Check if module is installed
```python
def _is_sale_installed(self):
    return self.env['ir.module.module'].search([
        ('name', '=', 'sale'),
        ('state', '=', 'installed')
    ], limit=1)
```

### Example 2: Dynamic field access
```python
# Get all fields of a model
fields = self.env['ir.model.fields'].search([
    ('model', '=', 'library.book')
])
for field in fields:
    print(f"{field.name}: {field.ttype}")
```

### Example 3: Create automated action
```python
# When book is borrowed, schedule return reminder
self.env['base.automation'].create({
    'name': 'Return Reminder',
    'model_id': self.env.ref('library_management.model_library_borrowing').id,
    'trigger': 'on_create',
    'filter_domain': "[('status', '=', 'borrowed')]",
    'state': 'code',
    'code': """
record.activity_schedule(
    'mail.mail_activity_data_todo',
    summary='Return book',
    date_deadline=record.due_date
)
    """
})
```

### Example 4: System configuration
```python
# Set configuration
self.env['ir.config_parameter'].sudo().set_param(
    'library.late_fee_per_day', '5.0'
)

# Get configuration
late_fee = float(self.env['ir.config_parameter'].sudo().get_param(
    'library.late_fee_per_day', default='0.0'
))
```

---

## Actions and Views: Under the Hood

Understanding how menus, actions, and views work together is crucial for Odoo development.

### The Navigation Chain

```mermaid
graph LR
    A[Menu Item] -->|References| B[Action]
    B -->|Specifies| C[Model]
    B -->|Defines| D[View Mode]
    D -->|Uses| E[View Definitions]
    E -->|Renders| F[User Interface]
```

### Action Types

Odoo has several action types, but the most common is `ir.actions.act_window`:

```xml
<record id="action_library_book" model="ir.actions.act_window">
    <field name="name">Books</field>              <!-- Window title -->
    <field name="res_model">library.book</field>  <!-- Which model -->
    <field name="view_mode">kanban,list,form</field> <!-- Available views -->
    <field name="domain">[('status', '=', 'available')]</field> <!-- Filter -->
    <field name="context">{'default_status': 'draft'}</field>   <!-- Defaults -->
    <field name="limit">80</field>                <!-- Records per page -->
</record>
```

### How Row Click Opens Form View

When you click a row in list/kanban view, here's what happens:

```mermaid
sequenceDiagram
    participant U as User
    participant L as List View
    participant A as Action
    participant S as Server
    participant F as Form View
    
    U->>L: Click row
    L->>A: Check view_mode
    A->>A: Find 'form' in view_mode
    A->>S: Request form view for record ID
    S->>F: Load form view definition
    F->>S: Fetch record data
    S->>F: Render form with data
    F->>U: Display form view
```

**Key Points:**
- Row click is **automatic** when `form` is in `view_mode`
- No JavaScript needed - Odoo handles it
- Uses the record's ID to fetch data
- Opens in same window (unless `target="new"`)

### View Resolution Process

When Odoo needs to display a view, it follows this process:

```mermaid
graph TD
    A[Action Triggered] --> B{view_id specified?}
    B -->|Yes| C[Use specified view]
    B -->|No| D[Search for views]
    D --> E{Multiple views found?}
    E -->|Yes| F[Use highest priority]
    E -->|No| G[Use the one found]
    F --> H[Render View]
    G --> H
    C --> H
```

**Priority Rules:**
1. Explicitly specified `view_id` in action
2. View with highest `priority` field (lower number = higher priority)
3. Most recently created view
4. Inherited views are merged with parent

### View Inheritance

Odoo's view inheritance allows extending without modifying:

```xml
<!-- Original view -->
<record id="view_partner_form" model="ir.ui.view">
    <field name="name">res.partner.form</field>
    <field name="model">res.partner</field>
    <field name="arch" type="xml">
        <form>
            <sheet>
                <field name="name"/>
            </sheet>
        </form>
    </field>
</record>

<!-- Inherited view - adds phone field -->
<record id="view_partner_form_inherit" model="ir.ui.view">
    <field name="name">res.partner.form.inherit</field>
    <field name="model">res.partner</field>
    <field name="inherit_id" ref="view_partner_form"/>
    <field name="arch" type="xml">
        <field name="name" position="after">
            <field name="phone"/>
        </field>
    </field>
</record>
```

**How it works:**
1. Odoo loads the base view
2. Finds all views with `inherit_id` pointing to it
3. Applies XPath modifications in sequence
4. Merges into final view
5. Caches the result

### Complete Navigation Flow

Let's trace a complete user journey from menu click to form view:

```mermaid
sequenceDiagram
    participant U as User
    participant M as Menu
    participant A as Action
    participant S as Server
    participant O as ORM
    participant D as Database
    participant V as View
    
    U->>M: Click "Books" menu
    M->>A: Load action_library_book
    A->>S: Request kanban view (first in view_mode)
    S->>O: Search library.book records
    O->>D: SELECT * FROM library_book
    D->>O: Return rows
    O->>S: Convert to Python objects
    S->>V: Load kanban view definition
    V->>U: Render kanban cards
    
    U->>V: Click a card
    V->>A: Check for 'form' in view_mode
    A->>S: Request form view for record ID=5
    S->>O: Browse library.book ID=5
    O->>D: SELECT * FROM library_book WHERE id=5
    D->>O: Return row
    O->>S: Convert to Python object
    S->>V: Load form view definition
    V->>U: Render form with data
```

### Action Context and Domain

**Domain** filters which records are shown:
```python
# Only show available books
domain = [('status', '=', 'available')]

# Multiple conditions (AND)
domain = [('status', '=', 'available'), ('price', '<', 100)]

# OR conditions
domain = ['|', ('status', '=', 'available'), ('status', '=', 'reserved')]
```

**Context** passes data and sets defaults:
```python
# Set default values for new records
context = {'default_status': 'draft', 'default_author': 'Unknown'}

# Hide create button
context = {'create': False}

# Group by field
context = {'group_by': 'category_id'}
```

### View Modes Explained

Each view mode serves a different purpose:

| View Mode | Purpose | When to Use |
|-----------|---------|-------------|
| list | Table with rows and columns | Displaying many records with multiple fields |
| form | Detailed single record | Creating or editing one record |
| kanban | Cards grouped by status | Visual workflow, drag-and-drop |
| calendar | Events on calendar | Date-based records (meetings, deadlines) |
| pivot | Pivot table analysis | Data analysis and aggregation |
| graph | Charts and graphs | Visual statistics and trends |
| activity | Activity timeline | Task tracking and follow-ups |

### Real Example: Complete Book Management

Here's how all pieces connect in the library management system:

```xml
<!-- 1. Menu Item -->
<menuitem id="menu_library_books" 
          name="Books" 
          parent="menu_library_root" 
          action="action_library_book"
          sequence="10"/>

<!-- 2. Action Definition -->
<record id="action_library_book" model="ir.actions.act_window">
    <field name="name">Books</field>
    <field name="res_model">library.book</field>
    <field name="view_mode">kanban,list,form</field>
    <field name="context">{'search_default_available': 1}</field>
</record>

<!-- 3. Kanban View (opens first) -->
<record id="view_library_book_kanban" model="ir.ui.view">
    <field name="name">library.book.kanban</field>
    <field name="model">library.book</field>
    <field name="arch" type="xml">
        <kanban default_group_by="status">
            <templates>
                <t t-name="card">
                    <field name="name"/>
                    <field name="author"/>
                </t>
            </templates>
        </kanban>
    </field>
</record>

<!-- 4. List View (switchable) -->
<record id="view_library_book_list" model="ir.ui.view">
    <field name="name">library.book.list</field>
    <field name="model">library.book</field>
    <field name="arch" type="xml">
        <list>
            <field name="name"/>
            <field name="author"/>
            <field name="status"/>
        </list>
    </field>
</record>

<!-- 5. Form View (opens on row click) -->
<record id="view_library_book_form" model="ir.ui.view">
    <field name="name">library.book.form</field>
    <field name="model">library.book</field>
    <field name="arch" type="xml">
        <form>
            <sheet>
                <group>
                    <field name="name"/>
                    <field name="author"/>
                    <field name="isbn"/>
                    <field name="status"/>
                </group>
            </sheet>
        </form>
    </field>
</record>
```

**What happens:**
1. User clicks "Books" menu
2. Menu triggers `action_library_book`
3. Action opens kanban view (first in view_mode)
4. User can switch to list view using view switcher
5. Clicking any card/row automatically opens form view
6. Form view shows detailed record information

### Performance Considerations

**View Caching:**
- Views are cached after first load
- Changes require server restart or cache clear
- Use `--dev=all` mode during development

**Lazy Loading:**
- Only visible records are loaded initially
- Scrolling triggers loading more records
- Improves performance for large datasets

**Field Loading:**
- Only fields in view are fetched from database
- Related fields loaded on-demand
- Use `prefetch` for optimization

---

## Key Takeaways

- Odoo uses three-tier architecture (Presentation, Logic, Data)
- MVC pattern: Models (Python), Views (XML), Controllers (Python)
- ORM abstracts database operations
- Modular system allows extending without modifying core
- Request flow: User → Browser → Server → Controller → Model → Database
- **Core ir.* models** power the framework (models, views, actions, cron, sequences)
- **res.* models** handle users, groups, partners, companies, and localization
- **mail.* system** provides messaging, activities, and tracking
- **Actions** connect menus to models and define which views to use
- **View modes** determine available view types (list, form, kanban, etc.)
- Row clicks automatically open form view when `form` is in `view_mode`
- View inheritance allows extending without modifying original views
- Context and domain control data filtering and defaults
- All core systems work together to create the complete Odoo experience

---

{% include quiz.html 
   title="Quick Quiz"
   questions="What are the three tiers in Odoo's architecture?|What does ORM stand for and what does it do?|In MVC, what is defined in XML files?|What database does Odoo use?"
   answers="Presentation Layer (UI), Business Logic Layer (Models/Controllers), Data Layer (Database)|Object-Relational Mapping - it translates between Python objects and database tables, eliminating the need for SQL|Views - XML files define the user interface structure and layout|PostgreSQL - Odoo uses PostgreSQL as its primary database system" %}


## Pro Tips

- Always use ORM methods instead of raw SQL
- Understand the request flow for debugging
- Leverage module inheritance for customizations
- Keep business logic in models, not controllers
--- 
{% include lesson_nav.html 
   prev_url="01-fundamentals/01-what-is-odoo.md" 
   prev_title="What is Odoo?"
   up_url="01-fundamentals/main.md" 
   up_title="Module Overview"
   next_url="01-fundamentals/03-module-structure.md" 
   next_title="Module Structure" %}