"""
Imports kept in one place so the rest of the package does not depend on
Django module locations directly. Nothing may be imported from the suit lib
here, to avoid circular references.
"""
from django.contrib.contenttypes import admin as ct_admin
from django.template.defaulttags import url

tpl_context_class = dict
