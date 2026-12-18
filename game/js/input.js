// input.js — mouse and keyboard controls.
// Click a card to play it; number keys select, Enter confirms, E ends turn.

export function bindInput(handlers) {
  document.getElementById('player-hand').addEventListener('click', (event) => {
    const cardEl = event.target.closest('.card');
    if (cardEl && cardEl.dataset.uid) handlers.onCardClick(Number(cardEl.dataset.uid), cardEl);
  });

  document.getElementById('btn-end-turn').addEventListener('click', () => handlers.onEndTurn());
  document.getElementById('btn-help').addEventListener('click', () => handlers.onHelp());
  document.getElementById('btn-mute').addEventListener('click', () => handlers.onMute());
  document.getElementById('btn-restart').addEventListener('click', () => handlers.onRestart());

  window.addEventListener('keydown', (event) => {
    const key = event.key;
    if (key >= '1' && key <= '8') { handlers.onSelectIndex(Number(key) - 1); return; }
    switch (key) {
      case 'Enter': case ' ': event.preventDefault(); handlers.onConfirm(); break;
      case 'e': case 'E': handlers.onEndTurn(); break;
      case 'h': case 'H': handlers.onHelp(); break;
      case 'm': case 'M': handlers.onMute(); break;
      case 'Escape': handlers.onEscape(); break;
      case 'ArrowLeft': handlers.onMoveSelection(-1); break;
      case 'ArrowRight': handlers.onMoveSelection(1); break;
      default: break;
    }
  });
}
