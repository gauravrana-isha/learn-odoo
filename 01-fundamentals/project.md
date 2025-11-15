---
title: "Capstone Project"
parent: "Fundamentals"
nav_order: 5
description: "Build a complete Library Management System"
layout: page
---

# Capstone Project: Library Management System

Build a complete Library Management module to practice everything you've learned in the Fundamentals section.

## Problem Statement

You will build a Library Management System in Odoo to manage books, members, and borrowing operations. The system must handle the complete lifecycle of library operations from book cataloging to member borrowing and returns.

**Core Entities:**

1. **Books** - Store book information including title, author, ISBN, publication date, and track availability status (Available, Borrowed, Reserved)

2. **Members** - Manage library members with auto-generated membership numbers, contact information, and track their borrowing activity

3. **Borrowings** - Record and manage book loans with automatic due date calculation (14 days), track returns, and maintain complete borrowing history

**Required Functionality:**

- Create, read, update, and delete operations for all entities
- Automatic status management: books change status when borrowed/returned
- Business rule enforcement: members limited to 3 active borrowings, books must be available to borrow
- Search and filter capabilities for finding books and members
- Borrowing history tracking for both books and members
- Role-based access: Librarians (full access) and Members (read-only)

**Technical Requirements:**

- Proper module structure with manifest, models, views, security
- Database constraints for data integrity (unique ISBN, unique membership numbers)
- Computed fields for tracking active borrowing counts
- Form, tree, and search views for all models
- Action buttons for borrow and return operations
- Menu structure for easy navigation

{% include info_box.html type="project" icon="/assets/images/icons/project.svg" content="This project integrates all fundamental concepts: models, views, security, and business logic. Complete it to solidify your understanding before moving to advanced topics." %}

## System Design & Planning

Before writing any code, let's understand the system architecture and how components interact.

### Entity Relationship Diagram

```mermaid
erDiagram
    BOOK ||--o{ BORROWING : "borrowed in"
    MEMBER ||--o{ BORROWING : "borrows"
    
    BOOK {
        int id PK
        string name
        string author
        string isbn UK
        date publication_date
        int pages
        string status
    }
    
    MEMBER {
        int id PK
        string name
        string email UK
        string membership_number UK
        date join_date
        int active_borrowing_count
    }
    
    BORROWING {
        int id PK
        int book_id FK
        int member_id FK
        date borrow_date
        date due_date
        date return_date
        string status
    }
```

**Key Relationships:**
- One Book can have many Borrowings (history)
- One Member can have many Borrowings
- Each Borrowing links one Book to one Member

---

### Data Flow: Borrowing Process

```mermaid
sequenceDiagram
    participant L as Librarian
    participant S as System
    participant B as Book
    participant M as Member
    
    L->>S: Create Borrowing Record
    S->>M: Check active borrowing count
    alt Count >= 3
        S-->>L: Error: Borrowing limit reached
    else Count < 3
        S->>B: Check book status
        alt Status != Available
            S-->>L: Error: Book not available
        else Status == Available
            S->>B: Update status to "Borrowed"
            S->>S: Calculate due date (+14 days)
            S->>S: Create borrowing record
            S-->>L: Success: Book borrowed
        end
    end
```
--- 

### Data Flow: Return Process

```mermaid
sequenceDiagram
    participant L as Librarian
    participant S as System
    participant B as Book
    participant BR as Borrowing
    
    L->>S: Click "Return Book"
    S->>BR: Update return_date to today
    S->>BR: Update status to "Returned"
    S->>B: Update status to "Available"
    S-->>L: Success: Book returned
```
---

### Module Architecture

```mermaid
graph TB
    A[library_management] --> B[models/]
    A --> C[views/]
    A --> D[security/]
    A --> E[__manifest__.py]
    
    B --> B1[library_book.py]
    B --> B2[library_member.py]
    B --> B3[library_borrowing.py]
    
    C --> C1[library_book_views.xml]
    C --> C2[library_member_views.xml]
    C --> C3[library_borrowing_views.xml]
    C --> C4[library_menus.xml]
    
    D --> D1[library_security.xml]
    D --> D2[ir.model.access.csv]
    
    style A fill:#714B67,color:#fff
    style B fill:#017E84,color:#fff
    style C fill:#017E84,color:#fff
    style D fill:#017E84,color:#fff
```

