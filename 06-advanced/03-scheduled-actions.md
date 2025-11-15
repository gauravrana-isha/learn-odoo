---
layout: lesson
title: "Scheduled Actions (Cron Jobs)"
parent: "06-advanced/main.md"
parent_title: "Advanced"
nav_order: 3
description: "Master scheduled tasks and background processing with Odoo cron jobs"
show_toc: true
---

## Learning Objectives

- Create and configure cron jobs
- Schedule recurring background tasks
- Implement efficient batch processing
- Monitor and debug scheduled actions
- Handle time zones and scheduling conflicts
- Optimize performance for large datasets

---

## What are Scheduled Actions?

Scheduled Actions (Cron Jobs) are background tasks that run automatically at specified intervals. They're essential for maintenance tasks, data synchronization, and automated business processes.

```mermaid
graph LR
    A[Cron Scheduler] --> B[Check Schedule]
    B --> C{Time to Run?}
    C -->|Yes| D[Execute Task]
    C -->|No| E[Wait]
    D --> F[Log Result]
    F --> E
    E --> B
```

### Common Use Cases

{% include step_by_step.html 
   title="Scheduled Action Use Cases"
   steps="Data Cleanup: Remove old logs, temporary files, expired records|Synchronization: Sync with external systems, update exchange rates|Notifications: Send reminders, alerts, periodic reports|Maintenance: Database optimization, cache clearing, backups|Business Logic: Process pending orders, update statuses, calculate metrics" %}

---

## Creating Scheduled Actions

### Basic Structure

<pre><code class="language-xml">
&lt;record id="cron_job_id" model="ir.cron"&gt;
    &lt;field name="name"&gt;Job Description&lt;/field&gt;
    &lt;field name="model_id" ref="model_target_model"/&gt;
    &lt;field name="state"&gt;code&lt;/field&gt;
    &lt;field name="code"&gt;model.cron_method_name()&lt;/field&gt;
    &lt;field name="interval_number"&gt;1&lt;/field&gt;
    &lt;field name="interval_type"&gt;days&lt;/field&gt;
    &lt;field name="numbercall"&gt;-1&lt;/field&gt;
    &lt;field name="doall" eval="False"/&gt;
    &lt;field name="active" eval="True"/&gt;
&lt;/record&gt;
</code></pre>

### Field Explanations

| Field | Description | Example |
|-------|-------------|---------|
| `name` | Human-readable job name | "Daily Cleanup Task" |
| `model_id` | Target model reference | `ref="model_sale_order"` |
| `interval_number` | How often to run | `1`, `5`, `30` |
| `interval_type` | Time unit | `minutes`, `hours`, `days` |
| `numbercall` | Max executions (-1 = infinite) | `-1`, `10`, `1` |
| `doall` | Catch up missed runs | `True`, `False` |
| `nextcall` | Next execution time | `2025-01-01 02:00:00` |

---

## Interval Types and Patterns

### Time-Based Scheduling

<pre><code class="language-xml">
&lt;!-- Every 15 minutes --&gt;
&lt;record id="cron_frequent_sync" model="ir.cron"&gt;
    &lt;field name="name"&gt;Frequent Data Sync&lt;/field&gt;
    &lt;field name="interval_number"&gt;15&lt;/field&gt;
    &lt;field name="interval_type"&gt;minutes&lt;/field&gt;
&lt;/record&gt;

&lt;!-- Daily at 2 AM --&gt;
&lt;record id="cron_daily_cleanup" model="ir.cron"&gt;
    &lt;field name="name"&gt;Daily Cleanup&lt;/field&gt;
    &lt;field name="interval_number"&gt;1&lt;/field&gt;
    &lt;field name="interval_type"&gt;days&lt;/field&gt;
    &lt;field name="nextcall" eval="(DateTime.now().replace(hour=2, minute=0, second=0) + timedelta(days=1)).strftime('%Y-%m-%d %H:%M:%S')"/&gt;
&lt;/record&gt;

&lt;!-- Weekly on Monday --&gt;
&lt;record id="cron_weekly_report" model="ir.cron"&gt;
    &lt;field name="name"&gt;Weekly Sales Report&lt;/field&gt;
    &lt;field name="interval_number"&gt;1&lt;/field&gt;
    &lt;field name="interval_type"&gt;weeks&lt;/field&gt;
