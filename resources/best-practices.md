# Odoo Development Best Practices
layout: page

[← Back to Course](../index.md)

---

## Overview

This guide outlines best practices for Odoo development, covering code quality, performance, security, and maintainability.

---

## Code Organization

### Module Structure
```
my_module/
├── __init__.py
├── __manifest__.py
├── models/
│   ├── __init__.py
│   ├── model_a.py
│   └── model_b.py
├── views/
│   ├── model_a_views.xml
│   └── model_b_views.xml
├── security/
│   ├── ir.model.access.csv
│   └── security.xml
├── data/
│   └── data.xml
├── demo/
│   └── demo.xml
├── static/
│   ├── description/
│   │   ├── icon.png
│   │   └── index.html
│   └── src/
│       ├── css/
│       ├── js/
│       └── xml/
└── tests/
    ├── __init__.py
    └── test_model_a.py
```

### File Naming Conventions
- **Models**: `snake_case.py` (e.g., `sale_order.py`)
- **Views**: `model_name_views.xml` (e.g., `sale_order_views.xml`)
- **Data**: Descriptive names (e.g., `product_categories.xml`)
- **Tests**: `test_feature_name.py` (e.g., `test_sale_order.py`)

---

## Model Design

### Model Definition Best Practices

```python
class SaleOrder(models.Model):
    _name = 'sale.order'
    _description = 'Sales Order'
    _order = 'date_order desc, name desc'
    _rec_name = 'name'
    _inherit = ['mail.thread', 'mail.activity.mixin']
    
    # Always define _description
    # Use meaningful _order
    # Inherit mail mixins for tracking
```

### Field Definitions

```python
class SaleOrder(models.Model):
    _name = 'sale.order'
    
    # Good: Clear field names and help text
    name = fields.Char(
        string='Order Reference',
        required=True,
        copy=False,
        readonly=True,
        default='New',
        help="Unique reference for this sales order"
    )
    
    # Good: Proper domain and context
    partner_id = fields.Many2one(
        'res.partner',
        string='Customer',
        required=True,
        domain="[('customer_rank', '>', 0)]",
        context="{'default_customer_rank': 1}"
    )
    
    # Good: Computed field with proper dependencies
    amount_total = fields.Monetary(
        string='Total',
        compute='_compute_amount_total',
        store=True,
        currency_field='currency_id'
    )
    
    @api.depends('order_line.price_subtotal')
    def _compute_amount_total(self):
        for order in self:
            order.amount_total = sum(order.order_line.mapped('price_subtotal'))
```

### Method Organization

```python
class SaleOrder(models.Model):
    _name = 'sale.order'
    
    # 1. Private attributes (_name, _description, etc.)
    # 2. Default methods
    # 3. Fields
    # 4. Compute methods
    # 5. Onchange methods
    # 6. Constraint methods
    # 7. CRUD methods
    # 8. Action methods
    # 9. Business methods
    
    @api.model
    def default_get(self, fields_list):
        """Override default values"""
        defaults = super().default_get(fields_list)
        # Custom logic here
        return defaults
    
    @api.depends('order_line.price_subtotal')
    def _compute_amount_total(self):
        """Compute total amount"""
        for order in self:
            order.amount_total = sum(order.order_line.mapped('price_subtotal'))
    
    @api.onchange('partner_id')
    def _onchange_partner_id(self):
        """Update related fields when partner changes"""
        if self.partner_id:
            self.pricelist_id = self.partner_id.property_product_pricelist
    
    @api.constrains('date_order', 'date_delivery')
    def _check_dates(self):
        """Validate order dates"""
        for order in self:
            if order.date_delivery and order.date_delivery < order.date_order:
                raise ValidationError("Delivery date cannot be before order date")
    
    def action_confirm(self):
        """Confirm the sales order"""
        self.write({'state': 'sale'})
        return True
```

---

## Performance Optimization

### Database Queries

