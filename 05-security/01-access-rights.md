---
layout: lesson
title: "Access Rights"
parent: "05-security/main.md"
parent_title: "Security"
nav_order: 1
description: "Configure model access control and permissions"
show_toc: true
---

## Learning Objectives

- Create access rights (ir.model.access.csv)
- Understand CRUD permissions
- Assign rights to groups
- Test access control

---

## ir.model.access.csv

Model-level permissions (CRUD):

```csv
id,name,model_id:id,group_id:id,perm_read,perm_write,perm_create,perm_unlink
access_library_book_user,library.book.user,model_library_book,base.group_user,1,1,1,0
access_library_book_manager,library.book.manager,model_library_book,library.group_library_manager,1,1,1,1
access_library_book_public,library.book.public,model_library_book,,1,0,0,0
```

**Columns:**
- `id`: Unique identifier
- `name`: Description
- `model_id:id`: Model reference (model_model_name)
- `group_id:id`: Group reference (empty = all users)
- `perm_read`: Read permission (1=yes, 0=no)
- `perm_write`: Write permission
- `perm_create`: Create permission
- `perm_unlink`: Delete permission

---

## Common Patterns

### User Access (Read/Write/Create)

```csv
access_product_user,product.product.user,model_product_product,base.group_user,1,1,1,0
```

### Manager Access (Full CRUD)

```csv
access_product_manager,product.product.manager,model_product_product,base.group_system,1,1,1,1
```

### Public Access (Read Only)

```csv
access_product_public,product.product.public,model_product_product,,1,0,0,0
```

### Portal Access

```csv
access_order_portal,sale.order.portal,model_sale_order,base.group_portal,1,0,0,0
```

---

## Complete Example

**security/ir.model.access.csv:**

```csv
id,name,model_id:id,group_id:id,perm_read,perm_write,perm_create,perm_unlink
access_library_book_user,library.book user,model_library_book,base.group_user,1,1,1,0
access_library_book_manager,library.book manager,model_library_book,library.group_library_manager,1,1,1,1
access_library_author_user,library.author user,model_library_author,base.group_user,1,1,1,0
access_library_author_manager,library.author manager,model_library_author,library.group_library_manager,1,1,1,1
access_library_category_user,library.category user,model_library_category,base.group_user,1,0,0,0
access_library_category_manager,library.category manager,model_library_category,library.group_library_manager,1,1,1,1
```

---

## Testing Access Rights

```python
# Check if user has access
self.env['library.book'].check_access_rights('read')
self.env['library.book'].check_access_rights('write')
self.env['library.book'].check_access_rights('create')
self.env['library.book'].check_access_rights('unlink')

# Check in code
if self.env.user.has_group('library.group_library_manager'):
    # Manager-only code
    pass
```

---

## Key Takeaways

- ir.model.access.csv defines model-level permissions
- CRUD: Create, Read, Update, Delete
- Assign to groups or leave empty for all users
- Always create access rights for new models
- Test with different user roles

---

{% include quiz.html 
   title="Access Rights Quiz"
   questions="What file defines model access rights?|What do the four permission columns represent?|How do you grant access to a specific group?|What happens when no access rights are defined?"
   answers="ir.model.access.csv file in security/ directory defines model access rights|Create, Read, Update, Delete permissions (perm_create, perm_read, perm_write, perm_unlink)|Set the group_id column to the XML ID of the desired group|Users get no access to the model - all operations are denied by default" %}

---

{% include lesson_nav.html 
   prev_url="05-security/main.md" 
   prev_title="Module Overview"
   up_url="05-security/main.md" 
   up_title="Security Module"
   next_url="05-security/02-record-rules.md" 
   next_title="Record Rules" %}
