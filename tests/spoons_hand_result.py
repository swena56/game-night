"""Feedback #2401: between-hand outcomes and letter threshold, including false grabs."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server
import testkit
testkit.seasoned_players()

def game(word='PIG'):
    r = server.Room('TEST')
    ps = [r.add_player(f'P{i}') for i in range(4)]
    r.switch_game('spoons')
    r.settings['word'] = word
    r.start()
    g = r.game
    ps.sort(key=g.seat)
    return r, ps, g

r, ps, g = game('SPOON')
g.hands[0] = ['AC', '2C', '3C', '4C']
g.grab(0)
assert g.letters[0] == 1 and g.stage == 'pass'
g.hands[1] = ['AC', 'AD', 'AH', 'AS']
g.grab(1)
g.grab(2)
g.grab(3)
view = g.view(ps[0])['spoons']
assert g.stage == 'result' and 'missed a spoon' in view['banner']
assert f'False grabs: {g.nm(0)}' in view['banner']
assert 'SPOON (5 letters)' in view['scores']['hint']
assert next(row for row in view['scores']['rows'] if row['seat'] == 0)['value'] == 'SP'
assert next(row for row in view['scores']['rows'] if row['seat'] == 1)['value'] == '–'
r, ps, g = game()
g.letters[0] = 2
g.hands[0] = ['AC', '2C', '3C', '4C']
g.grab(0)
assert g.stage == 'result' and g.after is not None
view = g.view(ps[1])['spoons']
assert 'grabbed incorrectly and is out' in view['banner']
assert 'PIG (3 letters)' in view['scores']['hint']
assert next(row for row in view['scores']['rows'] if row['seat'] == 0)['sub'] == 'out'
g.next_round()
assert g.stage == 'pass' and g.result is None and not g.false_grabs
print('Spoons hand result checks passed')
