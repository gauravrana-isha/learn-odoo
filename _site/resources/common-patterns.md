# Common Odoo Development Patterns
layout: page

[← Back to Course](../index.md)

---

## Overview

This guide presents common patterns and solutions frequently used in Odoo development. These patterns solve recurring problems and provide proven approaches to common scenarios.

---

## Model Patterns

### Sequence Generation Pattern

```python
class SaleOrder(models.Model):
    _name = 'sale.order'
    
    name = fields.Char(string='Order Reference', required=True, copy=False, readonly=True, default='New')
    
    @api.model
    def create(self, vals):
        if vals.get('name', 'New') == 'New':
            vals['name'] = self.env['ir.sequence'].next_by_code('sale.order') or 'New'
        return super().create(vals)

# Sequence definition in data file
<record id="seq_sale_order" model="ir.sequence">
    <field name="name">Sale Order</field>
    <field name="code">sale.order</field>
    <field name="prefix">SO</field>
    <field name="padding">5</field>
    <field name="number_next">1</field>
</record>
```

### State Machine Pattern

```python
class ProjectTask(models.Model):
    _name = 'project.task'
    
    state = fields.Selection([
        ('draft', 'New'),
        ('in_progress', 'In Progress'),
        ('done', 'Done'),
        ('cancelled', 'Cancelled'),
    ], default='draft', tracking=True)
    
    def action_start(self):
        self.write({'state': 'in_progress'})
        return True
    
    def action_done(self):
        self.write({'state': 'done'})
        return True
    
    def action_cancel(self):
        self.write({'state': 'cancelled'})
        return True
    
    def action_reset_to_draft(self):
        self.write({'state': 'draft'})
        return True
```

### Computed Field with Dependencies Pattern

```python
class SaleOrder(models.Model):
    _name = 'sale.order'
    
    order_line = fields.One2many('sale.order.line', 'order_id')
    amount_untaxed = fields.Monetary(compute='_compute_amount_all', store=True)
    amount_tax = fields.Monetary(compute='_compute_amount_all', store=True)
    amount_total = fields.Monetary(compute='_compute_amount_all', store=True)
    
    @api.depends('order_line.price_subtotal', 'order_line.price_tax')
    def _compute_amount_all(self):
        for order in self:
            amount_untaxed = amount_tax = 0.0
            for line in order.order_line:
                amount_untaxed += line.price_subtotal
                amount_tax += line.price_tax
            order.update({
                'amount_untaxed': amount_untaxed,
                'amount_tax': amount_tax,
                'amount_total': amount_untaxed + amount_tax,
            })
```

### Mixin Pattern for Common Functionality

```python
class MailThreadMixin(models.AbstractModel):
    _name = 'mail.thread.mixin'
    _inherit = ['mail.thread', 'mail.activity.mixin']
    
    def _track_subtype(self, init_values):
        """Override to customize tracking"""
        self.ensure_one()
        if 'state' in init_values:
            return self.env.ref('module.mt_state_change')
        return super()._track_subtype(init_values)

class SaleOrder(models.Model):
    _name = 'sale.order'
    _inherit = ['sale.order', 'mail.thread.mixin']
    
    state = fields.Selection(tracking=True)
    partner_id = fields.Many2one(tracking=True)
```

---

## Business Logic Patterns

### Validation Pattern

```python
class SaleOrder(models.Model):
    _name = 'sale.order'
    
    @api.constrains('date_order', 'commitment_date')
    def _check_dates(self):
        for order in self:
            if order.commitment_date and order.commitment_date < order.date_order:
                raise ValidationError("Commitment date cannot be before order date.")
    
    def _validate_order_lines(self):
        """Custom validation method"""
        if not self.order_line:
            raise ValidationError("Order must have at least one line.")
        
        for line in self.order_line:
            if line.product_uom_qty <= 0:
                raise ValidationError(f"Quantity must be positive for product {line.product_id.name}")
    
    def action_confirm(self):
        self._validate_order_lines()
        return super().action_confirm()
```

### Factory Pattern for Record Creation

```python
class OrderFactory(models.Model):
    _name = 'order.factory'
    
    @api.model
    def create_order_from_template(self, template_id, partner_id, **kwargs):
        """Factory method to create orders from templates"""
        template = self.env['order.template'].browse(template_id)
        
        order_vals = {
            'partner_id': partner_id,
            'order_line': [],
        }
        
        # Copy lines from template
        for template_line in template.line_ids:
            line_vals = {
                'product_id': template_line.product_id.id,
                'product_uom_qty': template_line.quantity,
                'price_unit': template_line.product_id.list_price,
            }
            order_vals['order_line'].append((0, 0, line_vals))
        
        # Apply any overrides
        order_vals.update(kwargs)
        
        return self.env['sale.order'].create(order_vals)
```

