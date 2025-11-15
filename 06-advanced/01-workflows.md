---
layout: lesson
title: "Workflows"
parent: "06-advanced/main.md"
parent_title: "Advanced"
nav_order: 1
description: "Design and implement business workflows"
show_toc: true
---

## Learning Objectives

- Design state-based workflows
- Implement workflow transitions
- Create approval processes
- Handle workflow conditions
- Build complex business processes

---

## What are Workflows?

Workflows in Odoo manage the lifecycle of records through different states, enabling controlled business processes with rules, conditions, and automated actions.

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Submitted: Submit for Review
    Submitted --> Approved: Approve
    Submitted --> Rejected: Reject
    Approved --> Published: Publish
    Rejected --> Draft: Revise
    Published --> Archived: Archive
    Archived --> [*]
```

### Workflow Components

```mermaid
graph TB
    A[State Field] --> B[Transition Methods]
    B --> C[Validation Logic]
    C --> D[Notifications]
    D --> E[Activities]
    E --> F[Logging]
```

---

## State Management

### Basic State Field

```python
from odoo import models, fields

class PurchaseOrder(models.Model):
    _name = 'purchase.order'
    
    state = fields.Selection([
        ('draft', 'Draft'),
        ('sent', 'RFQ Sent'),
        ('purchase', 'Purchase Order'),
        ('done', 'Locked'),
        ('cancel', 'Cancelled')
    ], string='Status', default='draft', tracking=True)
```

### State Transitions

```python
def action_confirm(self):
    """Confirm the purchase order"""
    if self.state != 'draft':
        raise UserError("Only draft orders can be confirmed")
    
    self.write({'state': 'sent'})
    self._send_rfq_email()
    
def action_approve(self):
    """Approve the purchase order"""
    if self.state != 'sent':
        raise UserError("Only sent RFQs can be approved")
    
    if not self.user_has_groups('purchase.group_purchase_manager'):
        raise AccessError("Only purchase managers can approve")
    
    self.write({
        'state': 'purchase',
        'date_approve': fields.Datetime.now(),
        'approved_by': self.env.user.id
    })
```

---

## Workflow Implementation

### Complete Workflow Example

```python
from odoo import models, fields, api
from odoo.exceptions import UserError, ValidationError

class DocumentWorkflow(models.Model):
    _name = 'document.workflow'
    _description = 'Document with Workflow'
    _inherit = ['mail.thread', 'mail.activity.mixin']
    
    name = fields.Char('Document Name', required=True)
    content = fields.Text('Content')
    
    state = fields.Selection([
        ('draft', 'Draft'),
        ('review', 'Under Review'),
        ('approved', 'Approved'),
        ('published', 'Published'),
        ('archived', 'Archived')
    ], default='draft', tracking=True)
    
    # Workflow fields
    submitted_by = fields.Many2one('res.users', 'Submitted By')
    submitted_date = fields.Datetime('Submitted Date')
    reviewed_by = fields.Many2one('res.users', 'Reviewed By')
    review_date = fields.Datetime('Review Date')
    review_notes = fields.Text('Review Notes')
    
    @api.model
    def create(self, vals):
        """Override create to set initial workflow state"""
        vals['state'] = 'draft'
        return super().create(vals)
    
    def action_submit_for_review(self):
        """Submit document for review"""
        self._check_transition('draft', 'review')
        
        if not self.content:
            raise ValidationError("Cannot submit empty document")
        
        self.write({
            'state': 'review',
            'submitted_by': self.env.user.id,
            'submitted_date': fields.Datetime.now()
        })
        
        self._notify_reviewers()
        
    def action_approve(self):
        """Approve the document"""
        self._check_transition('review', 'approved')
        self._check_reviewer_permissions()
        
        self.write({
            'state': 'approved',
            'reviewed_by': self.env.user.id,
            'review_date': fields.Datetime.now()
        })
        
        self._notify_author_approval()
        
    def action_reject(self):
        """Reject the document"""
        self._check_transition('review', 'draft')
        self._check_reviewer_permissions()
        
        if not self.review_notes:
            raise ValidationError("Review notes required for rejection")
        
        self.write({
            'state': 'draft',
            'reviewed_by': self.env.user.id,
            'review_date': fields.Datetime.now()
        })
        
        self._notify_author_rejection()
        
    def _check_transition(self, from_state, to_state):
        """Check if state transition is allowed"""
        if self.state != from_state:
            raise UserError("Cannot transition from %s to %s" % (self.state, to_state))
    
    def _check_reviewer_permissions(self):
        """Check if user can review documents"""
        if not self.user_has_groups('base.group_system'):
            raise AccessError("Only reviewers can approve/reject documents")
    
    def _notify_reviewers(self):
        """Notify reviewers of new submission"""
        reviewers = self.env.ref('base.group_system').users
        self.message_post(
            body="Document submitted for review",
            partner_ids=reviewers.partner_id.ids
        )
