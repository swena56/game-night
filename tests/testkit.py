"""Shared test set-up. Rules tests are about the game, not the XP unlocks (#556): `seasoned_players()` makes
every player a test adds to a Room arrive with level 10 in every category, as a real host who has played a
while would, so locked card games start. Tests of the unlocks themselves don't call it.

    import testkit; testkit.seasoned_players()   # after `import server`
"""
import server
from games import CATEGORIES


def seasoned_players(level=10):
    if getattr(server.Room.add_player, "seasoned", False):
        return
    add = server.Room.add_player

    def add_player(self, *a, **k):
        p = add(self, *a, **k)
        if p is not None and not getattr(p, "category_progress", None):
            p.category_progress = {cat: level for cat, _ in CATEGORIES}
        return p

    add_player.seasoned = True
    server.Room.add_player = add_player