```python
# ❌ Bad: N+1 queries
for order in orders:
    print(order.partner_id.name)  # Triggers query for each order

# ✅ Good: Prefetch related data
orders.mapped('partner_id.name')  # Single query for all partners
for order in orders:
    print(order.partner_id.name)  # No additional queries

# ❌ Bad: Unnecessary search
if self.env['sale.order'].search([('partner_id', '=', partner.id)]):
    # Do something

# ✅ Good: Use search_count
if self.env['sale.order'].search_count([('partner_id', '=', partner.id)]):
    # Do something

# ❌ Bad: Loading unnecessary data
orders = self.env['sale.order'].search([])
for order in orders:
    print(order.name)

# ✅ Good: Use search_read for specific fields
order_data = self.env['sale.order'].search_read([], ['name'])
for data in order_data:
    print(data['name'])
```

### Computed Fields

```python
class SaleOrder(models.Model):
    _name = 'sale.order'
    
    # ✅ Good: Store computed fields when possible
    amount_total = fields.Monetary(
        compute='_compute_amount_total',
        store=True  # Stored for better performance
    )
    
    @api.depends('order_line.price_subtotal')
    def _compute_amount_total(self):
        # ✅ Good: Batch computation
        for order in self:
            order.amount_total = sum(order.order_line.mapped('price_subtotal'))
    
    # ❌ Bad: Non-stored computed field for complex calculations
    complex_calculation = fields.Float(
        compute='_compute_complex',
        store=False  # Will be slow on large datasets
    )
```

### Recordset Operations

```python
# ✅ Good: Use appropriate recordset methods
active_orders = orders.filtered('active')
order_names = orders.mapped('name')
sorted_orders = orders.sorted('date_order')

# ✅ Good: Batch operations
orders.write({'state': 'confirmed'})

# ❌ Bad: Individual operations in loop
for order in orders:
    order.write({'state': 'confirmed'})

# ✅ Good: Use exists() for existence checks
if orders.exists():
    # Process orders

# ❌ Bad: Check length for existence
if len(orders) > 0:
    # Process orders
```

---

## Security Best Practices

### Access Control

```python
class SaleOrder(models.Model):
    _name = 'sale.order'
    
    def check_access_rule(self, operation):
        """Custom access control"""
        if operation == 'write':
            # Users can only edit their own orders
            for order in self:
                if order.user_id != self.env.user and not self.env.user.has_group('sales_team.group_sale_manager'):
                    raise AccessError("You can only edit your own orders")
        return super().check_access_rule(operation)
    
    @api.model
    def search(self, args, offset=0, limit=None, order=None, count=False):
        """Filter records based on user permissions"""
        if not self.env.user.has_group('sales_team.group_sale_manager'):
            args = expression.AND([args, [('user_id', '=', self.env.user.id)]])
        return super().search(args, offset, limit, order, count)
```

### Input Validation

```python
@api.constrains('email')
def _check_email_format(self):
    """Validate email format"""
    import re
    for record in self:
        if record.email and not re.match(r'^[^@]+@[^@]+\.[^@]+$', record.email):
            raise ValidationError("Invalid email format")

@api.constrains('amount')
def _check_positive_amount(self):
    """Ensure amount is positive"""
    for record in self:
        if record.amount < 0:
            raise ValidationError("Amount must be positive")
```

---

## Error Handling

### Exception Handling

```python
from odoo.exceptions import UserError, ValidationError, AccessError

class SaleOrder(models.Model):
    _name = 'sale.order'
    
    def action_confirm(self):
        """Confirm order with proper error handling"""
        try:
            # Validate order
            self._validate_order()
            
            # Process confirmation
            self.write({'state': 'sale'})
            
            # Send confirmation email
            self._send_confirmation_email()
            
        except ValidationError:
            # Re-raise validation errors
            raise
        except Exception as e:
            # Log unexpected errors
            _logger.error(f"Error confirming order {self.name}: {e}")
            raise UserError("An error occurred while confirming the order. Please contact support.")
    
    def _validate_order(self):
        """Validate order before confirmation"""
        if not self.order_line:
            raise ValidationError("Cannot confirm order without lines")
        
        if not self.partner_id:
            raise ValidationError("Customer is required")
        
        if self.amount_total <= 0:
            raise ValidationError("Order total must be positive")
```

### User-Friendly Messages

```python
# ✅ Good: Clear, actionable error messages
raise ValidationError(
    "Cannot delete confirmed orders. "
    "Please cancel the order first, then delete it."
)

# ❌ Bad: Technical error messages
raise ValidationError("Foreign key constraint violation")

# ✅ Good: Informative warning messages
return {
    'warning': {
        'title': 'Credit Limit Exceeded',
        'message': f'Customer credit limit: {self.partner_id.credit_limit}\n'
                  f'Current order total: {self.amount_total}\n'
                  f'Please review the order or contact the customer.'
    }
}
```

