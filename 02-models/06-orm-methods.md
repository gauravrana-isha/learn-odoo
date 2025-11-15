---
layout: lesson
title: "ORM Methods"
parent: "02-models/main.md"
parent_title: "Models"
nav_order: 6
description: "Master CRUD operations and recordset manipulation"
show_toc: true
---

## Learning Objectives

- Master CRUD operations
- Use search methods effectively
- Understand recordset operations
- Implement custom ORM methods

---

## CRUD Operations

```mermaid
graph TD
    A[ORM Methods] --> B[Create]
    A --> C[Read] 
    A --> D[Update]
    A --> E[Delete]
    B --> F["create()"]
    C --> G["search()"]
    C --> H["browse()"]
    D --> I["write()"]
    E --> J["unlink()"]
```

---

## Create Operations

### Basic Create

```python
from odoo import models, fields, api

class Product(models.Model):
    _name = 'product.product'
    
    name = fields.Char(required=True)
    price = fields.Float()
    category_id = fields.Many2one('product.category')
    
    def create_sample_products(self):
        # Single record creation
        product = self.create({
            'name': 'Sample Product',
            'price': 100.0,
        })
        
        # Multiple records creation
        products = self.create([
            {'name': 'Product 1', 'price': 50.0},
            {'name': 'Product 2', 'price': 75.0},
            {'name': 'Product 3', 'price': 125.0},
        ])
        
        return products
```

### Create with Related Records

```python
class SaleOrder(models.Model):
    _name = 'sale.order'
    
    partner_id = fields.Many2one('res.partner')
    order_line = fields.One2many('sale.order.line', 'order_id')
    
    def create_order_with_lines(self):
        order = self.create({
            'partner_id': 1,
            'order_line': [
                (0, 0, {  # Create new line
                    'product_id': 1,
                    'quantity': 2,
                    'price_unit': 100.0,
                }),
                (0, 0, {  # Create another new line
                    'product_id': 2,
                    'quantity': 1,
                    'price_unit': 200.0,
                }),
            ]
        })
        return order
```

---

## Read Operations

### Search Methods

```python
class ProductManager(models.Model):
    _name = 'product.manager'
    
    def search_examples(self):
        Product = self.env['product.product']
        
        # Basic search
        products = Product.search([('price', '>', 100)])
        
        # Search with limit and offset
        expensive_products = Product.search([
            ('price', '>', 500)
        ], limit=10, offset=0)
        
        # Search with order
        sorted_products = Product.search([
            ('active', '=', True)
        ], order='name ASC, price DESC')
        
        # Count records
        count = Product.search_count([('price', '>', 100)])
        
        return products, expensive_products, sorted_products, count
```

### Advanced Search Operators

```python
class AdvancedSearch(models.Model):
    _name = 'search.examples'
    
    def complex_searches(self):
        Product = self.env['product.product']
        
        # Comparison operators
        products = Product.search([
            ('price', '>=', 50),
            ('price', '<=', 200),
            ('name', 'ilike', '%laptop%'),  # Case-insensitive like
            ('active', '=', True),
        ])
        
        # Logical operators
        products_or = Product.search([
            '|',  # OR operator
            ('price', '<', 50),
            ('price', '>', 500),
        ])
        
        # Complex logical combinations
        products_complex = Product.search([
            '&',  # AND (default)
            '|',  # OR
            ('name', 'ilike', 'laptop'),
            ('name', 'ilike', 'computer'),
            ('price', '>', 100),
        ])
        
        # In/not in operators
        category_ids = [1, 2, 3]
        products_in_categories = Product.search([
            ('category_id', 'in', category_ids)
        ])
        
        return products, products_or, products_complex, products_in_categories
```

### Browse and Exists

```python
class BrowseExamples(models.Model):
    _name = 'browse.examples'
    
    def browse_examples(self):
        Product = self.env['product.product']
        
        # Browse by ID
        product = Product.browse(1)
        
        # Browse multiple IDs
        products = Product.browse([1, 2, 3])
        
        # Check if records exist
        if product.exists():
            print(f"Product {product.name} exists")
        
        # Filter existing records
        existing_products = products.exists()
        
        return product, products, existing_products
```

---

## Update Operations

### Write Method

```python
class UpdateExamples(models.Model):
    _name = 'update.examples'
    
    def update_examples(self):
        Product = self.env['product.product']
        
        # Update single record
        product = Product.browse(1)
        product.write({'price': 150.0})
        
        # Update multiple records
        products = Product.search([('price', '<', 100)])
        products.write({'active': False})
        
        # Update with computed values
        products.write({
            'price': 200.0,
            'name': 'Updated Product',
        })
        
        return products
```

### Update Related Records

```python
class RelatedUpdates(models.Model):
    _name = 'related.updates'
    
    def update_with_relations(self):
        Order = self.env['sale.order']
        
        order = Order.browse(1)
        
        # Update order lines
        order.write({
            'order_line': [
                (1, line_id, {'quantity': 5}),  # Update existing line
                (2, line_id),  # Delete line
                (0, 0, {  # Create new line
                    'product_id': 3,
                    'quantity': 2,
                }),
            ]
        })
        
        return order
```

