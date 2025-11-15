# JavaScript Framework
layout: page

[← Previous: QWeb Templates](./03-qweb-templates.md) | [Module Overview](./main.md) | [Next Module: Projects →](../08-practical-projects/main.md)

---

## Learning Objectives

- Understand Odoo's Owl framework basics
- Create simple widgets
- Handle user interactions
- Call backend methods

---

## Basic Widget

```javascript
/** @odoo-module **/

import { Component } from "@odoo/owl";
import { registry } from "@web/core/registry";

class MyWidget extends Component {
    static template = "my_module.MyWidget";
    
    setup() {
        this.state = {
            count: 0
        };
    }
    
    increment() {
        this.state.count++;
    }
}

registry.category("actions").add("my_widget", MyWidget);
```

---

## Widget Template

```xml
<templates>
    <t t-name="my_module.MyWidget">
        <div class="my-widget">
            <h3>Counter: <t t-esc="state.count"/></h3>
            <button t-on-click="increment">Increment</button>
        </div>
    </t>
</templates>
```

---

## Calling Backend

```javascript
import { useService } from "@web/core/utils/hooks";

class MyWidget extends Component {
    setup() {
        this.orm = useService("orm");
    }
    
    async loadData() {
        const books = await this.orm.searchRead(
            "library.book",
            [["state", "=", "available"]],
            ["name", "author_id"]
        );
        console.log(books);
    }
}
```

---

## Key Takeaways

- Odoo uses Owl framework (similar to React)
- Components have template and logic
- Use services to interact with backend
- Register widgets in registry
- Modern JavaScript (ES6+)

---

**Congratulations!** You've completed Module 7: Frontend Development.

[← Previous: QWeb Templates](./03-qweb-templates.md) | [Module Overview](./main.md) | [Next Module: Projects →](../08-practical-projects/main.md)
