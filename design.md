---
title: "Design System"
layout: page
permalink: /design.html
---

# Design System

*Official Odoo brand guidelines and reusable components*

## Odoo Brand Guidelines

### Colors

**Primary Colors:**

<div style="display: flex; gap: 1rem; margin: 1rem 0; flex-wrap: wrap;">
  <div style="text-align: center;">
    <div style="width: 100px; height: 100px; background: #714B67; border-radius: 8px; margin-bottom: 0.5rem;"></div>
    <strong>Primary Purple</strong><br>
    <code>#714B67</code>
  </div>
  <div style="text-align: center;">
    <div style="width: 100px; height: 100px; background: #8F8F8F; border-radius: 8px; margin-bottom: 0.5rem;"></div>
    <strong>Gray</strong><br>
    <code>#8F8F8F</code>
  </div>
  <div style="text-align: center;">
    <div style="width: 100px; height: 100px; background: #017E84; border-radius: 8px; margin-bottom: 0.5rem;"></div>
    <strong>Secondary Teal</strong><br>
    <code>#017E84</code>
  </div>
</div>

**Partner Colors:**

<div style="display: flex; gap: 1rem; margin: 1rem 0; flex-wrap: wrap;">
  <div style="text-align: center;">
    <div style="width: 100px; height: 100px; background: #E46E78; border-radius: 8px; margin-bottom: 0.5rem;"></div>
    <strong>Learning</strong><br>
    <code>#E46E78</code>
  </div>
  <div style="text-align: center;">
    <div style="width: 100px; height: 100px; background: #21B799; border-radius: 8px; margin-bottom: 0.5rem;"></div>
    <strong>Ready</strong><br>
    <code>#21B799</code>
  </div>
  <div style="text-align: center;">
    <div style="width: 100px; height: 100px; background: #5B899E; border-radius: 8px; margin-bottom: 0.5rem;"></div>
    <strong>Silver</strong><br>
    <code>#5B899E</code>
  </div>
  <div style="text-align: center;">
    <div style="width: 100px; height: 100px; background: #E4A900; border-radius: 8px; margin-bottom: 0.5rem;"></div>
    <strong>Gold</strong><br>
    <code>#E4A900</code>
  </div>
</div>

### Typography

**Font Family**: Inter

**Headings**: 
- Weight: 500-700
- Line-height: 1

**Body Text**:
- Weight: 400
- Line-height: 1.5


### Logo Usage

Available logos:
- `assets/images/odoo_logo.svg` - Standard logo
- `assets/images/odoo_logo_inverted.svg` - For dark backgrounds

---


## 📋 Component Library

This page showcases all available components and their usage examples.

---

## 1. Concept Grid

**Usage:**
```markdown
{% raw %}{% include concept_grid.html concepts="Title1:item1,item2,item3|Title2:item1,item2|Title3:item1,item2,item3" %}{% endraw %}
```

**Example:**

{% include concept_grid.html concepts="ERP Fundamentals:Business process automation,Integrated application suite,Data consistency and workflow|⚙️ Odoo Framework:Python-based architecture,PostgreSQL database,Web-based interface,Modular design|Development Approach:Module-based development,MVC architecture pattern,Configuration over coding,Extensibility and customization" %}

---

## 2. Info Box

**Usage:**
```markdown
{% raw %}{% include info_box.html type="info" icon="/assets/images/icons/info.svg" title="Information" content="Your content here" %}
{% include info_box.html type="tip" icon="/assets/images/icons/lightbulb.svg" title="Pro Tip" content="Your tip here" %}
{% include info_box.html type="warning" icon="/assets/images/icons/alert-triangle.svg" title="Warning" content="Your warning here" %}
{% include info_box.html type="danger" icon="/assets/images/icons/alert-circle.svg" title="Important" content="Your important note here" %}{% endraw %}
```

**Examples:**

