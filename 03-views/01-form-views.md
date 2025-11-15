---
layout: lesson
title: "Form Views"
parent: "03-views/main.md"
parent_title: "Views"
nav_order: 1
description: "Create detailed record forms with proper layouts"
show_toc: true
---

## Learning Objectives

- Create and structure form views
- Use header, sheet, and notebook elements
- Add buttons and actions
- Implement statusbar and states
- Apply widgets and attributes

---

## Form View Structure

```mermaid
graph TD
    A[Form View] --> B[Header]
    A --> C[Sheet]
    A --> D[Chatter]
    
    B --> B1[Buttons]
    B --> B2[Statusbar]
    
    C --> C1[Groups]
    C --> C2[Notebook]
    C --> C3[Fields]
```

---

## Basic Form View

```xml
<record id="view_sale_order_form" model="ir.ui.view">
    <field name="name">sale.order.form</field>
    <field name="model">sale.order</field>
    <field name="arch" type="xml">
        <form>
            <sheet>
                <group>
                    <field name="name"/>
                    <field name="partner_id"/>
                    <field name="date_order"/>
                </group>
            </sheet>
        </form>
    </field>
</record>
```

---

## Complete Form Structure

```xml
<form string="Sale Order">
    <!-- Header: Buttons and statusbar -->
    <header>
        <button name="action_confirm" string="Confirm" 
                type="object" class="btn-primary"
                states="draft"/>
        <button name="action_cancel" string="Cancel" 
                type="object" states="draft,sent"/>
        <field name="state" widget="statusbar" 
               statusbar_visible="draft,sent,sale,done"/>
    </header>
    
    <!-- Sheet: Main content -->
    <sheet>
        <!-- Title area -->
        <div class="oe_title">
            <h1>
                <field name="name" readonly="1"/>
            </h1>
        </div>
        
        <!-- Fields in groups -->
        <group>
            <group>
                <field name="partner_id"/>
                <field name="date_order"/>
            </group>
            <group>
                <field name="user_id"/>
                <field name="company_id"/>
            </group>
        </group>
        
        <!-- Notebook with pages -->
        <notebook>
            <page string="Order Lines">
                <field name="line_ids"/>
            </page>
            <page string="Other Info">
                <group>
                    <field name="note"/>
                </group>
            </page>
        </notebook>
    </sheet>
    
    <!-- Chatter: Messages and activities -->
    <div class="oe_chatter">
        <field name="message_follower_ids"/>
        <field name="activity_ids"/>
        <field name="message_ids"/>
    </div>
</form>
```

---

## Header Section

### Buttons

```xml
<header>
    <!-- Object button (calls model method) -->
    <button name="action_confirm" string="Confirm" 
            type="object" class="btn-primary"/>
    
    <!-- Action button (opens wizard/action) -->
    <button name="%(action_wizard)d" string="Wizard" 
            type="action"/>
    
    <!-- Conditional button -->
    <button name="action_approve" string="Approve" 
            type="object" 
            attrs="{'invisible': [('state', '!=', 'draft')]}"/>
    
    <!-- Button with states -->
    <button name="action_send" string="Send" 
            type="object" states="draft,sent"/>
    
    <!-- Button with confirmation -->
    <button name="action_delete" string="Delete" 
            type="object" 
            confirm="Are you sure you want to delete this?"/>
</header>
```

### Statusbar

```xml
<!-- Basic statusbar -->
<field name="state" widget="statusbar"/>

<!-- With visible states -->
<field name="state" widget="statusbar" 
       statusbar_visible="draft,confirmed,done"/>

<!-- Clickable statusbar -->
<field name="state" widget="statusbar" 
       clickable="True"/>
```

---

## Sheet Section

### Groups

```xml
<!-- Single group -->
<group>
    <field name="name"/>
    <field name="email"/>
</group>

<!-- Two columns -->
<group>
    <group>
        <field name="name"/>
        <field name="email"/>
    </group>
    <group>
        <field name="phone"/>
        <field name="mobile"/>
    </group>
</group>

<!-- Group with string -->
<group string="Contact Information">
    <field name="name"/>
    <field name="email"/>
</group>

<!-- Colspan -->
<group>
    <field name="name" colspan="2"/>
    <field name="street" colspan="2"/>
    <field name="city"/>
    <field name="zip"/>
</group>
```

### Notebook and Pages

