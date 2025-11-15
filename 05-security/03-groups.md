---
layout: lesson
title: "Groups"
parent: "05-security/main.md"
parent_title: "Security"
nav_order: 3
description: "Manage user groups and permission inheritance"
show_toc: true
---

## Learning Objectives

- Manage user groups and categories
- Implement permission inheritance
- Create custom security groups
- Design role-based access control

---

## Groups Overview

```mermaid
graph TD
    A[User Groups] --> B[Categories]
    A --> C[Inheritance]
    A --> D[Permissions]
    B --> E[Module Categories]
    C --> F[Implied Groups]
    D --> G[Access Rights]
```

---

## Group Categories

### Creating Categories

```xml
<!-- security/categories.xml -->
<odoo>
    <record id="module_category_project" model="ir.module.category">
        <field name="name">Project Management</field>
        <field name="description">Access levels for project management</field>
        <field name="sequence">10</field>
    </record>
    
    <record id="module_category_sales" model="ir.module.category">
        <field name="name">Sales</field>
        <field name="description">Sales team access levels</field>
        <field name="sequence">20</field>
    </record>
</odoo>
```

---

## Basic Groups

### Standard Group Structure

```xml
<!-- security/groups.xml -->
<odoo>
    <!-- Basic User Group -->
    <record id="group_project_user" model="res.groups">
        <field name="name">User</field>
        <field name="category_id" ref="module_category_project"/>
        <field name="implied_ids" eval="[(4, ref('base.group_user'))]"/>
        <field name="comment">Basic project user with limited access</field>
    </record>
    
    <!-- Manager Group -->
    <record id="group_project_manager" model="res.groups">
        <field name="name">Manager</field>
        <field name="category_id" ref="module_category_project"/>
        <field name="implied_ids" eval="[(4, ref('group_project_user'))]"/>
        <field name="comment">Project manager with full access</field>
    </record>
    
    <!-- Administrator Group -->
    <record id="group_project_admin" model="res.groups">
        <field name="name">Administrator</field>
        <field name="category_id" ref="module_category_project"/>
        <field name="implied_ids" eval="[(4, ref('group_project_manager'))]"/>
        <field name="comment">Project administrator with system access</field>
    </record>
</odoo>
```

---

## Group Inheritance

### Implied Groups

```xml
<odoo>
    <!-- Sales hierarchy -->
    <record id="group_sale_salesman" model="res.groups">
        <field name="name">User: Own Documents Only</field>
        <field name="category_id" ref="base.module_category_sales_management"/>
        <field name="implied_ids" eval="[(4, ref('base.group_user'))]"/>
    </record>
    
    <record id="group_sale_salesman_all_leads" model="res.groups">
        <field name="name">User: All Documents</field>
        <field name="category_id" ref="base.module_category_sales_management"/>
        <field name="implied_ids" eval="[(4, ref('group_sale_salesman'))]"/>
    </record>
    
    <record id="group_sale_manager" model="res.groups">
        <field name="name">Administrator</field>
        <field name="category_id" ref="base.module_category_sales_management"/>
        <field name="implied_ids" eval="[(4, ref('group_sale_salesman_all_leads'))]"/>
    </record>
</odoo>
```

### Complex Inheritance

```xml
<odoo>
    <!-- Multi-level inheritance -->
    <record id="group_hr_employee" model="res.groups">
        <field name="name">Employee</field>
        <field name="category_id" ref="base.module_category_human_resources"/>
        <field name="implied_ids" eval="[(4, ref('base.group_user'))]"/>
    </record>
    
    <record id="group_hr_officer" model="res.groups">
        <field name="name">Officer</field>
        <field name="category_id" ref="base.module_category_human_resources"/>
        <field name="implied_ids" eval="[
            (4, ref('group_hr_employee')),
            (4, ref('base.group_partner_manager'))
        ]"/>
    </record>
    
    <record id="group_hr_manager" model="res.groups">
        <field name="name">Manager</field>
        <field name="category_id" ref="base.module_category_human_resources"/>
        <field name="implied_ids" eval="[
            (4, ref('group_hr_officer')),
            (4, ref('base.group_system'))
        ]"/>
    </record>
</odoo>
```

---

## Functional Groups

### Feature-Based Groups

