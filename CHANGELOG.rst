Changelog
=========

Only important changes are mentioned below. See `commit log <https://github.com/darklow/django-suit/commits/develop>`_, `closed issues <https://github.com/darklow/django-suit/issues?direction=desc&sort=updated&state=closed>`_ and `closed pull
requests <https://github.com/darklow/django-suit/pulls?q=sort%3Aupdated-desc+is%3Apr+is%3Aclosed>`_ for full changes.

v1.0.0
--------------------

* [Breaking] Requires Django 5.2+ and Python 3.12+. Projects on older Django stay on 0.3.x.
* Tested on Django 5.2, 6.0 and 6.1 with Python 3.12 to 3.14.
* [Fix] ``submit_line.html`` now renders Django's ``Close`` link and the
  ``Save and view`` label for view-only users, and only shows ``Delete`` for existing objects.
* [Fix] List actions work with the ``actions.js`` Django has shipped since 3.1: the "select all" checkbox, the
  selected counter and "Select all N across pages" show again, and lists no longer log ``actions is not a function``.
* [Fix] Date and time fields match the other fields on Django 6.1, which renders their label as a ``legend`` and the
  calendar and clock icons as buttons.
* [Fix] Django's "view related" link is styled like the other related-object links.
* Removed compatibility code for Django < 5.2 from the Python modules and admin templates.

v0.3.15
--------------------

* [Feature] Optional ``MENU_FILTER`` replaces sidebar search with live navigation
  filtering on desktop and mobile. Matching groups and children appear inline;
  clearing the filter restores the previous navigation state. Defaults to off
  and takes precedence over ``SEARCH_URL`` when enabled.
* [UI] Compact navigation filter with an aligned native clear button.

v0.3.14
--------------------

* [Feature] New ``--suit-nav-rail-bg`` variable recolours the left navigation rail in one
  declaration. The rail is painted in two places -- ``#suit-left`` itself, which is a flex item
  and so only ever as tall as the taller of the nav and the page content, and a gradient on
  ``#wrap`` that continues it down the rest of the page. Overriding the background of
  ``#suit-left`` alone therefore repainted only the top of the rail and left the theme colour
  showing below it on any short page, with nothing to indicate why. Both now resolve the same
  variable, which defaults to ``--suit-box-bg``, so existing themes are unchanged. Set it at
  ``:root`` rather than on ``#suit-left``, since the gradient sits on an ancestor.

v0.3.13
--------------------

* [Fix] A variant-less ``.btn`` has a default appearance again. Bootstrap 5's ``.btn`` is a
  transparent base that expects ``.btn-primary`` and friends, so plain ``.btn`` markup rendered
  as bare text -- including the "Go" button in this theme's own ``admin/actions.html``, and
  anything carried over from Bootstrap 2 where ``.btn`` was a finished button. Buttons that do
  carry a variant are untouched: the rule excludes each variant by name (so the ``.btn-sm`` /
  ``.btn-lg`` size modifiers still get the default look) and sits in ``:where()``, leaving it
  no stronger than plain ``.btn`` for a project to override.

v0.3.12
--------------------

* [Feature] ``MENU_ICONS`` entries keyed by ``"app.model"`` now give icons to models the MENU
  never names -- those contributed automatically by an app listed as ``{'app': 'x'}``. Listing
  such models explicitly to give each an icon would work, but the app would then stop
  contributing models added to it later. An icon set on the entry still wins.

v0.3.11
--------------------

* [Feature] MENU model entries accept an ``icon``, as the app entries already did. The key was
  missing from ``ensure_model_keys()`` so it never reached the template, and the submenu loop
  rendered the label alone -- there was no way to put an icon on a sub-item. An entry without
  one renders no markup, so existing menus are unchanged.

v0.3.10 (unreleased)
--------------------

