---
title: "Jekyll Guide"
layout: page
permalink: /jekyll.html
---

## Jekyll Guide

Jekyll powers the documentation site for this Odoo course.

## Quick Start

```bash
# Start Jekyll (via Docker)
docker-compose up -d jekyll

# Or run locally
cd learn
bundle install
bundle exec jekyll serve
```

**Access:** http://localhost:4000

## Dependencies

```ruby
gem "jekyll", "~> 4.3"
gem "just-the-docs"
gem "jekyll-seo-tag"
gem "jekyll-mermaid"
gem "jekyll-sitemap"
gem "jekyll-feed"
gem "webrick"
```

## Project Structure

```
learn/
├── _config.yml          # Configuration
├── _layouts/            # Templates
├── _includes/           # Components
├── assets/              # CSS, JS
├── 01-fundamentals/     # Modules
├── 02-models/
└── index.md             # Homepage
```

## Front Matter

```yaml
---
title: "Page Title"
layout: default
nav_order: 1
description: "Description"
---
```

## 🧩 Custom Components

### Info Box
```liquid
{% raw %}{% include info_box.html 
   type="tip" 
   icon="💡" 
   title="Pro Tip" 
   content="Your tip" %}{% endraw %}
```

### Code Example
```liquid
{% raw %}{% include code_example.html 
   title="Example" 
   language="python"
   code="print('Hello')" %}{% endraw %}
```

### Lesson Navigation
```liquid
{% raw %}{% include lesson_nav.html 
   prev_url="prev.md" 
   prev_title="Previous"
   next_url="next.md" 
   next_title="Next" %}{% endraw %}
```

## Common Tasks

### Build Site
```bash
# Development
bundle exec jekyll build

# Production
JEKYLL_ENV=production bundle exec jekyll build
```

### Watch Changes
```bash
# Auto-rebuild
bundle exec jekyll serve --watch

# With live reload
bundle exec jekyll serve --livereload
```

## 🐛 Troubleshooting

### Gem installation fails
```bash
gem install bundler
rm Gemfile.lock
bundle install
```

### Port in use
```bash
bundle exec jekyll serve --port 4001
```

### Changes not showing
```bash
rm -rf _site .jekyll-cache
bundle exec jekyll serve --force_polling
```

## Resources

- [Jekyll Docs](https://jekyllrb.com/docs/)
- [Just the Docs](https://just-the-docs.github.io/just-the-docs/)
- [Liquid Syntax](https://shopify.github.io/liquid/)

---

{% include lesson_nav.html 
   prev_url="docker.md" 
   prev_title="Docker Guide"
   next_url="guide.md" 
   next_title="Development Guide" %}
