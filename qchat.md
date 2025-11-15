---
title: "Q Chat Learnings"
layout: page
permalink: /qchat.html
---

# Q Chat - Mistakes & Learnings

Track of issues encountered and solutions applied during development.

---

## Issue #1: Changed Docker Image Breaking Site
**Date**: 2025-10-20  
**Severity**: High

**Problem**: Changed from `bretfisher/jekyll-serve` to `jekyll/jekyll:latest` without understanding dependencies. Site stopped working because gems weren't pre-installed.

**Solution**: Reverted to original `bretfisher/jekyll-serve` image which has all gems pre-installed.

**Learning**: Always check what's included in Docker images before switching. The bretfisher image is pre-configured for Jekyll sites.

---

## Issue #2: Deleted Gemfile.lock
**Date**: 2025-10-20  
**Severity**: High

**Problem**: Removed Gemfile.lock thinking it would help resolve issues. This caused gem dependency resolution to start from scratch, taking several minutes.

**Solution**: Let it regenerate naturally or restore from backup. Never delete lock files without understanding impact.

**Learning**: Lock files ensure consistent dependency versions. Deleting them forces full resolution.

---

## Issue #3: Wrong Link Syntax in Markdown
**Date**: 2025-10-20  
**Severity**: Medium

**Problem**: Used direct paths like `guide.md` and `guide.html` instead of Jekyll liquid syntax.

**Solution**: Use Jekyll link tag syntax:
```markdown
{% raw %}[Link Text]({% link path/to/file.md %}){% endraw %}
```

**Learning**: Jekyll's link tag validates file existence at build time and generates correct URLs.

---

## Issue #4: Relative Paths in Navigation
**Date**: 2025-10-20  
**Severity**: Medium

**Problem**: Used `../07-frontend/main.md` in lesson_nav component. Jekyll link tag doesn't work with relative paths starting with `../`.

**Solution**: Use paths from project root: `07-frontend/main.md`

**Learning**: Always use paths relative to the project root in Jekyll liquid tags, not relative to current file.

---

## Issue #5: Missing Front Matter
**Date**: 2025-10-20  
**Severity**: Medium

**Problem**: Created new markdown files without proper YAML front matter. Jekyll couldn't process them as pages.

**Solution**: Always add front matter:
```yaml
---
title: "Page Title"
layout: page
permalink: /page.html
---
```

**Learning**: Front matter is required for Jekyll to process markdown files as pages.

---

## Issue #6: Liquid Tags in Code Blocks
**Date**: 2025-10-20  
**Severity**: Low

**Problem**: Showed liquid syntax examples in code blocks without escaping. Jekyll tried to process them and failed.

**Solution**: Wrap liquid examples in raw/endraw tags to prevent processing.

**Learning**: Use raw/endraw tags to display liquid syntax as text without processing.

---

## Best Practices

### Front Matter Template
```yaml
---
title: "Page Title"
layout: page
permalink: /page.html
nav_order: 1
description: "Description"
---
```

### Link Syntax
```markdown
{% raw %}[Link Text]({% link path/to/file.md %}){% endraw %}
```

### Navigation Component
```liquid
{% raw %}{% include lesson_nav.html 
   prev_url="module/lesson.md" 
   prev_title="Previous"
   next_url="module/lesson.md" 
   next_title="Next" %}{% endraw %}
```

### File Path Rules
- Use paths from project root
- No `../` in liquid tags
- Use `.md` extension in link tags
- Jekyll converts to `.html` automatically

---

**Last Updated**: 2025-10-20
