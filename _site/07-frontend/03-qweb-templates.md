# QWeb Templates
layout: page

[← Previous: Portal](./02-portal.md) | [Module Overview](./main.md) | [Next: JavaScript →](./04-javascript-framework.md)

---

## Learning Objectives

- Create QWeb templates
- Use loops and conditions
- Format data
- Inherit templates

---

## Basic Template

```xml
<template id="book_list_template">
    <div class="container">
        <h1>Books</h1>
        <ul>
            <t t-foreach="books" t-as="book">
                <li>
                    <span t-field="book.name"/>
                </li>
            </t>
        </ul>
    </div>
</template>
```

---

## Loops and Conditions

```xml
<template id="book_template">
    <!-- Loop -->
    <t t-foreach="books" t-as="book">
        <div class="book">
            <h3 t-field="book.name"/>
            
            <!-- Condition -->
            <t t-if="book.state == 'available'">
                <span class="badge badge-success">Available</span>
            </t>
            <t t-elif="book.state == 'borrowed'">
                <span class="badge badge-warning">Borrowed</span>
            </t>
            <t t-else="">
                <span class="badge badge-secondary">Not Available</span>
            </t>
        </div>
    </t>
</template>
```

---

## Field Formatting

```xml
<!-- Text field -->
<span t-field="book.name"/>

<!-- Date -->
<span t-field="book.publication_date" t-options="{'format': 'MMMM yyyy'}"/>

<!-- Monetary -->
<span t-field="book.price" t-options="{'widget': 'monetary', 'display_currency': book.currency_id}"/>

<!-- HTML -->
<div t-field="book.description"/>

<!-- Raw value -->
<span t-esc="book.name"/>
<span t-raw="book.html_content"/>
```

---

## Template Inheritance

```xml
<template id="book_detail_extended" inherit_id="library.book_detail_template">
    <xpath expr="//div[@class='book-info']" position="after">
        <div class="book-reviews">
            <h4>Reviews</h4>
            <!-- Additional content -->
        </div>
    </xpath>
</template>
```

---

## Key Takeaways

- QWeb is Odoo's templating engine
- Use t-foreach for loops
- Use t-if/t-elif/t-else for conditions
- t-field for formatted output
- t-esc for safe text, t-raw for HTML
- Inherit templates with xpath

---

[← Previous: Portal](./02-portal.md) | [Module Overview](./main.md) | [Next: JavaScript →](./04-javascript-framework.md)