* [Fix] Suit5's global ``ModelAdmin`` defaults are applied during ``django.setup()`` instead of
  whenever ``suit5.config`` first happened to be imported. They are import-time side effects in
  that module, and nothing pulled it in at startup -- the template tags did, *during* the first
  changelist render, by which point ``ModelAdmin.changelist_view`` had already read
  ``actions_on_top`` and ``list_per_page`` into the context. So the first changelist after every
  process start or autoreload drew its action bar above the table and paginated with Django's
  default instead of ``SUIT_CONFIG['LIST_PER_PAGE']``; a refresh appeared to "fix" it.
* [Tests] Added ``suit5.tests.appload``, which probes a fresh interpreter (the check cannot fail
  once any other test has imported ``suit5.config``) to assert the defaults are in place before
  any request is served.

v0.3.9
--------------------

* [Fix] Corrected the Glyphicon compatibility layer, where 59 of 96 mappings pointed at
  the wrong Bootstrap Icons glyph. Most visibly ``.icon-calendar`` -- used by
  ``SuitDateWidget`` -- rendered ``bi-calendar-x-fill``, putting an X on every date field
  in the admin. Bootstrap Icons assigns codepoints alphabetically, so an upstream bump
  shifts every codepoint after the inserted icon and a hand-written table of ``\f1f4``
  literals silently rots.
* [Feature] ``scss/_icons.scss`` is now generated by ``npm run build:icons`` from a
  name-keyed map in ``scripts/gen-icons-scss.js``, resolving codepoints from the
  installed ``bootstrap-icons`` package at build time. Unknown icon names and
  duplicate legacy classes fail the build instead of producing a wrong glyph.
* [Fix] ``.date-icon`` in ``ui/_form.scss`` carried the same stale codepoint, so Django's
  own date shortcut icon drew ``bi-calendar-x-fill`` too.
* [Fix] The date/time widgets no longer hide Django's ``.datetimeshortcuts``. Hiding the
  span removed the "Today"/"Now" links and also misplaced the picker: ``DateTimeShortcuts``
  positions ``calendarbox``/``clockbox`` from the icon link's ``findPosX``/``findPosY``, and a
  ``display: none`` link measures ``(0, 0)``, so the popup opened at the top of the page.
  The icon link now stays in the layout and is styled as the widget's button, with the
  decorative ``.add-on`` shown only until Django replaces it.
* [Fix] The date/time button is flush with the input again and matches its height. Both it
  and ``.add-on`` now stretch to the input, and the shortcuts span is no longer reordered --
  reordering jumped it past anything a project appends to the widget, which detached the
  button from the input and left the appended control sitting between the two.
* [Fix] Calendar day numbers are centered again. Django builds the popup as
  ``class="calendarbox module"``, so the dashboard defaults in ``ui/_actionlist.scss``
  (``.module table th, td``) outranked ``.calendar td`` and left-aligned the grid, re-padded
  its cells and drew an extra border under every row. Those defaults now skip
  ``.calendarbox``/``.clockbox``, which also retires the ``!important`` padding in
  ``ui/_calendar.scss`` that had been added to fight the same collision. The exclusion uses
  ``:where()`` so it adds no specificity -- a bare ``:not()`` chain would make the rule strong
  enough to win fights it previously lost, starting with the changelist (also ``.module``),
  whose data header it would repaint light while the header text stayed white.
* [Fix] ``<select multiple>`` filters in the changelist search bar size themselves again.
  ``#changelist-search .search-container select`` pins ``height: 30px`` for the single-select
  filters, and at (1,1,1) it outranked the ``select[multiple] { height: auto }`` rule meant to
  exempt them -- a multi-select with ``size="8"`` collapsed to roughly one row and lost its
  width to ``width: 100%`` of a shrink-wrapping wrapper.
* [Fix] The search bar's "Keyword" label is visually hidden -- the input already carries the
  same word as its placeholder. It stays in the markup for screen readers and the for/id
  association.
