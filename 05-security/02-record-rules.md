---
layout: lesson
title: "Record Rules"
parent: "05-security/main.md"
parent_title: "Security"
nav_order: 2
description: "Implement row-level security with domain filtering"
show_toc: true
---

## Learning Objectives

- Implement row-level security
- Create domain-based filtering
- Use dynamic record rules
- Handle multi-company scenarios

---

## Record Rules Overview

```mermaid
graph TD
    A[Record Rules] --> B[Domain Filters]
    A --> C[User Context]
    A --> D[Dynamic Rules]
    B --> E[Static Domains]
    C --> F[User-based Rules]
    D --> G[Computed Rules]
```

---

## Basic Record Rules

### Simple Record Rules

```xml
<!-- security/record_rules.xml -->
<odoo>
    <!-- Users can only see their own tasks -->
    <record id="project_task_user_rule" model="ir.rule">
        <field name="name">Project Task: User Access</field>
        <field name="model_id" ref="model_project_task"/>
        <field name="domain_force">[('user_id', '=', user.id)]</field>
        <field name="groups" eval="[(4, ref('base.group_user'))]"/>
    </record>
    
    <!-- Managers can see all tasks -->
    <record id="project_task_manager_rule" model="ir.rule">
        <field name="name">Project Task: Manager Access</field>
        <field name="model_id" ref="model_project_task"/>
        <field name="domain_force">[(1, '=', 1)]</field>
        <field name="groups" eval="[(4, ref('project.group_project_manager'))]"/>
    </record>
</odoo>
```

### CRUD-Specific Rules

```xml
<odoo>
    <!-- Read rule: Users can read all active tasks -->
    <record id="project_task_read_rule" model="ir.rule">
        <field name="name">Project Task: Read Active</field>
        <field name="model_id" ref="model_project_task"/>
        <field name="domain_force">[('active', '=', True)]</field>
        <field name="perm_read" eval="True"/>
        <field name="perm_write" eval="False"/>
        <field name="perm_create" eval="False"/>
        <field name="perm_unlink" eval="False"/>
    </record>
    
    <!-- Write rule: Users can only edit their own tasks -->
    <record id="project_task_write_rule" model="ir.rule">
        <field name="name">Project Task: Write Own</field>
        <field name="model_id" ref="model_project_task"/>
        <field name="domain_force">[('user_id', '=', user.id)]</field>
        <field name="perm_read" eval="False"/>
        <field name="perm_write" eval="True"/>
        <field name="perm_create" eval="True"/>
        <field name="perm_unlink" eval="False"/>
    </record>
</odoo>
```

---

## Advanced Record Rules

### Multi-Company Rules

```xml
<odoo>
    <!-- Multi-company rule -->
    <record id="project_multi_company_rule" model="ir.rule">
        <field name="name">Project: Multi-Company</field>
        <field name="model_id" ref="model_project_project"/>
        <field name="domain_force">['|', ('company_id', '=', False), ('company_id', 'in', company_ids)]</field>
        <field name="global" eval="True"/>
    </record>
</odoo>
```

### Department-Based Rules

```xml
<odoo>
    <!-- Department-based access -->
    <record id="employee_department_rule" model="ir.rule">
        <field name="name">Employee: Department Access</field>
        <field name="model_id" ref="hr.model_hr_employee"/>
        <field name="domain_force">[('department_id', '=', user.employee_id.department_id.id)]</field>
        <field name="groups" eval="[(4, ref('hr.group_hr_user'))]"/>
    </record>
    
    <!-- HR managers see all employees -->
    <record id="employee_hr_manager_rule" model="ir.rule">
        <field name="name">Employee: HR Manager Access</field>
        <field name="model_id" ref="hr.model_hr_employee"/>
        <field name="domain_force">[(1, '=', 1)]</field>
        <field name="groups" eval="[(4, ref('hr.group_hr_manager'))]"/>
    </record>
</odoo>
```