---

## Testing Best Practices

### Test Structure

```python
from odoo.tests.common import TransactionCase
from odoo.exceptions import ValidationError

class TestSaleOrder(TransactionCase):
    
    def setUp(self):
        super().setUp()
        self.partner = self.env['res.partner'].create({
            'name': 'Test Customer',
            'customer_rank': 1
        })
        self.product = self.env['product.product'].create({
            'name': 'Test Product',
            'list_price': 100.0
        })
    
    def test_order_creation(self):
        """Test basic order creation"""
        order = self.env['sale.order'].create({
            'partner_id': self.partner.id,
            'order_line': [(0, 0, {
                'product_id': self.product.id,
                'product_uom_qty': 2,
                'price_unit': 100.0
            })]
        })
        
        self.assertEqual(order.amount_total, 200.0)
        self.assertEqual(order.state, 'draft')
    
    def test_order_confirmation(self):
        """Test order confirmation process"""
        order = self._create_test_order()
        order.action_confirm()
        
        self.assertEqual(order.state, 'sale')
    
    def test_validation_constraints(self):
        """Test validation constraints"""
        with self.assertRaises(ValidationError):
            self.env['sale.order'].create({
                'partner_id': self.partner.id,
                # Missing order lines should raise validation error
            })
    
    def _create_test_order(self):
        """Helper method to create test order"""
        return self.env['sale.order'].create({
            'partner_id': self.partner.id,
            'order_line': [(0, 0, {
                'product_id': self.product.id,
                'product_uom_qty': 1,
                'price_unit': 100.0
            })]
        })
```

---

## View Best Practices

### Form Views

```xml
<form>
    <header>
        <!-- Group related buttons -->
        <button name="action_confirm" type="object" string="Confirm" 
                class="btn-primary" states="draft"/>
        <button name="action_cancel" type="object" string="Cancel" 
                states="draft,sent"/>
        
        <!-- Use statusbar for state visualization -->
        <field name="state" widget="statusbar" 
               statusbar_visible="draft,sent,sale,done"/>
    </header>
    
    <sheet>
        <!-- Use logical grouping -->
        <div class="oe_title">
            <h1>
                <field name="name" placeholder="Order Reference..."/>
            </h1>
        </div>
        
        <group>
            <group name="order_details">
                <field name="partner_id" 
                       options="{'no_create': True, 'no_create_edit': True}"/>
                <field name="date_order"/>
            </group>
            <group name="other_info">
                <field name="user_id"/>
                <field name="company_id" groups="base.group_multi_company"/>
            </group>
        </group>
        
        <!-- Use notebooks for complex forms -->
        <notebook>
            <page string="Order Lines" name="order_lines">
                <field name="order_line">
                    <tree editable="bottom">
                        <field name="product_id"/>
                        <field name="product_uom_qty"/>
                        <field name="price_unit"/>
                        <field name="price_subtotal"/>
                    </tree>
                </field>
            </page>
            <page string="Other Information" name="other_info">
                <group>
                    <field name="note"/>
                </group>
            </page>
        </notebook>
    </sheet>
    
    <!-- Include chatter for communication -->
    <div class="oe_chatter">
        <field name="message_follower_ids"/>
        <field name="activity_ids"/>
        <field name="message_ids"/>
    </div>
</form>
```

### Tree Views

```xml
<tree decoration-success="state=='sale'" 
      decoration-muted="state=='cancel'">
    
    <!-- Show most important fields first -->
    <field name="name"/>
    <field name="partner_id"/>
    <field name="date_order"/>
    <field name="amount_total" sum="Total"/>
    <field name="state"/>
    
    <!-- Add useful buttons -->
    <button name="action_confirm" type="object" 
            string="Confirm" icon="fa-check"
            attrs="{'invisible': [('state', '!=', 'draft')]}"/>
</tree>
```

---

## Documentation

### Code Documentation