* [Fix] Integer inputs take the shared ``--suit-control-width`` (220px) instead of a
  hardcoded 80px. Django renders ``IntegerField`` as ``<input type="number" class="vIntegerField">``,
  so the 80px rule and the themed ``input[type="number"]`` rule matched the same element at
  identical specificity and the winner came down to source order -- the token-driven rule was
  dead. Narrowing these fields again should raise specificity deliberately, not rely on
  which rule happens to come last.
* [Feature] Completed the Glyphicon compatibility map: it covered the 96 names django-suit's
  own templates used, leaving the rest of Bootstrap 2's set (``icon-bell``, ``icon-wrench``,
  ``icon-flag``, ``icon-briefcase``, ...) unmapped. An unmapped ``.icon-*`` is invisible rather
  than broken -- it still picks up the bootstrap-icons font and simply has no glyph -- so
  projects carrying 0.2.x markup lost icons silently. Now 154 legacy classes.
* [Feature] Added a Bootstrap 2/3 compatibility shim for ``.close`` (``ui/_compat.scss``).
  Bootstrap 5 renamed the dismiss control to ``.btn-close``, so leftover ``.close`` markup --
  react-bootstrap < 1.0 still emits it, as do templates carried over from django-suit 0.2.x --
  rendered as a bare browser button. It is also placed with both ``float`` and flex ``order``,
  since Bootstrap 5 made ``.modal-header`` a flex container where the original float is ignored
  and the button drifts to whatever position it holds in the DOM.
* [Tests] Added ``suit5.tests.icons``, which fails if any codepoint disagrees with
  ``bootstrap-icons.json`` -- anywhere in the SCSS tree, not just the generated map -- if a
  legacy class is mapped twice, or if the committed ``suit.css`` is stale relative to the SCSS.

v0.3.3 (2026-07-18)
--------------------

* [Fix] Django 5.x / Python 3.12 compatibility: replaced removed ``ugettext`` and
  ``admin.templatetags.admin_static`` imports in ``widgets.py``.
* [Fix] Removed dead Python 2 ``django.utils.six`` / ``basestring`` fallback in
  ``suit_menu.py`` that raised ``NameError`` on import under Python 3.
* [Fix] Replaced removed ``inspect.getargspec`` with ``getfullargspec`` in ``suit_list.py``.
* [Fix] Replaced removed ``{% load admin_static %}`` with ``{% load static %}`` across
  all shipped templates.
* [Fix] Replaced removed ``{% ifequal %}``/``{% endifequal %}`` tags with ``{% if %}``
  across all shipped templates.
* [Fix] Replaced the removed ``length_is`` template filter and updated admin pagination
  for Django's one-based page numbers.
* [Fix] Ignore inaccessible native menu models instead of crashing while deriving their URLs.
* [Fix] Corrected stale widget, sortable, CMS, and error-template paths from ``suit/``
  to ``suit5/``.
* [Feature] Custom ``AdminSite`` instances can select separate settings dictionaries with
  ``settings_name``; namespaced ``SUIT_CONFIG_<NAMESPACE>`` settings remain supported.
* [Feature] Added ``MENU_EXTRAS`` and callable menu permissions for optional integrations.
* [Fix] Render third-party form-based changelist filters with Suit5-compatible Bootstrap markup.
* [Tests] Modernized the bundled test project and URL configurations so the full suite runs.
* Verified with 126 tests and live admin page checks on Django 5.2.15 / Python 3.12.


v0.2.28 (2019-10-02)
--------------------

* [Fix] Django 2+ compatibility fixes.
* [Fix] Fix menu not being seen for newest Chrome.
* [Fix] Fixes by PR.


v0.2.26 (2018-02-24)
--------------------

* [Fix] Django 2.0 support.
* [Fix] Minor fixes by PR.


v0.2.25 (2017-03-30)
--------------------

* [Fix] Fixes missing original time/date widget icons.
* [Fix] Fixes missing menu when using with Django Channels.


v0.2.24 (2017-01-27)
--------------------

