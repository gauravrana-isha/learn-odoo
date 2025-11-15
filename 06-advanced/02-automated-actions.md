---
layout: lesson
title: "Automated Actions"
parent: "06-advanced/main.md"
parent_title: "Advanced"
nav_order: 2
description: "Create powerful automated workflows with server actions and triggers"
show_toc: true
---

## Learning Objectives

- Create and configure server actions
- Implement various trigger types
- Execute Python code in automated actions
- Send automated emails and notifications
- Build complex business automation workflows
- Handle error scenarios and debugging

---

## What are Automated Actions?

Automated Actions (Base Automation) are powerful tools in Odoo that execute predefined actions automatically when specific conditions are met. They enable you to create sophisticated business workflows without manual intervention.

```mermaid
graph LR
    A[Trigger Event] --> B[Condition Check]
    B -->|True| C[Execute Action]
    B -->|False| D[Skip Action]
    C --> E[Log Result]
    D --> E
```

### Key Components

- **Trigger**: When the action should execute
- **Model**: Which records to monitor
- **Domain Filter**: Conditions to match
- **Action**: What to execute (Python code, email, etc.)

---

## Server Actions vs Automated Actions

| Feature | Server Actions | Automated Actions |
|---------|---------------|-------------------|
| **Trigger** | Manual (buttons, menus) | Automatic (events) |
| **Usage** | User-initiated | System-initiated |
| **Context** | Current user | System user |
| **Timing** | Immediate | Event-driven |

---

## Trigger Types

### Database Triggers

{% include step_by_step.html 
   title="Database Trigger Types"
   steps="on_create: Executes when a new record is created|on_write: Executes when a record is updated|on_create_or_write: Executes on both create and update|on_unlink: Executes before a record is deleted" %}

### Time-Based Triggers

<pre><code class="language-xml">
&lt;record id="auto_action_daily_reminder" model="base.automation"&gt;
    &lt;field name="name"&gt;Daily Task Reminder&lt;/field&gt;
    &lt;field name="model_id" ref="model_project_task"/&gt;
    &lt;field name="trigger"&gt;on_time&lt;/field&gt;
    &lt;field name="interval_number"&gt;1&lt;/field&gt;
    &lt;field name="interval_type"&gt;days&lt;/field&gt;
    &lt;field name="filter_domain"&gt;[('state', '=', 'in_progress'), ('date_deadline', '&lt;=', context_today())]&lt;/field&gt;
    &lt;field name="state"&gt;code&lt;/field&gt;
    &lt;field name="code"&gt;
for task in records:
    task.activity_schedule(
        'mail.mail_activity_data_todo',
        summary='Task deadline approaching',
        user_id=task.user_id.id
    )
    &lt;/field&gt;
&lt;/record&gt;
</code></pre>

---

## Creating Automated Actions

### Basic Structure

<pre><code class="language-xml">
&lt;record id="automation_id" model="base.automation"&gt;
    &lt;field name="name"&gt;Action Name&lt;/field&gt;
    &lt;field name="model_id" ref="model_target_model"/&gt;
    &lt;field name="trigger"&gt;trigger_type&lt;/field&gt;
    &lt;field name="filter_domain"&gt;[('field', 'operator', 'value')]&lt;/field&gt;
    &lt;field name="state"&gt;action_type&lt;/field&gt;
    &lt;!-- Action-specific fields --&gt;
&lt;/record&gt;
</code></pre>

### Customer Welcome Email

<pre><code class="language-xml">
&lt;record id="auto_welcome_customer" model="base.automation"&gt;
    &lt;field name="name"&gt;Welcome New Customer&lt;/field&gt;
    &lt;field name="model_id" ref="base.model_res_partner"/&gt;
    &lt;field name="trigger"&gt;on_create&lt;/field&gt;
    &lt;field name="filter_domain"&gt;[('is_company', '=', False), ('customer_rank', '&gt;', 0)]&lt;/field&gt;
    &lt;field name="state"&gt;mail_post&lt;/field&gt;
    &lt;field name="template_id" ref="mail_template_welcome_customer"/&gt;
&lt;/record&gt;
</code></pre>

---

## Action Types

### Code Execution

<pre><code class="language-python">
# Update record fields
records.write({'state': 'processed', 'processed_date': fields.Datetime.now()})

