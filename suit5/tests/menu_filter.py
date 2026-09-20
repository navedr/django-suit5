from django.test import override_settings

from suit5.config import default_config
from suit5.tests.mixins import UserTestCaseMixin


class MenuFilterTestCase(UserTestCaseMixin):
    def setUp(self):
        super().setUp()
        self.login_superuser()

    def test_filter_defaults_off(self):
        self.assertIs(default_config()['MENU_FILTER'], False)

    @override_settings(SUIT_CONFIG={})
    def test_existing_search_remains_the_default(self):
        response = self.client.get('/admin/')
        self.assertContains(response, 'id="quick-search"')
        self.assertContains(response, 'id="quick-search-mobile"')
        self.assertNotContains(response, 'data-nav-filter=')

    @override_settings(SUIT_CONFIG={'MENU_FILTER': True, 'SEARCH_URL': '/admin/auth/user/'})
    def test_filter_replaces_search_on_both_layouts(self):
        response = self.client.get('/admin/')
        self.assertContains(response, 'data-nav-filter="left-nav-desktop"')
        self.assertContains(response, 'data-nav-filter="left-nav-mobile"')
        self.assertNotContains(response, 'id="quick-search"')
        self.assertNotContains(response, 'id="quick-search-mobile"')

    @override_settings(SUIT_CONFIG={'MENU_FILTER': True, 'SEARCH_URL': ''})
    def test_filter_does_not_require_search_url(self):
        self.assertContains(self.client.get('/admin/'), 'data-nav-filter=', count=2)

    @override_settings(SUIT_CONFIG={'MENU_FILTER': False, 'SEARCH_URL': ''})
    def test_both_controls_can_be_disabled(self):
        response = self.client.get('/admin/')
        self.assertNotContains(response, 'data-nav-filter=')
        self.assertNotContains(response, 'id="quick-search"')
        self.assertNotContains(response, 'id="quick-search-mobile"')
