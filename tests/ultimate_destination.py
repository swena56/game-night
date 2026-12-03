"""Feedback #2364: report the actual destination, including a closed board and free choice."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server
r = server.Room('TEST')
a, b = r.add_player('A'), r.add_player('B')
r.switch_game('ultimate')
r.start()
g = r.game
cells = [None] * 81
boards = [None] * 9
boards[3] = 0
g.state = (tuple(cells), tuple(boards), 3)
v = g.view(a)['ultimate']
assert v['forced'] == 3 and 3 not in v['open'] and len(v['open']) == 8
g.state = (tuple(cells), tuple(boards), 4)
v = g.view(a)['ultimate']
assert v['forced'] == 4 and v['open'] == [4]
g.state = (tuple(cells), tuple(boards), None)
assert g.view(a)['ultimate']['forced'] is None
print('Ultimate destination state checks passed')