---

## Dynamic Record Rules

### Context-Based Rules

```python
# models/project_task.py
from odoo import models, fields, api

class ProjectTask(models.Model):
    _name = 'project.task'
    
    @api.model
    def _get_dynamic_domain(self):
        """Generate dynamic domain based on context"""
        domain = []
        
        # Filter by project if in project context
        if self.env.context.get('active_model') == 'project.project':
            project_id = self.env.context.get('active_id')
            if project_id:
                domain.append(('project_id', '=', project_id))
        
        # Filter by date range if specified
        date_from = self.env.context.get('date_from')
        date_to = self.env.context.get('date_to')
        if date_from:
            domain.append(('create_date', '>=', date_from))
        if date_to:
            domain.append(('create_date', '<=', date_to))
        
        return domain
```

### Time-Based Rules

```xml
<odoo>
    <!-- Only show recent records -->
    <record id="project_task_recent_rule" model="ir.rule">
        <field name="name">Project Task: Recent Only</field>
        <field name="model_id" ref="model_project_task"/>
        <field name="domain_force">[('create_date', '>=', (datetime.datetime.now() - datetime.timedelta(days=30)).strftime('%Y-%m-%d'))]</field>
        <field name="groups" eval="[(4, ref('base.group_user'))]"/>
    </record>
</odoo>
```

---

## Complex Domain Rules

### Hierarchical Access

```xml
<odoo>
    <!-- Manager can see subordinate's records -->
    <record id="employee_hierarchy_rule" model="ir.rule">
        <field name="name">Employee: Hierarchy Access</field>
        <field name="model_id" ref="hr.model_hr_employee"/>
        <field name="domain_force">['|', ('id', '=', user.employee_id.id), ('parent_id', '=', user.employee_id.id)]</field>
        <field name="groups" eval="[(4, ref('hr.group_hr_user'))]"/>
    </record>
</odoo>
```

### Partner-Based Rules

```xml
<odoo>
    <!-- Portal users see only their own records -->
    <record id="sale_order_portal_rule" model="ir.rule">
        <field name="name">Sale Order: Portal Access</field>
        <field name="model_id" ref="sale.model_sale_order"/>
        <field name="domain_force">[('partner_id', 'child_of', [user.partner_id.commercial_partner_id.id])]</field>
        <field name="groups" eval="[(4, ref('base.group_portal'))]"/>
    </record>
</odoo>
```

---

## Rule Combinations

### Multiple Group Rules

```xml
<odoo>
    <!-- Different rules for different groups -->
    <record id="project_task_user_limited" model="ir.rule">
        <field name="name">Project Task: User Limited</field>
        <field name="model_id" ref="model_project_task"/>
        <field name="domain_force">[('user_id', '=', user.id), ('state', '!=', 'cancelled')]</field>
        <field name="groups" eval="[(4, ref('base.group_user'))]"/>
    </record>
    
    <record id="project_task_manager_full" model="ir.rule">
        <field name="name">Project Task: Manager Full</field>
        <field name="model_id" ref="model_project_task"/>
        <field name="domain_force">[(1, '=', 1)]</field>
        <field name="groups" eval="[(4, ref('project.group_project_manager'))]"/>
    </record>
</odoo>
```

### Global vs Group Rules

```xml
<odoo>
    <!-- Global rule applies to everyone -->
    <record id="project_active_global_rule" model="ir.rule">
        <field name="name">Project: Active Only</field>
        <field name="model_id" ref="model_project_project"/>
        <field name="domain_force">[('active', '=', True)]</field>
        <field name="global" eval="True"/>
    </record>
    
    <!-- Group-specific rule -->
    <record id="project_user_rule" model="ir.rule">
        <field name="name">Project: User Access</field>
        <field name="model_id" ref="model_project_project"/>
        <field name="domain_force">[('member_ids', 'in', [user.id])]</field>
        <field name="groups" eval="[(4, ref('base.group_user'))]"/>
    </record>
</odoo>
```

