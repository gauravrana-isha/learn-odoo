// Global JavaScript for Odoo Development Course
console.log('Scripts.js loaded!');

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
  console.log('DOM loaded!');
  initializeMermaid();
  initializeNavigation();
  initializeCodeBlocks();
  initializeConceptCards();
  initSearchFixed();
});

// Transform concept cards
function initializeConceptCards() {
  document.querySelectorAll('.concept-cards').forEach(function(container) {
    const items = [];
    let currentCard = null;
    
    // Process all children
    Array.from(container.children).forEach(function(child) {
      if (child.tagName === 'H3') {
        if (currentCard) {
          items.push(currentCard);
        }
        currentCard = {
          title: child.textContent,
          content: []
        };
      } else if (child.tagName === 'UL' && currentCard) {
        currentCard.content = Array.from(child.querySelectorAll('li')).map(li => li.textContent);
      }
    });
    
    if (currentCard) {
      items.push(currentCard);
    }
    
    // Clear container and rebuild
    container.innerHTML = '';
    
    items.forEach(function(item, index) {
      const colors = ['#007cba', '#28a745', '#ffc107'];
      const card = document.createElement('div');
      card.className = 'concept-card';
      card.style.cssText = `
        background: #f8f9fa;
        padding: 1.5rem;
        border-radius: 8px;
        border-left: 4px solid ${colors[index % colors.length]};
      `;
      
      const title = document.createElement('h3');
      title.textContent = item.title;
      title.style.cssText = `
        margin-top: 0;
        color: ${colors[index % colors.length]};
      `;
      
      const list = document.createElement('ul');
      list.style.marginBottom = '0';
      item.content.forEach(function(text) {
        const li = document.createElement('li');
        li.textContent = text;
        list.appendChild(li);
      });
      
      card.appendChild(title);
      card.appendChild(list);
      container.appendChild(card);
    });
  });
}

// Mermaid diagram initialization
function initializeMermaid() {
  // Load Mermaid library if not already loaded
  if (typeof mermaid === 'undefined') {
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.min.js';
    script.onload = function() {
      processMermaidDiagrams();
    };
    document.head.appendChild(script);
  } else {
    processMermaidDiagrams();
  }
}

// Process mermaid code blocks
function processMermaidDiagrams() {
  // Convert pre/code blocks to mermaid divs
  document.querySelectorAll('pre code.language-mermaid').forEach(function(codeBlock) {
    var tempDiv = document.createElement('div');
    tempDiv.innerHTML = codeBlock.innerHTML;
    var decodedCode = tempDiv.textContent || tempDiv.innerText;
    var mermaidDiv = document.createElement('div');
    mermaidDiv.className = 'mermaid';
    mermaidDiv.textContent = decodedCode;
    var preElement = codeBlock.parentElement;
    preElement.parentElement.replaceChild(mermaidDiv, preElement);
  });
  
  // Initialize mermaid
  if (typeof mermaid !== 'undefined') {
    mermaid.initialize({startOnLoad: true});
  }
}

// Navigation enhancements
function initializeNavigation() {
  // Add smooth scrolling to anchor links
  document.querySelectorAll('a[href^="#"]').forEach(function(anchor) {
    anchor.addEventListener('click', function(e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        target.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    });
  });
  
  // Add active state to navigation links
  const currentPath = window.location.pathname;
  document.querySelectorAll('.simple-nav a').forEach(function(link) {
    if (link.getAttribute('href') === currentPath) {
      link.style.fontWeight = '600';
      link.style.color = '#005a8b';
    }
  });
}

// Code block enhancements
function initializeCodeBlocks() {
  // Copy button now handled by addCopyButtons
}

// Utility functions
function scrollToTop() {
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });
}

// Progress tracking (for future use)
function trackProgress(moduleId, lessonId) {
  const progress = JSON.parse(localStorage.getItem('odoo-course-progress') || '{}');
  if (!progress[moduleId]) {
    progress[moduleId] = [];
  }
  if (!progress[moduleId].includes(lessonId)) {
    progress[moduleId].push(lessonId);
    localStorage.setItem('odoo-course-progress', JSON.stringify(progress));
  }
}

// Search functionality (for future use)
function initializeSearch() {
  // Placeholder for search functionality
  console.log('Search functionality ready for implementation');
}

