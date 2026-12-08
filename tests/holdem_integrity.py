"""Targeted regressions for short all-ins, payouts, and private snapshot state."""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import server  # noqa: E402
from games.base import GameError  # noqa: E402


def table(count):
    room = server.Room("TEST")
    for i in range(count):
        room.add_player(f"Player {i + 1}")
    room.switch_game("holdem")
    room.start()
    g = room.game
    players = [room.players[pid] for pid in g.seats]
    return room, g, players


def rejected(g, p, action):
    try:
        g.act(p, action)
    except GameError:
        return
    raise AssertionError(f"Accepted {action} from {p.name}")


room, g, ps = table(6)
a, b, c, d, e, f = ps
for p in ps:
    p.g.bet = p.g.put = 100
g.cur_bet = 100
g.min_raise = 100
g.acted_at = {a.id: 100, f.id: 100}
b.g.chips, d.g.chips = 40, 100
room.begin_turn(b.id)
old_turn = g.token()
g.act(b, {"type": "allin", "pokerTurn": old_turn})
assert room.turn == c.id
assert not g.can_raise(a) and not g.can_raise(f)
assert g.can_raise(c)
rejected(g, c, {"type": "call", "pokerTurn": old_turn})
rejected(g, c, {"type": "raise", "to": 180})
rejected(g, c, {"type": "raise", "to": 2000})
rejected(g, a, {"type": "call"})
g.act(c, {"type": "call"})
g.act(d, {"type": "allin"})
assert g.can_raise(a) and not g.can_raise(c)
g.act(e, {"type": "call"})
g.act(f, {"type": "call"})
assert room.turn == a.id
g.act(a, {"type": "raise", "to": 300})
assert g.min_raise == 100 and room.turn == c.id and g.can_raise(c)

room, g, (a, b, c) = table(3)
g.board = ["AS", "KS", "QS", "JS", "2D"]
a.g.cards, b.g.cards, c.g.cards = ["TS", "3D"], ["8H", "8D"], ["7H", "7D"]
for p, amount in zip((a, b, c), (50, 150, 200)):
    p.g.put = amount
    p.g.chips = 500 - amount
c.g.folded = True
g.payout()
assert g.payouts == {a.id: 150, b.id: 250}
assert (a.g.chips, b.g.chips, c.g.chips) == (600, 600, 300)
assert len(g.winning_cards[a.id]) == len(g.winning_cards[b.id]) == 5
assert not any(card in json.dumps(g.view(a)) for card in c.g.cards)
assert "reveal" not in g.view(a)["holdem"]

room, g, (a, b, c) = table(3)
g.board = ["AS", "KS", "QS", "JS", "TS"]
for p in (a, b, c):
    p.g.put = 11
c.g.folded = True
g.dealer = g.seats.index(a.id)
g.payout()
assert g.payouts == {a.id: 16, b.id: 17}

room, g, (a, b, c) = table(3)
previous_bb = g.bb_id
next_bb = g.after(previous_bb, [a.id, b.id])
c.eliminated = True
g.new_hand()
assert g.bb_id == next_bb and g.sb_id == room.turn
assert g.seats[g.dealer] == g.sb_id
g.act(room.players[g.sb_id], {"type": "call"})
g.act(room.players[g.bb_id], {"type": "check"})
assert g.stage == "flop" and room.turn == g.bb_id
print("Hold’em integrity checks passed")
