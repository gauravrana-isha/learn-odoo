# Portal Development
layout: page

[← Previous: Controllers](./01-controllers.md) | [Module Overview](./main.md) | [Next: QWeb Templates →](./03-qweb-templates.md)

---

## Learning Objectives

- Extend CustomerPortal
- Create portal pages
- Add portal menu items
- Implement portal access control

---

## Portal Controller

```python
from odoo.addons.portal.controllers.portal import CustomerPortal
from odoo.http import request

class LibraryPortal(CustomerPortal):
    
    def _prepare_home_portal_values(self, counters):
        values = super()._prepare_home_portal_values(counters)
        if 'book_count' in counters:
            book_count = request.env['library.book'].search_count([
                ('borrower_id', '=', request.env.user.partner_id.id)
            ])
            values['book_count'] = book_count
        return values
    
    @http.route(['/my/books'], type='http', auth='user', website=True)
    def portal_my_books(self, **kwargs):
        books = request.env['library.book'].search([
            ('borrower_id', '=', request.env.user.partner_id.id)
        ])
        
        return request.render('library.portal_my_books', {
            'books': books,
        })
```

---

## Portal Template

```xml
<template id="portal_my_books" name="My Books">
    <t t-call="portal.portal_layout">
        <t t-set="breadcrumbs_searchbar" t-value="True"/>
        
        <t t-call="portal.portal_searchbar">
            <t t-set="title">My Books</t>
        </t>
        
        <div class="container">
            <div class="row">
                <t t-foreach="books" t-as="book">
                    <div class="col-md-4">
                        <div class="card">
                            <div class="card-body">
                                <h5 class="card-title" t-field="book.name"/>
                                <p class="card-text">
                                    Return Date: <span t-field="book.return_date"/>
                                </p>
                            </div>
                        </div>
                    </div>
                </t>
            </div>
        </div>
    </t>
</template>
```

---

## Portal Menu

```xml
<template id="portal_my_home_menu_books" name="Portal My Home: Books" inherit_id="portal.portal_my_home" priority="40">
    <xpath expr="//div[hasclass('o_portal_docs')]" position="inside">
        <t t-call="portal.portal_docs_entry">
            <t t-set="title">Books</t>
            <t t-set="url" t-value="'/my/books'"/>
            <t t-set="placeholder_count" t-value="'book_count'"/>
        </t>
    </xpath>
</template>
```

---

## Key Takeaways

- Extend CustomerPortal for portal pages
- Use portal.portal_layout template
- Add counters to portal home
- Implement access control
- Portal users see only their records

---

[← Previous: Controllers](./01-controllers.md) | [Module Overview](./main.md) | [Next: QWeb Templates →](./03-qweb-templates.md)
