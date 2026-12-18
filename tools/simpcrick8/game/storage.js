// Stand-in for the game's saved settings. Nothing is stored; sound starts off on the portfolio.
const state = { settings: { sound: false, music: false } };
export const store = { get: () => state };
export const setSound = (on) => { state.settings.sound = on; };
