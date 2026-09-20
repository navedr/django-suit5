(function ($) {

    // Register callbacks to perform after inline has been added
    Suit.after_inline = function () {
        var functions = {};
        var register = function (fn_name, fn_callback) {
            functions[fn_name] = fn_callback;
        };

        var run = function (inline_prefix, row) {
            for (var fn_name in functions) {
                functions[fn_name](inline_prefix, row);
            }
        };

        return {
            register: register,
            run: run
        };
    }();

    // Backwards compatiblity
    SuitAfterInline = Suit.after_inline;

    /**
     * Fixed submit buttons.
     */
    $.fn.suit_fixed = function () {
        $(this).each(function () {
            // extra_offset: 70 (60 Footer height + 10 top offset)
            var $fixed_item = $(this), pos = $fixed_item.offset(), extra_offset = 70;
            $(window).on('scroll.sl resize.sl load.sl', function (e) {
                var $win = $(this), scroll_top = $win.scrollTop();
                if ($fixed_item.height() < $win.height() &&
                    scroll_top > (pos.top - 10) &&
                    $fixed_item.height() < $win.height()) {
                    !$fixed_item.hasClass('fixed') && $fixed_item.addClass('fixed');
                    var max_top = Math.min(10, $(document).height() - $fixed_item.height() - scroll_top - extra_offset);
                    $fixed_item.css('top', max_top + 'px');
                }
                else if (scroll_top <= (pos.top - 10) &&
                    $fixed_item.hasClass('fixed')) {
                    $fixed_item.removeClass('fixed');
                }
            });

            $(window).trigger('scroll.sl');
        });
    };


    /**
     * Search filters - submit only changed fields
     */
    $.fn.suit_search_filters = function () {
        $(this).change(function () {
            var $field = $(this);
            var $option = $field.find('option:selected');
            var select_name = $option.data('name');
            if (select_name) {
                $field.attr('name', select_name);
            } else {
                $field.removeAttr('name');
            }
            // Handle additional values for date filters
            var additional = $option.data('additional');
            if (additional) {
                var hidden_id = $field.data('name') + '_add';
                var $hidden = $('#' + hidden_id);
                if (!$hidden.length) {
                    $hidden = $('<input/>').attr('type', 'hidden').attr('id', hidden_id);
                    $field.after($hidden);
                }
                additional = additional.split('=');
                $hidden.attr('name', additional[0]).val(additional[1])
            }
        });
        $(this).trigger('change');
    };

    /**
     * Linked select - shows link to related item after Select
     */
    $.fn.suit_linked_select = function () {

        var get_link_name = function ($select) {
            var text = $select.find('option:selected').text();
            return text && $select.val() ? text + '' : '';
        };

        var get_url = function ($add_link, $select) {
            var value = $select.val();
            return $add_link.attr('href').split('?')[0] + '../' + value + '/';
        };

        var add_link = function ($select) {
            var $add_link = $select.next();
            if ($add_link.hasClass('add-another')) {
                var $link = $add_link.next('a');
                if (!$link.length) {
                    $link = $('<a/>').addClass('linked-select-link');
                    $add_link.after($link).after(' &nbsp; ');
                }
                $link.text(get_link_name($select));
                $link.attr('href', get_url($add_link, $select));
            }
        };

        $(this).each(function () {
            add_link($(this));
        });

        $(document).on('change', this.selector, function () {
            add_link($(this));
        });
    };

    /**
     * Content tabs
     */
    $.fn.suit_form_tabs = function () {

        var $tabs = $(this);
        var tab_prefix = $tabs.data('tab-prefix');
        if (!tab_prefix)
            return;

        var $tab_links = $tabs.find('a');

        function tab_contents($link) {
            return $('.' + tab_prefix + '-' + $link.attr('href').replace('#', ''));
        }

        function activate_tabs() {
            // Init tab by error, by url hash or init first tab
            if (window.location.hash) {
                var found_error;
                $tab_links.each(function () {
                    var $link = $(this);
                    if (tab_contents($link).find('.error').length != 0) {
                        $link.addClass('error');
                        $link.trigger('click');
                        found_error = true;
                    }
                });
                !found_error && $($tabs).find('a[href=\\' + window.location.hash + ']').click();
            } else {
                $tab_links.first().trigger('click');
            }
        }

        $tab_links.click(function () {
            var $link = $(this);
            $link.parent().parent().find('.active').removeClass('active');
            $link.parent().addClass('active');
            $('.' + tab_prefix).removeClass('show').addClass('d-none');
            tab_contents($link).removeClass('d-none').addClass('show')
        });

        activate_tabs();
    };

    /**
     * Avoids double-submit issues in the change_form.
     */
    $.fn.suit_form_debounce = function () {
        var $form = $(this),
            $saveButtons = $form.find('.submit-row button'),
            submitting = false;

        $form.submit(function () {
            if (submitting) {
                return false;
            }

            submitting = true;
            $saveButtons.addClass('disabled');

            setTimeout(function () {
                $saveButtons.removeClass('disabled');
                submitting = false;
            }, 5000);
        });
    };

    /**
     * Make Suit date/time widget icons trigger Django's calendar/clock
     */
    $.fn.suit_date_widget = function () {
        $(this).on('click', '.suit-date .add-on, .suit-time .add-on', function (e) {
            e.preventDefault();
            e.stopPropagation();
            var $addOn = $(this);
            var $wrapper = $addOn.closest('.suit-date, .suit-time');

            // Find the Django-added calendar/clock link
            var $shortcutsSpan = $wrapper.find('.datetimeshortcuts');
            if ($shortcutsSpan.length) {
                // Click the icon link (last anchor in shortcuts span)
                var $iconLink = $shortcutsSpan.find('a:last');
                if ($iconLink.length) {
                    $iconLink[0].click();
                }
            }
        });
    };

    /**
     * Offcanvas - close when clicking nav links (mobile navigation)
     */
    $.fn.suit_offcanvas_nav = function () {
        var $offcanvas = $(this);
        var offcanvasEl = $offcanvas[0];
        if (!offcanvasEl) return;

        // Get Bootstrap offcanvas instance
        var bsOffcanvas = bootstrap.Offcanvas.getOrCreateInstance(offcanvasEl);

        // Close offcanvas when clicking a nav link (not a collapse toggle)
        $offcanvas.on('click', '.nav-link:not([data-bs-toggle="collapse"])', function () {
            bsOffcanvas.hide();
        });
    };

    // Filter only rendered menu labels; this never submits a search request.
    $.fn.suit_nav_filter = function () {
        return this.each(function () {
            var input = this;
            var nav = document.getElementById(input.getAttribute('data-nav-filter'));
            if (!nav) return;
            var items = Array.from(nav.querySelectorAll(':scope > .nav > .nav-item'));
            var empty = nav.querySelector('.nav-filter-empty');
            var savedExpanded = new Map();
            function label(item) {
                var text = item.querySelector(':scope > .nav-link > span');
                return text ? text.textContent.toLocaleLowerCase() : '';
            }
            function filter() {
                var query = input.value.trim().toLocaleLowerCase();
                var active = query.length > 0;
                if (active && !nav.classList.contains('nav-filtering')) {
                    nav.dispatchEvent(new Event('suit:filter-start'));
                    nav.querySelectorAll('.nav-link-parent').forEach(function (toggle) {
                        savedExpanded.set(toggle, {
                            expanded: toggle.getAttribute('aria-expanded'),
                            collapse: toggle.getAttribute('data-bs-toggle')
                        });
                        // Bootstrap delegates clicks in the capture phase on document.
                        // Disable its trigger while filtering to preserve collapse state.
                        toggle.removeAttribute('data-bs-toggle');
                    });
                }
                nav.classList.toggle('nav-filtering', active);
                var matches = 0;
                items.forEach(function (item) {
                    if (item.classList.contains('separator')) {
                        item.hidden = active;
                        return;
                    }
                    var parentMatch = label(item).indexOf(query) !== -1;
                    var children = Array.from(item.querySelectorAll('.nav-submenu > .nav-item'));
                    var childMatch = false;
                    children.forEach(function (child) {
                        var visible = !active || parentMatch || label(child).indexOf(query) !== -1;
                        child.hidden = !visible;
                        childMatch = childMatch || visible;
                    });
                    item.hidden = active && !parentMatch && !childMatch;
                    if (!item.hidden) matches++;
                    var toggle = item.querySelector('.nav-link-parent');
                    if (toggle && active) toggle.setAttribute('aria-expanded', String(!item.hidden));
                });
                if (empty) empty.hidden = !active || matches > 0;
                if (!active) {
                    savedExpanded.forEach(function (value, toggle) {
                        toggle.setAttribute('aria-expanded', value.expanded);
                        if (value.collapse !== null) toggle.setAttribute('data-bs-toggle', value.collapse);
                    });
                    savedExpanded.clear();
                    nav.dispatchEvent(new Event('suit:filter-end'));
                }
            }
            // Matching groups stay open until the filter is cleared.
            nav.addEventListener('click', function (event) {
                if (nav.classList.contains('nav-filtering') && event.target.closest('.nav-link-parent')) {
                    event.preventDefault();
                    event.stopImmediatePropagation();
                }
            }, true);
            input.addEventListener('input', filter);
            input.addEventListener('keydown', function (event) {
                if (event.key === 'Escape') {
                    event.preventDefault();
                    event.stopPropagation();
                    input.value = '';
                    filter();
                }
            });
            filter();
        });
    };

    // Desktop flyouts keep Bootstrap collapse behavior on touch devices.
    $.fn.suit_nav_flyouts = function () {
        var nav = this[0];
        if (!nav) return;
        var desktop = window.matchMedia('(min-width: 992px) and (hover: hover) and (pointer: fine)');
        var openItem = null, timer;
        function flyoutsEnabled() { return desktop.matches && !nav.classList.contains('nav-filtering'); }
        var items = Array.from(nav.querySelectorAll(':scope > .nav > .nav-item'));
        function close() {
            clearTimeout(timer);
            if (!openItem) return;
            openItem.classList.remove('flyout-open');
            openItem.querySelector('.nav-link-parent').setAttribute('aria-expanded', 'false');
            openItem = null;
        }
        function position() {
            if (!openItem) return;
            var panel = openItem.querySelector('.collapse');
            var rect = openItem.getBoundingClientRect();
            panel.style.left = Math.max(8, Math.min(rect.right, window.innerWidth - panel.offsetWidth - 8)) + 'px';
            panel.style.top = Math.max(8, Math.min(rect.top, window.innerHeight - panel.offsetHeight - 8)) + 'px';
        }
        function open(item) {
            clearTimeout(timer);
            if (item.classList.contains('nav-current')) {
                close();
                return;
            }
            if (openItem !== item) close();
            openItem = item;
            item.classList.add('flyout-open');
            item.querySelector('.nav-link-parent').setAttribute('aria-expanded', 'true');
            position();
        }
        items.forEach(function (item) {
            var toggle = item.querySelector('.nav-link-parent');
            if (!toggle) return;
            item.addEventListener('mouseenter', function () { if (flyoutsEnabled()) open(item); });
            item.addEventListener('mouseleave', function () {
                if (flyoutsEnabled()) timer = setTimeout(close, 180);
            });
            item.addEventListener('focusout', function (event) {
                if (flyoutsEnabled() && !item.contains(event.relatedTarget)) close();
            });
            toggle.addEventListener('click', function (event) {
                if (!flyoutsEnabled()) return;
                event.preventDefault();
                event.stopPropagation();
                open(item);
            });
            item.addEventListener('keydown', function (event) {
                if (!flyoutsEnabled()) return;
                if (event.key === 'Escape' || event.key === 'ArrowLeft') {
                    event.preventDefault(); close(); toggle.focus();
                } else if (event.target === toggle && ['ArrowRight', 'ArrowDown', ' '].indexOf(event.key) !== -1) {
                    event.preventDefault(); open(item);
                    item.querySelector('.nav-submenu .nav-link').focus();
                }
            });
        });
        function sync() {
            close();
            nav.classList.toggle('desktop-flyouts', desktop.matches);
            items.forEach(function (item) {
                var toggle = item.querySelector('.nav-link-parent');
                if (!toggle) return;
                var panel = item.querySelector('.collapse');
                var current = !!panel.querySelector('.nav-link.active');
                item.classList.toggle('nav-current', current);
                panel.style.left = ''; panel.style.top = '';
                toggle.setAttribute('aria-expanded', nav.classList.contains('nav-filtering') ? String(!item.hidden) :
                    (desktop.matches ? String(current) : String(panel.classList.contains('show'))));
            });
        }
        nav.addEventListener('suit:filter-start', close);
        nav.addEventListener('suit:filter-end', sync);
        desktop.addEventListener('change', sync);
        window.addEventListener('resize', position);
        window.addEventListener('scroll', position, true);
        document.addEventListener('click', function (event) { if (!nav.contains(event.target)) close(); });
        sync();
    };

    /**
     * Initialize nav collapse state - expand only menu containing active link
     */
    $.fn.suit_nav_collapse_init = function () {
        $(this).each(function () {
            var $nav = $(this);

            // Collapse all menus first
            $nav.find('[data-bs-toggle="collapse"]').each(function () {
                var $toggle = $(this);
                var targetId = $toggle.attr('href') || $toggle.data('bs-target');
                if (!targetId) return;

                var $target = $(targetId);

                // Check if this submenu contains an active link
                var hasActiveLink = $target.find('.nav-link.active').length > 0;

                if (hasActiveLink) {
                    // Expand this menu
                    $target.addClass('show');
                    $toggle.attr('aria-expanded', 'true');
                } else {
                    // Collapse this menu
                    $target.removeClass('show');
                    $toggle.attr('aria-expanded', 'false');
                }
            });
        });
    };

    $(function () {

        // Fixed submit buttons
        $('.inner-right-column').suit_fixed();

        // Show link to related item after Select
        $('.linked-select').suit_linked_select();

        // Handle change list filter null values
        $('.search-filter').suit_search_filters();

        // Make date/time widget icons clickable
        $(document).suit_date_widget();

        // Mobile offcanvas navigation
        $('#sidebarOffcanvas').suit_offcanvas_nav();

        // Initialize nav collapse state - expand only active menu
        $('.left-nav').suit_nav_collapse_init();
        $('#suit-left .left-nav').suit_nav_flyouts();
        $('[data-nav-filter]').suit_nav_filter();

    });

}(Suit.$));
