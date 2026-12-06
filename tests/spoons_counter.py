"""Feedback #2400: count spoons without identifying the first grabber during play."""
import os
import sys
from types import SimpleNamespace
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server
import testkit
testkit.seasoned_players()
room = server.Room('TEST')
players = [room.add_player(f'Player{k}') for k in range(4)]
room.switch_game('spoons')
room.start()
g = room.game
players.sort(key=g.seat)
g.stage = 'grab'
g.grabbed = [0]
g.waiting = {1, 2, 3}
g.spoons = 2
view = g.view(players[1])['spoons']
assert view['spoonCount'] == 2 and '2 spoons left' in view['banner']
assert view['waiting'] == [] and all('🥄' not in seat['tags'] for seat in view['info'])
# #194 quiet (the default): the Grab button stays plain and nothing shouts that a spoon went
assert view['alert'] == 'quiet' and view['buttons'][0]['kind'] == '' and 'GRAB' not in view.get('turnText', '')
room.settings['alert'] = 'loud'
view = g.view(players[1])['spoons']
assert view['mine'] and view['turnText'] == '🥄 GRAB A SPOON!' and view['buttons'][0]['kind'] == 'slap'
spectator = g.view(SimpleNamespace(id='spectator'))['spoons']
assert spectator['waiting'] == [] and 'Player0' not in spectator['turnText']
g.spoons = 1
assert '1 spoon left' in g.view(players[1])['spoons']['banner']
print('Spoons counter and privacy checks passed')