### Observer Pattern with Signals

```python
class SaleOrder(models.Model):
    _name = 'sale.order'
    
    @api.model
    def create(self, vals):
        order = super().create(vals)
        self._notify_order_created(order)
        return order
    
    def write(self, vals):
        old_states = {order.id: order.state for order in self}
        result = super().write(vals)
        
        if 'state' in vals:
            for order in self:
                if old_states[order.id] != order.state:
                    self._notify_state_changed(order, old_states[order.id], order.state)
        
        return result
    
    def _notify_order_created(self, order):
        """Notify observers of order creation"""
        # Send email, create activities, etc.
        pass
    
    def _notify_state_changed(self, order, old_state, new_state):
        """Notify observers of state change"""
        # Log change, send notifications, etc.
        pass
```

---

## View Patterns

### Master-Detail Pattern

```xml
<!-- Master view (tree) -->
<tree>
    <field name="name"/>
    <field name="partner_id"/>
    <field name="amount_total"/>
    <field name="state"/>
</tree>

<!-- Detail view (form) -->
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
        <notebook>
            <page string="Order Lines">
                <field name="order_line">
                    <tree editable="bottom">
                        <field name="product_id"/>
                        <field name="product_uom_qty"/>
                        <field name="price_unit"/>
                        <field name="price_subtotal"/>
                    </tree>
                </field>
            </page>
        </notebook>
    </sheet>
</form>
```

### Wizard Pattern

```python
class SaleOrderWizard(models.TransientModel):
    _name = 'sale.order.wizard'
    _description = 'Sale Order Wizard'
    
    partner_id = fields.Many2one('res.partner', required=True)
    product_ids = fields.Many2many('product.product')
    
    def action_create_order(self):
        """Create order from wizard data"""
        order_vals = {
            'partner_id': self.partner_id.id,
            'order_line': [],
        }
        
        for product in self.product_ids:
            line_vals = {
                'product_id': product.id,
                'product_uom_qty': 1,
                'price_unit': product.list_price,
            }
            order_vals['order_line'].append((0, 0, line_vals))
        
        order = self.env['sale.order'].create(order_vals)
        
        return {
            'type': 'ir.actions.act_window',
            'res_model': 'sale.order',
            'res_id': order.id,
            'view_mode': 'form',
            'target': 'current',
        }
```

### Dynamic Domain Pattern

```python
class SaleOrderLine(models.Model):
    _name = 'sale.order.line'
    
    order_id = fields.Many2one('sale.order')
    product_id = fields.Many2one('product.product')
    
    @api.onchange('order_id')
    def _onchange_order_id(self):
        if self.order_id and self.order_id.partner_id:
            # Dynamic domain based on customer
            return {
                'domain': {
                    'product_id': [
                        ('sale_ok', '=', True),
                        ('customer_ids', 'in', [self.order_id.partner_id.id])
                    ]
                }
            }
        return {'domain': {'product_id': [('sale_ok', '=', True)]}}
```

---

## Security Patterns

### Role-Based Access Pattern

```xml
<!-- Define groups -->
<record id="group_sale_user" model="res.groups">
    <field name="name">User</field>
    <field name="category_id" ref="base.module_category_sales_management"/>
</record>

<record id="group_sale_manager" model="res.groups">
    <field name="name">Manager</field>
    <field name="category_id" ref="base.module_category_sales_management"/>
    <field name="implied_ids" eval="[(4, ref('group_sale_user'))]"/>
</record>

<!-- Access rights -->
<record id="access_sale_order_user" model="ir.model.access">
    <field name="name">sale.order.user</field>
    <field name="model_id" ref="model_sale_order"/>
    <field name="group_id" ref="group_sale_user"/>
    <field name="perm_read" eval="1"/>
    <field name="perm_write" eval="1"/>
    <field name="perm_create" eval="1"/>
    <field name="perm_unlink" eval="0"/>
</record>

<!-- Record rules -->
<record id="sale_order_user_rule" model="ir.rule">
    <field name="name">Sale Order User Rule</field>
    <field name="model_id" ref="model_sale_order"/>
    <field name="domain_force">[('user_id', '=', user.id)]</field>
    <field name="groups" eval="[(4, ref('group_sale_user'))]"/>
</record>
```

### Multi-Company Pattern