&lt;/record&gt;
</code></pre>

---

## Implementing Cron Methods

### Basic Cron Method

<pre><code class="language-python">
class SaleOrder(models.Model):
    _inherit = 'sale.order'
    
    @api.model
    def _cron_process_pending_orders(self):
        """Process orders that are pending for more than 24 hours"""
        cutoff_date = fields.Datetime.now() - timedelta(hours=24)
        
        pending_orders = self.search([
            ('state', '=', 'draft'),
            ('create_date', '&lt;', cutoff_date)
        ])
        
        processed_count = 0
        for order in pending_orders:
            try:
                if order._should_auto_confirm():
                    order.action_confirm()
                    processed_count += 1
                else:
                    order._send_pending_reminder()
            except Exception as e:
                _logger.error('Failed to process order %s: %s', order.name, str(e))
        
        _logger.info('Processed %d pending orders', processed_count)
        return processed_count
</code></pre>

### Advanced Batch Processing

<pre><code class="language-python">
class ProductTemplate(models.Model):
    _inherit = 'product.template'
    
    @api.model
    def _cron_update_product_costs(self):
        """Update product costs in batches to avoid memory issues"""
        batch_size = 100
        offset = 0
        total_updated = 0
        
        while True:
            # Process in batches
            products = self.search([
                ('type', '=', 'product'),
                ('active', '=', True)
            ], limit=batch_size, offset=offset)
            
            if not products:
                break
                
            # Update costs for this batch
            for product in products:
                try:
                    new_cost = product._calculate_current_cost()
                    if new_cost != product.standard_price:
                        product.standard_price = new_cost
                        total_updated += 1
                except Exception as e:
                    _logger.error('Cost update failed for %s: %s', product.name, str(e))
            
            # Commit batch to avoid long transactions
            self.env.cr.commit()
            offset += batch_size
            
            # Prevent infinite loops
            if offset > 10000:
                _logger.warning('Batch processing stopped at offset %d', offset)
                break
        
        _logger.info('Updated costs for %d products', total_updated)
        return total_updated
</code></pre>

---

## Real-World Examples

### Data Cleanup and Maintenance

<pre><code class="language-python">
class MailMessage(models.Model):
    _inherit = 'mail.message'
    
    @api.model
    def _cron_cleanup_old_messages(self):
        """Clean up old mail messages and attachments"""
        # Remove messages older than 6 months
        cutoff_date = fields.Datetime.now() - timedelta(days=180)
        
        old_messages = self.search([
            ('create_date', '&lt;', cutoff_date),
            ('message_type', 'in', ['notification', 'user_notification'])
        ])
        
        # Clean up attachments first
        attachments = self.env['ir.attachment'].search([
            ('res_model', '=', 'mail.message'),
            ('res_id', 'in', old_messages.ids)
        ])
        
        attachment_count = len(attachments)
        attachments.unlink()
        
        # Remove messages
        message_count = len(old_messages)
        old_messages.unlink()
        
        _logger.info('Cleaned up %d messages and %d attachments', 
                    message_count, attachment_count)
        
        return {'messages': message_count, 'attachments': attachment_count}
</code></pre>

### External System Integration

<pre><code class="language-python">
class StockQuant(models.Model):
    _inherit = 'stock.quant'
    
    @api.model
    def _cron_sync_inventory_external(self):
        """Sync inventory levels with external warehouse system"""
        import requests
        
        # Get products that need syncing
        products_to_sync = self.env['product.product'].search([
            ('type', '=', 'product'),
            ('sync_external', '=', True)
        ])
        
        sync_results = {'success': 0, 'failed': 0, 'errors': []}
        
        for product in products_to_sync:
            try:
                # Get current Odoo quantity
                current_qty = sum(product.stock_quant_ids.mapped('quantity'))
                
                # Fetch external quantity
                response = requests.get(
                    f'https://api.warehouse.com/inventory/{product.default_code}',
                    headers={'Authorization': 'Bearer TOKEN'},
                    timeout=30
                )
                
                if response.status_code == 200:
                    external_qty = response.json().get('quantity', 0)
                    
                    # Update if different
                    if abs(current_qty - external_qty) > 0.01:
                        self._update_product_quantity(product, external_qty)
                        sync_results['success'] += 1
                else:
                    raise Exception(f'API returned {response.status_code}')
                    
            except Exception as e:
                error_msg = f'Sync failed for {product.name}: {str(e)}'
                sync_results['errors'].append(error_msg)
                sync_results['failed'] += 1
                _logger.error(error_msg)
        
        _logger.info('Inventory sync completed: %d success, %d failed', 
                    sync_results['success'], sync_results['failed'])
        
        return sync_results
