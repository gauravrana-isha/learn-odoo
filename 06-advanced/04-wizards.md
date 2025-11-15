---
layout: lesson
title: "Wizards (TransientModel)"
parent: "06-advanced/main.md"
parent_title: "Advanced"
nav_order: 4
description: "Create interactive wizards for complex user workflows and data processing"
show_toc: true
---

## Learning Objectives

- Create wizard models using TransientModel
- Design intuitive wizard interfaces
- Handle multi-step wizard workflows
- Process and validate wizard data
- Return appropriate actions and responses
- Implement advanced wizard patterns

---

## What are Wizards?

Wizards are temporary, interactive forms that guide users through complex processes step-by-step. They use TransientModel, which stores data temporarily and automatically cleans up after use.

```mermaid
graph LR
    A[User Action] --> B[Open Wizard]
    B --> C[Fill Form]
    C --> D[Validate Data]
    D --> E[Process Action]
    E --> F[Return Result]
    F --> G[Close Wizard]
```

### Wizard vs Regular Model

| Aspect | Regular Model | TransientModel (Wizard) |
|--------|---------------|-------------------------|
| **Storage** | Permanent database tables | Temporary storage |
| **Lifecycle** | Persistent until deleted | Auto-cleanup after use |
| **Purpose** | Data management | User interaction |
| **Performance** | Full ORM features | Lightweight, fast |

---

## Creating Wizard Models

### Basic Wizard Structure

<pre><code class="language-python">
from odoo import models, fields, api
from odoo.exceptions import UserError, ValidationError

class BookBorrowWizard(models.TransientModel):
    _name = 'library.book.borrow.wizard'
    _description = 'Book Borrowing Wizard'
    
    # Wizard fields
    book_id = fields.Many2one('library.book', 'Book', required=True)
    borrower_id = fields.Many2one('res.partner', 'Borrower', required=True)
    borrow_date = fields.Date('Borrow Date', default=fields.Date.today, required=True)
    return_date = fields.Date('Expected Return Date', required=True)
    notes = fields.Text('Notes')
    
    # Computed fields
    days_duration = fields.Integer('Duration (Days)', compute='_compute_duration')
    
    @api.depends('borrow_date', 'return_date')
    def _compute_duration(self):
        for wizard in self:
            if wizard.borrow_date and wizard.return_date:
                delta = wizard.return_date - wizard.borrow_date
                wizard.days_duration = delta.days
            else:
                wizard.days_duration = 0
    
    @api.constrains('return_date', 'borrow_date')
    def _check_dates(self):
        for wizard in self:
            if wizard.return_date <= wizard.borrow_date:
                raise ValidationError('Return date must be after borrow date')
    
    def action_confirm(self):
        """Process the borrowing action"""
        self.ensure_one()
        
        # Validate book availability
        if self.book_id.state != 'available':
            raise UserError('Book is not available for borrowing')
        
        # Update book record
        self.book_id.write({
            'state': 'borrowed',
            'borrower_id': self.borrower_id.id,
            'borrow_date': self.borrow_date,
            'return_date': self.return_date,
        })
        
        # Create borrowing record
        self.env['library.borrowing'].create({
            'book_id': self.book_id.id,
            'borrower_id': self.borrower_id.id,
            'borrow_date': self.borrow_date,
            'return_date': self.return_date,
            'notes': self.notes,
        })
        
        # Return success notification
        return {
            'type': 'ir.actions.client',
            'tag': 'display_notification',
            'params': {
                'message': f'Book "{self.book_id.name}" borrowed successfully',
                'type': 'success',
                'sticky': False,
            }
        }
</code></pre>

---

## Wizard Views and Interface

### Form View Design