```python
class SaleOrder(models.Model):
    """Sales Order Management
    
    This model handles the complete sales order lifecycle from
    quotation to delivery and invoicing.
    """
    _name = 'sale.order'
    _description = 'Sales Order'
    
    def action_confirm(self):
        """Confirm the sales order
        
        This method:
        1. Validates the order
        2. Changes state to 'sale'
        3. Creates delivery orders
        4. Sends confirmation email
        
        Returns:
            bool: True if successful
            
        Raises:
            ValidationError: If order validation fails
        """
        self._validate_order()
        self.write({'state': 'sale'})
        self._create_delivery_orders()
        self._send_confirmation_email()
        return True
```

### Module Documentation

```python
# __manifest__.py
{
    'name': 'Sales Management Extended',
    'version': '1.0.0',
    'category': 'Sales',
    'summary': 'Extended sales management with advanced features',
    'description': """
Sales Management Extended
=========================

This module extends the standard sales management with:

Features:
---------
* Advanced pricing rules
* Customer credit management  
* Automated order processing
* Enhanced reporting

Installation:
-------------
1. Install the module
2. Configure pricing rules in Sales > Configuration
3. Set up customer credit limits

Usage:
------
* Create quotations as usual
* System will automatically apply pricing rules
* Credit limits are checked on confirmation
    """,
    'author': 'Your Company',
    'website': 'https://www.yourcompany.com',
    'depends': ['sale', 'account'],
    'data': [
        'security/ir.model.access.csv',
        'views/sale_order_views.xml',
        'data/pricing_rules.xml',
    ],
    'demo': [
        'demo/sale_order_demo.xml',
    ],
    'installable': True,
    'auto_install': False,
    'application': False,
}
```

---

## Deployment Best Practices

### Module Dependencies

```python
# ✅ Good: Minimal dependencies
{
    'depends': ['base', 'sale'],  # Only necessary dependencies
}

# ❌ Bad: Excessive dependencies
{
    'depends': ['base', 'sale', 'purchase', 'stock', 'account', 'hr'],
}
```

### Data Management

```xml
<!-- Use noupdate for data that shouldn't be overwritten -->
<odoo noupdate="1">
    <record id="default_pricelist" model="product.pricelist">
        <field name="name">Default Pricelist</field>
    </record>
</odoo>

<!-- Use external IDs for all records -->
<record id="view_sale_order_form_extended" model="ir.ui.view">
    <field name="name">sale.order.form.extended</field>
    <!-- ... -->
</record>
```

### Version Management

```python
# Use semantic versioning
{
    'version': '1.2.3',  # MAJOR.MINOR.PATCH
}

# Document changes in description
{
    'description': """
Version 1.2.3:
- Fixed calculation bug in discounts
- Added new payment terms
- Improved performance in order listing

Version 1.2.2:
- Added customer credit limit validation
- Enhanced order confirmation workflow
    """
}
```

---

## Common Pitfalls to Avoid

### Performance Issues

```python
# ❌ Avoid: Loops with database queries
for order in orders:
    partner_name = order.partner_id.name  # N+1 queries

# ✅ Better: Prefetch data
orders.mapped('partner_id.name')
for order in orders:
    partner_name = order.partner_id.name  # No additional queries

# ❌ Avoid: Unnecessary computed fields
total_lines = fields.Integer(compute='_compute_total_lines')  # Not stored

# ✅ Better: Use len() when needed
def get_total_lines(self):
    return len(self.order_line)
```

### Security Issues

```python
# ❌ Avoid: SQL injection
self.env.cr.execute(f"SELECT * FROM sale_order WHERE name = '{name}'")

# ✅ Better: Parameterized queries
self.env.cr.execute("SELECT * FROM sale_order WHERE name = %s", (name,))

# ❌ Avoid: Bypassing access controls
orders = self.env['sale.order'].sudo().search([])

# ✅ Better: Respect access controls
orders = self.env['sale.order'].search([])
```

### Code Quality Issues

```python
# ❌ Avoid: Magic numbers
if order.amount_total > 10000:  # What does 10000 mean?

# ✅ Better: Named constants
LARGE_ORDER_THRESHOLD = 10000
if order.amount_total > LARGE_ORDER_THRESHOLD:

# ❌ Avoid: Long methods
def process_order(self):
    # 100+ lines of code

# ✅ Better: Break into smaller methods
def process_order(self):
    self._validate_order()
    self._calculate_totals()
    self._send_notifications()
```

---

[← Back to Course](../index.md)