```

---

## Advanced Workflow Patterns

### Conditional Workflows

```python
def action_process(self):
    """Process based on conditions"""
    if self.amount > 10000:
        self.state = 'manager_approval'
        self._request_manager_approval()
    elif self.amount > 1000:
        self.state = 'supervisor_approval'
        self._request_supervisor_approval()
    else:
        self.state = 'auto_approved'
        self._auto_approve()

def _get_required_approvers(self):
    """Get required approvers based on conditions"""
    approvers = self.env['res.users']
    
    if self.amount > 50000:
        approvers |= self.env.ref('company.group_ceo').users
    if self.amount > 10000:
        approvers |= self.env.ref('company.group_managers').users
    if self.department_id:
        approvers |= self.department_id.manager_id.user_id
        
    return approvers
```

### Parallel Approval Workflow

```python
class MultiApprovalWorkflow(models.Model):
    _name = 'multi.approval'
    
    approval_line_ids = fields.One2many(
        'approval.line', 'approval_id', 'Approvals'
    )
    
    def action_request_approvals(self):
        """Request multiple approvals"""
        approvers = self._get_required_approvers()
        
        for approver in approvers:
            self.env['approval.line'].create({
                'approval_id': self.id,
                'approver_id': approver.id,
                'state': 'pending'
            })
        
        self.state = 'pending_approval'
    
    def check_all_approved(self):
        """Check if all approvals are complete"""
        pending = self.approval_line_ids.filtered(
            lambda l: l.state == 'pending'
        )
        
        if not pending:
            rejected = self.approval_line_ids.filtered(
                lambda l: l.state == 'rejected'
            )
            
            if rejected:
                self.state = 'rejected'
            else:
                self.state = 'approved'
                self._process_approval()