# Create related records
for record in records:
    env['project.task'].create({
        'name': 'Follow up: %s' % record.name,
        'project_id': record.project_id.id,
        'user_id': record.user_id.id,
        'date_deadline': fields.Date.today() + timedelta(days=7)
    })

# Send notifications
template = env.ref('module.email_template_notification')
for record in records:
    template.send_mail(record.id, force_send=True)
</code></pre>

### Email Actions

<pre><code class="language-xml">
&lt;record id="mail_template_order_confirmation" model="mail.template"&gt;
    &lt;field name="name"&gt;Order Confirmation&lt;/field&gt;
    &lt;field name="model_id" ref="sale.model_sale_order"/&gt;
    &lt;field name="subject"&gt;Order Confirmation - {{ object.name }}&lt;/field&gt;
    &lt;field name="body_html"&gt;&lt;![CDATA[
        &lt;p&gt;Dear {{ object.partner_id.name }},&lt;/p&gt;
        &lt;p&gt;Your order {{ object.name }} has been confirmed.&lt;/p&gt;
        &lt;p&gt;Total Amount: {{ object.amount_total }}&lt;/p&gt;
    ]]&gt;&lt;/field&gt;
&lt;/record&gt;
</code></pre>

---

## Advanced Patterns

### Conditional Logic

<pre><code class="language-python">
# Complex conditional processing
for record in records:
    if record.amount_total > 10000:
        # High-value order processing
        record.priority = 'high'
        record.activity_schedule(
            'mail.mail_activity_data_call',
            summary='High-value order requires attention',
            user_id=env.ref('sales.group_sale_manager').users[0].id
        )
    elif record.amount_total > 1000:
        # Medium-value order
        record.priority = 'medium'
        record.message_post(body='Medium-value order processed')
    else:
        # Standard processing
        record.priority = 'normal'
</code></pre>

### Error Handling

<pre><code class="language-python">
# Robust error handling
for record in records:
    try:
        # Attempt to process
        result = record.process_payment()
        if result.get('success'):
            record.write({'state': 'paid', 'payment_date': fields.Datetime.now()})
        else:
            record.write({'state': 'payment_failed', 'error_message': result.get('error')})
    except Exception as e:
        # Log error and continue
        _logger.error('Payment processing failed for %s: %s', record.name, str(e))
        record.write({'state': 'error', 'error_message': str(e)})
</code></pre>

---

## Performance Considerations

### Batch Processing

<pre><code class="language-python">
# Efficient batch operations
if records:
    # Batch update instead of individual writes
    records.write({'processed': True, 'processed_date': fields.Datetime.now()})
    
    # Batch email sending
    template = env.ref('module.batch_notification_template')
    template.send_mail_batch(records.ids)
    
    # Bulk create related records
    task_vals = []
    for record in records:
        task_vals.append({
            'name': 'Process: %s' % record.name,
            'partner_id': record.partner_id.id,
            'user_id': record.user_id.id
        })
    env['project.task'].create(task_vals)
</code></pre>

### Domain Optimization

```python
# Efficient domain filters
[
    ('state', 'in', ['draft', 'pending']),  # Use 'in' for multiple values
    ('create_date', '>=', (fields.Datetime.now() - timedelta(days=1)).strftime('%Y-%m-%d %H:%M:%S')),
    ('amount_total', '>', 0)  # Avoid unnecessary processing
]
```

---

## Debugging and Testing

### Logging

<pre><code class="language-python">
import logging
_logger = logging.getLogger(__name__)

# Add logging to automated actions
_logger.info('Processing %d records', len(records))

for record in records:
    _logger.debug('Processing record %s (ID: %d)', record.name, record.id)
    try:
        # Process record
        result = record.custom_process()
        _logger.info('Successfully processed %s', record.name)
    except Exception as e:
        _logger.error('Failed to process %s: %s', record.name, str(e))
</code></pre>

### Testing Automated Actions

<pre><code class="language-python">
from odoo.tests import TransactionCase