* [Fix] Sortable inlines required fields detection fix (related to jQuery update).
* [Fix] More precise SPAN selector not to mess up editors and other content in stacked inlines.


v0.2.23 (2016-12-06)
--------------------

* [Fix] Fieldset newlines fix, jQuery tab fix and few other minor bugs by PR.


v0.2.22 (2016-11-11)
--------------------

* [Fix] Upgrade to jQuery 2.2.4 when using Django >= 1.9


v0.2.21 (2016-08-18)
--------------------

* [Fix] Django 1.10 compatibility and Travis tests fixes


v0.2.20 (2016-08-09)
--------------------

* [Fix] Django 1.10 compatibility fixes `#526 <https://github.com/darklow/django-suit/pull/526>`_


v0.2.19 (2016-06-23)
--------------------

* [Fix] Multiple fixes by Pull Requests


v0.2.18 (2016-03-03)
--------------------

* [Fix] Django 1.9 time and date widgets fixes `#481 <https://github.com/darklow/django-suit/issues/481>`_


v0.2.18 (2016-03-03)
--------------------

* [Fix] Django 1.9 time and date widgets fixes `#481 <https://github.com/darklow/django-suit/issues/481>`_


v0.2.17 (2016-02-23)
--------------------

* [Fix] Django 1.9 and Python 3 Compatibility fixes.


v0.2.16 (2016-01-16)
--------------------

* [Fix] Django 1.9 Compatibility fixes.


v0.2.15 (2015-09-28)
--------------------

* [Fix] Multiple Django 1.8/1.9/1.10 DeprecationWarning and compatibility fixes.
* [Fix] Fixed bug with not showing login errors in Django>1.8 `#410 <https://github.com/darklow/django-suit/pull/410>`_
* [Fix] Menu fixes and improvements `#430 <https://github.com/darklow/django-suit/pull/430>`_
* [Fix] Reversion app support fixes `#424 <https://github.com/darklow/django-suit/pull/424>`_
* [Feature] New `before_suit_styles` block in base.html `#408 <https://github.com/darklow/django-suit/pull/408>`_


v0.2.14 (2015-07-23)
--------------------

* [Fix] Django 1.8/1.9 DeprecationWarning fixes. `#396 <https://github.com/darklow/django-suit/issues/396>`_ `#365 <https://github.com/darklow/django-suit/pull/365>`_ `#383 <https://github.com/darklow/django-suit/issues/383>`_
* [Feature] Django 1.8 show_change_link inlines parameter implementation. `#366 <https://github.com/darklow/django-suit/issues/366>`_
* [Fix] Fix issues related to Django 1.7 opts.module_name to opts.model_name transition. `#405 <https://github.com/darklow/django-suit/issues/405>`_
* [Fix] Add {% welcome-msg %} block around welcome message text. `#379 <https://github.com/darklow/django-suit/issues/379>`_


v0.2.13 (2015-04-22)
--------------------

* [Fix] Django 1.8 related fixes
* [Fix] Minor fixes and accepted PR: `#358 <https://github.com/darklow/django-suit/pull/358>`_ `#322 <https://github.com/darklow/django-suit/pull/322>`_ `#356 <https://github.com/darklow/django-suit/pull/356>`_ `#357 <https://github.com/darklow/django-suit/pull/357>`_ `#325 <https://github.com/darklow/django-suit/pull/325>`_ `#333 <https://github.com/darklow/django-suit/pull/333>`_ `#351 <https://github.com/darklow/django-suit/pull/351>`_ `#354 <https://github.com/darklow/django-suit/issues/354>`_ `#360 <https://github.com/darklow/django-suit/issues/360>`_
* [Tests] Fixed Django 1.8 and deprecated travis tests


v0.2.12 (2014-11-19)
--------------------