class ApprovalLine(models.Model):
    _name = 'approval.line'
    
    approval_id = fields.Many2one('multi.approval')
    approver_id = fields.Many2one('res.users', required=True)
    state = fields.Selection([
        ('pending', 'Pending'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected')
    ], default='pending')
    
    def action_approve(self):
        """Approve this line"""
        if self.approver_id != self.env.user:
            raise AccessError("You can only approve your own items")
        
        self.state = 'approved'
        self.approval_id.check_all_approved()
```

---

## Workflow Integration

### Email Notifications

```python
def _send_workflow_notification(self, template_ref, partners=None):
    """Send workflow notification email"""
    template = self.env.ref(template_ref)
    
    if not partners:
        partners = self._get_notification_partners()
    
    for partner in partners:
        template.with_context(
            partner_id=partner.id
        ).send_mail(self.id, force_send=True)

def _get_notification_partners(self):
    """Get partners to notify based on workflow state"""
    if self.state == 'review':
        return self.env.ref('base.group_system').users.partner_id
    elif self.state == 'approved':
        return self.create_uid.partner_id
    return self.env['res.partner']
```

### Activity Integration

```python
def _create_workflow_activity(self, activity_type, user_id=None):
    """Create activity for workflow step"""
    if not user_id:
        user_id = self._get_next_approver().id
    
    self.activity_schedule(
        activity_type_xmlid=activity_type,
        user_id=user_id,
        summary="Review required: %s" % self.name,
        note="Document is waiting for your review in %s state" % self.state
    )

def action_submit_for_review(self):
    """Submit with activity creation"""
    super().action_submit_for_review()
    
    self._create_workflow_activity(
        'mail.mail_activity_data_todo'
    )
```

---

## Performance Optimization

### Batch Workflow Operations

```python
@api.model
def process_pending_workflows(self):
    """Process multiple workflows efficiently"""
    pending_docs = self.search([('state', '=', 'pending_auto_process')])
    
    # Group by processing type
    auto_approve = pending_docs.filtered(lambda d: d.amount < 1000)
    manual_review = pending_docs - auto_approve
    
    # Batch process auto-approvals
    if auto_approve:
        auto_approve.write({'state': 'approved'})
        auto_approve._send_batch_notifications()
    
    # Create activities for manual reviews
    if manual_review:
        manual_review._create_batch_activities()

def _send_batch_notifications(self):
    """Send notifications in batch"""
    template = self.env.ref('module.approval_template')
    
    # Group by recipient
    notifications = {}
    for doc in self:
        recipient = doc.create_uid.partner_id
        if recipient not in notifications:
            notifications[recipient] = []
        notifications[recipient].append(doc)
    
    # Send grouped notifications
    for recipient, docs in notifications.items():
        template.with_context(
            partner_id=recipient.id,
            documents=docs
        ).send_mail(docs[0].id)
```

---

## Testing Workflows

### Workflow Test Cases

```python
from odoo.tests import TransactionCase
from odoo.exceptions import UserError, AccessError

class TestDocumentWorkflow(TransactionCase):
    
    def setUp(self):
        super().setUp()
        self.document = self.env['document.workflow'].create({
            'name': 'Test Document',
            'content': 'Test content'
        })
        
        self.reviewer = self.env['res.users'].create({
            'name': 'Reviewer',
            'login': 'reviewer@test.com',
            'groups_id': [(6, 0, [self.env.ref('base.group_system').id])]
        })
    
    def test_workflow_transitions(self):
        """Test valid workflow transitions"""
        # Initial state
        self.assertEqual(self.document.state, 'draft')
        
        # Submit for review
        self.document.action_submit_for_review()
        self.assertEqual(self.document.state, 'review')
        self.assertTrue(self.document.submitted_date)
        
        # Approve as reviewer
        self.document.with_user(self.reviewer).action_approve()
        self.assertEqual(self.document.state, 'approved')
    
    def test_invalid_transitions(self):
        """Test invalid workflow transitions"""
        # Cannot approve from draft
        with self.assertRaises(UserError):
            self.document.action_approve()
        
        # Cannot submit empty document
        self.document.content = False
        with self.assertRaises(ValidationError):
            self.document.action_submit_for_review()
    
    def test_permission_checks(self):
        """Test workflow permissions"""
        self.document.action_submit_for_review()
        
        # Regular user cannot approve
        with self.assertRaises(AccessError):
            self.document.action_approve()
        
        # Reviewer can approve
        self.document.with_user(self.reviewer).action_approve()
        self.assertEqual(self.document.state, 'approved')
```

---

## Practice Exercise

Build a complete booking request workflow system:

{% include step_by_step.html 
   title="Booking Request Workflow"
   steps="Create Models: Define booking.request and booking.resource models with proper relationships|Design Views: Build form, tree, and kanban views for booking interface|Implement Workflow: Add state management with draft, confirmed, done, cancelled states|Add Business Logic: Create availability checking and confirmation methods|Configure Security: Configure access rights and record rules|Generate Reports: Generate booking confirmation reports" %}

### Workflow Diagram

```mermaid
graph TD
    A[Customer Request] --> B[Create Booking]
    B --> C{Available?}
    C -->|Yes| D[Confirm Booking]
    C -->|No| E[Suggest Alternatives]
    D --> F[Send Confirmation]
    E --> G[Customer Decision]
    G -->|Accept| D
    G -->|Decline| H[Cancel Request]
    F --> I[Payment Processing]
    I --> J[Booking Complete]
    H --> K[End]
    J --> K
```

<details>
<summary>Click to see solution</summary>

<pre><code class="language-python">
class BookingRequest(models.Model):
    _name = 'booking.request'
    _description = 'Booking Request'
    _inherit = ['mail.thread', 'mail.activity.mixin']
    
    name = fields.Char('Reference', required=True, default='New')
    partner_id = fields.Many2one('res.partner', 'Customer', required=True)
    resource_id = fields.Many2one('booking.resource', 'Resource', required=True)
    date_start = fields.Datetime('Start Date', required=True)
    date_end = fields.Datetime('End Date', required=True)
    state = fields.Selection([
        ('draft', 'Draft'),
        ('confirmed', 'Confirmed'),
        ('done', 'Done'),
        ('cancelled', 'Cancelled')
    ], default='draft', tracking=True)
    
    def action_confirm(self):
        if self._check_availability():
            self.state = 'confirmed'
            self._send_confirmation()
        else:
            raise UserError('Resource not available for selected dates')
    
    def _check_availability(self):
        conflicts = self.search([
            ('resource_id', '=', self.resource_id.id),
            ('state', 'in', ['confirmed', 'done']),
            ('date_start', '<', self.date_end),
            ('date_end', '>', self.date_start),
            ('id', '!=', self.id)
        ])
        return not conflicts
</code></pre>

</details>

---

{% include quiz.html 
   title="Workflows Quiz"
   questions="What field type is commonly used for workflow states?|How do you prevent invalid state transitions?|What's the purpose of tracking=True on state fields?|How do you implement conditional workflow paths?"
   answers="Selection field with predefined state options and default value|Check current state before transitions and raise UserError for invalid changes|tracking=True enables automatic logging of state changes in chatter/mail thread|Use conditional logic in transition methods to route based on field values or user permissions" %}

---

{% include lesson_nav.html 
   prev_url="06-advanced/main.md" 
   prev_title="Module Overview"
   up_url="06-advanced/main.md" 
   up_title="Advanced Module"
   next_url="06-advanced/02-automated-actions.md" 
   next_title="Automated Actions" %}
