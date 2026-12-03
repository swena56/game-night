// Review a knock's discard, remaining deadwood and hand-free layoff estimate before submitting.
UI.gin = CardTable.screen('gin', {
  confirmStillValid(action, before, current) {
    const find = table => (table?.moves || []).find(m => m.card === action.card && m.a?.knock)?.review;
    const oldReview = find(before), newReview = find(current);
    return !!oldReview && !!newReview && JSON.stringify(oldReview) === JSON.stringify(newReview);
  },
  confirmAction(action, table, ctx) {
    if (action.type !== 'discard' || !action.knock) return null;
    const review = (table.moves || []).find(m => m.card === action.card && m.a?.knock)?.review;
    if (!review) return false;
    return ctx.ask(`Discard ${review.discard}. Remaining deadwood: ${review.deadwood}. ${review.estimate}. The layoff estimate is based on unseen cards; it is not the opponent's actual hand.`, { ok: '👊 Confirm knock' });
  },
});
