"""Bots use meaningful blank clues and obey the same clue restrictions (#2419, #2421)."""
from pathlib import Path
import sys
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import server
from games.oddone import BLANK

room = server.Room('TEST')
players = [room.add_player(str(i)) for i in range(6)]
players[0].unlocked_games = ['oddone']
room.switch_game('oddone')
room.start()
game = room.game
player = room.players[room.turn]
player.bot = 'normal'
player.g.word = BLANK
game.clues = []
with patch.object(game, 'lists', return_value=(['fins', 'ocean'], [])):
    assert game.bot_clue(player) in ('fins', 'ocean')

player.g.word = 'cat'
game.clues = [{'by': player.id, 'text': x} for x in ('fins', 'thing', 'stuff', 'hmm')]
with patch.object(game, 'lists', return_value=(['fins'], [])):
    assert game.bot_clue(player) == 'maybe'
game.clues.append({'by': player.id, 'text': 'maybe'})
with patch.object(game, 'lists', return_value=(['fins'], [])):
    assert game.bot_clue(player) is None

# A bot with no available clue passes its defense without sending invalid text.
game.stage, game.defender = 'defense', player.id
room.turn = player.id
with patch.object(game, 'bot_clue', return_value=None):
    game.bot_tick()
assert game.defense == 'passed' and game.stage == 'defense_reveal'
print('Odd One Out bot clue checks passed')