// Quiz toggle functionality
function toggleAnswer(button) {
  const answer = button.previousElementSibling;
  if (answer.style.display === 'none') {
    answer.style.display = 'block';
    button.textContent = 'Hide Answer';
  } else {
    answer.style.display = 'none';
    button.textContent = 'Show Answer';
  }
}

// Export functions for global use
window.OdooCourse = {
  scrollToTop: scrollToTop,
  trackProgress: trackProgress,
  initializeSearch: initializeSearch
};
// Search functionality
function initSearch() {
  const searchInput = document.getElementById('search-input');
  const searchResults = document.getElementById('search-results');
  
  if (!searchInput) return;
  
  let searchData = [];
  
  searchInput.addEventListener('input', function() {
    const query = this.value.toLowerCase().trim();
    
    if (query.length < 2) {
      searchResults.style.display = 'none';
      return;
    }
    
    // Simple search through page content
    const content = document.body.textContent.toLowerCase();
    if (content.includes(query)) {
      searchResults.innerHTML = `<div class="search-result">Found "${query}" on this page</div>`;
      searchResults.style.display = 'block';
    } else {
      searchResults.style.display = 'none';
    }
  });
  
  document.addEventListener('click', function(e) {
    if (!searchInput.contains(e.target) && !searchResults.contains(e.target)) {
      searchResults.style.display = 'none';
    }
  });
}

// Table of Contents generation
function generateTOC() {
  const tocContainer = document.getElementById('toc');
  if (!tocContainer) return;
  
  const headings = document.querySelectorAll('h2, h3, h4');
  if (headings.length === 0) return;
  
  let tocHTML = '<ul>';
  
  headings.forEach((heading, index) => {
    const id = heading.id || `heading-${index}`;
    const text = heading.textContent;
    
    if (!heading.id) {
      heading.id = id;
    }
    
    tocHTML += `<li><a href="#${id}">${text}</a></li>`;
  });
  
  tocHTML += '</ul>';
  tocContainer.innerHTML = tocHTML;
}

// Initialize all functionality
document.addEventListener('DOMContentLoaded', function() {
  initMermaid();
  addCopyButtons();
  initSearch();
  generateTOC();
});
// Mermaid initialization
function initMermaid() {
  if (typeof mermaid !== 'undefined') {
    mermaid.initialize({ startOnLoad: true });
  }
}

// Copy button functionality
function addCopyButtons() {
  document.querySelectorAll('pre code').forEach(function(block) {
    const pre = block.parentNode;
    
    // Skip if already wrapped
    if (pre.parentNode.classList.contains('code-wrapper')) return;
    
    // Create wrapper
    const wrapper = document.createElement('div');
    wrapper.className = 'code-wrapper';
    
    // Create button
    const button = document.createElement('button');
    button.className = 'copy-btn';
    button.textContent = 'Copy';
    button.onclick = function() {
      navigator.clipboard.writeText(block.textContent);
      button.textContent = 'Copied!';
      setTimeout(() => button.textContent = 'Copy', 2000);
    };
    
    // Wrap pre and add button
    pre.parentNode.insertBefore(wrapper, pre);
    wrapper.appendChild(pre);
    wrapper.appendChild(button);
  });
}

// Debug and initialize
console.log('Scripts loading...');

// Enhanced search functionality
function initSearchFixed() {
  const searchInput = document.getElementById('search-input');
  const searchResults = document.getElementById('search-results');
  
  console.log('Init search:', searchInput, searchResults);
  
  if (!searchInput || !searchResults) return;
  
  let searchData = [];
  
  // Load search data
  fetch('/search.json')
    .then(response => response.json())
    .then(data => {
      searchData = data;
      console.log('Search data loaded:', data.length, 'pages');
    })
    .catch(err => console.error('Search error:', err));
  
  searchInput.addEventListener('input', function() {
    const query = this.value.toLowerCase().trim();
    console.log('Search query:', query);
    
    if (query.length < 2) {
      searchResults.style.display = 'none';
      return;
    }
    
    const results = searchData.filter(item => 
      item.title.toLowerCase().includes(query) || 
      item.content.toLowerCase().includes(query)
    ).slice(0, 5);
    
    console.log('Results found:', results.length);
    
    if (results.length > 0) {
      searchResults.innerHTML = results.map(result => 
        `<a href="${result.url}" class="search-result-item">
          <strong>${result.title}</strong>
          <p>${result.excerpt}</p>
        </a>`
      ).join('');
      searchResults.style.display = 'block';
    } else {
      searchResults.innerHTML = '<div class="search-no-results">No results found</div>';
      searchResults.style.display = 'block';
    }
  });
  
  // Close on outside click
  document.addEventListener('click', function(e) {
    if (!searchInput.contains(e.target) && !searchResults.contains(e.target)) {
      searchResults.style.display = 'none';
    }
  });
}