* [Fix] Raise an exception if inline fields are defined as tuple. `#302 <https://github.com/darklow/django-suit/pull/302>`_ [Thanks to @peterfarrell]
* [Fix] Fixes change_form first field focus. `#290 <https://github.com/darklow/django-suit/pull/290>`_ `#295 <https://github.com/darklow/django-suit/issues/295>`_ [Thanks to @cybersimon]
* [Fix] Django 1.7: Fix LinkedSelect if extra url args. `#310 <https://github.com/darklow/django-suit/issues/310>`_ `#294 <https://github.com/darklow/django-suit/issues/294>`_


v0.2.11 (2014-09-11)
--------------------

* [Fix] Django 1.7 compatibility fixes


v0.2.10 (2014-09-04)
--------------------

* [Fix] Fixes `#257 <https://github.com/darklow/django-suit/pull/257>`_ Fix for django-filer>=0.9.6 [Thanks to @mkutgt72]
* [Fix] Fixes `#266 <https://github.com/darklow/django-suit/pull/266>`_ Fixed issue where SortableGenericInlines would break whenever adding blank inline forms [Thanks to @sixthgear]
* [Fix] Fixes `#270 <https://github.com/darklow/django-suit/pull/270>`_ Use get_absolute_url() if the object has_absolute_url is True [Thanks to @stvbdn]


v0.2.9 (2014-06-20)
-------------------

* [Fix] Fixes `#240 <https://github.com/darklow/django-suit/issues/240>`_ Unable to save inline models with a FileField and "sortable" enabled.
* [Fix] Fixes `#232 <https://github.com/darklow/django-suit/issues/232>`_ Inline sortable error when model features only FKs


v0.2.8 (2014-04-22)
-------------------

* [Feature] Mark active search filters. Show label prefix in selected filter option. Closes `#207 <https://github.com/darklow/django-suit/issues/207>`_


v0.2.7 (2014-03-21)
-------------------

* [Feature] `Sortables <http://django-suit.readthedocs.org/en/develop/sortables.html>`_ for `StackedInline <http://djangosuit.com/admin/examples/kitchensink/3/>`_ and Generic inlines added. Closes `#137 <https://github.com/darklow/django-suit/issues/137>`_
* [Fix] Fixes `#209 <https://github.com/darklow/django-suit/issues/209>`_ Wrap jQuery autosize in Suit jQuery scope
* [Fix] Fixes `#206 <https://github.com/darklow/django-suit/pull/206>`_ Fixed exception when menu config is Unicode [Thanks to @kane-c]
* [Fix] Fixes `#90 <https://github.com/darklow/django-suit/issues/90>`_ Django test sometimes crashes, because of Django Suit
* [Fix] Fixes login template for custom user model `#200 <https://github.com/darklow/django-suit/pull/200>`_ [Thanks to @theskumar]


v0.2.6 (2014-02-14)
-------------------

* [Fix] Fixes `#190 <https://github.com/darklow/django-suit/issues/190>`_ Django 1.6 compatibility issue: Search fails in popups
* [Fix] Fixes `#198 <https://github.com/darklow/django-suit/pull/198>`_ Remove unknown variable: "onclick_attrib" [Thanks to @blueyed]
* [Fix] Fixes `#105 <https://github.com/darklow/django-suit/issues/105>`_ AdminSite detection support for various python/django versions
* [Fix] Fixes translation issues `#162 <https://github.com/darklow/django-suit/pull/162>`_  `#175 <https://github.com/darklow/django-suit/issues/175>`_


v0.2.5 (2013-09-30)
-------------------

* [Feature] JS: `#147 <https://github.com/darklow/django-suit/pull/147>`_ Avoiding double submit by disabling submit buttons on change form submit [Thanks to @adamJLev]
* [Fix] Fixes `#157 <https://github.com/darklow/django-suit/pull/157>`_ Inline template Django 1.6b4 compatibility issue [Thanks to @nliberg]
* [Fix] Fixes `#146 <https://github.com/darklow/django-suit/issues/146>`_, `#152 <https://github.com/darklow/django-suit/issues/152>`_ Issues related to Sortables
* [Fix] Fixes `#150 <https://github.com/darklow/django-suit/issues/150>`_ Incorrect menu is marked as active when multiple apps have models with same name
* [Fix] Fixes `#149 <https://github.com/darklow/django-suit/issues/149>`_ Moved bootstrap.min.js to the <head> to support bootstrap plugins by media js


