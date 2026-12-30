"""Category unlock catalog, profile merging and room enforcement."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import server
from games import CATEGORIES, GAME_INFO, FEATURED, OPEN_CARDS, GameError

for cat, _ in CATEGORIES:
    games = [g for g in GAME_INFO if g['category'] == cat]
    assert sum(g['unlockLevel'] == 1 for g in games) >= 3, cat  # starters in every category
    assert all(g['unlockLevel'] == 1 for g in games if g['id'] in FEATURED | OPEN_CARDS)  # polished games are free
    locked = [g['unlockLevel'] for g in games if g['id'] not in FEATURED | OPEN_CARDS]
    if cat == 'cards':
        assert locked and all(2 <= lv <= 10 for lv in locked) and locked == sorted(locked), cat
    else:
        assert all(lv == 1 for lv in locked), cat

merged = server.merge_profile({'categoryXp': {'cards': 90, 'dice': 5}}, {'categoryXp': {'cards': 30, 'dice': 120}})
assert merged['categoryXp']['cards'] == 90 and merged['categoryXp']['dice'] == 120
assert server.merge_profile(merged, merged) == merged

room = server.Room('CATX')
host = room.add_player('Host')
guest = room.add_player('Guest')
game = next(g for g in GAME_INFO if g['unlockLevel'] == 2)

def rejected(call):
    try:
        call()
    except GameError as exc:
        assert 'level' in str(exc) or 'unlocked' in str(exc)
    else:
        raise AssertionError('locked game accepted')

rejected(lambda: room.change_settings(host, {'game': game['id']}))
rejected(lambda: room.set_playlist(host, {'gameNo': 0, 'revision': 0, 'index': None, 'games': [game['id']]}))
room.set_category_progress(guest, {game['category']: 10})
rejected(lambda: room.change_settings(host, {'game': game['id']}))
room.set_category_progress(host, {game['category']: 2})
room.change_settings(host, {'game': game['id']})
assert room.game_unlocked(game['id'])
room.host = guest.id
assert room.game_unlocked(game['id'])
room.set_category_progress(guest, {})
rejected(lambda: room.start())
room.phase = 'over'
room.fits = lambda gid: True
rejected(lambda: room.vote(host, game['id']))
# a signed-in admin host sees every game, whatever their levels; the flag comes only from the server
admin_room = server.Room('ADMX')
boss = admin_room.add_player('Boss')
boss.admin = True
admin_room.change_settings(boss, {'game': game['id']})
assert admin_room.game_unlocked(game['id']) and admin_room.view(boss)['hostAdmin'] is True
boss.admin = False
assert not admin_room.game_unlocked(game['id'])
admin_room.set_category_progress(boss, {}, [game['id']])
assert admin_room.game_unlocked(game['id']) and game['id'] in admin_room.view(boss)['hostUnlockedGames']
print('Category catalog, merge and room checks passed')