```xml
<notebook>
    <page string="General Information">
        <group>
            <field name="description"/>
        </group>
    </page>
    
    <page string="Lines">
        <field name="line_ids">
            <tree editable="bottom">
                <field name="product_id"/>
                <field name="quantity"/>
                <field name="price"/>
            </tree>
        </field>
    </page>
    
    <page string="Notes" attrs="{'invisible': [('state', '=', 'draft')]}">
        <field name="notes"/>
    </page>
</notebook>
```

---

## Field Widgets

```xml
<!-- Text widgets -->
<field name="name" widget="char"/>
<field name="description" widget="text"/>
<field name="html_content" widget="html"/>

<!-- Numeric widgets -->
<field name="amount" widget="monetary"/>
<field name="percentage" widget="percentage"/>
<field name="progress" widget="progressbar"/>

<!-- Date widgets -->
<field name="date" widget="date"/>
<field name="datetime" widget="datetime"/>
<field name="date_range" widget="daterange"/>

<!-- Relational widgets -->
<field name="partner_id" widget="many2one"/>
<field name="partner_id" widget="many2one_avatar"/>
<field name="tag_ids" widget="many2many_tags"/>
<field name="tag_ids" widget="many2many_checkboxes"/>

<!-- Boolean widgets -->
<field name="active" widget="boolean"/>
<field name="is_company" widget="boolean_toggle"/>

<!-- Selection widgets -->
<field name="state" widget="selection"/>
<field name="state" widget="radio"/>
<field name="priority" widget="priority"/>

<!-- Binary widgets -->
<field name="image" widget="image"/>
<field name="file" widget="binary"/>

<!-- Special widgets -->
<field name="color" widget="color"/>
<field name="email" widget="email"/>
<field name="phone" widget="phone"/>
<field name="url" widget="url"/>
```

---

## Field Attributes

```xml
<!-- Visibility -->
<field name="field1" invisible="1"/>
<field name="field2" attrs="{'invisible': [('state', '=', 'done')]}"/>

<!-- Required -->
<field name="field3" required="1"/>
<field name="field4" attrs="{'required': [('type', '=', 'invoice')]}"/>

<!-- Readonly -->
<field name="field5" readonly="1"/>
<field name="field6" attrs="{'readonly': [('state', '!=', 'draft')]}"/>

<!-- Domain -->
<field name="product_id" domain="[('sale_ok', '=', True)]"/>

<!-- Context -->
<field name="partner_id" context="{'default_customer_rank': 1}"/>

<!-- Options -->
<field name="partner_id" options="{'no_create': True, 'no_open': True}"/>

<!-- Placeholder -->
<field name="email" placeholder="email@example.com"/>

<!-- Help -->
<field name="name" help="Enter the product name"/>
```

---

## Dynamic Attributes

```xml
<!-- Single condition -->
<field name="delivery_date" 
       attrs="{'invisible': [('state', '=', 'draft')]}"/>

<!-- Multiple conditions (AND) -->
<field name="invoice_id" 
       attrs="{'invisible': [('state', '=', 'draft'), ('type', '=', 'service')]}"/>

<!-- OR condition -->
<field name="warning" 
       attrs="{'invisible': ['|', ('state', '=', 'done'), ('state', '=', 'cancel')]}"/>

<!-- Multiple attributes -->
<field name="amount" 
       attrs="{
           'invisible': [('state', '=', 'draft')],
           'required': [('type', '=', 'invoice')],
           'readonly': [('state', '=', 'done')]
       }"/>
```

---

## Layout Elements

### Div and Span

```xml
<!-- Title area -->
<div class="oe_title">
    <h1>
        <field name="name"/>
    </h1>
</div>

<!-- Inline fields -->
<div>
    <span>Total: </span>
    <field name="amount_total" class="oe_inline"/>
</div>

<!-- Alert box -->
<div class="alert alert-warning" role="alert" 
     attrs="{'invisible': [('warning', '=', False)]}">
    <field name="warning"/>
</div>
```

### Labels

```xml
<!-- Custom label -->
<label for="name" string="Product Name"/>
<field name="name"/>

<!-- Label with class -->
<label for="amount" class="font-weight-bold"/>
<field name="amount"/>
```

---

## Complete Example

