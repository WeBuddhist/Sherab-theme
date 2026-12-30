/**
 * Course bookmarks page: puts each lesson's title on its own line.
 *
 * The platform draws a bookmark as one line, "Section > Subsection > Lesson",
 * with an arrow icon between the parts. This splits the last part (the lesson)
 * from the rest so bookmarks.css can style them apart. The text and its order
 * stay the same. Without this script the line simply shows as one piece.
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

  function splitAll(results) {
    results.querySelectorAll('.list-item-breadcrumbtrail').forEach(splitTitle);
  }

  var results = document.querySelector('.course-bookmarks .courseware-results');
  if (!results) {
    return;
  }

  splitAll(results);
  // The platform redraws the list when it loads and on every page change.
  new MutationObserver(function () { splitAll(results); }).observe(results, { childList: true });
}());