---

## Performance Considerations

### Efficient Domain Rules

```xml
<odoo>
    <!-- Good: Uses indexed fields -->
    <record id="efficient_rule" model="ir.rule">
        <field name="name">Efficient Rule</field>
        <field name="model_id" ref="model_project_task"/>
        <field name="domain_force">[('user_id', '=', user.id)]</field>
    </record>
    
    <!-- Avoid: Complex computations in rules -->
    <!-- 
    <record id="inefficient_rule" model="ir.rule">
        <field name="domain_force">[('computed_field', '>', some_complex_calculation)]</field>
    </record>
    -->
</odoo>
```

### Database Optimization

```python
class ProjectTask(models.Model):
    _name = 'project.task'
    
    # Add database indexes for fields used in record rules
    user_id = fields.Many2one('res.users', index=True)
    company_id = fields.Many2one('res.company', index=True)
    active = fields.Boolean(default=True, index=True)
```

---

## Testing Record Rules

### Rule Testing

```python
# tests/test_security.py
from odoo.tests.common import TransactionCase
from odoo.exceptions import AccessError

class TestProjectSecurity(TransactionCase):
    
    def setUp(self):
        super().setUp()
        self.user = self.env['res.users'].create({
            'name': 'Test User',
            'login': 'testuser',
            'groups_id': [(4, self.env.ref('base.group_user').id)]
        })
        
        self.manager = self.env['res.users'].create({
            'name': 'Test Manager',
            'login': 'testmanager',
            'groups_id': [(4, self.env.ref('project.group_project_manager').id)]
        })
    
    def test_user_can_see_own_tasks(self):
        """Test that users can see their own tasks"""
        task = self.env['project.task'].sudo().create({
            'name': 'Test Task',
            'user_id': self.user.id
        })
        
        # User should be able to read their own task
        task_as_user = task.sudo(self.user)
        self.assertEqual(task_as_user.name, 'Test Task')
    
    def test_user_cannot_see_others_tasks(self):
        """Test that users cannot see others' tasks"""
        task = self.env['project.task'].sudo().create({
            'name': 'Other Task',
            'user_id': self.manager.id
        })
        
        # User should not be able to read others' tasks
        with self.assertRaises(AccessError):
            task.sudo(self.user).read(['name'])
```

---

## 🏋️ Practice Exercises

### Exercise 1: Sales Territory Rules
Implement territory-based access for sales:

```xml
<!-- Create record rules for:
1. Salesperson sees own opportunities
2. Sales manager sees team opportunities  
3. Regional manager sees region opportunities
4. Portal customers see own orders
-->
```

### Exercise 2: Project Access Control
Create comprehensive project security:

```xml
<!-- Implement rules for:
1. Project members see project tasks
2. Project managers see all project data
3. Clients see only their project status
4. Time-based access to archived projects
-->
```

---

## Key Takeaways

- **Record rules** provide row-level security
- **Domain expressions** filter accessible records
- **CRUD-specific rules** control different operations
- **Dynamic rules** adapt to context and user
- **Performance matters** in rule design
- **Testing is essential** for security validation

---

{% include quiz.html 
   title="Record Rules Quiz"
   questions="What is the purpose of record rules?|How do you create a record rule in XML?|What does global=True mean in record rules?|How do record rules differ from access rights?"
   answers="Record rules provide row-level security by filtering which records users can access based on domain conditions|Use &lt;record model='ir.rule'&gt; with domain_force field containing the filter domain|global=True applies the rule to all users, global=False applies only to specified groups|Access rights control model-level permissions (CRUD), record rules control which specific records can be accessed" %}

---

{% include lesson_nav.html 
   prev_url="05-security/01-access-rights.md" 
   prev_title="Access Rights"
   up_url="05-security/main.md" 
   up_title="Security Module"
   next_url="05-security/03-groups.md" 
   next_title="Groups" %}
