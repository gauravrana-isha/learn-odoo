# Controllers
layout: page

[← Module Overview](./main.md) | [Next: Portal →](./02-portal.md)

---

## Learning Objectives

- Create HTTP controllers
- Handle routes and requests
- Return JSON and HTML responses
- Use authentication

---

## Basic Controller

```python
from odoo import http
from odoo.http import request

class LibraryController(http.Controller):
    
    @http.route('/library/books', type='http', auth='public', website=True)
    def books_list(self, **kwargs):
        books = request.env['library.book'].sudo().search([])
        return request.render('library.books_template', {
            'books': books
        })
```

---

## Route Parameters

```python
@http.route('/library/book/<int:book_id>', type='http', auth='user')
def book_detail(self, book_id, **kwargs):
    book = request.env['library.book'].browse(book_id)
    return request.render('library.book_detail_template', {
        'book': book
    })
```

---

## JSON Controller

```python
@http.route('/api/books', type='json', auth='user', methods=['POST'])
def api_books(self, **kwargs):
    books = request.env['library.book'].search([])
    return {
        'status': 'success',
        'data': [{
            'id': book.id,
            'name': book.name,
            'author': book.author_id.name,
        } for book in books]
    }
```

---

## Authentication Types

- `public` - No authentication required
- `user` - Logged in user required
- `none` - No session

---

## Complete Example

```python
from odoo import http
from odoo.http import request
from odoo.exceptions import AccessError

class LibraryController(http.Controller):
    
    @http.route('/library/books', type='http', auth='public', website=True)
    def books_list(self, search=None, **kwargs):
        domain = []
        if search:
            domain = [('name', 'ilike', search)]
        
        books = request.env['library.book'].sudo().search(domain)
        
        return request.render('library.books_list_template', {
            'books': books,
            'search': search,
        })
    
    @http.route('/library/book/<int:book_id>', type='http', auth='user', website=True)
    def book_detail(self, book_id, **kwargs):
        try:
            book = request.env['library.book'].browse(book_id)
            if not book.exists():
                return request.not_found()
            
            return request.render('library.book_detail_template', {
                'book': book
            })
        except AccessError:
            return request.redirect('/web/login')
    
    @http.route('/api/books/search', type='json', auth='user')
    def api_search_books(self, query='', limit=10):
        books = request.env['library.book'].search([
            ('name', 'ilike', query)
        ], limit=limit)
        
        return {
            'books': [{
                'id': b.id,
                'name': b.name,
                'isbn': b.isbn,
            } for b in books]
        }
```

---

## Key Takeaways

- Controllers handle HTTP requests
- type='http' for web pages, type='json' for APIs
- auth controls access level
- Use request.env to access models
- Return rendered templates or JSON data

---

[← Module Overview](./main.md) | [Next: Portal →](./02-portal.md)