// Enhanced TOC generation
function generateTOCFixed() {
  const tocContainer = document.getElementById('toc');
  
  console.log('TOC container:', tocContainer);
  
  if (!tocContainer) {
    console.log('TOC container not found');
    return;
  }
  
  const headings = document.querySelectorAll('h2, h3, h4');
  
  // Filter out the TOC heading itself
  const filteredHeadings = Array.from(headings).filter(h => 
    !h.textContent.includes('Table of Contents')
  );
  
  console.log('Found headings:', filteredHeadings.length);
  
  if (filteredHeadings.length === 0) {
    tocContainer.innerHTML = '<p><em>No headings found for table of contents</em></p>';
    return;
  }
  
  let tocHTML = '<ul>';
  
  filteredHeadings.forEach((heading, index) => {
    const level = parseInt(heading.tagName.charAt(1));
    const id = heading.id || `heading-${index}`;
    const text = heading.textContent;
    
    if (!heading.id) {
      heading.id = id;
    }
    
    tocHTML += `<li data-level="${level}"><a href="#${id}">${text}</a></li>`;
  });
  
  tocHTML += '</ul>';
  tocContainer.innerHTML = tocHTML;
  console.log('TOC generated with', filteredHeadings.length, 'items');
}

// Initialize everything
document.addEventListener('DOMContentLoaded', function() {
  console.log('DOM loaded, initializing...');
  if (typeof initMermaid === 'function') initMermaid();
  if (typeof addCopyButtons === 'function') addCopyButtons();
  initSearchFixed();
  generateTOCFixed();
});
// Quiz functionality
function toggleQuizAnswer(questionNumber) {
  const answer = document.getElementById(`answer-${questionNumber}`);
  const button = event.target;
  
  if (answer.style.display === 'block') {
    answer.style.display = 'none';
    button.textContent = 'Show Answer';
    button.classList.remove('showing');
  } else {
    answer.style.display = 'block';
    button.textContent = 'Hide Answer';
    button.classList.add('showing');
  }
}

// Checkbox progress tracking
document.addEventListener('DOMContentLoaded', function() {
  const pageKey = window.location.pathname;
  
  // Find all task list checkboxes
  const checkboxItems = document.querySelectorAll('.task-list-item-checkbox');
  
  checkboxItems.forEach((checkbox, index) => {
    const storageKey = `${pageKey}-checkbox-${index}`;
    
    // Remove disabled attribute to make clickable
    checkbox.removeAttribute('disabled');
    
    // Load saved state
    if (localStorage.getItem(storageKey) === 'true') {
      checkbox.checked = true;
    }
    
    // Save state on change
    checkbox.addEventListener('change', function() {
      localStorage.setItem(storageKey, this.checked);
    });
  });
});
// TOC toggle functionality
function toggleTOC() {
  const tocContainer = document.querySelector('.toc-container');
  tocContainer.classList.toggle('toc-collapsed');
}
// Floating navigation functionality
function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function scrollToBottom() {
  window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
}

function updateFloatingNav() {
  const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
  const scrollHeight = document.documentElement.scrollHeight;
  const clientHeight = document.documentElement.clientHeight;
  
  const topBtn = document.getElementById('scroll-top');
  const bottomBtn = document.getElementById('scroll-bottom');
  
  if (!topBtn || !bottomBtn) return;
  
  // Show top button when scrolled down
  if (scrollTop > 300) {
    topBtn.classList.add('visible');
  } else {
    topBtn.classList.remove('visible');
  }
  
  // Show bottom button when not at bottom
  if (scrollTop + clientHeight < scrollHeight - 100) {
    bottomBtn.classList.add('visible');
  } else {
    bottomBtn.classList.remove('visible');
  }
}

// Initialize floating navigation
window.addEventListener('scroll', updateFloatingNav);
window.addEventListener('load', updateFloatingNav);