```xml
<record id="view_library_book_form" model="ir.ui.view">
    <field name="name">library.book.form</field>
    <field name="model">library.book</field>
    <field name="arch" type="xml">
        <form string="Book">
            <header>
                <button name="action_available" string="Make Available" 
                        type="object" class="btn-primary"
                        states="draft"/>
                <button name="action_borrow" string="Borrow" 
                        type="object" states="available"/>
                <button name="action_return" string="Return" 
                        type="object" states="borrowed"/>
                <field name="state" widget="statusbar" 
                       statusbar_visible="draft,available,borrowed"/>
            </header>
            
            <sheet>
                <div class="oe_button_box" name="button_box">
                    <button name="action_view_borrowings" 
                            type="object" class="oe_stat_button" 
                            icon="fa-history">
                        <field name="borrow_count" widget="statinfo" 
                               string="Borrowings"/>
                    </button>
                </div>
                
                <field name="image" widget="image" class="oe_avatar"/>
                
                <div class="oe_title">
                    <h1>
                        <field name="name" placeholder="Book Title"/>
                    </h1>
                </div>
                
                <group>
                    <group>
                        <field name="isbn"/>
                        <field name="author_id"/>
                        <field name="publisher_id"/>
                    </group>
                    <group>
                        <field name="publication_date"/>
                        <field name="pages"/>
                        <field name="price" widget="monetary"/>
                        <field name="currency_id" invisible="1"/>
                    </group>
                </group>
                
                <notebook>
                    <page string="Description">
                        <field name="description" widget="html"/>
                    </page>
                    
                    <page string="Categories">
                        <field name="category_ids" widget="many2many_tags"/>
                    </page>
                    
                    <page string="Current Borrowing" 
                          attrs="{'invisible': [('state', '!=', 'borrowed')]}">
                        <group>
                            <field name="borrower_id"/>
                            <field name="borrow_date"/>
                            <field name="return_date"/>
                        </group>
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

## Key Takeaways

- Form views have header, sheet, and chatter sections
- Use groups for layout organization
- Notebooks organize content into tabs
- Buttons trigger actions or methods
- Statusbar shows workflow states
- Widgets customize field display
- Dynamic attrs control visibility/required/readonly

---

## Practice Exercise

Create a form view for a "Course" model with:
1. Header with Confirm/Cancel buttons and statusbar
2. Title area with course name
3. Two-column group with course details
4. Notebook with Description and Students pages
5. Chatter section

<details>
<summary>Click to see solution</summary>

```xml
<record id="view_course_form" model="ir.ui.view">
    <field name="name">school.course.form</field>
    <field name="model">school.course</field>
    <field name="arch" type="xml">
        <form>
            <header>
                <button name="action_confirm" string="Confirm" 
                        type="object" class="btn-primary" states="draft"/>
                <button name="action_cancel" string="Cancel" 
                        type="object" states="draft,confirmed"/>
                <field name="state" widget="statusbar" 
                       statusbar_visible="draft,confirmed,done"/>
            </header>
            
            <sheet>
                <div class="oe_title">
                    <h1>
                        <field name="name"/>
                    </h1>
                </div>
                
                <group>
                    <group>
                        <field name="code"/>
                        <field name="teacher_id"/>
                        <field name="start_date"/>
                    </group>
                    <group>
                        <field name="duration"/>
                        <field name="max_students"/>
                        <field name="price" widget="monetary"/>
                        <field name="currency_id" invisible="1"/>
                    </group>
                </group>
                
                <notebook>
                    <page string="Description">
                        <field name="description" widget="html"/>
                    </page>
                    <page string="Students">
                        <field name="student_ids">
                            <tree>
                                <field name="name"/>
                                <field name="email"/>
                            </tree>
                        </field>
                    </page>
                </notebook>
            </sheet>
            
            <div class="oe_chatter">
                <field name="message_follower_ids"/>
                <field name="message_ids"/>
            </div>
        </form>
    </field>
</record>
```

</details>

---

{% include quiz.html 
   title="Form Views Quiz"
   questions="What element wraps the main content of a form view?|Which element is used to create tabs in a form?|What attribute makes a field readonly?|How do you add a button to the header?"
   answers="&lt;sheet&gt; element wraps the main content and provides proper styling|&lt;notebook&gt; element with &lt;page&gt; children creates tabs for organizing fields|readonly='1' or readonly='True' attribute makes a field non-editable|Add &lt;button&gt; elements inside the &lt;header&gt; section with name, type, and string attributes" %}

---

{% include lesson_nav.html 
   prev_url="03-views/main.md" 
   prev_title="Module Overview"
   up_url="03-views/main.md" 
   up_title="Views Module"
   next_url="03-views/02-tree-views.md" 
   next_title="Tree Views" %}
