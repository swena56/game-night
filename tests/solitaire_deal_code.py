"""Solitaire deal codes replay the same hidden deal and preserve the draw mode."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server
from games.base import GameError


def room():
    r = server.Room('TEST')
    host = r.add_player('Host')
    host.unlocked_games = ['klondike']
    r.switch_game('klondike')
    return r, host


first, host = room()
first.change_settings(host, {'draw': 3})
first.start()
code = f'K1-3-{first.game.deal_no}'
second, other = room()
second.change_settings(other, {'deal_code': code.lower()})
assert second.settings['deal_code'] == code
assert second.settings['draw'] == 3 and not second.settings['daily']
second.start()
assert second.game.deal_no == first.game.deal_no
assert second.game.deal == first.game.deal
assert second.game.public_board(second.game.deal) == first.game.public_board(first.game.deal)
third, host3 = room()
for invalid in ('K1-2-5', 'K1-1-0', 'K1-1-1000000', 'K2-1-123', None, 'K1-1-01'):
    try:
        third.change_settings(host3, {'deal_code': invalid})
        raise AssertionError(f'Accepted {invalid!r}')
    except GameError:
        pass
third.change_settings(host3, {'deal_code': code})
third.change_settings(host3, {'draw': 1})
assert 'deal_code' not in third.settings
third.change_settings(host3, {'deal_code': code})
third.change_settings(host3, {'daily': True})
assert 'deal_code' not in third.settings
third.change_settings(host3, {'deal_code': code})
third.change_settings(host3, {'deal_code': ''})
assert 'deal_code' not in third.settings
second.game.hints[other.id] = 2
second.game.reveal()
assert any('💡 2' in (line.get('text', '') if isinstance(line, dict) else str(line)) for line in second.log)
print('solitaire deal codes: all checks passed')
