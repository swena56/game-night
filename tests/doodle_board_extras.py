"""Optional Doodle Dash board mechanics and their interactions."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server

room = server.Room('EXTRAS')
a, b, c, d = [room.add_player(n) for n in ('A', 'B', 'C', 'D')]
room.switch_game('doodle')
room.settings.update(progression='board', mode='all', team_race=True, send_back=True,
                     safe_spaces=True, lucky_spaces=True, mystery_spaces=True,
                     color_bonus=True, catch_up=False)
room.start(); g = room.game
g.board_layouts = [[0, 1, 2, 3] * 4 for _ in range(3)]
g.color_orders = [[0, 1, 2, 3]] * 3
assert a.g.board_team == c.g.board_team != b.g.board_team == d.g.board_team
# A and C share a marker and collected colors after either solves.
a.g.board_pos = 1; g.sync_team(a); g.board_move(c, 1)
assert (a.g.board_pos, a.g.board_colors) == (c.g.board_pos, c.g.board_colors) == (2, 1)
# A safe space protects both members of the opposing team.
a.g.board_pos = 2; g.sync_team(a); b.g.board_pos = 3; g.sync_team(b)
g.board_move(a, 1, first=True)
assert a.g.board_pos == b.g.board_pos == d.g.board_pos == 3
# Lucky space moves one extra space; collision schedules a team challenge.
a.g.board_pos = 3; g.sync_team(a); b.g.board_pos, b.g.board_colors = 5, 15; g.sync_team(b)
g.board_move(a, 1, first=True)
assert a.g.board_pos == c.g.board_pos == b.g.board_pos == d.g.board_pos == 5
assert len(g.board_challenges) == 1
g.round += 1; g.resolve_challenges(c)
assert b.g.board_pos == d.g.board_pos == 0
assert b.g.board_sent_back_round == d.g.board_sent_back_round == g.round
# Complete the displayed order to earn two extra spaces.
a.g.board_pos, a.g.board_colors, a.g.board_order_progress, a.g.board_order_failed = 4, 7, 3, False
g.sync_team(a); g.board_move(a, 1)
assert a.g.board_pos == c.g.board_pos == 7 and a.g.board_colors == 15
assert (a.g.board_die, a.g.board_bonus, a.g.board_last) == (1, 2, 3)
move_view = next(q for q in g.view(a)['doodle']['board_race']['players'] if q['id'] == a.id)
assert (move_view['die'], move_view['bonus'], move_view['last']) == (1, 2, 3)
# Mystery results are deterministic in this test; effects do not chain.
class Fixed:
    def __init__(self, effect): self.effect = effect
    def choice(self, values): return self.effect if isinstance(values[0], str) else values[0]
for effect, position in [('move', 7), ('go', 0), ('color', 6)]:
    a.g.board_pos, a.g.board_colors = 5, 15 if effect == 'go' else 0
    a.g.board_order_progress, a.g.board_order_failed = 0, False
    g.sync_team(a); g.rng = Fixed(effect); g.board_move(a, 1)
    assert a.g.board_pos == c.g.board_pos == position
    if effect == 'color': assert a.g.board_colors.bit_count() == 2  # standing color plus mystery color
view = g.view(a)['doodle']['board_race']
assert view['team_race'] and view['color_orders'][0] == [0, 1, 2, 3]
assert view['special_spaces'] == {'safe': [3, 11], 'lucky': [4, 12], 'mystery': [6, 14]}
# Passing the final gate credits both teammates.
a.g.board_level, a.g.board_pos, a.g.board_colors = 2, 16, 15
g.sync_team(a); g.board_move(a, 1); g.finish_game()
assert room.winner == a.id and a.wins == c.wins == 1 and b.wins == d.wins == 0
print('ok: team race, safe, lucky, color order, mystery, and team win')

# Collisions challenge the opponent on the next picture; team moves happen once per picture.
for teams in (False, True):
    for winner_side in ('attacker', 'defender', 'neither'):
        room = server.Room('FIRST')
        a, b, c, d = [room.add_player(n) for n in ('A', 'B', 'C', 'D')]
        room.switch_game('doodle')
        room.settings.update(progression='board', mode='all', send_back=True, team_race=teams, catch_up=False)
        room.start(); g = room.game
        g.now = lambda: g.t0 + .01
        a.g.board_colors = b.g.board_colors = 15
        b.g.board_pos = 6
        if teams: g.sync_team(a); g.sync_team(b)
        g.guess(a, g.pic[0])
        assert b.g.board_pos == 6 and len(g.board_challenges) == 1
        if teams:
            g.guess(c, g.pic[0])
            assert a.g.board_pos == c.g.board_pos == 6
            assert not g.view(c)['doodle']['board_race']['players'][2]['moved']
        g.new_picture()
        assert len(g.view(a)['doodle']['board_race']['challenges']) == 1
        if winner_side != 'neither':
            winner = (c if teams else a) if winner_side == 'attacker' else (d if teams else b)
            loser = b if winner_side == 'attacker' else a
            colors = loser.g.board_colors
            g.guess(winner, g.pic[0])
            assert loser.g.board_pos == 0 and loser.g.board_colors == colors
            if teams:
                assert (d if winner_side == 'attacker' else c).g.board_pos == 0
        else:
            g.new_picture()
            assert not g.board_challenges and a.g.board_pos == b.g.board_pos == 6
print('ok: delayed challenges, either winner, no solver, and one move per team')

# Protected players and teams cannot be sent back by challenges or mystery spaces.
for teams in (False, True):
    room = server.Room('SAFE')
    a, b, c, d = [room.add_player(n) for n in ('A', 'B', 'C', 'D')]
    room.switch_game('doodle'); room.settings.update(progression='board', mode='all', team_race=teams, send_back=True, mystery_spaces=False, catch_up=False)
    room.start(); g = room.game
    a.g.board_colors, b.g.board_colors, b.g.board_pos = 15, 7, 6
    if teams: g.sync_team(a); g.sync_team(b)
    g.board_move(a, 0, first=True)
    assert len(g.board_challenges) == 1
    g.round += 1; g.resolve_challenges(a)
    assert b.g.board_pos == 6 and b.g.board_colors == 7
    if teams: assert d.g.board_pos == 6 and d.g.board_colors == 7
    # Even a queued challenge from an older game checks colors at resolution time.
    a.g.board_pos = 4
    if teams: g.sync_team(a)
    g.board_challenges = [{'round': g.round, 'sides': [g.board_side(a), g.board_side(b)], 'resolved': False}]
    g.resolve_challenges(b)
    assert a.g.board_pos == 0 and a.g.board_colors == 15
    a.g.board_pos, a.g.board_colors = 5, 0
    if teams: g.sync_team(a)
    g.s['mystery_spaces'] = True
    g.rng = Fixed('go'); g.board_move(a, 1)
    assert a.g.board_pos == 7 and a.g.board_extra == 'mystery_move'
print('ok: only players and teams with all four colors can be sent to GO')