</code></pre>

---

## Performance Optimization

### Efficient Database Queries

<pre><code class="language-python">
@api.model
def _cron_update_customer_stats(self):
    """Update customer statistics efficiently"""
    # Use SQL for better performance on large datasets
    query = """
        UPDATE res_partner 
        SET total_orders = subq.order_count,
            total_amount = subq.total_amount,
            last_order_date = subq.last_order
        FROM (
            SELECT 
                partner_id,
                COUNT(*) as order_count,
                SUM(amount_total) as total_amount,
                MAX(date_order) as last_order
            FROM sale_order 
            WHERE state IN ('sale', 'done')
            GROUP BY partner_id
        ) subq
        WHERE res_partner.id = subq.partner_id
        AND res_partner.is_company = false
    """
    
    self.env.cr.execute(query)
    updated_count = self.env.cr.rowcount
    
    _logger.info('Updated statistics for %d customers', updated_count)
    return updated_count
</code></pre>

### Memory Management

<pre><code class="language-python">
@api.model
def _cron_process_large_dataset(self):
    """Process large datasets with memory management"""
    batch_size = 500
    processed = 0
    
    # Use search_count for total
    total_records = self.search_count([('state', '=', 'pending')])
    
    # Process in batches with read() for memory efficiency
    for offset in range(0, total_records, batch_size):
        record_ids = self.search([('state', '=', 'pending')], 
                               limit=batch_size, offset=offset)
        
        # Use read() instead of browse() for large datasets
        record_data = record_ids.read(['name', 'partner_id', 'amount'])
        
        for data in record_data:
            # Process data without loading full record
            self._process_record_data(data)
            processed += 1
        
        # Clear cache periodically
        self.env.invalidate_all()
        
        # Optional: commit batches for long-running jobs
        if processed % 1000 == 0:
            self.env.cr.commit()
            _logger.info('Processed %d/%d records', processed, total_records)
    
    return processed
</code></pre>

---

## Monitoring and Debugging

### Logging and Error Handling

<pre><code class="language-python">
import logging
from odoo.tools import config

_logger = logging.getLogger(__name__)

@api.model
def _cron_with_monitoring(self):
    """Cron job with comprehensive monitoring"""
    start_time = time.time()
    stats = {'processed': 0, 'errors': 0, 'warnings': 0}
    
    try:
        _logger.info('Starting cron job: %s', self._name)
        
        # Your cron logic here
        records = self.search([('state', '=', 'pending')])
        
        for record in records:
            try:
                record.process()
                stats['processed'] += 1
            except Exception as e:
                stats['errors'] += 1
                _logger.error('Processing failed for record %d: %s', record.id, str(e))
                
                # In development, re-raise for debugging
                if config['dev_mode']:
                    raise
        
        execution_time = time.time() - start_time
        _logger.info('Cron completed in %.2f seconds: %s', execution_time, stats)
        
        # Store execution stats
        self.env['cron.execution.log'].create({
            'cron_name': self._name,
            'execution_time': execution_time,
            'records_processed': stats['processed'],
            'errors_count': stats['errors']
        })
        
    except Exception as e:
        _logger.error('Cron job failed: %s', str(e))
        # Send alert to administrators
        self._send_cron_failure_alert(str(e))
        raise
    
    return stats
</code></pre>

---

## Practice Exercise

Build a comprehensive maintenance system:

{% include step_by_step.html 
   title="Maintenance Cron System"
   steps="Daily Cleanup: Remove old logs and temporary files every night at 2 AM|Hourly Sync: Sync product prices with external API every hour|Weekly Reports: Generate and email weekly sales reports every Monday|Monthly Archive: Archive old records monthly on the 1st|Real-time Monitor: Check system health every 5 minutes" %}

### System Architecture

```mermaid
graph TD
    A[Cron Scheduler] --> B[Daily Cleanup<br/>2:00 AM]
    A --> C[Hourly Sync<br/>Every Hour]
    A --> D[Weekly Reports<br/>Monday 9:00 AM]
    A --> E[Monthly Archive<br/>1st of Month]
    A --> F[Health Monitor<br/>Every 5 min]
    
    B --> G[Log Cleanup]
    B --> H[Temp File Removal]
    C --> I[Price Updates]
    C --> J[Inventory Sync]
    D --> K[Sales Report]
    D --> L[Email Distribution]
    E --> M[Archive Old Data]
    F --> N[System Alerts]
```

<details>
<summary>Click to see solution</summary>

<pre><code class="language-xml">
&lt;!-- Daily Cleanup at 2 AM --&gt;
&lt;record id="cron_daily_cleanup" model="ir.cron"&gt;
    &lt;field name="name"&gt;Daily System Cleanup&lt;/field&gt;
    &lt;field name="model_id" ref="base.model_ir_logging"/&gt;
    &lt;field name="state"&gt;code&lt;/field&gt;
    &lt;field name="code"&gt;model._cron_daily_cleanup()&lt;/field&gt;
    &lt;field name="interval_number"&gt;1&lt;/field&gt;
    &lt;field name="interval_type"&gt;days&lt;/field&gt;
    &lt;field name="nextcall" eval="(DateTime.now().replace(hour=2, minute=0, second=0) + timedelta(days=1)).strftime('%Y-%m-%d %H:%M:%S')"/&gt;
    &lt;field name="numbercall"&gt;-1&lt;/field&gt;
&lt;/record&gt;

&lt;!-- Hourly Price Sync --&gt;
&lt;record id="cron_price_sync" model="ir.cron"&gt;
    &lt;field name="name"&gt;Hourly Price Synchronization&lt;/field&gt;
    &lt;field name="model_id" ref="product.model_product_template"/&gt;
    &lt;field name="state"&gt;code&lt;/field&gt;
    &lt;field name="code"&gt;model._cron_sync_prices()&lt;/field&gt;
    &lt;field name="interval_number"&gt;1&lt;/field&gt;
    &lt;field name="interval_type"&gt;hours&lt;/field&gt;
    &lt;field name="numbercall"&gt;-1&lt;/field&gt;
&lt;/record&gt;

&lt;!-- System Health Monitor --&gt;
&lt;record id="cron_health_monitor" model="ir.cron"&gt;
    &lt;field name="name"&gt;System Health Monitor&lt;/field&gt;
    &lt;field name="model_id" ref="base.model_ir_cron"/&gt;
    &lt;field name="state"&gt;code&lt;/field&gt;
    &lt;field name="code"&gt;model._cron_health_check()&lt;/field&gt;
    &lt;field name="interval_number"&gt;5&lt;/field&gt;
    &lt;field name="interval_type"&gt;minutes&lt;/field&gt;
    &lt;field name="numbercall"&gt;-1&lt;/field&gt;
&lt;/record&gt;
</code></pre>

</details>

---

{% include quiz.html 
   title="Scheduled Actions Quiz"
   questions="What decorator is required for cron methods?|How do you make a cron job run indefinitely?|What's the difference between doall True and False?|How do you schedule a job to run at a specific time daily?"
   answers="@api.model decorator is required for all cron methods|Set numbercall=-1 to run indefinitely without limit|doall=True catches up missed executions, False skips them|Use nextcall field with specific time and interval_type='days'" %}

---

{% include lesson_nav.html 
   prev_url="06-advanced/02-automated-actions.md" 
   prev_title="Automated Actions"
   up_url="06-advanced/main.md" 
   up_title="Advanced Module"
   next_url="06-advanced/04-wizards.md" 
   next_title="Wizards" %}
