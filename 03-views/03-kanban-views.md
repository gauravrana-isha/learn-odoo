---
layout: lesson
title: "Kanban Views"
parent: "03-views/main.md"
parent_title: "Views"
nav_order: 3
description: "Create card-based views with QWeb templates"
show_toc: true
---

## Learning Objectives

- Create kanban card views
- Use QWeb templates in kanban
- Add quick create and actions
- Implement drag and drop grouping

---

## Basic Kanban

```xml
<record id="view_task_kanban" model="ir.ui.view">
    <field name="name">project.task.kanban</field>
    <field name="model">project.task</field>
    <field name="arch" type="xml">
        <kanban default_group_by="stage_id">
            <field name="name"/>
            <field name="user_id"/>
            <field name="priority"/>
            <templates>
                <t t-name="kanban-box">
                    <div class="oe_kanban_card">
                        <div class="oe_kanban_content">
                            <div><strong><field name="name"/></strong></div>
                            <div><field name="user_id"/></div>
                            <div><field name="priority" widget="priority"/></div>
                        </div>
                    </div>
                </t>
            </templates>
        </kanban>
    </field>
</record>
```

---

## Complete Kanban Example

```xml
<kanban default_group_by="stage_id" 
        quick_create="true"
        class="o_kanban_small_column">
    <field name="color"/>
    <field name="priority"/>
    <field name="user_id"/>
    <field name="stage_id"/>
    
    <templates>
        <t t-name="kanban-box">
            <div t-attf-class="oe_kanban_card oe_kanban_global_click {{record.priority.raw_value == '1' ? 'oe_kanban_card_danger' : ''}}">
                <div class="o_dropdown_kanban dropdown">
                    <a class="dropdown-toggle o-no-caret btn" role="button" data-toggle="dropdown" href="#">
                        <span class="fa fa-ellipsis-v"/>
                    </a>
                    <div class="dropdown-menu" role="menu">
                        <a role="menuitem" type="edit" class="dropdown-item">Edit</a>
                        <a role="menuitem" type="delete" class="dropdown-item">Delete</a>
                        <a name="action_archive" type="object" class="dropdown-item">Archive</a>
                    </div>
                </div>
                
                <div class="oe_kanban_content">
                    <div class="o_kanban_record_top">
                        <div class="o_kanban_record_headings">
                            <strong class="o_kanban_record_title">
                                <field name="name"/>
                            </strong>
                        </div>
                        <field name="priority" widget="priority"/>
                    </div>
                    
                    <div class="o_kanban_record_body">
                        <field name="tag_ids" widget="many2many_tags" options="{'color_field': 'color'}"/>
                    </div>
                    
                    <div class="o_kanban_record_bottom">
                        <div class="oe_kanban_bottom_left">
                            <field name="activity_ids" widget="kanban_activity"/>
                        </div>
                        <div class="oe_kanban_bottom_right">
                            <field name="user_id" widget="many2one_avatar_user"/>
                        </div>
                    </div>
                </div>
            </div>
        </t>
    </templates>
</kanban>
```

---

## Key Takeaways

- Kanban views show records as cards
- Use QWeb templates for card layout
- default_group_by enables drag-and-drop
- Quick create adds records fast
- Great for workflow visualization

---

{% include quiz.html 
   title="Kanban Views Quiz"
   questions="What template language is used in kanban views?|Which attribute enables drag and drop between columns?|How do you add a dropdown menu to kanban cards?|What element defines the kanban card layout?"
   answers="QWeb template language is used for kanban view templates|default_group_by attribute enables drag and drop between grouped columns|<ul class='oe_kanban_colorpicker'> creates dropdown menus in kanban cards|<templates> element with <t t-name='kanban-box'> defines the card layout structure" %}

---

{% include lesson_nav.html 
   prev_url="03-views/02-tree-views.md" 
   prev_title="Tree Views"
   up_url="03-views/main.md" 
   up_title="Views Module"
   next_url="03-views/04-search-views.md" 
   next_title="Search Views" %}