v0.2.4 (2013-08-15)
-------------------

* [Fix] JS Fix preventing empty inline creation when saving inlines with blank inputs.
* [Fix] Fixes `#140 <https://github.com/darklow/django-suit/issues/140>`_ KeyError with latest MPTT library
* [Fix] Fixes `#139 <https://github.com/darklow/django-suit/issues/139>`_ Search form doesn't submit filters on IE10


v0.2.3 (2013-08-01)
-------------------

* [Feature] Added CSS file for media=print. Reposition/hide unnecessary elements when printing.
* [Feature] More robust URL splitting/parsing for menu which now supports all kind of admin urls including `i18n_patterns` [Thanks to @philippbosch]
* [Feature] List attributes feature improvement: `suit_row_attributes` method now receives also request as an argument. [Thanks to @asteinlein]
* [Fix] CSS improvements for Mac/Safari: `box-shadow` fixes.


v0.2.2 (2013-06-21)
-------------------

* [Feature] `django-import-export <https://github.com/bmihelac/django-import-export>`_ app support. See `example <http://djangosuit.com/admin/examples/importexportitem/>`_ [Thanks to @jonashaag]
* [Fixes] CSS/Templating fixes and tweaks. See `commit log <https://github.com/darklow/django-suit/commits/develop>`_ and `closed issues <https://github.com/darklow/django-suit/issues?direction=desc&sort=updated&state=closed>`_ for full changes


v0.2.1 (2013-05-11)
-------------------

* [Feature] Styling list rows and cells based on object instance. Read `Documentation <http://django-suit.readthedocs.org/en/develop/list_attributes.html>`_. See `example <http://djangosuit.com/admin/examples/continent/>`_
* [CSS] Changed selected rows background color to inverse, to avoid color conflict with row "warning" css class
* [Fixes] CSS/Templating fixes and tweaks. See `commit log <https://github.com/darklow/django-suit/commits/develop>`_ and `closed issues <https://github.com/darklow/django-suit/issues?direction=desc&sort=updated&state=closed>`_ for full changes


v0.2.0 (2013-04-29)
-------------------

* [Major Feature] `Django-CMS <https://github.com/divio/django-cms>`_ support. See full notes here `#77 <https://github.com/darklow/django-suit/issues/77>`_. See `example <http://djangosuit.com/admin/cms/page/>`_
* [Major Feature] `Django-Filer <https://github.com/stefanfoulis/django-filer>`_ support. See `example <http://djangosuit.com/admin/filer/folder/>`_
* [CSS] Selector widget style improvements See `#80 <https://github.com/darklow/django-suit/issues/80#issuecomment-16329776>`_
* [CSS] Main content container now uses Twitter Bootstrap `row-fluid` class. See `#58 <https://github.com/darklow/django-suit/issues/58>`_
* [Refactor] Included jQuery now is using own namespace: `Suit.$`
* [Fix] CSS/Templating fixes and tweaks. See commit log and closed issues for full changes


v0.1.9 (2013-03-25)
-------------------

* [Feature] `Form tabs <http://django-suit.readthedocs.org/en/develop/form_tabs.html>`_ - help you organize form fieldsets and inlines into tabs. See `example <http://djangosuit.com/admin/examples/country/234/>`_ [Thanks to @phihos]
* [Feature] `Form includes <http://django-suit.readthedocs.org/en/develop/form_includes.html>`_ - shortcut to include templates into forms
* [Feature] `New menu syntax <http://django-suit.readthedocs.org/en/develop/configuration.html#id1>`_ supports app and model labels, separators and more clear definition syntax.


v0.1.8 (2013-03-20)
-------------------

