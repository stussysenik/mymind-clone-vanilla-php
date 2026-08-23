(function ($) {
  'use strict';

  const STORE = 'mymind-local-v1';

  const seed = [
    {
      id: 'm1',
      type: 'note',
      title: 'Make room for better ideas',
      text: 'Simplicity is about subtracting the obvious and adding the meaningful. Keep the workspace clean and thoughts focused.',
      source: 'Personal note',
      imageUrl: '',
      favorite: true,
      status: 'inbox',
      created: Date.now() - 1000 * 60 * 30
    },
    {
      id: 'm2',
      type: 'link',
      title: 'The Shape of Things to Come',
      text: 'A quiet essay on taste, digital craftsmanship, and the art of making fewer, better tools.',
      source: 'thecreativeindependent.com',
      url: 'https://thecreativeindependent.com',
      imageUrl: '',
      favorite: false,
      status: 'inbox',
      created: Date.now() - 1000 * 60 * 120
    },
    {
      id: 'm3',
      type: 'image',
      title: 'Quiet Morning Light & Architecture',
      text: 'Warm geometric shadows in minimalist studio space.',
      source: 'Unsplash Studio',
      imageUrl: 'https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&w=800&q=80',
      favorite: true,
      status: 'inbox',
      created: Date.now() - 1000 * 60 * 300
    },
    {
      id: 'm4',
      type: 'quote',
      title: 'Attention is the beginning of devotion.',
      text: 'Attention is the rarest and purest form of generosity. What we pay attention to becomes our life.',
      source: 'Mary Oliver',
      imageUrl: '',
      favorite: true,
      status: 'inbox',
      created: Date.now() - 1000 * 60 * 600
    },
    {
      id: 'm5',
      type: 'link',
      title: 'Ness Labs / Mindful Productivity',
      text: 'Research-backed articles on metacognition, neuroscience, and intentional work habits.',
      source: 'nesslabs.com',
      url: 'https://nesslabs.com',
      imageUrl: '',
      favorite: false,
      status: 'archive',
      created: Date.now() - 1000 * 60 * 1440
    }
  ];

  const labels = {
    inbox: ['Inbox', 'Good morning, Jordan', 'Your latest thoughts, links, and visual notes in one quiet place.'],
    all: ['All memories', 'Everything you’ve saved', 'A visual index of your personal reference library.'],
    favorites: ['Favorites', 'The things you want close', 'A small shelf of ideas that keep calling you back.'],
    archive: ['Archive', 'Out of sight, still yours', 'Memories you’ve finished with, kept safely for later.']
  };

  const state = {
    route: 'inbox',
    filter: 'all',
    view: 'grid',
    sort: 'recent',
    memories: load(),
    captureType: 'note',
    searchSelectedIndex: -1,
    searchResults: []
  };

  function load() {
    try {
      const data = localStorage.getItem(STORE);
      return data ? JSON.parse(data) : seed;
    } catch (e) {
      return seed;
    }
  }

  function persist() {
    try {
      localStorage.setItem(STORE, JSON.stringify(state.memories));
      $('#sync-label').text('Local-first • ' + state.memories.length + ' saved');
    } catch (e) {
      toast('Error saving to localStorage');
    }
  }

  function escape(value) {
    return $('<div>').text(value || '').html();
  }

  function visibleMemories() {
    let list = state.memories.filter(function (memory) {
      if (state.route === 'favorites') return memory.favorite && memory.status !== 'archive';
      if (state.route === 'all') return memory.status !== 'archive';
      return memory.status === state.route;
    });

    if (state.filter !== 'all') {
      list = list.filter(function (memory) {
        if (state.filter === 'notes') return memory.type === 'note';
        if (state.filter === 'links') return memory.type === 'link';
        if (state.filter === 'quotes') return memory.type === 'quote';
        if (state.filter === 'images') return memory.type === 'image';
        return true;
      });
    }

    return list.sort(function (a, b) {
      return state.sort === 'oldest' ? a.created - b.created : b.created - a.created;
    });
  }

  function visual(memory) {
    if (memory.type === 'note') {
      return '<div class="visual-note"><p>' + escape(memory.text || memory.title) + '</p></div>';
    }
    if (memory.type === 'link') {
      return '<div class="visual-link"><span class="link-symbol">↗</span><h3>' + escape(memory.title) + '</h3><small>' + escape(memory.source) + '</small></div>';
    }
    if (memory.type === 'quote') {
      return '<div class="visual-quote"><p>“' + escape(memory.text || memory.title) + '”</p></div>';
    }
    if (memory.type === 'image') {
      if (memory.imageUrl) {
        return '<div class="visual-image"><img src="' + escape(memory.imageUrl) + '" alt="' + escape(memory.title) + '" loading="lazy" onerror="this.style.display=\'none\'"></div>';
      }
      return '<div class="visual-image"><div class="visual-image-placeholder"></div></div>';
    }
    return '<div class="visual-note"><p>' + escape(memory.text || memory.title) + '</p></div>';
  }

  function card(memory) {
    return '<article class="memory-card" data-id="' + memory.id + '" tabindex="0" role="button" aria-label="View ' + escape(memory.title) + '">' +
      '<button class="favorite ' + (memory.favorite ? 'is-favorite' : '') + '" data-favorite="' + memory.id + '" type="button" aria-label="' + (memory.favorite ? 'Remove favorite' : 'Add favorite') + '">' +
        (memory.favorite ? '♥' : '♡') +
      '</button>' +
      '<div class="memory-visual">' + visual(memory) + '</div>' +
      '<div class="card-meta">' +
        '<span class="card-type">' + escape(memory.type) + '</span>' +
        '<h3>' + escape(memory.title) + '</h3>' +
        '<p>' + escape(memory.source || 'Saved memory') + '</p>' +
      '</div>' +
    '</article>';
  }

  function renderCounts() {
    const inboxCount = state.memories.filter(function (m) { return m.status === 'inbox'; }).length;
    const allCount = state.memories.filter(function (m) { return m.status !== 'archive'; }).length;
    const favCount = state.memories.filter(function (m) { return m.favorite && m.status !== 'archive'; }).length;
    const archCount = state.memories.filter(function (m) { return m.status === 'archive'; }).length;

    $('#inbox-count').text(inboxCount);
    $('#all-count').text(allCount);
    $('#fav-count').text(favCount);
    $('#archive-count').text(archCount);
    $('#workspace-subhead').text(state.memories.length + ' memories stored');
  }

  function render() {
    const copy = labels[state.route] || labels.inbox;
    const now = new Date();
    const dateFormatted = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }).toUpperCase();
    $('#eyebrow').text(dateFormatted);
    $('#page-kicker').text(copy[0]);
    $('#page-title').text(copy[1]).append('<span class="title-dot">.</span>');
    $('#page-subhead').text(copy[2]);

    $('.nav-item, .mobile-tab').removeClass('is-active').filter('[data-route="' + state.route + '"]').addClass('is-active');
    renderCounts();

    $('.filter-pill').toggle(state.route !== 'archive').removeClass('is-selected').filter('[data-filter="' + state.filter + '"]').addClass('is-selected');

    const list = visibleMemories();
    if (!list.length) {
      $('#memory-view').html(
        '<div class="empty-state">' +
          '<div class="empty-mark">○</div>' +
          '<h2>Nothing here yet.</h2>' +
          '<p>Capture a thought, save a link, or bring in an image. Your future self will thank you.</p>' +
          '<button class="primary-button" id="empty-capture" type="button">Make a memory <span>⌘ K</span></button>' +
        '</div>'
      );
    } else if (state.view === 'list') {
      $('#memory-view').html(
        '<div class="memory-list">' +
          list.map(function (m) {
            return '<article class="list-row" data-id="' + m.id + '" tabindex="0">' +
              '<div class="memory-visual">' + visual(m) + '</div>' +
              '<div class="card-meta">' +
                '<span class="card-type">' + escape(m.type) + '</span>' +
                '<h3>' + escape(m.title) + '</h3>' +
                '<p>' + escape(m.source || '') + '</p>' +
              '</div>' +
              '<button class="favorite ' + (m.favorite ? 'is-favorite' : '') + '" data-favorite="' + m.id + '" type="button" aria-label="Toggle favorite">' +
                (m.favorite ? '♥' : '♡') +
              '</button>' +
            '</article>';
          }).join('') +
        '</div>'
      );
    } else {
      $('#memory-view').html('<div class="memory-grid">' + list.map(card).join('') + '</div>');
    }
  }

  function detectType(input) {
    const text = $.trim(input);
    if (/^https?:\/\/[^\s]+$/i.test(text)) {
      if (/\.(jpeg|jpg|gif|png|webp|svg)($|\?)/i.test(text) || /images\.unsplash\.com/i.test(text)) {
        return 'image';
      }
      return 'link';
    }
    if ((text.startsWith('"') && text.endsWith('"')) || (text.startsWith('“') && text.endsWith('”')) || /\s[—–-]\s[A-Z]/.test(text)) {
      return 'quote';
    }
    return 'note';
  }

  function openCapture() {
    $('#capture-modal').prop('hidden', false);
    setTimeout(function () { $('#capture-input').trigger('focus'); }, 50);
  }

  function closeCapture() {
    $('#capture-modal').prop('hidden', true);
    $('#capture-form')[0].reset();
    state.captureType = 'note';
    $('.type-chip').removeClass('is-active').filter('[data-type="note"]').addClass('is-active');
    $('#auto-detect-hint').text('Auto-detecting...');
  }

  function openSearch() {
    $('#search-modal').prop('hidden', false);
    state.searchSelectedIndex = -1;
    setTimeout(function () { $('#search-input').val('').trigger('focus'); }, 50);
    $('#search-results').html('<p class="search-hint">Search across your saved thoughts, links, quotes, and images.</p>');
  }

  function closeSearch() {
    $('#search-modal').prop('hidden', true);
  }

  function openProfile() {
    renderStats();
    $('#profile-modal').prop('hidden', false);
  }

  function closeProfile() {
    $('#profile-modal').prop('hidden', true);
  }

  function openShortcuts() {
    $('#shortcuts-modal').prop('hidden', false);
  }

  function closeShortcuts() {
    $('#shortcuts-modal').prop('hidden', true);
  }

  function renderStats() {
    const total = state.memories.length;
    const notes = state.memories.filter(function (m) { return m.type === 'note'; }).length;
    const links = state.memories.filter(function (m) { return m.type === 'link'; }).length;
    const quotes = state.memories.filter(function (m) { return m.type === 'quote'; }).length;
    const images = state.memories.filter(function (m) { return m.type === 'image'; }).length;
    const favs = state.memories.filter(function (m) { return m.favorite; }).length;
    const storageKb = (JSON.stringify(state.memories).length / 1024).toFixed(1);

    $('#stats-grid').html(
      '<div class="stat-box"><strong>' + total + '</strong><span>Total Memories</span></div>' +
      '<div class="stat-box"><strong>' + favs + '</strong><span>Favorites</span></div>' +
      '<div class="stat-box"><strong>' + notes + '</strong><span>Notes</span></div>' +
      '<div class="stat-box"><strong>' + links + '</strong><span>Links</span></div>' +
      '<div class="stat-box"><strong>' + quotes + '</strong><span>Quotes</span></div>' +
      '<div class="stat-box"><strong>' + images + '</strong><span>Images</span></div>' +
      '<div class="stat-box" style="grid-column: span 2"><strong>' + storageKb + ' KB</strong><span>Local Storage Used</span></div>'
    );
  }

  function exportJson() {
    try {
      const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(state.memories, null, 2));
      const downloadAnchor = document.createElement('a');
      const date = new Date().toISOString().slice(0, 10);
      downloadAnchor.setAttribute('href', dataStr);
      downloadAnchor.setAttribute('download', 'mymind-backup-' + date + '.json');
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      toast('Exported JSON backup');
    } catch (e) {
      toast('Export failed');
    }
  }

  function importJson(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function (e) {
      try {
        const parsed = JSON.parse(e.target.result);
        if (Array.isArray(parsed) && parsed.length) {
          state.memories = parsed;
          persist();
          render();
          renderStats();
          closeProfile();
          toast('Restored ' + parsed.length + ' memories from backup');
        } else {
          toast('Invalid backup file');
        }
      } catch (err) {
        toast('Failed to parse JSON backup');
      }
    };
    reader.readAsText(file);
  }

  function openDetail(id) {
    const memory = state.memories.find(function (item) { return item.id === id; });
    if (!memory) return;

    let extraAction = '';
    if (memory.type === 'link' && memory.url) {
      extraAction = '<a class="quiet-button" href="' + escape(memory.url) + '" target="_blank" rel="noopener noreferrer">Open original ↗</a>';
    }

    $('#detail-content').html(
      '<div class="detail-visual">' + visual(memory) + '</div>' +
      '<span class="card-type">' + escape(memory.type) + '</span>' +
      '<h2 id="detail-title">' + escape(memory.title) + '</h2>' +
      '<p class="detail-text">' + escape(memory.text || '') + '</p>' +
      '<p class="detail-source">Source: ' + escape(memory.source || 'Saved locally') + ' • ' + new Date(memory.created).toLocaleDateString() + '</p>' +
      '<div class="detail-actions">' +
        '<button class="primary-button" data-detail-action="archive" data-id="' + memory.id + '" type="button">' +
          (memory.status === 'archive' ? 'Restore to inbox' : 'Archive memory') +
        '</button>' +
        '<button class="quiet-button" data-detail-action="favorite" data-id="' + memory.id + '" type="button">' +
          (memory.favorite ? '♥ Favorited' : '♡ Add favorite') +
        '</button>' +
        '<button class="quiet-button" data-detail-action="copy" data-id="' + memory.id + '" type="button">Copy text</button>' +
        extraAction +
        '<button class="delete-button" data-detail-action="delete" data-id="' + memory.id + '" type="button">Delete</button>' +
      '</div>'
    );
    $('#detail-modal').prop('hidden', false);
  }

  function closeDetail() {
    $('#detail-modal').prop('hidden', true);
  }

  function toast(message) {
    $('#toast').text(message).addClass('is-visible');
    setTimeout(function () { $('#toast').removeClass('is-visible'); }, 2200);
  }

  function route() {
    const requested = location.hash.slice(1) || 'inbox';
    state.route = labels[requested] ? requested : 'inbox';
    state.filter = 'all';
    render();
  }

  $(function () {
    render();
    $(window).on('hashchange', route);

    // Capture modal trigger
    $('#capture-button, #empty-capture, #mobile-capture').on('click', openCapture);
    $('#close-capture').on('click', closeCapture);
    $('#capture-modal').on('click', function (e) { if (e.target === this) closeCapture(); });

    // Live auto-detection in capture form
    $('#capture-input').on('input', function () {
      const val = $(this).val();
      const detected = detectType(val);
      state.captureType = detected;
      $('.type-chip').removeClass('is-active').filter('[data-type="' + detected + '"]').addClass('is-active');
      $('#auto-detect-hint').text('Detected: ' + detected);
    });

    // Manual type chip selection
    $('.type-chip').on('click', function () {
      state.captureType = $(this).data('type');
      $('.type-chip').removeClass('is-active');
      $(this).addClass('is-active');
      $('#auto-detect-hint').text('Selected: ' + state.captureType);
    });

    // Submit new memory
    $('#capture-form').on('submit', function (e) {
      e.preventDefault();
      const text = $.trim($('#capture-input').val());
      if (!text) return;

      const type = state.captureType;
      let title = text.split('\n')[0].slice(0, 60);
      let source = 'Personal note';
      let url = '';
      let imageUrl = '';

      if (type === 'link') {
        url = text.match(/^https?:\/\/[^\s]+/i) ? text : 'https://' + text;
        try {
          const parsedUrl = new URL(url);
          source = parsedUrl.hostname.replace(/^www\./, '');
          title = source.charAt(0).toUpperCase() + source.slice(1);
        } catch (err) {
          source = 'Saved link';
        }
      } else if (type === 'quote') {
        source = 'Quotation';
        title = text.slice(0, 50);
      } else if (type === 'image') {
        imageUrl = text;
        source = 'Visual clip';
        title = 'Image note';
      }

      state.memories.unshift({
        id: 'm' + Date.now(),
        type: type,
        title: title,
        text: text,
        source: source,
        url: url,
        imageUrl: imageUrl,
        favorite: false,
        status: 'inbox',
        created: Date.now()
      });

      persist();
      closeCapture();
      state.route = 'inbox';
      history.replaceState(null, '', '#inbox');
      render();
      toast('Saved to your inbox');
    });

    // Favorite toggle
    $(document).on('click', '[data-favorite]', function (e) {
      e.stopPropagation();
      const id = $(e.currentTarget).data('favorite');
      const memory = state.memories.find(function (m) { return m.id === id; });
      if (memory) {
        memory.favorite = !memory.favorite;
        persist();
        render();
        toast(memory.favorite ? 'Added to favorites' : 'Removed from favorites');
      }
    });

    // Card click -> detail
    $(document).on('click', '.memory-card, .list-row', function () {
      openDetail($(this).data('id'));
    });

    // Detail actions
    $(document).on('click', '[data-detail-action]', function () {
      const id = $(this).data('id');
      const memory = state.memories.find(function (m) { return m.id === id; });
      const action = $(this).data('detail-action');
      if (!memory) return;

      if (action === 'delete') {
        state.memories = state.memories.filter(function (m) { return m.id !== id; });
        persist();
        closeDetail();
        render();
        toast('Memory deleted');
      } else if (action === 'archive') {
        memory.status = memory.status === 'archive' ? 'inbox' : 'archive';
        persist();
        closeDetail();
        render();
        toast(memory.status === 'archive' ? 'Moved to archive' : 'Restored to inbox');
      } else if (action === 'favorite') {
        memory.favorite = !memory.favorite;
        persist();
        openDetail(id);
        render();
        toast(memory.favorite ? 'Added to favorites' : 'Removed from favorites');
      } else if (action === 'copy') {
        const textToCopy = memory.text || memory.url || memory.title;
        if (navigator.clipboard) {
          navigator.clipboard.writeText(textToCopy).then(function () {
            toast('Copied to clipboard');
          });
        } else {
          toast('Copied: ' + textToCopy.slice(0, 20) + '...');
        }
      }
    });

    // Search functionality with keyboard navigation
    $('#search-input').on('input', function () {
      const query = $.trim($(this).val()).toLowerCase();
      if (!query) {
        state.searchResults = [];
        state.searchSelectedIndex = -1;
        return $('#search-results').html('<p class="search-hint">Search across your saved thoughts, links, quotes, and images.</p>');
      }

      state.searchResults = state.memories.filter(function (m) {
        return [m.title, m.text, m.source, m.type, m.url || ''].join(' ').toLowerCase().indexOf(query) !== -1;
      });
      state.searchSelectedIndex = state.searchResults.length ? 0 : -1;

      if (!state.searchResults.length) {
        $('#search-results').html('<p class="search-hint">No memories match that search.</p>');
      } else {
        $('#search-results').html(
          state.searchResults.map(function (m, idx) {
            const markClass = m.type === 'link' ? 'is-link' : (m.type === 'quote' ? 'is-quote' : (m.type === 'image' ? 'is-image' : ''));
            const markIcon = m.type === 'link' ? '↗' : (m.type === 'quote' ? '“' : (m.type === 'image' ? '▦' : '○'));
            const selectedClass = idx === 0 ? 'is-selected-result' : '';
            return '<button class="search-result ' + selectedClass + '" type="button" data-search-id="' + m.id + '" data-search-index="' + idx + '">' +
              '<span class="result-mark ' + markClass + '">' + markIcon + '</span>' +
              '<span><strong>' + escape(m.title) + '</strong><small>' + escape(m.source || m.type) + '</small></span>' +
              '<span class="result-arrow">↵</span>' +
            '</button>';
          }).join('')
        );
      }
    });

    $('#search-input').on('keydown', function (e) {
      if (!state.searchResults.length) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        state.searchSelectedIndex = (state.searchSelectedIndex + 1) % state.searchResults.length;
        $('.search-result').removeClass('is-selected-result').eq(state.searchSelectedIndex).addClass('is-selected-result')[0].scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        state.searchSelectedIndex = (state.searchSelectedIndex - 1 + state.searchResults.length) % state.searchResults.length;
        $('.search-result').removeClass('is-selected-result').eq(state.searchSelectedIndex).addClass('is-selected-result')[0].scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (state.searchSelectedIndex >= 0 && state.searchResults[state.searchSelectedIndex]) {
          const selectedId = state.searchResults[state.searchSelectedIndex].id;
          closeSearch();
          openDetail(selectedId);
        }
      }
    });

    $(document).on('click', '[data-search-id]', function () {
      closeSearch();
      openDetail($(this).data('search-id'));
    });

    // Filter pills
    $('.filter-pill').on('click', function () {
      state.filter = $(this).data('filter');
      $('.filter-pill').removeClass('is-selected');
      $(this).addClass('is-selected');
      render();
    });

    // Layout toggle
    $('.toggle-button').on('click', function () {
      state.view = $(this).data('view');
      $('.toggle-button').removeClass('is-selected');
      $(this).addClass('is-selected');
      render();
    });

    // Sort toggle
    $('#sort-button').on('click', function () {
      state.sort = state.sort === 'recent' ? 'oldest' : 'recent';
      $(this).html((state.sort === 'recent' ? 'Recently added' : 'Oldest first') + ' <span>⌄</span>');
      render();
    });

    // Modals & Navigation triggers
    $('#search-button, #mobile-search').on('click', openSearch);
    $('#export-button').on('click', exportJson);
    $('#help-button').on('click', openShortcuts);
    $('#profile-button, #top-avatar-button').on('click', openProfile);

    $('#close-search').on('click', closeSearch);
    $('#close-detail').on('click', closeDetail);
    $('#close-profile').on('click', closeProfile);
    $('#close-shortcuts').on('click', closeShortcuts);

    $('#btn-export-json').on('click', exportJson);
    $('#btn-trigger-import').on('click', function () { $('#import-file').trigger('click'); });
    $('#import-file').on('change', function (e) { importJson(e.target.files[0]); });
    $('#btn-reset-seeds').on('click', function () {
      state.memories = JSON.parse(JSON.stringify(seed));
      persist();
      render();
      renderStats();
      closeProfile();
      toast('Reset to default memories');
    });

    $('.modal-backdrop').on('click', function (e) {
      if (e.target === this) $(this).prop('hidden', true);
    });

    // Global keyboard shortcuts
    $(document).on('keydown', function (e) {
      const activeTag = document.activeElement ? document.activeElement.tagName.toLowerCase() : '';
      const isTyping = (activeTag === 'input' || activeTag === 'textarea');

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openCapture();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        openSearch();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'e') {
        e.preventDefault();
        exportJson();
      } else if (e.key === '?' && !isTyping) {
        e.preventDefault();
        openShortcuts();
      } else if (e.key === 'Escape') {
        closeCapture();
        closeSearch();
        closeDetail();
        closeProfile();
        closeShortcuts();
      }
    });

    // Service Worker for offline PWA
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    }
  });
})(jQuery);