{% include info_box.html type="info" icon="/assets/images/icons/info.svg" title="Information" content="This is an informational message to help users understand important concepts." %}

{% include info_box.html type="tip" icon="/assets/images/icons/lightbulb.svg" title="Pro Tip" content="Always backup your database before making structural changes to your Odoo modules." %}

{% include info_box.html type="warning" icon="/assets/images/icons/alert-triangle.svg" title="Warning" content="Make sure to restart the Odoo server after installing new modules." %}

{% include info_box.html type="danger" icon="/assets/images/icons/alert-circle.svg" title="Important" content="Never modify core Odoo files directly. Always create custom modules for your changes." %}

---

## 3. Code Example

**Usage:**
```markdown
{% raw %}{% include code_example.html 
   title="Basic Model Example" 
   file="models/product.py"
   language="python"
   description="This example shows how to create a basic Odoo model"
   code="class Product(models.Model):
    _name = 'product.product'
    _description = 'Product'
    
    name = fields.Char('Name', required=True)
    price = fields.Float('Price')"
   explanation="This creates a new model with name and price fields" %}{% endraw %}
```

**Example:**

{% include code_example.html 
   title="Basic Model Example" 
   file="models/product.py"
   language="python"
   description="This example shows how to create a basic Odoo model"
   code="class Product(models.Model):
    _name = 'product.product'
    _description = 'Product'
    
    name = fields.Char('Name', required=True)
    price = fields.Float('Price')"
   explanation="This creates a new model with name and price fields" %}

---

## 4. Feature Grid

**Usage:**
```markdown
{% raw %}{% include feature_grid.html features="/assets/images/icons/rocket.svg:Fast Performance:Lightning fast response times|/assets/images/icons/shield.svg:Secure:Enterprise-grade security features|/assets/images/icons/zap.svg:High Performance:Optimized for speed" %}{% endraw %}
```

**Example:**

{% include feature_grid.html features="/assets/images/icons/rocket.svg:Fast Performance:Lightning fast response times and optimized database queries|/assets/images/icons/shield.svg:Secure:Enterprise-grade security with role-based access control|/assets/images/icons/zap.svg:High Performance:Responsive design that works perfectly on all devices|/assets/images/icons/settings.svg:Customizable:Highly flexible and customizable to fit your needs|/assets/images/icons/users.svg:Multi-user:Support for multiple users and permissions|/assets/images/icons/database.svg:Reliable:Built-in data integrity and backup" %}

---

## 5. Lesson Table

**Usage:**
```markdown
{% raw %}{% include lesson_table.html lessons="1:What is Odoo?:01-fundamentals/01-what-is-odoo.md:ERP basics and ecosystem:30 min:Beginner|2:Architecture:01-fundamentals/02-architecture.md:Framework structure:45 min:Beginner" %}{% endraw %}
```

**Example:**

{% include lesson_table.html lessons="1:What is Odoo?:01-fundamentals/01-what-is-odoo.md:ERP basics, Odoo ecosystem, key features:30 min:Beginner|2:Architecture:01-fundamentals/02-architecture.md:MVC pattern, framework structure, components:45 min:Beginner|3:Advanced Topics:01-fundamentals/03-module-structure.md:Complex integrations and customizations:60 min:Advanced" %}

---

## 6. Progress Tracker

**Usage:**
```markdown
{% raw %}{% include progress_tracker.html title="Module Progress" items="Complete Lesson 1|Complete Lesson 2|Build First Project|Take Quiz" %}{% endraw %}
```

**Example:**

{% include progress_tracker.html title="Module 1 Progress" items="Lesson 1: What is Odoo?|Lesson 2: Architecture Overview|Lesson 3: Module Structure|Lesson 4: Development Environment|Project: Create Hello World Module|Quiz: Fundamentals Knowledge Check" %}

---

## 7. Quiz