<pre><code class="language-xml">
&lt;record id="view_book_borrow_wizard_form" model="ir.ui.view"&gt;
    &lt;field name="name"&gt;library.book.borrow.wizard.form&lt;/field&gt;
    &lt;field name="model"&gt;library.book.borrow.wizard&lt;/field&gt;
    &lt;field name="arch" type="xml"&gt;
        &lt;form string="Borrow Book"&gt;
            &lt;sheet&gt;
                &lt;div class="oe_title"&gt;
                    &lt;h1&gt;Book Borrowing&lt;/h1&gt;
                    &lt;p&gt;Fill in the details to borrow this book&lt;/p&gt;
                &lt;/div&gt;
                
                &lt;group&gt;
                    &lt;group name="book_info"&gt;
                        &lt;field name="book_id" options="{'no_create': True}"/&gt;
                        &lt;field name="borrower_id" options="{'no_create_edit': True}"/&gt;
                    &lt;/group&gt;
                    &lt;group name="dates"&gt;
                        &lt;field name="borrow_date"/&gt;
                        &lt;field name="return_date"/&gt;
                        &lt;field name="days_duration" readonly="1"/&gt;
                    &lt;/group&gt;
                &lt;/group&gt;
                
                &lt;group&gt;
                    &lt;field name="notes" placeholder="Any special instructions or notes..."/&gt;
                &lt;/group&gt;
            &lt;/sheet&gt;
            
            &lt;footer&gt;
                &lt;button string="Confirm Borrowing" 
                        name="action_confirm" 
                        type="object" 
                        class="btn-primary"/&gt;
                &lt;button string="Cancel" 
                        class="btn-secondary" 
                        special="cancel"/&gt;
            &lt;/footer&gt;
        &lt;/form&gt;
    &lt;/field&gt;
&lt;/record&gt;
</code></pre>

### Wizard Action Configuration

<pre><code class="language-xml">
&lt;record id="action_book_borrow_wizard" model="ir.actions.act_window"&gt;
    &lt;field name="name"&gt;Borrow Book&lt;/field&gt;
    &lt;field name="res_model"&gt;library.book.borrow.wizard&lt;/field&gt;
    &lt;field name="view_mode"&gt;form&lt;/field&gt;
    &lt;field name="target"&gt;new&lt;/field&gt;
    &lt;field name="binding_model_id" ref="model_library_book"/&gt;
    &lt;field name="binding_view_types"&gt;form,list&lt;/field&gt;
&lt;/record&gt;
</code></pre>

---

## Advanced Wizard Patterns

### Multi-Step Wizard

<pre><code class="language-python">
class MultiStepWizard(models.TransientModel):
    _name = 'library.import.wizard'
    _description = 'Book Import Wizard'
    
    # Step management
    step = fields.Selection([
        ('upload', 'Upload File'),
        ('validate', 'Validate Data'),
        ('import', 'Import Books'),
        ('complete', 'Complete')
    ], default='upload', required=True)
    
    # Step 1: File upload
    import_file = fields.Binary('Import File', required=True)
    filename = fields.Char('Filename')
    
    # Step 2: Validation results
    validation_results = fields.Text('Validation Results', readonly=True)
    has_errors = fields.Boolean('Has Errors', readonly=True)
    
    # Step 3: Import options
    update_existing = fields.Boolean('Update Existing Books', default=False)
    create_categories = fields.Boolean('Create Missing Categories', default=True)
    
    # Step 4: Results
    imported_count = fields.Integer('Imported Books', readonly=True)
    error_count = fields.Integer('Errors', readonly=True)
    
    def action_next_step(self):
        """Move to next step"""
        self.ensure_one()
        
        if self.step == 'upload':
            return self._validate_file()
        elif self.step == 'validate':
            return self._import_books()
        elif self.step == 'import':
            return self._show_results()
        
        return {'type': 'ir.actions.act_window_close'}
    
    def _validate_file(self):
        """Validate uploaded file"""
        if not self.import_file:
            raise UserError('Please upload a file first')
        
        # Process and validate file
        validation_results, has_errors = self._process_import_file()
        
        self.write({
            'step': 'validate',
            'validation_results': validation_results,
            'has_errors': has_errors
        })
        
        return self._reload_wizard()
    
    def _reload_wizard(self):
        """Reload wizard to show next step"""
        return {
            'type': 'ir.actions.act_window',
            'res_model': self._name,
            'res_id': self.id,
            'view_mode': 'form',
            'target': 'new',
        }
</code></pre>

### Mass Action Wizard

