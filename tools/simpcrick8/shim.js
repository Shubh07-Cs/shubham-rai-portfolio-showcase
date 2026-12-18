// Stands in for React so the game's PitchView can run on a plain page.
// PitchView renders one <canvas> and keeps everything in refs, so this is all it needs.
let inst = null;

export const forwardRef = (fn) => fn;
export function useRef(value) {
  const i = inst.i++;
  if (!(i in inst.refs)) inst.refs[i] = { current: value };
  return inst.refs[i];
}
export const useEffect = (fn) => { if (inst.first) inst.effects.push(fn); };
export const useImperativeHandle = (ref, make) => { if (inst.first) ref.current = make(); };

/** JSX factory. The element is created once and reused on later renders. */
export function h(tag, props) {
  if (inst.el) return inst.el;
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props ?? {})) {
    if (k === "ref") v.current = el;
    else if (k === "className") el.className = v;
    else if (k.startsWith("on")) el.addEventListener(k.slice(2).toLowerCase(), v);
    else el.setAttribute(k, v);
  }
  return (inst.el = el);
}

/** Mount a component into host. Returns its handle, its element and a props updater. */
export function mount(Component, host, props) {
  const me = { i: 0, refs: [], effects: [], first: true, el: null };
  const ref = { current: null };
  let current = props;
  const render = () => {
    inst = me;
    me.i = 0;
    const el = Component(current, ref);
    inst = null;
    return el;
  };
  host.append(render());
  me.first = false;
  me.effects.forEach((fn) => fn());
  return { api: ref.current, el: me.el, set: (patch) => { current = { ...current, ...patch }; render(); } };
}

// The build points the game's requestAnimationFrame here, so drawing stops while the pitch is off screen.
let visible = true;
let held = null;
export function gameRaf(cb) {
  if (visible) return window.requestAnimationFrame(cb);
  held = cb;
  return 0;
}
export function setPitchVisible(v) {
  visible = v;
  if (v && held) {
    const cb = held;
    held = null;
    window.requestAnimationFrame(cb);
  }
}
