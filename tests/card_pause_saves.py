"""A card room can be saved while a card is being shown (Cheat's call, Palace's blind flip)."""
import pickle
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import server
from games.cardbase import rank


def table(gid):
    room = server.Room('TEST')
    for name in ('Alice', 'Bob', 'Cy'):
        room.add_player(name).unlocked_games = [gid]
    room.switch_game(gid)
    room.start()
    return room, room.game


room, game = table('cheat')
card = game.hands[0].pop()
game.pile = [card]
game.claim = {'seat': 0, 'rank': rank(card), 'cards': [card], 'n': 1}
game.do_call(1)
back = pickle.loads(pickle.dumps(room)).game
assert back.stage == 'reveal'
f, back.after = back.after, None
f()
assert back.stage == 'play' and back.reveal is None

room, game = table('palace')
game.pile, game.down[0] = ['KS'], ['4D']
game.blind(0, 0)
assert game.flipped
back = pickle.loads(pickle.dumps(room)).game
f, back.after = back.after, None
f()
assert back.flipped is None and '4D' in back.hands[0] and 'KS' in back.hands[0]
print('Card rooms save while a card is shown')