* [Feature] `django-reversion <https://github.com/etianen/django-reversion>`_ app support. `Example <http://djangosuit.com/admin/examples/reversioneditem/>`_ [Thanks to @phihos]
* [Feature] `WYSIWYG editors <http://django-suit.readthedocs.org/en/develop/wysiwyg.html>`_ support, examples and docs
* [Feature] `Full-width fieldsets <http://django-suit.readthedocs.org/en/develop/widgets.html#css-goodies>`_
* [Feature] Introduced two related wysiwyg apps `suit-redactor <https://github.com/darklow/django-suit-redactor>`_ and `suit-ckeditor <https://github.com/darklow/django-suit-ckeditor>`_
* [CSS] New "multi-fields in row" look and behaviour.
* [CSS] Support for fieldset "wide" class 
* [Refactor] Major fieldset refactoring to support multi-line labels
* [Fix] Many CSS/Templating fixes and tweaks. See commit log for full changes


v0.1.6, v.0.1.7 (2013-03-10)
----------------------------

* [Tests] Travis CI hooked up - testing against Django 1.4-1.5, Python 2.5-3.3
* [Tests] Tests now cover every class and method in Django Suit
* [Fix] Full support for Python 3.x added
* [Critical] Django 1.4 compatibility restored. Removed django.utils.six (Django 1.4.2)


v0.1.5 (2013-03-10)
-------------------

* [Feature] New widget: `AutosizedTextarea <http://django-suit.readthedocs.org/en/develop/widgets.html#autosizedtextarea>`_
* [Feature] New widget: `LinkedSelect <http://django-suit.readthedocs.org/en/develop/widgets.html#linkedselect>`_
* [Feature] JavaScript inlines hook: `SuitAfterInline JS hook <http://django-suit.readthedocs.org/en/develop/widgets.html#javascript-goodies>`_
* [Tests] Tests means more stability - bunch of tests added, more to come.
* [Fix/Refactoring] Install breaks under certain conditions #17
* [Fix] Admin save_on_top=True breaks change form #16
* [Fix] Minor bugs and tweaks. See commit log for full changes


v0.1.4 (2013-03-04)
-------------------

* [Fix] Sortables improvements and fixes #12, #13, #14
* [Fix] Python3 related fixes #11 [Thanks to @coagulant]
* [Fix] Firefox floating problem for list "New" button #15


v0.1.3 (2013-03-03)
-------------------

* [Feature] `Sortables <http://django-suit.readthedocs.org/en/develop/sortables.html>`_ for `change list <http://djangosuit.com/admin/examples/continent/>`_, `mptt-tree <http://djangosuit.com/admin/examples/category/>`_ list and `tabular inlines <http://djangosuit.com/admin/examples/continent/9/>`_.
* [Feature] `EnclosedInput widget <http://django-suit.readthedocs.org/en/develop/widgets.html#enclosedinput>`_ for Twitter Bootstrap appended/prepended inputs. `Example <http://djangosuit.com/admin/examples/city/5/>`_
* [Feature] `HTML5Input <http://django-suit.readthedocs.org/en/develop/widgets.html#html5input>`_ widget
* [Documentation] Added detailed docs and examples on sortables and widgets
* [Fix] Minor bugs and tweaks. See commit log for full changes


v0.1.2 (2013-02-27)
-------------------

* [Feature] Customizable menu, cross apps, custom links and menus
* [Refactoring] Moved all static files to separate directory
* [Fix] PEP8 and templates style improvements [Thanks to @peterfschaadt]
* [Fix] Fixed inconsistent styling on login form errors [Thanks to @saippuakauppias]


v0.1.1 (2013-02-25)
-------------------

* [Feature] Added link to admin home in error templates
* [Feature] Config key SEARCH_URL now supports also absolute urls
* [Fix] SEARCH_URL fallback uses absolute URL instead of urlname


v0.1.0 (2013-02-24)
-------------------

* First stable version released
