#!/usr/bin/env python3
"""Run established admin HTTP tests with in-memory transports (no listening socket)."""
import http.client
import importlib.util
import io
import os
import sys
import unittest
from unittest import mock

spec = importlib.util.spec_from_file_location('feedback_admin_rules', os.path.join(os.path.dirname(__file__), 'feedback_admin_rules.py'))
rules = importlib.util.module_from_spec(spec)
spec.loader.exec_module(rules)


class InMemoryServer:
    def __init__(self, address, handler):
        self.server_address = ('127.0.0.1', 12345)
        self.ssl_context = None
        self.handler = handler

    def serve_forever(self):
        pass

    def shutdown(self):
        pass

    def server_close(self):
        pass


class InMemorySocket:
    def __init__(self, request):
        self.incoming = io.BytesIO(request)
        self.outgoing = io.BytesIO()

    def makefile(self, mode, *args, **kwargs):
        return self.incoming if 'r' in mode else self.outgoing

    def sendall(self, data):
        self.outgoing.write(data)

    def settimeout(self, timeout):
        pass

    def setsockopt(self, *args):
        pass


class ResponseSocket:
    def __init__(self, raw):
        self.raw = raw

    def makefile(self, *args, **kwargs):
        return io.BytesIO(self.raw)


class InMemoryConnection:
    def __init__(self, host, port, timeout=None):
        self.response = None

    def request(self, method, path, body=None, headers=None):
        body = body.encode() if isinstance(body, str) else body or b''
        headers = dict(headers or {})
        headers['Connection'] = 'close'
        headers['Content-Length'] = str(len(body))
        raw = (f'{method} {path} HTTP/1.1\r\n' + ''.join(f'{k}: {v}\r\n' for k, v in headers.items()) + '\r\n').encode() + body
        sock = InMemorySocket(raw)
        rules.server.Handler(sock, ('127.0.0.1', 1234), rules.AdminTest.httpd)
        self.response = http.client.HTTPResponse(ResponseSocket(sock.outgoing.getvalue()))
        self.response.begin()

    def getresponse(self):
        return self.response

    def close(self):
        pass


if __name__ == '__main__':
    names = ['test_local_needs_no_password', 'test_elsewhere_is_not_found_without_a_password',
             'test_doodle_review_access_and_persistence', 'test_doodle_edit_persists_and_loads_into_game',
             'test_sign_in', 'test_https_and_same_site_only', 'test_changing_the_password_ends_sessions',
             'test_a_session_survives_a_restart_but_not_a_logout', 'test_sign_in_is_rate_limited',
             'test_the_player_inbox_stays_local', 'test_developer_tools_over_the_network',
             'test_refresh', 'test_the_check_flag', 'test_screenshots',
             'test_import_merges_only_new_reports', 'test_admin_add_and_update_game',
             'test_implement_runs_claude_from_localhost_only',
             'test_resolve_commits_and_pushes_only_the_runs_changes', 'test_restart_needs_a_server_from_start_sh']
    suite = unittest.TestSuite(rules.AdminTest(name) for name in names)
    with mock.patch.object(rules.server, 'ThreadingHTTPServer', InMemoryServer), mock.patch.object(rules, 'HTTPConnection', InMemoryConnection):
        result = unittest.TextTestRunner(verbosity=1).run(suite)
    sys.exit(not result.wasSuccessful())