<pre><code class="language-python">
class MassUpdateWizard(models.TransientModel):
    _name = 'library.book.mass.update.wizard'
    _description = 'Mass Update Books Wizard'
    
    # Update options
    update_category = fields.Boolean('Update Category')
    category_id = fields.Many2one('library.category', 'New Category')
    
    update_state = fields.Boolean('Update State')
    state = fields.Selection([
        ('available', 'Available'),
        ('borrowed', 'Borrowed'),
        ('maintenance', 'Under Maintenance'),
    ], 'New State')
    
    update_location = fields.Boolean('Update Location')
    location = fields.Char('New Location')
    
    # Preview
    book_count = fields.Integer('Books to Update', compute='_compute_book_count')
    
    @api.depends('update_category', 'update_state', 'update_location')
    def _compute_book_count(self):
        for wizard in self:
            active_ids = wizard.env.context.get('active_ids', [])
            wizard.book_count = len(active_ids)
    
    def action_preview(self):
        """Show preview of changes"""
        active_ids = self.env.context.get('active_ids', [])
        books = self.env['library.book'].browse(active_ids)
        
        changes = []
        if self.update_category and self.category_id:
            changes.append(f'Category → {self.category_id.name}')
        if self.update_state and self.state:
            changes.append(f'State → {dict(self._fields["state"].selection)[self.state]}')
        if self.update_location and self.location:
            changes.append(f'Location → {self.location}')
        
        message = f"""
        Books to update: {len(books)}
        Changes to apply:
        {chr(10).join('• ' + change for change in changes)}
        """
        
        return {
            'type': 'ir.actions.client',
            'tag': 'display_notification',
            'params': {
                'message': message,
                'type': 'info',
                'sticky': True,
            }
        }
    
    def action_apply(self):
        """Apply mass updates"""
        active_ids = self.env.context.get('active_ids', [])
        books = self.env['library.book'].browse(active_ids)
        
        if not books:
            raise UserError('No books selected for update')
        
        # Build update values
        vals = {}
        if self.update_category and self.category_id:
            vals['category_id'] = self.category_id.id
        if self.update_state and self.state:
            vals['state'] = self.state
        if self.update_location and self.location:
            vals['location'] = self.location
        
        if not vals:
            raise UserError('Please select at least one field to update')
        
        # Apply updates
        books.write(vals)
        
        # Log the action
        self.env['library.log'].create({
            'action': 'mass_update',
            'description': f'Mass updated {len(books)} books',
            'user_id': self.env.user.id,
        })
        
        return {
            'type': 'ir.actions.client',
            'tag': 'display_notification',
            'params': {
                'message': f'Successfully updated {len(books)} books',
                'type': 'success',
            }
        }
</code></pre>

---

## Opening Wizards

### From Buttons

<pre><code class="language-xml">
&lt;!-- In form view --&gt;
&lt;button name="%(action_book_borrow_wizard)d" 
        string="Borrow" 
        type="action" 
        class="btn-primary"/&gt;

&lt;!-- With context --&gt;
&lt;button name="action_open_return_wizard" 
        string="Return Book" 
        type="object" 
        class="btn-secondary"/&gt;
</code></pre>

### From Python Methods

<pre><code class="language-python">
def action_open_borrow_wizard(self):
    """Open borrowing wizard with pre-filled data"""
    return {
        'name': 'Borrow Book',
        'type': 'ir.actions.act_window',
        'res_model': 'library.book.borrow.wizard',
        'view_mode': 'form',
        'target': 'new',
        'context': {
            'default_book_id': self.id,
            'default_borrow_date': fields.Date.today(),
            'default_return_date': fields.Date.today() + timedelta(days=14),
        }
    }

def action_mass_update_wizard(self):
    """Open mass update wizard for selected records"""
    if not self.env.context.get('active_ids'):
        raise UserError('Please select books to update')
    
    return {
        'name': 'Mass Update Books',
        'type': 'ir.actions.act_window',
        'res_model': 'library.book.mass.update.wizard',
        'view_mode': 'form',
        'target': 'new',
        'context': self.env.context,
    }
</code></pre>

---

## Return Actions and Responses

### Common Return Patterns

{% include step_by_step.html 
   title="Wizard Return Actions"
   steps="Close Wizard: Return act_window_close to simply close the wizard|Show Notification: Use display_notification for user feedback|Redirect to Record: Open specific record after processing|Reload View: Refresh current view to show changes|Open Report: Generate and display reports" %}

<pre><code class="language-python">
# Close wizard
return {'type': 'ir.actions.act_window_close'}

# Show notification
return {
    'type': 'ir.actions.client',
    'tag': 'display_notification',
    'params': {
        'message': 'Operation completed successfully',
        'type': 'success',  # success, warning, danger, info
        'sticky': False,
    }
}

# Redirect to record
return {
    'type': 'ir.actions.act_window',
    'res_model': 'library.borrowing',
    'res_id': borrowing.id,
    'view_mode': 'form',
    'target': 'current',
}

