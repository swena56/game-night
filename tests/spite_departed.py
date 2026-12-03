"""Feedback #2431: a departed seat cannot end the match by emptying its pay-off pile."""
from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import server

room = server.Room('TEST')
players = [room.add_player(name) for name in ('A', 'B', 'C')]
players[0].unlocked_games = ['spite']
room.switch_game('spite')
room.start()
game = room.game
departed = game.seats[0]
room.leave(room.players[departed])
game.payoff[0] = ['AS']
game.center = []
game.hands[0] = ['3C']
game.build(0, 'p', 'new')
assert room.phase == 'playing' and room.winner is None
assert not game.payoff[0]
assert any('remaining players continue' in line['text'] for line in room.log)

# A remaining player still wins immediately by emptying their own pile.
game.payoff[1] = ['AH']
game.center = []
game.build(1, 'p', 'new')
assert room.phase == 'over' and room.winner == game.seats[1]
print('Spite & Malice departed-seat win checks passed')
