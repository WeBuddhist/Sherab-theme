/**
 * Course bookmarks page: puts each lesson's title on its own line and adds
 * numbered page buttons.
 *
 * Titles: the platform draws a bookmark as one line, "Section > Subsection > Lesson",
 * with an arrow icon between the parts. This splits the last part (the lesson)
 * from the rest so bookmarks.css can style them apart. The text and its order
 * stay the same. Without this script the line simply shows as one piece.
 *
 * Page buttons: the platform draws Previous, a box to type a page number in,
 * and Next. This adds the numbers used on the catalog and wishlist pages. A
 * number fills in the platform's box, so the platform still changes the page.
 */
(function () {
  'use strict';

  function splitTitle(heading) {
    var arrows = heading.querySelectorAll('.fa-caret-right');
    if (!arrows.length || heading.querySelector('.bookmark-lesson')) {
      return;
    }

    // After the last arrow comes a screen reader "-", then the lesson title.
    var separator = arrows[arrows.length - 1].nextElementSibling;
    if (!separator || !separator.classList.contains('sr')) {
      return;
    }

    var lesson = document.createElement('span');
    lesson.className = 'bookmark-lesson';
    while (separator.nextSibling) {
      lesson.appendChild(separator.nextSibling);
    }

    var path = document.createElement('span');
    path.className = 'bookmark-path';
    while (heading.firstChild) {
      path.appendChild(heading.firstChild);
    }

    heading.appendChild(path);
    heading.appendChild(lesson);
  }

  // The page numbers to show, from 1, with null for "...": the same choice as
  // Paragon's Pagination (getPaginationRange) makes on the other pages.
  function pageRange(current, total) {
    var length = Math.min(total, 7);
    var start = Math.min(Math.max(0, current - 1 - Math.ceil(length / 2)), total - length);
    var range = [];
    for (var i = 1; i <= length; i += 1) {
      range.push(start + i);
    }
    if (range[0] !== 1) {
      range[0] = 1;
      range[1] = null;
    }
    if (range[length - 1] !== total) {
      range[length - 1] = total;
      range[length - 2] = null;
    }
    return range;
  }

  // What to focus after the redraw, which removes the button just used.
  var focusNext = null;

  function addPages(nav) {
    var platformPage = nav.querySelector('.nav-item.page');
    var input = nav.querySelector('.page-number-input');
    var current = parseInt((nav.querySelector('.current-page') || {}).textContent, 10);
    var total = parseInt((nav.querySelector('.total-pages') || {}).textContent, 10);
    if (!platformPage || !input || !current || !(total > 1) || nav.querySelector('.bookmark-pages')) {
      return;
    }

    function goTo(page) {
      input.value = page;
      input.dispatchEvent(new Event('change', { bubbles: true }));
    }

    var pages = document.createElement('div');
    pages.className = 'bookmark-pages';
    pageRange(current, total).forEach(function (page) {
      var item = document.createElement(page ? 'button' : 'span');
      item.className = page ? 'bookmark-page' : 'bookmark-pages-gap';
      item.textContent = page || '\u2026';
      if (page) {
        item.type = 'button';
        item.addEventListener('click', function () { goTo(page); });
      }
      if (page === current) {
        item.setAttribute('aria-current', 'page');
      }
      pages.appendChild(item);
    });

    var menu = document.createElement('div');
    menu.className = 'bookmark-pages-menu';
    var words = document.createElement('span');
    words.setAttribute('aria-hidden', 'true');
    words.textContent = current + ' ' + (window.gettext ? window.gettext('of') : 'of') + ' ' + total;
    var select = document.createElement('select');
    var label = nav.querySelector('.page-number-label');
    select.setAttribute('aria-label', label ? label.textContent.trim() : words.textContent);
    for (var i = 1; i <= total; i += 1) {
      select.add(new Option(i, i, i === current, i === current));
    }
    select.addEventListener('change', function () {
      var page = select.value;
      select.value = current; // Stays right if the page fails to load.
      focusNext = 'select';
      goTo(page);
    });
    menu.appendChild(words);
    menu.appendChild(select);

    platformPage.after(pages, menu);
  }

  function update(results) {
    results.querySelectorAll('.list-item-breadcrumbtrail').forEach(splitTitle);
    results.querySelectorAll('.pagination').forEach(addPages);
  }

  var results = document.querySelector('.course-bookmarks .courseware-results');
  if (!results) {
    return;
  }

  // Only for the keyboard (detail is 0): a mouse user needs no focus ring.
  results.addEventListener('click', function (event) {
    var button = event.target.closest('.pagination button');
    if (button) {
      focusNext = event.detail ? null
        : ['.previous-page-link', '.next-page-link'].find(function (s) { return button.matches(s); })
          || '.bookmark-page[aria-current]';
    }
  }, true);

  update(results);
  // The platform redraws the list when it loads and on every page change, and
  // the page buttons on their own just before that.
  new MutationObserver(function (changes) {
    update(results);
    if (focusNext && changes.some(function (change) { return change.target === results; })) {
      var next = results.querySelector('.pagination ' + focusNext);
      focusNext = null;
      if (next) {
        next.focus({ preventScroll: true });
      }
    }
  }).observe(results, { childList: true, subtree: true });
}());
