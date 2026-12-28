"""Verify the Game Night development diagnostic route and its access restrictions."""
import http.client
import json
import os
import pathlib
import sys
import tempfile
import threading
from unittest import mock

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
import server

with tempfile.TemporaryDirectory() as directory, mock.patch.object(server, 'DATA_DIR', directory), \
        mock.patch.object(server, 'in_container', return_value=False), \
        mock.patch.object(server, 'RELEASE', ''), mock.patch.object(server, 'TRUST_CADDY', False):
    httpd = server.ThreadingHTTPServer(('127.0.0.1', 0), server.Handler)
    httpd.ssl_context = None
    port = httpd.server_address[1]
    with mock.patch.object(server, 'PORT', port), mock.patch.object(server, 'ADMIN_PORT', port):
        thread = threading.Thread(target=httpd.serve_forever, daemon=True)
        thread.start()

        def post(headers, body):
            connection = http.client.HTTPConnection('127.0.0.1', port, timeout=5)
            connection.request('POST', '/api/torchworn-diagnostics', json.dumps(body), headers)
            response = connection.getresponse()
            status = response.status
            response.read()
            connection.close()
            return status

        host = f'localhost:{port}'
        headers = {'Host': host, 'Origin': f'http://{host}'}
        assert post(headers, {'type': 'inventory', 'action': 'Equip Weapon', 'session': 'test', 'build': '1.9.1+abc'}) == 200
        assert post({**headers, 'Origin': 'http://evil.example'}, {'type': 'heartbeat'}) == 404
        assert post({**headers, 'X-Forwarded-For': '192.168.1.2'}, {'type': 'heartbeat'}) == 404
        assert post(headers, {'type': 'unknown'}) == 400
        with mock.patch.object(server, 'RELEASE', 'production'):
            assert post(headers, {'type': 'heartbeat'}) == 404
        records = [json.loads(line) for line in pathlib.Path(directory, 'torchworn-dev.jsonl').read_text().splitlines()]
        assert len(records) == 1 and records[0]['action'] == 'Equip Weapon' and records[0]['session'] == 'test' and records[0]['build'] == '1.9.1+abc'
        httpd.shutdown()
        httpd.server_close()
print('Torchworn development diagnostics: passed')