**Usage:**
```markdown
{% raw %}{% include quiz.html title="Knowledge Check" questions="What does ERP stand for?:Enterprise Resource Planning|Which language is Odoo built with?:Python|What database does Odoo use?:PostgreSQL" %}{% endraw %}
```

**Example:**

{% include quiz.html title="Fundamentals Quiz" questions="What does ERP stand for?:Enterprise Resource Planning|Which programming language is Odoo built with?:Python|What database system does Odoo use by default?:PostgreSQL|What does MVC stand for?:Model-View-Controller" %}

---

## 8. Step by Step

**Usage:**
```markdown
{% raw %}{% include step_by_step.html title="Installation Guide" steps="Download Odoo:Get the latest version from odoo.com|Install Dependencies:Install Python and PostgreSQL|Configure Database:Set up your development database|Start Server:Launch Odoo development server" %}{% endraw %}
```

**Example:**

{% include step_by_step.html title="Creating Your First Module" steps="Generate Module:Use scaffold command to create module structure|Define Model:Create your data model in models/model.py|Create Views:Design user interface in views/views.xml|Add Menu:Create navigation menu items|Install Module:Install and test your new module" %}

---

## 9. Comparison Table

**Usage:**
```markdown
{% raw %}{% include comparison_table.html 
   title="Community vs Enterprise"
   col1="Feature" col2="Community" col3="Enterprise"
   rows="Price:Free:Paid|Support:Community:Official|Apps:Basic:Advanced|Hosting:Self-hosted:Cloud available" %}{% endraw %}
```

**Example:**

{% include comparison_table.html 
   title="Odoo Editions Comparison"
   col1="Feature" col2="Community Edition" col3="Enterprise Edition"
   rows="Price:Free:Subscription-based|Support:Community forums:Official support|Mobile Apps:Basic:Full-featured|Advanced Reports:Limited:Professional|Cloud Hosting:Not included:Odoo.sh included|Studio App:Not available:Included|Advanced Accounting:Basic:Full features" %}

---

## Design Principles

### **Color Scheme**
- **Primary Blue**: `#007cba` - Links, primary actions
- **Success Green**: `#28a745` - Success states, tips
- **Warning Yellow**: `#ffc107` - Warnings, cautions  
- **Danger Red**: `#dc3545` - Errors, important notes
- **Light Gray**: `#f8f9fa` - Backgrounds, cards

### **Typography**
- **Font Family**: Fira Sans
- **Headings**: 600 weight, centered h1
- **Body**: 400 weight, 1.6 line height
- **Code**: Fira Code, Monaco, Consolas

### **Spacing**
- **Component Margin**: 2rem vertical
- **Card Padding**: 1.5rem
- **Grid Gap**: 1.5rem
- **Border Radius**: 8px for cards, 4px for buttons

### **Responsive Design**
- **Grid**: Auto-fit with 300px minimum
- **Mobile**: Stack vertically below 600px
- **Touch**: Larger buttons and spacing

---

## Available Icons

All icons are located in `/assets/images/icons/` - 184 professional icons available.

### Icon Display

