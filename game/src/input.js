// Input: mouse clicks are delegated from data-action attributes, and
// the keyboard mirrors the hand (1-9), the bell (E / Enter), the deck
// viewer (D) and escape.

export function bindClickInput(rootElement, dispatch) {
  rootElement.addEventListener("click", (event) => {
    const target = event.target.closest("[data-action]");
    if (!target) return;
    dispatch(target.dataset.action, target.dataset.uid, target, event);
  });
}

export function bindKeyboardInput(dispatch) {
  window.addEventListener("keydown", (event) => {
    if (event.target && event.target.tagName === "INPUT") {
      if (event.key === "Enter") dispatch("start-seeded-run", null, null, event);
      return;
    }
    if (event.key >= "1" && event.key <= "9") {
      dispatch("hand-key", event.key, null, event);
    } else if (event.key === "e" || event.key === "E" || event.key === "Enter") {
      dispatch("end-turn-key", null, null, event);
    } else if (event.key === "d" || event.key === "D") {
      dispatch("deck-key", null, null, event);
    } else if (event.key === "Escape") {
      dispatch("escape-key", null, null, event);
    }
  });
}

export function fitStageToWindow(stageElement) {
  function rescale() {
    const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
    stageElement.style.transform = "scale(" + scale + ")";
  }
  window.addEventListener("resize", rescale);
  rescale();
}
