---
layout: lesson
title: "Other Views"
parent: "03-views/main.md"
parent_title: "Views"
nav_order: 5
description: "Calendar, Pivot, Graph and specialized views"
show_toc: true
---

## Learning Objectives

- Create calendar views
- Build pivot tables
- Design graph/chart views
- Implement activity views

---

## Calendar View

```xml
<record id="view_meeting_calendar" model="ir.ui.view">
    <field name="name">calendar.event.calendar</field>
    <field name="model">calendar.event</field>
    <field name="arch" type="xml">
        <calendar string="Meetings" 
                  date_start="start" 
                  date_stop="stop"
                  color="partner_id"
                  mode="month">
            <field name="name"/>
            <field name="partner_id"/>
        </calendar>
    </field>
</record>
```

---

## Pivot View

```xml
<record id="view_sale_report_pivot" model="ir.ui.view">
    <field name="name">sale.report.pivot</field>
    <field name="model">sale.report</field>
    <field name="arch" type="xml">
        <pivot string="Sales Analysis">
            <field name="partner_id" type="row"/>
            <field name="product_id" type="row"/>
            <field name="date" interval="month" type="col"/>
            <field name="price_total" type="measure"/>
        </pivot>
    </field>
</record>
```

---

## Graph View

```xml
<record id="view_sale_report_graph" model="ir.ui.view">
    <field name="name">sale.report.graph</field>
    <field name="model">sale.report</field>
    <field name="arch" type="xml">
        <graph string="Sales Analysis" type="bar">
            <field name="date" interval="month"/>
            <field name="price_total" type="measure"/>
        </graph>
    </field>
</record>

<!-- Line chart -->
<graph type="line">
    <field name="date"/>
    <field name="amount_total"/>
</graph>

<!-- Pie chart -->
<graph type="pie">
    <field name="stage_id"/>
    <field name="amount_total" type="measure"/>
</graph>
```

---

## Activity View

```xml
<record id="view_task_activity" model="ir.ui.view">
    <field name="name">project.task.activity</field>
    <field name="model">project.task</field>
    <field name="arch" type="xml">
        <activity string="Tasks">
            <field name="user_id"/>
            <templates>
                <div t-name="activity-box">
                    <field name="name"/>
                </div>
            </templates>
        </activity>
    </field>
</record>
```

---

## Gantt View

```xml
<record id="view_task_gantt" model="ir.ui.view">
    <field name="name">project.task.gantt</field>
    <field name="model">project.task</field>
    <field name="arch" type="xml">
        <gantt string="Tasks" 
               date_start="date_start" 
               date_stop="date_end"
               default_group_by="user_id">
            <field name="name"/>
        </gantt>
    </field>
</record>
```

---

## Key Takeaways

- Calendar views for date-based records
- Pivot views for data analysis
- Graph views for visual analytics
- Activity views for task management
- Gantt views for project planning

---

{% include quiz.html 
   title="Other Views Quiz"
   questions="Which attribute is required for calendar views?|What does the measure attribute define in pivot views?|How do you specify the field for graph view grouping?|Which view type is best for time-based data analysis?"
   answers="date_start attribute is required for calendar views to specify the date field|measure attribute defines which numeric fields can be aggregated in pivot views|arch element with <field> tags specifies grouping fields for graph views|Calendar view is best for time-based data analysis and scheduling" %}

---

**Congratulations!** You've completed Module 3: Views.

{% include lesson_nav.html 
   prev_url="03-views/04-search-views.md" 
   prev_title="Search Views"
   up_url="03-views/main.md" 
   up_title="Views Module"
   next_url="04-business-logic/main.md" 
   next_title="Next Module: Business Logic" %}
