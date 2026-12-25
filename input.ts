export type Control = 'L' | 'R' | 'G' | 'B' | 'N';
type State = Partial<Record<Control, boolean>>;

export function createInput(): { K: State; P: State } {
  const K: State = {};
  const P: State = {};
  document.querySelectorAll<HTMLButtonElement>('[data-k]').forEach((button) => {
    const key = button.dataset.k as Control;
    const ids = new Set<number>();
    const release = (e: PointerEvent) => {
      ids.delete(e.pointerId);
      P[key] = ids.size > 0;
      button.classList.toggle('on', P[key]);
    };
    button.onpointerdown = (e) => {
      e.preventDefault();
      button.setPointerCapture(e.pointerId);
      ids.add(e.pointerId);
      P[key] = true;
      button.classList.add('on');
    };
    button.onpointerup = button.onpointercancel = button.onlostpointercapture = release;
  });
  const map: Record<string, Control> = { ArrowLeft: 'L', ArrowRight: 'R', ArrowUp: 'G', ArrowDown: 'B', ' ': 'N' };
  const set = (e: KeyboardEvent, down: boolean) => {
    const key = map[e.key];
    if (key) { K[key] = down; e.preventDefault(); }
  };
  addEventListener('keydown', (e) => set(e, true));
  addEventListener('keyup', (e) => set(e, false));
  return { K, P };
}
