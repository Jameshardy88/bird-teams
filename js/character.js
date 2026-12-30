// The players' characters. Both are Birdkeepers (birdkeeper.js); this is the one door the rest of the game uses.
import { buildKeeper, animateKeeper, preloadKeeper } from './birdkeeper.js?v=329';
export { nightLight } from './birdkeeper.js?v=329';

export const preloadCharacter = (body = 'm') => preloadKeeper(body).catch(() => null);
// Make one person. Resolves to { group, walk, glow, … } or throws if the files can't load.
export const buildCharacter = (color, look = {}) => buildKeeper(color, look);
// Blend between standing and walking. k: 0 standing, 1 walking.
export const animateCharacter = (ch, dt, k) => { if (ch) animateKeeper(ch, Math.min(0.1, dt), k); };
