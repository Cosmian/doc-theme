/* Make no-link section headers expand/collapse the subtree on click.
   mdBook renders SUMMARY.md entries with an empty href as a <span> inside
   .chapter-link-wrapper instead of an <a>, so they have no default click
   behaviour. This proxies those clicks to the sibling
   <a class="chapter-fold-toggle"> that mdBook's own book.js already handles
   for fold/unfold. */
(function () {
    'use strict';
    document.addEventListener('DOMContentLoaded', function () {
        document.querySelectorAll('.chapter li.chapter-item > .chapter-link-wrapper > span').forEach(function (title) {
            var toggle = title.parentElement.parentElement.querySelector('a.chapter-fold-toggle');
            if (!toggle) return;
            title.addEventListener('click', function () {
                toggle.click();
            });
        });
    });
}());