```python
class SaleOrder(models.Model):
    _name = 'sale.order'
    
    company_id = fields.Many2one('res.company', default=lambda self: self.env.company)
    
    @api.model
    def _search(self, args, offset=0, limit=None, order=None, count=False, access_rights_uid=None):
        """Add company domain to search"""
        if not self.env.user.has_group('base.group_system'):
            args = expression.AND([args, [('company_id', 'in', self.env.companies.ids)]])
        return super()._search(args, offset, limit, order, count, access_rights_uid)

# Multi-company record rule
<record id="sale_order_company_rule" model="ir.rule">
    <field name="name">Sale Order Multi-Company</field>
    <field name="model_id" ref="model_sale_order"/>
    <field name="domain_force">['|', ('company_id', '=', False), ('company_id', 'in', company_ids)]</field>
    <field name="global" eval="True"/>
</record>
```

---

## Integration Patterns

### API Integration Pattern

```python
class ExternalAPIIntegration(models.Model):
    _name = 'external.api.integration'
    
    @api.model
    def sync_with_external_system(self):
        """Sync data with external system"""
        try:
            # Get data from external API
            external_data = self._fetch_external_data()
            
            # Process and create/update records
            for data in external_data:
                existing = self.search([('external_id', '=', data['id'])])
                if existing:
                    existing.write(self._prepare_vals_from_external(data))
                else:
                    self.create(self._prepare_vals_from_external(data))
                    
        except Exception as e:
            _logger.error(f"Error syncing with external system: {e}")
            raise UserError("Synchronization failed. Please try again later.")
    
    def _fetch_external_data(self):
        """Fetch data from external API"""
        # Implementation depends on external system
        pass
    
    def _prepare_vals_from_external(self, external_data):
        """Convert external data to Odoo format"""
        return {
            'name': external_data.get('name'),
            'external_id': external_data.get('id'),
            # Map other fields
        }
```

### Webhook Pattern

```python
from odoo import http
from odoo.http import request
import json

class WebhookController(http.Controller):
    
    @http.route('/webhook/order_update', type='json', auth='none', methods=['POST'], csrf=False)
    def order_update_webhook(self):
        """Handle order update webhook"""
        try:
            data = json.loads(request.httprequest.data)
            
            # Validate webhook signature
            if not self._validate_webhook_signature(data):
                return {'error': 'Invalid signature'}
            
            # Process webhook data
            order = request.env['sale.order'].sudo().search([
                ('external_id', '=', data.get('order_id'))
            ])
            
            if order:
                order.write({
                    'state': self._map_external_state(data.get('status')),
                    'tracking_number': data.get('tracking_number'),
                })
            
            return {'status': 'success'}
            
        except Exception as e:
            _logger.error(f"Webhook processing error: {e}")
            return {'error': 'Processing failed'}
    
    def _validate_webhook_signature(self, data):
        """Validate webhook signature"""
        # Implementation depends on external system
        return True
    
    def _map_external_state(self, external_state):
        """Map external state to Odoo state"""
        mapping = {
            'pending': 'draft',
            'confirmed': 'sale',
            'shipped': 'done',
        }
        return mapping.get(external_state, 'draft')
```

---

## Performance Patterns

### Batch Processing Pattern

```python
class BatchProcessor(models.Model):
    _name = 'batch.processor'
    
    @api.model
    def process_large_dataset(self, domain, batch_size=1000):
        """Process large dataset in batches"""
        offset = 0
        total_processed = 0
        
        while True:
            records = self.search(domain, limit=batch_size, offset=offset)
            if not records:
                break
            
            # Process batch
            self._process_batch(records)
            
            total_processed += len(records)
            offset += batch_size
            
            # Commit after each batch to avoid memory issues
            self.env.cr.commit()
            
            _logger.info(f"Processed {total_processed} records")
        
        return total_processed
    
    def _process_batch(self, records):
        """Process a batch of records"""
        for record in records:
            record.process()
```

### Caching Pattern

```python
from functools import lru_cache

class CachedComputation(models.Model):
    _name = 'cached.computation'
    
    @api.model
    @tools.ormcache('partner_id', 'date')
    def get_partner_balance(self, partner_id, date):
        """Get partner balance with caching"""
        # Expensive computation
        balance = self._compute_partner_balance(partner_id, date)
        return balance
    
    def _compute_partner_balance(self, partner_id, date):
        """Actual balance computation"""
        # Complex calculation
        pass
    
    def invalidate_partner_cache(self, partner_id):
        """Invalidate cache for specific partner"""
        self.env.cache.invalidate([
            (self._fields['partner_balance'], self.ids)
        ])
```

---

## Testing Patterns

### Test Data Factory Pattern

