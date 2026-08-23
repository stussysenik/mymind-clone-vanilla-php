(function ($) {
  'use strict';

  const STORE = 'mymind-local-v1';
  const seed = [
    { id: 'm1', type: 'note', title: 'Make room for better ideas', text: 'Make room for better ideas', source: 'Personal note', favorite: true, status: 'inbox', created: 4 },
    { id: 'm2', type: 'link', title: 'The shape of things to come', text: 'A small essay on taste, tools, and the future.', source: 'thecreativeindependent.com', favorite: false, status: 'inbox', created: 3 },
    { id: 'm3', type: 'image', title: 'Quiet morning light', text: 'A palette worth remembering', source: 'Camera roll', favorite: false, status: 'inbox', created: 2 },
    { id: 'm4', type: 'quote', title: 'Attention is the beginning of devotion.', text: 'Attention is the beginning of devotion.', source: 'David Whyte', favorite: true, status: 'inbox', created: 1 },
    { id: 'm5', type: 'link', title: 'A field guide to less', text: 'Notes from a designer making fewer, better things.', source: 'nesslabs.com', favorite: false, status: 'archive', created: 0 }
  ];
  const labels = { inbox: ['Inbox', 'Good morning, Jordan', 'Your latest thoughts, links, and visual notes in one quiet place.'], all: ['All memories', 'Everything you’ve saved', 'A visual index of your personal reference library.'], favorites: ['Favorites', 'The things you want close', 'A small shelf of ideas that keep calling you back.'], archive: ['Archive', 'Out of sight, still yours', 'Memories you’ve finished with, kept safely for later.'] };
  const state = { route: 'inbox', filter: 'all', view: 'grid', sort: 'recent', memories: load(), captureType: 'note' };

  function load() { try { return JSON.parse(localStorage.getItem(STORE)) || seed; } catch (e) { return seed; } }
  function persist() { localStorage.setItem(STORE, JSON.stringify(state.memories)); $('#sync-label').text('Saved on this device'); }
  function escape(value) { return $('<div>').text(value || '').html(); }
  function visibleMemories() {
    let list = state.memories.filter(function (memory) {
      if (state.route === 'favorites') return memory.favorite && memory.status !== 'archive';
      return state.route === 'all' ? memory.status !== 'archive' : memory.status === state.route;
    });
    if (state.filter !== 'all') list = list.filter(function (memory) { return memory.type === state.filter.slice(0, -1) || (state.filter === 'images' && memory.type === 'image'); });
    return list.sort(function (a, b) { return state.sort === 'oldest' ? a.created - b.created : b.created - a.created; });
  }
  function visual(memory) {
    if (memory.type === 'note') return '<div class="visual-note"><p>' + escape(memory.text) + '</p></div>';
    if (memory.type === 'link') return '<div class="visual-link"><span class="link-symbol">↗</span><h3>' + escape(memory.title) + '</h3><small>' + escape(memory.source) + '</small></div>';
    if (memory.type === 'image') return '<div class="visual-image" aria-label="Saved image"></div>';
    return '<div class="visual-quote">“' + escape(memory.text) + '”</div>';
  }
  function card(memory) {
    return '<article class="memory-card" data-id="' + memory.id + '"><button class="favorite ' + (memory.favorite ? 'is-favorite' : '') + '" data-favorite="' + memory.id + '" aria-label="' + (memory.favorite ? 'Remove from favorites' : 'Add to favorites') + '">' + (memory.favorite ? '♥' : '♡') + '</button><div class="memory-visual">' + visual(memory) + '</div><div class="card-meta"><span class="card-type">' + memory.type + '</span><h3>' + escape(memory.title) + '</h3><p>' + escape(memory.source) + '</p></div></article>';
  }
  function render() {
    const copy = labels[state.route] || labels.inbox;
    const now = new Date();
    $('#eyebrow').text(now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }).toUpperCase());
    $('#page-kicker').text(copy[0]); $('#page-title').text(copy[1]).append('<span class="title-dot">.</span>'); $('#page-subhead').text(copy[2]);
    $('.nav-item').removeClass('is-active').filter('[data-route="' + state.route + '"]').addClass('is-active'); $('#inbox-count').text(state.memories.filter(function (m) { return m.status === 'inbox'; }).length);
    $('.filter-pill').toggle(state.route !== 'archive').removeClass('is-selected').filter('[data-filter="' + state.filter + '"]').addClass('is-selected');
    const list = visibleMemories();
    if (!list.length) $('#memory-view').html('<div class="empty-state"><div class="empty-mark">○</div><h2>Nothing here yet.</h2><p>Capture a thought, save a link, or bring in an image. Your future self will thank you.</p><button class="primary-button" id="empty-capture">Make a memory <span>⌘ K</span></button></div>');
    else if (state.view === 'list') $('#memory-view').html('<div class="memory-list">' + list.map(function (m) { return '<article class="list-row" data-id="' + m.id + '"><div class="memory-visual">' + visual(m) + '</div><div class="card-meta"><span class="card-type">' + m.type + '</span><h3>' + escape(m.title) + '</h3><p>' + escape(m.source) + '</p></div><button class="favorite ' + (m.favorite ? 'is-favorite' : '') + '" data-favorite="' + m.id + '" aria-label="Toggle favorite">' + (m.favorite ? '♥' : '♡') + '</button></article>'; }).join('') + '</div>');
    else $('#memory-view').html('<div class="memory-grid">' + list.map(card).join('') + '</div>');
  }
  function openCapture() { $('#capture-modal').prop('hidden', false); $('#capture-input').trigger('focus'); }
  function closeCapture() { $('#capture-modal').prop('hidden', true); $('#capture-form')[0].reset(); state.captureType = 'note'; $('.type-chip').removeClass('is-active').first().addClass('is-active'); }
  function openSearch() { $('#search-modal').prop('hidden', false); $('#search-input').val('').trigger('focus'); $('#search-results').html('<p class="search-hint">Search across your saved thoughts, links, and images.</p>'); }
  function closeSearch() { $('#search-modal').prop('hidden', true); }
  function openDetail(id) {
    const memory = state.memories.find(function (item) { return item.id === id; });
    if (!memory) return;
    $('#detail-content').html('<div class="detail-visual">' + visual(memory) + '</div><span class="card-type">' + memory.type + '</span><h2 id="detail-title">' + escape(memory.title) + '</h2><p class="detail-text">' + escape(memory.text) + '</p><p class="detail-source">Saved from ' + escape(memory.source) + '</p><div class="detail-actions"><button class="primary-button" data-detail-action="archive" data-id="' + memory.id + '">' + (memory.status === 'archive' ? 'Restore to inbox' : 'Archive memory') + '</button><button class="quiet-button" data-detail-action="favorite" data-id="' + memory.id + '">' + (memory.favorite ? '♥ Favorited' : '♡ Add favorite') + '</button><button class="delete-button" data-detail-action="delete" data-id="' + memory.id + '">Delete</button></div>');
    $('#detail-modal').prop('hidden', false);
  }
  function closeDetail() { $('#detail-modal').prop('hidden', true); }
  function toast(message) { $('#toast').text(message).addClass('is-visible'); setTimeout(function () { $('#toast').removeClass('is-visible'); }, 2200); }
  function route() { const requested = location.hash.slice(1) || 'inbox'; state.route = labels[requested] ? requested : 'inbox'; state.filter = 'all'; render(); }

  $(function () {
    render(); $(window).on('hashchange', route);
    $('#capture-button,#empty-capture').on('click', openCapture); $('#close-capture').on('click', closeCapture); $('#capture-modal').on('click', function (e) { if (e.target === this) closeCapture(); });
    $('.type-chip').on('click', function () { state.captureType = $(this).data('type'); $('.type-chip').removeClass('is-active'); $(this).addClass('is-active'); });
    $('#capture-form').on('submit', function (e) { e.preventDefault(); const text = $.trim($('#capture-input').val()); if (!text) return; const type = state.captureType; state.memories.unshift({ id: 'm' + Date.now(), type: type === 'image' ? 'image' : type, title: type === 'link' ? text.replace(/^https?:\/\//, '').split('/')[0] : text.split('\n')[0].slice(0, 58), text: text, source: type === 'link' ? 'Saved link' : 'Just now', favorite: false, status: 'inbox', created: Date.now() }); persist(); closeCapture(); state.route = 'inbox'; history.replaceState(null, '', '#inbox'); render(); toast('Saved to your inbox'); });
    $(document).on('click', '[data-favorite]', function (e) { e.stopPropagation(); const memory = state.memories.find(function (m) { return m.id === $(e.currentTarget).data('favorite'); }); if (memory) { memory.favorite = !memory.favorite; persist(); render(); toast(memory.favorite ? 'Added to favorites' : 'Removed from favorites'); } });
    $(document).on('click', '.memory-card,.list-row', function () { openDetail($(this).data('id')); });
    $(document).on('click', '[data-detail-action]', function () { const id = $(this).data('id'); const memory = state.memories.find(function (m) { return m.id === id; }); const action = $(this).data('detail-action'); if (!memory) return; if (action === 'delete') { state.memories = state.memories.filter(function (m) { return m.id !== id; }); persist(); closeDetail(); render(); toast('Memory deleted'); } else if (action === 'archive') { memory.status = memory.status === 'archive' ? 'inbox' : 'archive'; persist(); closeDetail(); render(); toast(memory.status === 'archive' ? 'Moved to archive' : 'Restored to inbox'); } else { memory.favorite = !memory.favorite; persist(); openDetail(id); render(); toast(memory.favorite ? 'Added to favorites' : 'Removed from favorites'); } });
    $('#search-input').on('input', function () { const query = $.trim($(this).val()).toLowerCase(); if (!query) return $('#search-results').html('<p class="search-hint">Search across your saved thoughts, links, and images.</p>'); const matches = state.memories.filter(function (m) { return [m.title, m.text, m.source, m.type].join(' ').toLowerCase().indexOf(query) !== -1; }); $('#search-results').html(matches.length ? matches.map(function (m) { return '<button class="search-result" type="button" data-search-id="' + m.id + '"><span class="result-mark">' + (m.type === 'link' ? '↗' : '○') + '</span><span><strong>' + escape(m.title) + '</strong><small>' + escape(m.source) + '</small></span><span class="result-arrow">↵</span></button>'; }).join('') : '<p class="search-hint">No memories match that search.</p>'); });
    $(document).on('click', '[data-search-id]', function () { closeSearch(); openDetail($(this).data('search-id')); });
    $('.filter-pill').on('click', function () { state.filter = $(this).data('filter'); $('.filter-pill').removeClass('is-selected'); $(this).addClass('is-selected'); render(); });
    $('.toggle-button').on('click', function () { state.view = $(this).data('view'); $('.toggle-button').removeClass('is-selected'); $(this).addClass('is-selected'); render(); });
    $('#sort-button').on('click', function () { state.sort = state.sort === 'recent' ? 'oldest' : 'recent'; $(this).html((state.sort === 'recent' ? 'Recently added' : 'Oldest first') + ' <span>⌄</span>'); render(); });
    $('#search-button').on('click', openSearch); $('#help-button').on('click', function () { toast('Capture anything. Find it when you need it.'); }); $('#profile-button').on('click', function () { toast('Your workspace is local-first.'); });
    $('#close-search').on('click', closeSearch); $('#close-detail').on('click', closeDetail); $('#search-modal,#detail-modal').on('click', function (e) { if (e.target === this) $(this).prop('hidden', true); });
    $(document).on('keydown', function (e) { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openCapture(); } if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'p') { e.preventDefault(); openSearch(); } if (e.key === 'Escape') { closeCapture(); closeSearch(); closeDetail(); } });
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(function () {});
  });
})(jQuery);