```xml
<odoo>
    <!-- Feature-specific groups -->
    <record id="group_project_timesheet" model="res.groups">
        <field name="name">Timesheet Access</field>
        <field name="category_id" ref="module_category_project"/>
        <field name="comment">Access to timesheet functionality</field>
    </record>
    
    <record id="group_project_budget" model="res.groups">
        <field name="name">Budget Access</field>
        <field name="category_id" ref="module_category_project"/>
        <field name="comment">Access to project budget information</field>
    </record>
    
    <record id="group_project_reporting" model="res.groups">
        <field name="name">Reporting Access</field>
        <field name="category_id" ref="module_category_project"/>
        <field name="comment">Access to project reports and analytics</field>
    </record>
</odoo>
```

---

## Dynamic Group Assignment

### Programmatic Group Management

```python
# models/res_users.py
from odoo import models, fields, api

class ResUsers(models.Model):
    _inherit = 'res.users'
    
    department_id = fields.Many2one('hr.department')
    
    @api.model
    def create(self, vals):
        """Assign groups based on department"""
        user = super().create(vals)
        user._assign_department_groups()
        return user
    
    def write(self, vals):
        """Update groups when department changes"""
        result = super().write(vals)
        if 'department_id' in vals:
            self._assign_department_groups()
        return result
    
    def _assign_department_groups(self):
        """Assign groups based on department"""
        for user in self:
            if user.department_id:
                # Remove old department groups
                dept_groups = self.env['res.groups'].search([
                    ('name', 'like', 'Department:')
                ])
                user.groups_id = [(3, group.id) for group in dept_groups]
                
                # Add new department group
                dept_group = self.env['res.groups'].search([
                    ('name', '=', f'Department: {user.department_id.name}')
                ], limit=1)
                
                if dept_group:
                    user.groups_id = [(4, dept_group.id)]
```

### Conditional Group Assignment

```python
class ProjectProject(models.Model):
    _name = 'project.project'
    
    @api.model
    def create(self, vals):
        """Assign project manager group to project creator"""
        project = super().create(vals)
        
        # Add project manager group to user if not already present
        if project.user_id:
            manager_group = self.env.ref('project.group_project_manager')
            if manager_group not in project.user_id.groups_id:
                project.user_id.groups_id = [(4, manager_group.id)]
        
        return project
```

---

## Group-Based Customization

### View Customization by Group

```xml
<form>
    <header>
        <!-- Only managers can confirm -->
        <button name="action_confirm" type="object" string="Confirm" 
                groups="project.group_project_manager"/>
        
        <!-- All users can draft -->
        <button name="action_draft" type="object" string="Reset to Draft" 
                groups="project.group_project_user"/>
    </header>
    
    <sheet>
        <group>
            <field name="name"/>
            <field name="description"/>
            
            <!-- Budget visible to managers only -->
            <field name="budget" groups="project.group_project_manager"/>
            
            <!-- Technical details for admins -->
            <field name="technical_notes" groups="base.group_system"/>
        </group>
        
        <notebook>
            <page string="Tasks" name="tasks">
                <field name="task_ids"/>
            </page>
            
            <!-- Financial tab for managers -->
            <page string="Financial" name="financial" 
                  groups="project.group_project_manager">
                <field name="invoice_ids"/>
            </page>
        </notebook>
    </sheet>
</form>
```

### Menu Customization

```xml
<odoo>
    <!-- Different menus for different groups -->
    <menuitem id="menu_project_user" 
              name="My Projects" 
              action="action_project_user"
              groups="project.group_project_user"
              sequence="10"/>
    
    <menuitem id="menu_project_manager" 
              name="All Projects" 
              action="action_project_manager"
              groups="project.group_project_manager"
              sequence="20"/>
    
    <menuitem id="menu_project_config" 
              name="Configuration" 
              action="action_project_config"
              groups="base.group_system"
              sequence="30"/>
</odoo>
```

---

## Advanced Group Patterns

### Role-Based Access Control

```python
class RBACMixin(models.AbstractModel):
    _name = 'rbac.mixin'
    _description = 'Role-Based Access Control Mixin'
    
    def check_role_access(self, role, operation='read'):
        """Check if user has role-based access"""
        role_group = self.env.ref(f'module.group_{role}', raise_if_not_found=False)
        
        if not role_group:
            return False
        
        return self.env.user.has_group(role_group.xml_id)
    
    @api.model
    def get_user_roles(self):
        """Get all roles for current user"""
        roles = []
        for group in self.env.user.groups_id:
            if group.category_id and 'role_' in group.xml_id:
                roles.append(group.name)
        return roles

class ProjectTask(models.Model):
    _name = 'project.task'
    _inherit = ['project.task', 'rbac.mixin']
    
    def can_edit(self):
        """Check if user can edit task"""
        return (
            self.check_role_access('project_manager') or
            (self.check_role_access('project_user') and self.user_id == self.env.user)
        )
```