```python
class TestDataFactory:
    
    @classmethod
    def create_partner(cls, env, **kwargs):
        """Create test partner"""
        vals = {
            'name': 'Test Partner',
            'email': 'test@example.com',
            'customer_rank': 1,
        }
        vals.update(kwargs)
        return env['res.partner'].create(vals)
    
    @classmethod
    def create_product(cls, env, **kwargs):
        """Create test product"""
        vals = {
            'name': 'Test Product',
            'type': 'product',
            'list_price': 100.0,
            'standard_price': 50.0,
        }
        vals.update(kwargs)
        return env['product.product'].create(vals)
    
    @classmethod
    def create_sale_order(cls, env, partner=None, products=None, **kwargs):
        """Create test sale order"""
        if not partner:
            partner = cls.create_partner(env)
        
        vals = {
            'partner_id': partner.id,
            'order_line': [],
        }
        
        if products:
            for product in products:
                line_vals = {
                    'product_id': product.id,
                    'product_uom_qty': 1,
                    'price_unit': product.list_price,
                }
                vals['order_line'].append((0, 0, line_vals))
        
        vals.update(kwargs)
        return env['sale.order'].create(vals)

# Usage in tests
class TestSaleOrder(TransactionCase):
    
    def setUp(self):
        super().setUp()
        self.factory = TestDataFactory
    
    def test_order_creation(self):
        partner = self.factory.create_partner(self.env, name='Test Customer')
        product = self.factory.create_product(self.env, name='Test Product')
        order = self.factory.create_sale_order(
            self.env, 
            partner=partner, 
            products=[product]
        )
        
        self.assertEqual(order.partner_id, partner)
        self.assertEqual(len(order.order_line), 1)
```

### Mock Pattern for External Services

```python
from unittest.mock import patch

class TestExternalIntegration(TransactionCase):
    
    @patch('requests.get')
    def test_external_api_call(self, mock_get):
        """Test external API integration"""
        # Mock external API response
        mock_get.return_value.json.return_value = {
            'status': 'success',
            'data': [
                {'id': 1, 'name': 'External Record 1'},
                {'id': 2, 'name': 'External Record 2'},
            ]
        }
        mock_get.return_value.status_code = 200
        
        # Test the integration
        integration = self.env['external.api.integration']
        result = integration.sync_with_external_system()
        
        # Verify API was called
        mock_get.assert_called_once()
        
        # Verify records were created
        records = self.env['external.api.integration'].search([])
        self.assertEqual(len(records), 2)
```

---

## Error Handling Patterns

### Graceful Degradation Pattern

```python
class RobustService(models.Model):
    _name = 'robust.service'
    
    def process_with_fallback(self, data):
        """Process data with fallback mechanisms"""
        try:
            # Try primary method
            return self._primary_processing(data)
        except ExternalServiceError:
            _logger.warning("Primary service failed, using fallback")
            try:
                # Try fallback method
                return self._fallback_processing(data)
            except Exception as e:
                _logger.error(f"Fallback also failed: {e}")
                # Return safe default
                return self._safe_default_processing(data)
        except Exception as e:
            _logger.error(f"Unexpected error: {e}")
            raise UserError("Processing failed. Please contact support.")
    
    def _primary_processing(self, data):
        """Primary processing method"""
        # May raise ExternalServiceError
        pass
    
    def _fallback_processing(self, data):
        """Fallback processing method"""
        # Alternative processing
        pass
    
    def _safe_default_processing(self, data):
        """Safe default processing"""
        # Always succeeds, returns minimal result
        return {'status': 'partial', 'message': 'Processed with limitations'}
```

### Circuit Breaker Pattern

```python
import time
from collections import defaultdict

class CircuitBreaker:
    def __init__(self, failure_threshold=5, timeout=60):
        self.failure_threshold = failure_threshold
        self.timeout = timeout
        self.failure_count = defaultdict(int)
        self.last_failure_time = defaultdict(float)
        self.state = defaultdict(lambda: 'closed')  # closed, open, half-open
    
    def call(self, service_name, func, *args, **kwargs):
        """Call function with circuit breaker protection"""
        if self.state[service_name] == 'open':
            if time.time() - self.last_failure_time[service_name] > self.timeout:
                self.state[service_name] = 'half-open'
            else:
                raise UserError(f"Service {service_name} is temporarily unavailable")
        
        try:
            result = func(*args, **kwargs)
            # Success - reset failure count
            self.failure_count[service_name] = 0
            self.state[service_name] = 'closed'
            return result
        except Exception as e:
            self.failure_count[service_name] += 1
            self.last_failure_time[service_name] = time.time()
            
            if self.failure_count[service_name] >= self.failure_threshold:
                self.state[service_name] = 'open'
            
            raise e

# Usage
class ExternalService(models.Model):
    _name = 'external.service'
    
    def __init__(self):
        super().__init__()
        self.circuit_breaker = CircuitBreaker()
    
    def call_external_api(self, data):
        """Call external API with circuit breaker"""
        return self.circuit_breaker.call(
            'external_api',
            self._make_api_call,
            data
        )
```

---

[← Back to Course](../index.md)
