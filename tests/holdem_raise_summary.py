"""Feedback #2397: distinguish the full minimum raise from a short all-in."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server
room = server.Room('TEST')
a, b = room.add_player('A'), room.add_player('B')
room.switch_game('holdem')
room.start()
g = room.game
g.cur_bet = 100
g.min_raise = 60
a.g.bet, a.g.chips = 40, 83
view = g.view(a)['holdem']
assert view['toCall'] == 60 and view['myBet'] == 40
assert view['minFullRaise'] == 160 and view['minRaise'] == 123 and view['maxRaise'] == 123
a.g.chips = 200
view = g.view(a)['holdem']
assert view['minRaise'] == view['minFullRaise'] == 160 and view['maxRaise'] == 240
print('Holdem raise summary server checks passed')
