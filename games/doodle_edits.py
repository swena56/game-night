"""Persistent administrator overrides for the Doodle Dash picture library."""
import hashlib
import json
import os


def picture_id(answer, category):
    return hashlib.sha256((category + "\0" + answer).encode()).hexdigest()


def edits_file():
    suffix = '' if os.environ.get('PORT', '8000') == '8000' else '-' + os.environ['PORT']
    return os.environ.get('DOODLE_EDITS_FILE') or os.path.join(os.path.dirname(os.path.dirname(__file__)), 'data', f'doodle-edits{suffix}.json')


def read_edits():
    try:
        with open(edits_file(), encoding='utf-8') as f:
            edits = json.load(f)
    except FileNotFoundError:
        return {}
    if not isinstance(edits, dict):
        raise ValueError('Invalid Doodle Dash edits file')
    return edits


def apply_edits(drawings, edits):
    result = []
    for answer, category, aliases, strokes in drawings:
        edit = edits.get(picture_id(answer, category))
        if edit:
            new_answer = edit['answer']
            # Existing synonyms describe the original answer and may be wrong after renaming.
            result.append((new_answer, category, aliases if new_answer == answer else [], edit['strokes']))
        else:
            result.append((answer, category, aliases, strokes))
    return result