<div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(100px, 1fr)); gap: 0.75rem; margin: 2rem 0;">
{% assign icon_files = "account_accountant,account_asset,account_auto_transfer,account_bank_statement_import_ofx,account_bank_statement_import_qif,account_batch_payment,account_check_printing,account_consolidation,account_sepa,account,alert-circle,alert-triangle,appointment,approvals,apps,base_icon,board,book-open,calendar,check-circle,code,contacts,crm,data_cleaning,data_recycle,database,delivery_bpost,delivery_dhl,delivery_easypost,delivery_fedex,delivery_sendcloud,delivery_ups,delivery_usps,documents,event,fleet,gamification,google_calendar,google_gmail,helpdesk_account,helpdesk_fsm,helpdesk_repair,helpdesk_sale_loyalty,helpdesk_stock,helpdesk_timesheet,helpdesk,hr_appraisal,hr_attendance,hr_contract,hr_expense_extract,hr_expense,hr_holidays,hr_payroll,hr_recruitment,hr_referral,hr_skills,hr_timesheet,hr_work_entry_contract,hr,iap,im_livechat,industry_fsm_sale,industry_fsm_stock,industry_fsm,info,iot,knowledge,l10n,layout,lightbulb,lunch,mail_bot,mail,maintenance,marketing_automation,mass_mailing_sms,mass_mailing,membership,microsoft_calendar,microsoft_outlook,mrp_maintenance,mrp_plm,mrp_workorder,mrp,package,partner_autocomplete,payment_adyen,payment_alipay,payment_aps,payment_asiapay,payment_authorize,payment_buckaroo,payment_custom,payment_demo,payment_flutterwave,payment_mercado_pago,payment_mollie,payment_ogone,payment_paypal,payment_payulatam,payment_payumoney,payment_razorpay,payment_sepa_direct_debit,payment_sips,payment_stripe,payment,planning,point_of_sale,pos_preparation_display,product,project_forecast,project_todo,project,purchase,quality_control,repair,rocket,sale_amazon,sale_ebay,sale_management,sale_renting,sale_subscription,sale,settings,shield,sign,sms,snailmail,social_facebook,social_instagram,social_linkedin,social_twitter,social_youtube,social,spreadsheet_dashboard,stock_barcode,stock,survey,target,test_exceptions,timer,timesheet_grid,transifex,users,utm,voip_onsip,voip,web_mobile,web_studio,web_unsplash,website_blog,website_crm_partner_assign,website_crm,website_customer,website_enterprise,website_event_questions,website_event_sale,website_event_track,website_event,website_form_project,website_forum,website_google_map,website_helpdesk_forum,website_helpdesk_livechat,website_helpdesk_slides,website_hr_recruitment,website_links,website_livechat,website_mass_mailing,website_membership,website_partner,website_payment,website_sale_comparison,website_sale_delivery,website_sale_digital,website_sale_loyalty,website_sale_stock,website_sale_wishlist,website_sale,website_slides,website_twitter_wall,website_twitter,website,zap" | split: "," %}
{% for icon in icon_files %}
  <div style="text-align: center; padding: 0.5rem; background: #f8f9fa; border-radius: 4px;">
    <img src="/assets/images/icons/{{ icon }}.svg" alt="{{ icon }}" style="height: 40px; width: 40px; margin-bottom: 0.25rem;">
    <div style="font-size: 0.65rem; color: #666; word-break: break-word; line-height: 1.2;">{{ icon }}</div>
  </div>
{% endfor %}
</div>

### Usage in Components

**Feature Grid:**
```markdown
{% raw %}{% include feature_grid.html features="/assets/images/icons/sale.svg:Sales:CRM and Sales Management|/assets/images/icons/account.svg:Accounting:Financial Management|/assets/images/icons/stock.svg:Inventory:Warehouse Management" %}{% endraw %}
```

**Info Box:**
```markdown
{% raw %}{% include info_box.html type="info" icon="/assets/images/icons/info.svg" title="Information" content="Your content here" %}{% endraw %}
```

---

## Usage Guidelines

### **When to Use Each Component:**

- **Concept Grid**: Key concepts, feature overviews
- **Info Box**: Tips, warnings, important notes
- **Code Example**: Code snippets with explanation
- **Feature Grid**: Product features, capabilities
- **Lesson Table**: Course content overview
- **Progress Tracker**: Module completion tracking
- **Quiz**: Knowledge checks, assessments
- **Step by Step**: Tutorials, procedures
- **Comparison Table**: Feature comparisons, options

### **Best Practices:**
- Keep content concise and scannable
- Use consistent terminology
- Use professional icons from `/assets/images/icons/`
- Test on mobile devices
- Maintain visual hierarchy

---

*This design system ensures consistent, professional, and engaging content throughout the Odoo Development Course.*