---

### User Journeys

**Librarian Journey: Adding a New Book**
```mermaid
graph LR
    A[Login as Librarian] --> B[Navigate to Library > Books]
    B --> C[Click Create]
    C --> D[Fill book details]
    D --> E[Save]
    E --> F[Book appears in list]
    
    style A fill:#714B67,color:#fff
    style F fill:#017E84,color:#fff
```

**Member Journey: Browsing Books**
```mermaid
graph LR
    A[Login as Member] --> B[Navigate to Library > Books]
    B --> C[View available books]
    C --> D[Use search/filters]
    D --> E[View book details]
    
    style A fill:#714B67,color:#fff
    style E fill:#017E84,color:#fff
```

## Learning Objectives

By completing this project, you will:

- Create a custom Odoo module from scratch
- Define models with various field types and relationships
- Build form, tree, and search views
- Implement security groups and access rules
- Add menu items and actions
- Write basic business logic with Python methods
- Test your module in a real Odoo environment

## Prerequisites

Before starting, ensure you've completed:

- [What is Odoo]({% link 01-fundamentals/01-what-is-odoo.md %}) - Understanding Odoo architecture
- [Architecture]({% link 01-fundamentals/02-architecture.md %}) - MVC pattern and framework structure
- [Module Structure]({% link 01-fundamentals/03-module-structure.md %}) - How modules are organized
- [Development Environment]({% link 01-fundamentals/04-development-environment.md %}) - Setup and tools

## Project Requirements

### Core Features

- [ ] Module scaffolding with proper structure
- [ ] Book model with fields: title, author, ISBN, publication date, status
- [ ] Member model with fields: name, email, membership number
- [ ] Borrowing model to track book loans
- [ ] Form views for all models
- [ ] Tree views with search and filters
- [ ] Menu structure for navigation
- [ ] Security groups: Librarian and Member
- [ ] Access rights for each model

### Business Rules

- [ ] Books can have status: Available, Borrowed, Reserved
- [ ] Members can borrow up to 3 books at a time
- [ ] Borrowing period is 14 days
- [ ] Automatic status update when book is borrowed/returned
- [ ] Prevent borrowing if book is not available

## Implementation Strategy

### Build Order & Reasoning

We'll build the system in this specific order to minimize dependencies and enable incremental testing:

```mermaid
graph LR
    A[1. Module Structure] --> B[2. Security Groups]
    B --> C[3. Book Model]
    C --> D[4. Member Model]
    D --> E[5. Borrowing Model]
    E --> F[6. Views]
    F --> G[7. Menus]
    G --> H[8. Access Rights]
    
    style A fill:#714B67,color:#fff
    style H fill:#017E84,color:#fff
```

**Why This Order?**

1. **Module Structure First** - Foundation for everything else
2. **Security Groups Early** - Needed for access rights configuration
3. **Independent Models Before Relationships** - Book and Member don't depend on each other
4. **Borrowing Last** - Depends on both Book and Member models
5. **Views After Models** - Can't create views without models
6. **Menus After Views** - Menus link to views/actions
7. **Access Rights Last** - Requires all models and groups to exist

### Key Design Decisions

**Decision 1: Status Management**
- **Choice**: Use Selection field for book status
- **Why**: Limited, predefined states (Available, Borrowed, Reserved)
- **Alternative**: Compute from borrowing records (more complex, harder to override)

**Decision 2: Membership Numbers**
- **Choice**: Auto-generate using ir.sequence
- **Why**: Ensures uniqueness, professional numbering (MEM00001, MEM00002)
- **Alternative**: Manual entry (error-prone, duplicates possible)

**Decision 3: Due Date Calculation**
- **Choice**: Onchange method to auto-calculate
- **Why**: Reduces manual errors, consistent 14-day period
- **Alternative**: Manual entry (inconsistent, error-prone)

**Decision 4: Borrowing Limit**
- **Choice**: Constraint decorator with validation
- **Why**: Database-level enforcement, prevents violations
- **Alternative**: UI-only check (can be bypassed via API/import)

### Testing Strategy

Test after each major step:

| Step | What to Test | How to Verify |
|------|-------------|---------------|
| Module Install | Module appears in Apps | Search for "Library Management" |
| Book Model | Create/edit books | Form opens, data saves |
| Member Model | Membership number auto-generates | Create member, check number |
| Borrowing Model | Due date calculates | Create borrowing, verify date |
| Business Rules | 3-book limit enforced | Try borrowing 4th book |
| Security | Member can't edit | Login as member, check permissions |

## Implementation Guide

{% include info_box.html type="tip" icon="/assets/images/icons/lightbulb.svg" content="Follow the implementation steps in order. Each step builds on the previous one. Test after completing each step before moving forward." %}

For detailed, step-by-step implementation with complete code, see the [Solution Guide]({% link 01-fundamentals/project-solution.md %}).

The solution guide includes:
- Complete module structure setup
- All model definitions with field explanations
- View configurations (form, tree, search)
- Security setup (groups and access rights)
- Menu structure
- Code annotations explaining each section

**Recommended Approach:**
1. Read the implementation strategy above
2. Try implementing each component yourself
3. Refer to the solution guide when stuck
4. Compare your solution with the reference code

## Testing Checklist

After implementation, verify your module works correctly:

- [ ] Create at least 5 books with different statuses
- [ ] Create at least 3 members
- [ ] Create borrowing records
- [ ] Test the 3-book limit per member
- [ ] Test book status changes when borrowed/returned
- [ ] Verify ISBN uniqueness constraint
- [ ] Test search filters and grouping
- [ ] Verify security: login as Member vs Librarian
- [ ] Check that membership numbers auto-generate
- [ ] Test due date auto-calculation (14 days)

## Common Issues & Solutions

{% include info_box.html type="warning" icon="/assets/images/icons/alert-triangle.svg" content="<strong>Module not appearing?</strong> Make sure you restarted the Odoo server with --dev=all flag and updated the apps list." %}

**Issue: Import errors**
- Check all `__init__.py` files are present
- Verify import statements match file names

**Issue: Access denied errors**
- Check `ir.model.access.csv` syntax
- Ensure security groups are loaded before access rules

**Issue: Views not showing**
- Verify XML syntax with `odoo-bin --test-enable`
- Check view inheritance and model names match

**Issue: Constraints not working**
- Ensure `@api.constrains` decorator is used correctly
- Check ValidationError is imported from `odoo.exceptions`

## Extensions (Optional Challenges)

Ready for more? Try these enhancements:

{% include card_grid.html cards="/assets/images/icons/alert-circle.svg:Late Fees:Add a computed field to calculate late fees based on overdue days|/assets/images/icons/book-open.svg:Book Categories:Add a category model and relate books to categories|/assets/images/icons/calendar.svg:Reservations:Allow members to reserve books that are currently borrowed|/assets/images/icons/apps.svg:Dashboard:Create a dashboard with statistics and charts|/assets/images/icons/rocket.svg:Email Notifications:Send email reminders for due dates|/assets/images/icons/check-circle.svg:Book Reviews:Let members rate and review books" %}

## Knowledge Check

{% include quiz.html 
   title="Project Review Quiz"
   questions="What decorator is used to create computed fields?|What's the purpose of _sql_constraints?|How do you create a One2many relationship?|What's the difference between Member and Librarian groups?"
   answers="@api.depends - it specifies which fields trigger the computation|To enforce database-level constraints like uniqueness|Define a Many2one field in the related model, then reference it with One2many in the parent model|Librarian has full CRUD access while Member only has read access" %}

## Next Steps

Congratulations on completing your first Odoo module! You now have hands-on experience with:

- Module structure and manifest files
- Model definitions with fields and relationships
- View creation (form, tree, search)
- Security implementation
- Business logic with Python methods

{% include info_box.html type="success" icon="/assets/images/icons/check-circle.svg" content="<strong>Project Complete!</strong> You've built a real Odoo application. Keep this code as a reference for future projects." %}

Ready to dive deeper? Continue to the [Models Module]({% link 02-models/main.md %}) to learn advanced model techniques, ORM methods, and complex business logic.

---

{% include lesson_nav.html prev_url="01-fundamentals/04-development-environment.md" prev_title="Development Environment" next_url="02-models/main.md" next_title="Next Module: Models" %}
