# Project: Simple Todo App
layout: page

[← Module Overview](./main.md) | [Next: Library Management →](./02-library-management.md)

---

## Project Goals

Build a complete todo application with:
- Task creation and management
- Priority levels
- Due dates
- State workflow

---

## Step 1: Create Module Structure

```
todo_app/
├── __init__.py
├── __manifest__.py
├── models/
│   ├── __init__.py
│   └── todo_task.py
├── views/
│   └── todo_task_views.xml
└── security/
    └── ir.model.access.csv
```

---

## Step 2: Model

```python
# models/todo_task.py
from odoo import models, fields, api
from odoo.exceptions import ValidationError

class TodoTask(models.Model):
    _name = 'todo.task'
    _description = 'Todo Task'
    _order = 'priority desc, due_date'
    
    name = fields.Char('Task', required=True)
    description = fields.Text('Description')
    due_date = fields.Date('Due Date')
    priority = fields.Selection([
        ('0', 'Low'),
        ('1', 'Normal'),
        ('2', 'High'),
        ('3', 'Urgent'),
    ], default='1')
    state = fields.Selection([
        ('todo', 'To Do'),
        ('in_progress', 'In Progress'),
        ('done', 'Done'),
    ], default='todo', required=True)
    user_id = fields.Many2one('res.users', 'Assigned To', default=lambda self: self.env.user)
    active = fields.Boolean(default=True)
    
    @api.constrains('due_date')
    def _check_due_date(self):
        for task in self:
            if task.due_date and task.due_date < fields.Date.today():
                raise ValidationError("Due date cannot be in the past!")
    
    def action_start(self):
        self.write({'state': 'in_progress'})
    
    def action_done(self):
        self.write({'state': 'done'})
    
    def action_reset(self):
        self.write({'state': 'todo'})
```

---

## Step 3: Views

```xml
<!-- views/todo_task_views.xml -->
<odoo>
    <!-- Form View -->
    <record id="view_todo_task_form" model="ir.ui.view">
        <field name="name">todo.task.form</field>
        <field name="model">todo.task</field>
        <field name="arch" type="xml">
            <form>
                <header>
                    <button name="action_start" string="Start" type="object" 
                            class="btn-primary" states="todo"/>
                    <button name="action_done" string="Done" type="object" 
                            class="btn-success" states="in_progress"/>
                    <button name="action_reset" string="Reset" type="object" 
                            states="done"/>
                    <field name="state" widget="statusbar"/>
                </header>
                <sheet>
                    <group>
                        <group>
                            <field name="name"/>
                            <field name="user_id"/>
                        </group>
                        <group>
                            <field name="due_date"/>
                            <field name="priority" widget="priority"/>
                        </group>
                    </group>
                    <notebook>
                        <page string="Description">
                            <field name="description"/>
                        </page>
                    </notebook>
                </sheet>
            </form>
        </field>
    </record>
    
    <!-- Tree View -->
    <record id="view_todo_task_tree" model="ir.ui.view">
        <field name="name">todo.task.tree</field>
        <field name="model">todo.task</field>
        <field name="arch" type="xml">
            <tree decoration-success="state == 'done'"
                  decoration-warning="state == 'in_progress'"
                  decoration-danger="due_date &lt; current_date and state != 'done'">
                <field name="priority" widget="priority"/>
                <field name="name"/>
                <field name="user_id"/>
                <field name="due_date"/>
                <field name="state"/>
            </tree>
        </field>
    </record>
    
    <!-- Kanban View -->
    <record id="view_todo_task_kanban" model="ir.ui.view">
        <field name="name">todo.task.kanban</field>
        <field name="model">todo.task</field>
        <field name="arch" type="xml">
            <kanban default_group_by="state">
                <field name="name"/>
                <field name="priority"/>
                <field name="due_date"/>
                <templates>
                    <t t-name="kanban-box">
                        <div class="oe_kanban_card">
                            <div class="oe_kanban_content">
                                <div><strong><field name="name"/></strong></div>
                                <div><field name="user_id"/></div>
                                <div><field name="due_date"/></div>
                                <div><field name="priority" widget="priority"/></div>
                            </div>
                        </div>
                    </t>
                </templates>
            </kanban>
        </field>
    </record>
    
    <!-- Action -->
    <record id="action_todo_task" model="ir.actions.act_window">
        <field name="name">Tasks</field>
        <field name="res_model">todo.task</field>
        <field name="view_mode">kanban,tree,form</field>
    </record>
    
    <!-- Menu -->
    <menuitem id="menu_todo_root" name="Todo"/>
    <menuitem id="menu_todo_tasks" name="Tasks" parent="menu_todo_root" action="action_todo_task"/>
</odoo>
```

---

## Step 4: Security

```csv
id,name,model_id:id,group_id:id,perm_read,perm_write,perm_create,perm_unlink
access_todo_task_user,todo.task.user,model_todo_task,base.group_user,1,1,1,1
```

---

## Step 5: Manifest

```python
{
    'name': 'Todo App',
    'version': '17.0.1.0.0',
    'category': 'Productivity',
    'summary': 'Simple Todo Task Management',
    'depends': ['base'],
    'data': [
        'security/ir.model.access.csv',
        'views/todo_task_views.xml',
    ],
    'installable': True,
    'application': True,
}
```

---

## Key Takeaways

- Complete CRUD application
- State workflow implementation
- Multiple view types
- Priority and due date management
- User assignment

---

[← Module Overview](./main.md) | [Next: Library Management →](./02-library-management.md)