### Multi-Tenant Groups

```python
class MultiTenantGroups(models.Model):
    _name = 'multi.tenant.groups'
    
    @api.model
    def create_tenant_groups(self, tenant_name):
        """Create groups for a new tenant"""
        category = self.env['ir.module.category'].create({
            'name': f'{tenant_name} Access',
            'description': f'Access levels for {tenant_name}'
        })
        
        # Create hierarchy of groups
        user_group = self.env['res.groups'].create({
            'name': f'{tenant_name} User',
            'category_id': category.id,
            'implied_ids': [(4, self.env.ref('base.group_user').id)]
        })
        
        manager_group = self.env['res.groups'].create({
            'name': f'{tenant_name} Manager',
            'category_id': category.id,
            'implied_ids': [(4, user_group.id)]
        })
        
        admin_group = self.env['res.groups'].create({
            'name': f'{tenant_name} Admin',
            'category_id': category.id,
            'implied_ids': [(4, manager_group.id)]
        })
        
        return {
            'user': user_group,
            'manager': manager_group,
            'admin': admin_group
        }
```

---

## Group Testing

### Security Testing

```python
# tests/test_groups.py
from odoo.tests.common import TransactionCase
from odoo.exceptions import AccessError

class TestProjectGroups(TransactionCase):
    
    def setUp(self):
        super().setUp()
        
        # Create test users with different groups
        self.user = self.env['res.users'].create({
            'name': 'Project User',
            'login': 'projectuser',
            'groups_id': [(4, self.env.ref('project.group_project_user').id)]
        })
        
        self.manager = self.env['res.users'].create({
            'name': 'Project Manager',
            'login': 'projectmanager',
            'groups_id': [(4, self.env.ref('project.group_project_manager').id)]
        })
    
    def test_group_inheritance(self):
        """Test that manager inherits user permissions"""
        user_groups = self.user.groups_id
        manager_groups = self.manager.groups_id
        
        # Manager should have all user groups
        self.assertTrue(user_groups <= manager_groups)
    
    def test_group_access(self):
        """Test group-based access"""
        project = self.env['project.project'].sudo().create({
            'name': 'Test Project'
        })
        
        # User should have read access
        project_as_user = project.sudo(self.user)
        self.assertEqual(project_as_user.name, 'Test Project')
        
        # Manager should have write access
        project_as_manager = project.sudo(self.manager)
        project_as_manager.write({'name': 'Updated Project'})
        self.assertEqual(project_as_manager.name, 'Updated Project')
```

---

## 🏋️ Practice Exercises

### Exercise 1: HR Group Hierarchy
Create a comprehensive HR group structure:

```xml
<!-- Design groups for:
1. Employee (basic access)
2. Team Lead (team management)
3. HR Officer (department access)
4. HR Manager (full access)
5. Payroll Officer (payroll access)
-->
```

### Exercise 2: Multi-Department Access
Implement department-based groups:

```python
# Create system for:
# 1. Department-specific groups
# 2. Cross-department collaboration
# 3. Department manager privileges
# 4. Executive access across departments
```

---

## Key Takeaways

- **Group categories** organize permissions logically
- **Group inheritance** creates permission hierarchies
- **Functional groups** control specific features
- **Dynamic assignment** adapts to business rules
- **Role-based access** provides flexible security
- **Testing ensures** security works correctly

---

{% include quiz.html 
   title="Groups Quiz"
   questions="How do you create a new security group?|What is group inheritance in Odoo?|How do categories organize groups?|What's the difference between implied_ids and users?"
   answers="Create &lt;record model='res.groups'&gt; with name and category_id in XML security files|Group inheritance allows groups to automatically inherit permissions from parent groups via implied_ids|Categories organize related groups together and create hierarchical permission structures|implied_ids defines parent groups to inherit from, users field assigns specific users to the group" %}

---

**Congratulations!** You've completed Module 5: Security.

{% include lesson_nav.html 
   prev_url="05-security/02-record-rules.md" 
   prev_title="Record Rules"
   up_url="05-security/main.md" 
   up_title="Security Module"
   next_url="06-advanced/main.md" 
   next_title="Next Module: Advanced" %}