class TestAutomatedActions(TransactionCase):
    
    def setUp(self):
        super().setUp()
        self.automation = self.env.ref('module.auto_action_welcome')
        
    def test_welcome_email_trigger(self):
        """Test that welcome email is sent for new customers"""
        # Create a new customer
        customer = self.env['res.partner'].create({
            'name': 'Test Customer',
            'is_company': False,
            'customer_rank': 1
        })
        
        # Check if automation was triggered
        messages = customer.message_ids.filtered(lambda m: 'welcome' in m.subject.lower())
        self.assertTrue(messages, 'Welcome email should be sent')
        
    def test_automation_domain_filter(self):
        """Test domain filter works correctly"""
        # Create non-customer contact
        contact = self.env['res.partner'].create({
            'name': 'Test Contact',
            'is_company': False,
            'customer_rank': 0
        })
        
        # Should not trigger automation
        messages = contact.message_ids.filtered(lambda m: 'welcome' in m.subject.lower())
        self.assertFalse(messages, 'Welcome email should not be sent to non-customers')
</code></pre>

---

## Practice Exercise

Build an automated order processing system:

{% include step_by_step.html 
   title="Order Processing Automation"
   steps="Create Welcome Action: Send welcome email to new customers|Order Confirmation: Auto-confirm orders above threshold|Payment Reminder: Send payment reminders for overdue invoices|Escalation Process: Escalate high-value orders to managers|Completion Notification: Notify customers when orders are delivered" %}

### Workflow Diagram

```mermaid
graph TD
    A[New Customer] --> B[Send Welcome Email]
    C[New Order] --> D{Order Value?}
    D -->|> $5000| E[Auto Confirm + Manager Alert]
    D -->|< $5000| F[Standard Processing]
    G[Invoice Overdue] --> H[Send Payment Reminder]
    H --> I{Still Overdue?}
    I -->|Yes| J[Escalate to Collections]
    I -->|No| K[Mark Resolved]
    L[Order Delivered] --> M[Send Completion Survey]
```

<details>
<summary>Click to see solution</summary>

<pre><code class="language-xml">
&lt;!-- Welcome Email Automation --&gt;
&lt;record id="auto_welcome_customer" model="base.automation"&gt;
    &lt;field name="name"&gt;Welcome New Customer&lt;/field&gt;
    &lt;field name="model_id" ref="base.model_res_partner"/&gt;
    &lt;field name="trigger"&gt;on_create&lt;/field&gt;
    &lt;field name="filter_domain"&gt;[('customer_rank', '&gt;', 0)]&lt;/field&gt;
    &lt;field name="state"&gt;mail_post&lt;/field&gt;
    &lt;field name="template_id" ref="mail_template_welcome"/&gt;
&lt;/record&gt;

&lt;!-- High Value Order Processing --&gt;
&lt;record id="auto_high_value_order" model="base.automation"&gt;
    &lt;field name="name"&gt;High Value Order Processing&lt;/field&gt;
    &lt;field name="model_id" ref="sale.model_sale_order"/&gt;
    &lt;field name="trigger"&gt;on_create_or_write&lt;/field&gt;
    &lt;field name="filter_domain"&gt;[('amount_total', '&gt;=', 5000), ('state', '=', 'draft')]&lt;/field&gt;
    &lt;field name="state"&gt;code&lt;/field&gt;
    &lt;field name="code"&gt;
# Auto-confirm high-value orders
records.action_confirm()

# Alert sales manager
manager = env.ref('sales.group_sale_manager').users[0]
for order in records:
    order.activity_schedule(
        'mail.mail_activity_data_call',
        summary='High-value order requires attention: %s' % order.name,
        user_id=manager.id
    )
    &lt;/field&gt;
&lt;/record&gt;
</code></pre>

</details>

---

{% include quiz.html 
   title="Automated Actions Quiz"
   questions="What trigger type executes when a record is created?|How do you filter which records trigger an automation?|What's the difference between server actions and automated actions?|How do you handle errors in automated action code?"
   answers="on_create trigger executes when new records are created|Use filter_domain field with domain syntax like [('field', 'operator', 'value')]|Server actions are manually triggered by users, automated actions are triggered by system events|Use try-except blocks and logging to handle and track errors gracefully" %}

---

{% include lesson_nav.html 
   prev_url="06-advanced/01-workflows.md" 
   prev_title="Workflows"
   up_url="06-advanced/main.md" 
   up_title="Advanced Module"
   next_url="06-advanced/03-scheduled-actions.md" 
   next_title="Scheduled Actions" %}
