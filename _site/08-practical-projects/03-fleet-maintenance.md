# Project: Fleet Maintenance System
layout: page

[← Previous: Library Management](./02-library-management.md) | [Module Overview](./main.md) | [Back to Course →](../index.md)

---

## Project Goals

Extend your existing fleet system with:
- Maintenance requests
- Approval workflow
- Cost tracking
- Service history
- Portal access for drivers

---

## Maintenance Request Model

```python
# models/fleet_maintenance_request.py
from odoo import models, fields, api
from odoo.exceptions import UserError

class FleetMaintenanceRequest(models.Model):
    _name = 'fleet.maintenance.request'
    _inherit = ['mail.thread', 'mail.activity.mixin']
    _description = 'Fleet Maintenance Request'
    _order = 'priority desc, request_date desc'
    
    name = fields.Char('Reference', default='New', copy=False, readonly=True)
    vehicle_id = fields.Many2one('fleet.vehicle', 'Vehicle', required=True, tracking=True)
    driver_id = fields.Many2one('res.partner', related='vehicle.driver_id', store=True)
    request_date = fields.Date('Request Date', default=fields.Date.today, required=True)
    description = fields.Text('Description', required=True)
    
    priority = fields.Selection([
        ('0', 'Low'),
        ('1', 'Normal'),
        ('2', 'High'),
        ('3', 'Urgent'),
    ], default='1', tracking=True)
    
    state = fields.Selection([
        ('draft', 'Draft'),
        ('submitted', 'Submitted'),
        ('approved', 'Approved'),
        ('in_progress', 'In Progress'),
        ('done', 'Done'),
        ('rejected', 'Rejected'),
    ], default='draft', required=True, tracking=True)
    
    maintenance_type = fields.Selection([
        ('preventive', 'Preventive'),
        ('corrective', 'Corrective'),
        ('inspection', 'Inspection'),
    ], required=True)
    
    estimated_cost = fields.Monetary('Estimated Cost', currency_field='currency_id')
    actual_cost = fields.Monetary('Actual Cost', currency_field='currency_id')
    currency_id = fields.Many2one('res.currency', default=lambda self: self.env.company.currency_id)
    
    service_date = fields.Date('Service Date')
    completion_date = fields.Date('Completion Date')
    
    notes = fields.Text('Internal Notes')
    
    @api.model_create_multi
    def create(self, vals_list):
        for vals in vals_list:
            if vals.get('name', 'New') == 'New':
                vals['name'] = self.env['ir.sequence'].next_by_code('fleet.maintenance.request')
        return super().create(vals_list)
    
    def action_submit(self):
        self.write({'state': 'submitted'})
        self.message_post(body="Maintenance request submitted for approval")
    
    def action_approve(self):
        if not self.env.user.has_group('fleet.fleet_group_manager'):
            raise UserError("Only managers can approve requests!")
        self.write({'state': 'approved'})
        self.message_post(body="Maintenance request approved")
    
    def action_reject(self):
        self.write({'state': 'rejected'})
    
    def action_start(self):
        self.write({
            'state': 'in_progress',
            'service_date': fields.Date.today()
        })
    
    def action_done(self):
        self.write({
            'state': 'done',
            'completion_date': fields.Date.today()
        })
```

---

## Portal Controller

```python
# controllers/portal.py
from odoo.addons.portal.controllers.portal import CustomerPortal
from odoo.http import request

class FleetPortal(CustomerPortal):
    
    @http.route(['/my/maintenance'], type='http', auth='user', website=True)
    def portal_my_maintenance(self, **kwargs):
        partner = request.env.user.partner_id
        requests = request.env['fleet.maintenance.request'].search([
            ('driver_id', '=', partner.id)
        ], order='request_date desc')
        
        return request.render('fleet_maintenance.portal_my_maintenance', {
            'requests': requests,
        })
    
    @http.route(['/my/maintenance/<int:request_id>'], type='http', auth='user', website=True)
    def portal_maintenance_detail(self, request_id, **kwargs):
        maintenance_request = request.env['fleet.maintenance.request'].browse(request_id)
        
        if maintenance_request.driver_id != request.env.user.partner_id:
            return request.redirect('/my')
        
        return request.render('fleet_maintenance.portal_maintenance_detail', {
            'request': maintenance_request,
        })
```

---

## Complete Views

```xml
<!-- Form View with Workflow -->
<record id="view_fleet_maintenance_request_form" model="ir.ui.view">
    <field name="name">fleet.maintenance.request.form</field>
    <field name="model">fleet.maintenance.request</field>
    <field name="arch" type="xml">
        <form>
            <header>
                <button name="action_submit" string="Submit" type="object" 
                        class="btn-primary" states="draft"/>
                <button name="action_approve" string="Approve" type="object" 
                        class="btn-success" states="submitted"
                        groups="fleet.fleet_group_manager"/>
                <button name="action_reject" string="Reject" type="object" 
                        states="submitted" groups="fleet.fleet_group_manager"/>
                <button name="action_start" string="Start Service" type="object" 
                        states="approved"/>
                <button name="action_done" string="Complete" type="object" 
                        class="btn-success" states="in_progress"/>
                <field name="state" widget="statusbar" 
                       statusbar_visible="draft,submitted,approved,in_progress,done"/>
            </header>
            <sheet>
                <div class="oe_title">
                    <h1><field name="name" readonly="1"/></h1>
                </div>
                <group>
                    <group>
                        <field name="vehicle_id"/>
                        <field name="driver_id"/>
                        <field name="request_date"/>
                        <field name="maintenance_type"/>
                    </group>
                    <group>
                        <field name="priority" widget="priority"/>
                        <field name="estimated_cost"/>
                        <field name="actual_cost" attrs="{'invisible': [('state', 'not in', ['done'])]}"/>
                        <field name="currency_id" invisible="1"/>
                    </group>
                </group>
                <notebook>
                    <page string="Description">
                        <field name="description"/>
                    </page>
                    <page string="Service Details" attrs="{'invisible': [('state', 'in', ['draft', 'submitted'])]}">
                        <group>
                            <field name="service_date"/>
                            <field name="completion_date"/>
                        </group>
                        <field name="notes"/>
                    </page>
                </notebook>
            </sheet>
            <div class="oe_chatter">
                <field name="message_follower_ids"/>
                <field name="activity_ids"/>
                <field name="message_ids"/>
            </div>
        </form>
    </field>
</record>
```

---

## Key Features

- Complete maintenance workflow
- Approval process
- Cost tracking
- Portal access for drivers
- Email notifications
- Activity tracking
- Service history

---

**Congratulations!** You've completed all 8 modules of the Odoo Development Course!

[← Previous: Library Management](./02-library-management.md) | [Module Overview](./main.md) | [Back to Course →](../index.md)