---

## Delete Operations

### Unlink Method

```python
class DeleteExamples(models.Model):
    _name = 'delete.examples'
    
    def delete_examples(self):
        Product = self.env['product.product']
        
        # Delete single record
        product = Product.browse(1)
        if product.exists():
            product.unlink()
        
        # Delete multiple records
        inactive_products = Product.search([('active', '=', False)])
        inactive_products.unlink()
        
        # Safe deletion with checks
        products_to_delete = Product.search([('price', '=', 0)])
        for product in products_to_delete:
            if not product.sale_order_line_ids:  # Check if not used
                product.unlink()
```

---

## Advanced ORM Methods

### Custom Search Methods

```python
class ProductAdvanced(models.Model):
    _name = 'product.product'
    
    @api.model
    def search_available_products(self, category=None, min_price=0):
        """Custom search method for available products"""
        domain = [
            ('active', '=', True),
            ('price', '>=', min_price),
        ]
        
        if category:
            domain.append(('category_id', '=', category))
        
        return self.search(domain)
    
    @api.model
    def get_bestsellers(self, limit=10):
        """Get best-selling products"""
        return self.search([
            ('sale_ok', '=', True),
        ], order='sales_count DESC', limit=limit)
```

### Batch Operations

```python
class BatchOperations(models.Model):
    _name = 'batch.operations'
    
    def batch_update_prices(self, category_id, increase_percent):
        """Update prices for all products in a category"""
        Product = self.env['product.product']
        
        products = Product.search([('category_id', '=', category_id)])
        
        # Batch update using SQL for performance
        if products:
            self.env.cr.execute("""
                UPDATE product_product 
                SET price = price * %s 
                WHERE id IN %s
            """, (1 + increase_percent / 100, tuple(products.ids)))
            
            # Invalidate cache
            products.invalidate_cache(['price'])
        
        return len(products)
```

### Recordset Operations

```python
class RecordsetOperations(models.Model):
    _name = 'recordset.operations'
    
    def recordset_examples(self):
        Product = self.env['product.product']
        
        products = Product.search([])
        
        # Filtering
        expensive_products = products.filtered(lambda p: p.price > 100)
        active_products = products.filtered('active')
        
        # Mapping
        product_names = products.mapped('name')
        category_names = products.mapped('category_id.name')
        
        # Sorting
        sorted_by_price = products.sorted('price')
        sorted_by_name = products.sorted(lambda p: p.name.lower())
        
        # Grouping
        grouped_by_category = {}
        for product in products:
            category = product.category_id.name or 'No Category'
            if category not in grouped_by_category:
                grouped_by_category[category] = Product
            grouped_by_category[category] |= product
        
        return {
            'expensive': expensive_products,
            'names': product_names,
            'sorted': sorted_by_price,
            'grouped': grouped_by_category,
        }
```

---

## Performance Optimization

### Efficient Queries

```python
class PerformanceOptimized(models.Model):
    _name = 'performance.optimized'
    
    def efficient_operations(self):
        # Bad: N+1 queries
        products = self.env['product.product'].search([])
        for product in products:
            category_name = product.category_id.name  # Triggers query for each product
        
        # Good: Prefetch related data
        products = self.env['product.product'].search([])
        products.mapped('category_id.name')  # Single query for all categories
        
        # Use read() for specific fields
        product_data = products.read(['name', 'price', 'category_id'])
        
        # Use search_read() for combined search and read
        product_info = self.env['product.product'].search_read(
            [('active', '=', True)],
            ['name', 'price', 'category_id'],
            limit=100
        )
        
        return product_info
```

### Bulk Operations

```python
class BulkOperations(models.Model):
    _name = 'bulk.operations'
    
    def bulk_create_products(self, product_data_list):
        """Create multiple products efficiently"""
        return self.env['product.product'].create(product_data_list)
    
    def bulk_update_products(self, product_ids, values):
        """Update multiple products efficiently"""
        products = self.env['product.product'].browse(product_ids)
        return products.write(values)
```

---

{% include quiz.html 
   title="ORM Methods Quiz"
   questions="Which method is used to create new records in Odoo?|What's the difference between search() and browse()?|Which method updates existing records?|How do you delete records safely in Odoo?"
   answers="create() method is used to create new records by passing a dictionary of field values|search() finds records based on domain criteria and returns recordset, browse() gets records by ID list|write() method updates existing records by passing a dictionary of field values to change|Use unlink() method to delete records, or set active=False for soft delete to preserve data integrity" %}

---

## 🏋️ Practice Exercises

### Exercise 1: Product Manager
Create a product manager with CRUD operations:

{% include step_by_step.html 
   title="Build Product Manager with ORM Methods"
   steps="Create manager model|Implement batch create|Add search method|Add update method|Add delete method|Test all operations"
   details="Define ProductManager model with helper methods|Create create_product_batch() method using create() for multiple products|Add find_products_by_criteria() with flexible search domains|Implement update_product_prices() using write() method|Add archive_old_products() using write() to set active=False|Test each method with sample data to verify functionality" %}

   ```python
    def update_product_prices(self, category_id, adjustment_percent):
         """Update all product prices in a category"""
         # Your implementation here
         pass

    def cleanup_inactive_products(self):
         """Remove products that are inactive and have no sales"""
         # Your implementation here
         pass
   ```

### Exercise 2: Order Processing
Implement order processing methods:

{% include step_by_step.html 
   title="Build Order Processor with Advanced ORM"
   steps="Create processor model|Implement order creation|Add search functionality|Add bulk operations|Test order processing"
   details="Define OrderProcessor model for order management|Create create_order_from_cart() method with order lines|Add find_pending_orders() with date filtering|Implement bulk_confirm_orders() for multiple orders|Verify all order processing methods work correctly" %}
    
```python
    
    def create_order_from_cart(self, partner_id, cart_items):
        """Create order from shopping cart items"""
        # cart_items = [{'product_id': 1, 'quantity': 2}, ...]
        # Your implementation here
        pass
    
    def find_pending_orders(self, days_old=None):
        """Find orders that are pending for specified days"""
        # Your implementation here
        pass
    
    def bulk_confirm_orders(self, order_ids):
        """Confirm multiple orders at once"""
        # Your implementation here
        pass
    
```

---

## Solutions

<details>
<summary>Exercise 1 Solution</summary>

<pre>
from odoo import models, fields, api
from datetime import datetime, timedelta

class ProductManager(models.Model):
    _name = 'product.manager'
    
    def create_product_batch(self, products_data):
        """Create multiple products from data list"""
        return self.env['product.product'].create(products_data)
    
    def find_products_by_criteria(self, name_pattern=None, min_price=None, category_id=None):
        """Search products with flexible criteria"""
        domain = [('active', '=', True)]
        
        if name_pattern:
            domain.append(('name', 'ilike', name_pattern))
        if min_price is not None:
            domain.append(('price', '>=', min_price))
        if category_id:
            domain.append(('category_id', '=', category_id))
        
        return self.env['product.product'].search(domain)
    
    def update_product_prices(self, category_id, adjustment_percent):
        """Update all product prices in a category"""
        products = self.env['product.product'].search([
            ('category_id', '=', category_id)
        ])
        
        for product in products:
            new_price = product.price * (1 + adjustment_percent / 100)
            product.write({'price': new_price})
        
        return len(products)
    
    def cleanup_inactive_products(self):
        """Remove products that are inactive and have no sales"""
        inactive_products = self.env['product.product'].search([
            ('active', '=', False)
        ])
        
        products_to_delete = inactive_products.filtered(
            lambda p: not p.sale_order_line_ids
        )
        
        count = len(products_to_delete)
        products_to_delete.unlink()
        return count
</pre>
</details>

<details>
<summary>Exercise 2 Solution</summary>

<pre>
from odoo import models, fields, api
from datetime import datetime, timedelta

class OrderProcessor(models.Model):
    _name = 'order.processor'
    
    def create_order_from_cart(self, partner_id, cart_items):
        """Create order from shopping cart items"""
        order_lines = []
        for item in cart_items:
            order_lines.append((0, 0, {
                'product_id': item['product_id'],
                'quantity': item['quantity'],
            }))
        
        order = self.env['sale.order'].create({
            'partner_id': partner_id,
            'order_line': order_lines,
        })
        
        return order
    
    def find_pending_orders(self, days_old=None):
        """Find orders that are pending for specified days"""
        domain = [('state', '=', 'draft')]
        
        if days_old:
            cutoff_date = datetime.now() - timedelta(days=days_old)
            domain.append(('create_date', '<=', cutoff_date))
        
        return self.env['sale.order'].search(domain)
    
    def bulk_confirm_orders(self, order_ids):
        """Confirm multiple orders at once"""
        orders = self.env['sale.order'].browse(order_ids)
        confirmed_orders = self.env['sale.order']
        
        for order in orders:
            if order.state == 'draft':
                order.action_confirm()
                confirmed_orders |= order
        
        return confirmed_orders
</pre>
</details>

---

## Key Takeaways

- **CRUD operations** are the foundation of data manipulation
- **Search methods** provide flexible data retrieval
- **Recordset operations** enable efficient data processing
- **Performance matters** - use appropriate methods for bulk operations
- **Always validate** data before operations
- **Handle exceptions** gracefully in business logic

---

{% include lesson_nav.html 
   prev_url="02-models/05-constraints.md" 
   prev_title="Constraints"
   up_url="02-models/main.md" 
   up_title="Models Module"
   next_url="03-views/main.md" 
   next_title="Next Module: Views" %}