# Open report
return {
    'type': 'ir.actions.report',
    'report_name': 'library.borrowing_receipt',
    'report_type': 'qweb-pdf',
    'data': {'ids': [borrowing.id]},
}

# Reload current view
return {
    'type': 'ir.actions.client',
    'tag': 'reload',
}
</code></pre>

---

## Practice Exercise

Build a comprehensive book management wizard system:

{% include step_by_step.html 
   title="Book Management Wizards"
   steps="Borrowing Wizard: Create wizard for book borrowing with validation|Return Wizard: Handle book returns with condition assessment|Mass Operations: Implement mass update wizard for multiple books|Import Wizard: Multi-step wizard for importing book data|Report Wizard: Generate custom reports with filters" %}

### Wizard Workflow

```mermaid
graph TD
    A[Book List] --> B{User Action}
    B -->|Single Book| C[Borrow Wizard]
    B -->|Single Book| D[Return Wizard]
    B -->|Multiple Books| E[Mass Update Wizard]
    B -->|Import Data| F[Import Wizard]
    B -->|Generate Report| G[Report Wizard]
    
    C --> H[Validate & Process]
    D --> I[Assess Condition]
    E --> J[Preview Changes]
    F --> K[Multi-Step Process]
    G --> L[Filter & Generate]
    
    H --> M[Success Notification]
    I --> M
    J --> N[Apply Updates]
    K --> O[Import Results]
    L --> P[Display Report]
```

<details>
<summary>Click to see solution</summary>

<pre><code class="language-python">
class BookReturnWizard(models.TransientModel):
    _name = 'library.book.return.wizard'
    _description = 'Book Return Wizard'
    
    book_id = fields.Many2one('library.book', 'Book', required=True)
    return_date = fields.Date('Return Date', default=fields.Date.today, required=True)
    condition = fields.Selection([
        ('excellent', 'Excellent'),
        ('good', 'Good'),
        ('fair', 'Fair'),
        ('poor', 'Poor'),
        ('damaged', 'Damaged')
    ], 'Book Condition', required=True, default='good')
    
    damage_notes = fields.Text('Damage Notes')
    late_fee = fields.Float('Late Fee', compute='_compute_late_fee')
    
    @api.depends('return_date', 'book_id')
    def _compute_late_fee(self):
        for wizard in self:
            if wizard.book_id and wizard.book_id.return_date and wizard.return_date:
                if wizard.return_date > wizard.book_id.return_date:
                    days_late = (wizard.return_date - wizard.book_id.return_date).days
                    wizard.late_fee = days_late * 2.0  # $2 per day
                else:
                    wizard.late_fee = 0.0
            else:
                wizard.late_fee = 0.0
    
    def action_return_book(self):
        """Process book return"""
        self.ensure_one()
        
        # Update book status
        self.book_id.write({
            'state': 'available',
            'borrower_id': False,
            'borrow_date': False,
            'return_date': False,
            'condition': self.condition,
        })
        
        # Create return record
        return_record = self.env['library.return'].create({
            'book_id': self.book_id.id,
            'return_date': self.return_date,
            'condition': self.condition,
            'damage_notes': self.damage_notes,
            'late_fee': self.late_fee,
        })
        
        # Generate receipt if there's a late fee
        if self.late_fee > 0:
            return {
                'type': 'ir.actions.report',
                'report_name': 'library.late_fee_receipt',
                'report_type': 'qweb-pdf',
                'data': {'ids': [return_record.id]},
            }
        
        return {
            'type': 'ir.actions.client',
            'tag': 'display_notification',
            'params': {
                'message': f'Book "{self.book_id.name}" returned successfully',
                'type': 'success',
            }
        }
</code></pre>

</details>

---

{% include quiz.html 
   title="Wizards Quiz"
   questions="What model type is used for wizards?|How do you open a wizard as a popup?|What context key contains selected record IDs?|How do you close a wizard and show a notification?"
   answers="TransientModel is used for wizard models as it provides temporary storage|Set target='new' in the action definition to open as popup|active_ids context key contains the list of selected record IDs|Return a client action with tag='display_notification' and appropriate params" %}

---

{% include lesson_nav.html 
   prev_url="06-advanced/03-scheduled-actions.md" 
   prev_title="Scheduled Actions"
   up_url="06-advanced/main.md" 
   up_title="Advanced Module"
   next_url="07-frontend/main.md" 
   next_title="Frontend Development" %}
