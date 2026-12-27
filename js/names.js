// Keeps rude words out of the names players pick, as everyone nearby sees them. It can't catch everything: players can report the rest.
// Bird words that only look rude (tit, booby, shag, cock) are fine on their own.
const ANYWHERE = ['fuck', 'fuk', 'shit', 'cunt', 'wank', 'nigger', 'nigga', 'faggot', 'bollock', 'bastard', 'bitch', 'whore', 'slut', 'penis', 'vagina', 'dildo', 'paedo', 'pedoph', 'rapist', 'hitler', 'blowjob', 'arsehole', 'asshole', 'dickhead', 'cocksuck', 'motherf', 'retard', 'kkk', 'porn', 'tranny'];
const ALONE = ['fag', 'fags', 'paki', 'pakis', 'spic', 'chink', 'chinks', 'kike', 'coon', 'coons', 'nazi', 'nazis', 'rape', 'raper', 'arse', 'ass', 'twat', 'twats', 'pussy', 'dick', 'dicks', 'cum', 'tits', 'spastic', 'pedo', 'pedos', 'nonce', 'isis', 'poof'];
const SAFE = /scunthorpe|shiitake|shitake|retardant|swank/g; // real words with a rude one inside
const SWAP = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b', '@': 'a', $: 's', '!': 'i', '|': 'i' };
export function rude(name) {
  const s = String(name || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[013457 8@$!|]/g, (c) => SWAP[c] || c).replace(SAFE, '');
  const words = s.split(/[^a-z]+/).filter(Boolean), joined = words.join(''), squashed = joined.replace(/(.)\1+/g, '$1');
  // Letters spaced out one by one (f u c k) are joined up; whole words aren't, so "Push it" is fine.
  const spaced = words.every((w) => w.length === 1) ? joined : '';
  return [...words, ...words.map((w) => w.replace(/(.)\1+/g, '$1')), spaced].some((w) => ALONE.includes(w) || ANYWHERE.some((x) => w.includes(x))) || (words.length === 1 && ANYWHERE.some((x) => squashed.includes(x)));
}
