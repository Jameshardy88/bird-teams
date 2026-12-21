# Bird Teams

A walk-around team game. Claim real places near you, build nests, and send your birds out with your team: Eagle, Owl, Robin or Flamingo. The Pigeons, run by the game, hold every outpost to begin with and slowly try to take them back.

This is an early test version to see how the rules feel.

## How to play

- **Start:** pick a name and a team, then build your main nest where you're standing.
- **Outposts** are real places from OpenStreetMap (parks, churches, statues, playgrounds), plus "wild spots" where real places are thin. Grey ones are held by pigeons.
- **Attack:** walk within about 60 m of an outpost, tap it, choose how many birds and attack. Your birds fly from your nearest nest, so there's travel time. Bigger total strength wins.
- **When you win** an outpost, choose what it becomes: a **mine** (wood or grain each hour, more the farther it is from your nearest nest) or a **defence post** (stronger defenders, and it helps protect your nests within a mile). The choice is locked until another team captures it.
- **Resources:** wood (parks, woods), grain (playgrounds, allotments, many others), stone (all churches and memorials, a few wild spots; mines slower), diamonds (a few rare outposts; very slow). **Gold** only comes from winning attacks, including knocking down rival structures.
- **Raid another player's nest** from anywhere within a quarter of a mile. How much you take depends on how clear the win is. Their Storehouse keeps part of their stuff safe. A main nest can never be captured.
- **Pigeons push back:** if you don't top up an outpost for a day, pigeons may attack it. Station more birds there to keep it.
- **Nest button:** upgrade your nest and buildings, or build an extra nest (at least 3 miles from your first).
- **Birds button:** raise new birds with grain, see who's flying where, and read your news.

### Test mode (in Settings, the ☰ button)
- **Test walk:** ignore GPS and tap the map to move.
- **Fast time:** everything runs 60 times faster.

## Putting it online (GitHub Pages)

1. In the repository on GitHub, go to **Settings → Pages**.
2. Under "Build and deployment", set **Source** to "Deploy from a branch", choose the **main** branch and the **/ (root)** folder, then **Save**.
3. After a minute, the page shows your game's address, like `https://yourname.github.io/bird-teams/`. Open that on your phone and allow location when asked.

On its own, the game is **solo**: your progress stays on your phone.

## Playing together (shared world)

To play in the same world as friends, the game needs a small online database. Firebase's free plan is plenty.

1. Go to <https://console.firebase.google.com> and sign in with a Google account.
2. **Create a project** (any name, e.g. "bird-teams"). You can turn Google Analytics off.
3. In the left menu, open **Build → Realtime Database** and click **Create Database**. Pick the location nearest you (e.g. Belgium for the UK), then choose **Start in test mode**.
4. Go to **Project settings** (the cog, top left) → **Your apps** → click the **</>** (web) icon. Give it a nickname and click **Register app**. You don't need Firebase Hosting.
5. Firebase shows a block of code with `const firebaseConfig = { ... }`. Copy just the part in curly brackets.
6. Open `config.js` in this repository and replace `null` with what you copied, so it looks like the example in that file. Make sure it includes the `databaseURL` line. If it's missing, copy the address shown at the top of the Realtime Database page.
7. Save (commit) the change. GitHub Pages updates in about a minute, and everyone who opens the link plays in the same world.

**Good to know:**
- The Firebase settings in `config.js` are not a password. They're normal for web apps to show publicly.
- "Test mode" means anyone who finds the database address could change the data, and Firebase switches it off after 30 days. That's fine for testing with friends. Before sharing more widely, the database rules need locking down. Ask Claude to help with that.
- In a shared world, other players can see where your nests are on the map. Most people put their main nest at home.
- Starting over in Settings removes your player but leaves the shared world as it is.

## Files

- `index.html`, `style.css`: the page and its look.
- `js/rules.js`: all the game numbers (costs, travel times, fight maths). Change balance here.
- `js/app.js`: the game itself.
- `js/places.js`: finds outposts from OpenStreetMap.
- `js/overview.js`: the town map, a flat map of about 2 km around you with switches for what to show.
- `js/structures.js`: things players build (banners, waystations, bird tables, watchtowers, great trees), flight range and territory.
- `js/gamemap.js`: the tilted game map (MapLibre with OpenFreeMap tiles).
- `js/models.js`: the 3D models on the map (you, outposts, nests), built with three.js.
- `js/art.js`: flat drawings: team emblems, flags and icons.
- `vendor/`: copies of MapLibre GL 4.7.1 (BSD licence, `vendor/LICENSE.txt`) and three.js r170 (MIT licence, `vendor/THREE-LICENSE.txt`).
- `js/store.js`: saving, solo or shared.
- `config.js`: the Firebase settings for a shared world.

Map tiles © OpenFreeMap, © OpenMapTiles. Map data © OpenStreetMap contributors.
