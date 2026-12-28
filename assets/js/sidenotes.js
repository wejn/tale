/*
 * @author: Kaushik Gopal
 * @author: Michal Jirku
 *
 * A jQuery function that displays the footnotes
 * on the side (sidenotes) for easier reading.
 *
 * This is as recommended by Edward Tufte's style sidenotes:
 * https://edwardtufte.github.io/tufte-css/#sidenotes
 *
 * ---
 *
 *  Changelog:
 *  - 2026-12-28, Gemini (obo Michal Jirku)
 *    - use ResizeObserver
 *    - improve margin (width) calculation so the horiz scrollbar stops showing
 *    - sidenote / footnote hashchange handling
 *  - 2020-12-26, Michal Jirku
 *    - switch to resizing (rather than removing and re-initializing)
 *    - run resize triggers via setInterval and from resize/font hooks
 *    - setInterval finally fixes iOS sizing issues for stlviewer
 *    - remove bunch of "global" vars
 *  - 2020-11-23, Michal Jirku
 *    - make sidenotes flexible width
 *    - make sidenotes not overlap one another
 *    - make sidenotes reload on font load (to help with &previous)
 *    - make sidenotes compatible with multiple links to the same note
 *  - 2020-09-07, Kaushik Gopal
 *    - initial version from https://blog.jkl.gg/jekyll-footnote-tufte-sidenote/
 *
 */
(function () {
    const MIN_WIDTH = 160;   // below this, hide sidenotes & show bottom footnotes
    const MAX_WIDTH = 320;   // cap width on ultrawide monitors
    const MARGIN_LEFT = 20;  // matches .sidenote margin-left in _sidenote.scss
    const RIGHT_GUTTER = 16; // breathing room from viewport right edge

    function getRightSpace() {
        const $main = $("main");
        const mainRight = $main.offset().left + $main.outerWidth();
        return {
            mainRight: mainRight,
            avail: document.documentElement.clientWidth - mainRight - MARGIN_LEFT - RIGHT_GUTTER,
        };
    }

    function showSidenote(index, sup, fnli, prev) {
        const content = fnli.eq(index).html();
        const div = $(document.createElement("div"));
        div.html('<span class="sidenote-header">' + (index + 1) + ". </span>" + content);
        div.addClass("sidenote");

        const link = sup.find("a")[0];
        if (link && link.hash) {
            div.data("fn-hash", link.hash);
        }

        sup.hover(function () {
            div.addClass("sidenote-hover");
        }, function () {
            div.removeClass("sidenote-hover");
        });

        const sizeit = function () {
            const { mainRight, avail } = getRightSpace();
            if (avail < MIN_WIDTH) {
                div.hide();
                return;
            }
            div.show();

            const position = sup.offset();
            const minh = prev ? prev.position().top + prev.outerHeight() + 5 : 0;

            div.css({
                "position": "absolute",
                "left": mainRight,
                "top": Math.max(minh, position.top),
                "width": Math.min(avail, MAX_WIDTH),
            });
        };

        $(document.body).append(div);
        div.data("sizing-func", sizeit);
        return div;
    }

    $(window).on("load", function () {
        const fnli = $(".footnotes").find("ol li");

        let prev = null;
        // kramdown
        $("sup[role='doc-noteref']").each(function (index, el) {
            prev = showSidenote(el.textContent - 1, $(this), fnli, prev);
        });
        // commonmark
        $("sup[class='footnote-ref']").each(function (index, el) {
            prev = showSidenote(el.textContent - 1, $(this), fnli, prev);
        });

        const updateNotes = function () {
            const { avail } = getRightSpace();
            if (avail >= MIN_WIDTH) {
                $(".footnotes").hide();
            } else {
                $(".footnotes").show();
            }
            $(".sidenote").each(function () {
                $(this).data("sizing-func")();
            });
        };

        updateNotes();
        $(window).resize(updateNotes);

        if (window.ResizeObserver) {
            new ResizeObserver(updateNotes).observe(document.querySelector("main"));
        } else {
            setInterval(updateNotes, 3000);
        }

        if (document.fonts) {
            document.fonts.onloadingdone = updateNotes;
        }

        // Hash handling
        const syncTarget = function () {
            const hash = window.location.hash;
            $(".sidenote").each(function () {
                const $s = $(this);
                $s.toggleClass("sidenote-active", !!hash && $s.data("fn-hash") === hash);
            });
        };

        syncTarget();
        $(window).on("hashchange", syncTarget);
    });
})();
