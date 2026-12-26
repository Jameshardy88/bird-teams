# Bird Teams

A walk-around team game. Claim real places near you, build nests, and send your birds out with your team: Eagle, Owl, Robin or Flamingo. The Pigeons, run by the game, hold every outpost to begin with and slowly try to take them back.

This is an early test version to see how the rules feel.

## How to play

- **Start:** pick a name and a team, then build your main nest where you're standing.
- **Outposts** are real places from OpenStreetMap (parks, churches, statues, playgrounds), plus "wild spots" where real places are thin (never in water: `js/water.js` checks the map). Grey ones are held by pigeons.
- **Attack:** walk within about 60 m of an outpost, tap it, choose how many birds and attack. Your birds fly from your nearest nest, so there's travel time. Bigger total strength wins.
- **When you win** an outpost it becomes your **mine**, paying wood, grain, stone or diamonds each hour (more the farther it is from the nest your birds flew from, and each bird counts from its own nest). Upgrades such as a defence tower, scarecrow or gatherers' hut make it stronger or pay more.
- **Outpost cards** look as if they're made of what the outpost gives: a wooden board, a woven grain sack, a slab of stone or cut crystal.
- **Battle history:** the Defence page lists your last 50 fights, yours and theirs, with what each side lost and totals for the week. Each outpost's card shows your last few fights there.
- **Resources:** wood (parks, woods), grain (playgrounds, allotments, many others), stone (all churches and memorials, a few wild spots; mines slower), diamonds (a few rare outposts; very slow). **Gold** only comes from winning attacks, including knocking down rival structures.
- **Territory** works like spilled paint. Every outpost your team holds spreads your colour over the ground around it: about 150 m with a bird or two, up to 450 m when full, growing over its first 3 days. Teammates' ground joins into patches. Where two teams meet, the stronger side pushes the border back. You can see every team's ground, but an enemy outpost you haven't scouted shows a standard-size patch, so its size doesn't give away its birds.
  - **Joined-up outposts pay more:** 3 in a patch pay 10% more, 6 pay 20% more (and enemy birds fly 20% slower over it), 10 pay 30% more (and attacks show 20 minutes sooner).
  - **Safe middle:** an outpost with your colour at least 150 m all round defends 15% harder.
  - **Banners** push the border outwards for 3 days. Plant one on your team's ground or within 150 m of it, at least 500 m from your team's other banners. There's no limit on how many you can have.
  - Nests never colour the ground. The town map and Teams page show who holds how much near you.
- **Pigeons push back:** if you don't top up an outpost for a day, pigeons may attack it. Station more birds there to keep it.
- **Defence:** tap the attack warning, or the shield in the menu. Every attack on you with a countdown, how it should go (by the same sums as the fight), and buttons to send the right number of birds, bring yours home, or see it on the map. Teammates who need help and how recent attacks went are here too.
- **Your flock:** cards along the top show how many birds you have in all, at your nests, in outposts, in towers and flying, and open each part. Overview lists what needs you: outposts short of birds, full stashes and feathers to spend.
- **Outposts list:** the Outposts tab on the Your flock page has − and + beside each outpost, so you can send birds or call them home without opening it. You're always asked before the last of your birds leave one.
- **Outpost directory and tags:** the Outposts tab on the Your flock page opens a list of every outpost where you've earned badge points, held or not. Search it by name, tag or what it mines, and see who holds each place now. Make your own tags (a few ideas are ready, or type a name and pick a colour), and tick a whole cluster at once. The town map's **Tags** view, under More, shows them all. Only you see your tags.
- **Convoys:** the Flying tab on the Your flock page shows every flight, then lists every stash, fullest first, with one-tap sending, several convoys at once, risks on the route and how recent ones went.
- **Banners show strength:** a small pennant is weak (under 4 birds), a full banner is fair (4 to 7), three banners are strong (8 to 14), and golden poles mean 15 or more. Rolled up means you can't tell. A red ! means it's under attack. Tap for the exact number.
- **NPC players:** where there aren't enough real players nearby, the game fills in with its own, always marked **NPC**. Each team is topped up to 2 players in each area of about 2 km, your own team included. They take and hold outposts, attack each other, attack you (from level 3, with at least 30 minutes' warning, never at night), and NPC teammates sometimes send birds to help you. They also build: outpost upgrades, territory banners, watchtowers and bird tables, by the same rules and level limits as you, and from level 10 they plant great trees in parks (one per team in each area, always leaving a spot free) and tend their team's trees, never more than one NPC to a tree. Trees stay when an NPC moves on. They raid other teams' banners and watchtowers, yours included. Your ambushes can catch their flocks. Take an outpost from one and they'll want it back for 3 days. When real players hold places nearby, their team's NPCs leave one outpost at a time, take down what they built and move on. The Teams page lists who's near you and the local news.
- **Your nest is a tree** that grows with every level: a ladder, tree houses, lanterns, a winding staircase and a rope bridge, up to a golden crown and golden eggs at level 10. The nest card says what the next level adds.
- **While you were away:** come back after an hour or more and a card sums up what came in, your battles and anything you lost.
- **Raising birds:** tap for one, or hold the button down to keep adding them.
- **Distances** are always in metres and km. How far birds fly is in `REACH` in `js/structures.js`. A few older rules are still set in miles (`MILE` in `js/rules.js`). `dist()` turns metres into words.
- **Nest button:** upgrade your nest and buildings, or build an extra nest (at least 5 km from your first). Extra nests are on the Build page too.
- **Upgrade times:** extra nests take time to upgrade, so nobody can turn up somewhere and have a grown nest in minutes: 10 minutes to reach level 2, 2 hours for level 5, 24 hours for level 10 (`NEST_WAIT` in `js/rules.js`). Buildings take half as long. Each nest can work on one nest upgrade and one building at a time, and everything keeps working at its old level meanwhile. There's no paying to skip the wait. Your first nest and the travel camp upgrade at once.
- **Room for birds:** your first nest starts with room for 50 and extra nests for 15. Extra nests gain more room each level, so at level 10 both hold 95, before Roost levels and extras (`nestRoom` in `js/rules.js`). Your first nest is always the oldest one.
- **Places to join:** the town map's **Team** view has an **Only places I could join** switch. It shows your team's outposts with a place free that you're not in yet, and how many birds are there. A bird mark shows the ones you can join from afar, and **Only from here** hides the rest.
- **Joining from afar:** with a badge at one of your team's outposts, you can send your first birds there from anywhere your nests can reach. Only one of the 5 places can be used this way at a time. It's free again when that player visits, or when their birds leave or are beaten. All 5 can be filled by players who walk there. Winning an outpost without being there uses the place too. NPCs never use it, and answering a call for help doesn't either.
- **Attacking from afar:** (the town map's **Targets** view marks these places with a bird, and its **Only attacks from afar** switch hides the rest and shows the birds you'd need from afar) once you have a badge at an outpost, you can attack it without being there, if your birds have a route. They fight at 35% strength with a Bronze badge, 50% with Silver and 65% with Gold. You need a recent look at it, only one such attack can be in the air at a time, and an outpost can't be attacked this way for 12 hours after it's taken. These attacks earn no badge points. Buildings still need you there in person.
- **Secret waystation:** (level 15) your own permanent waystation. Only you can see or use it, and it can't be attacked, never fades and has no upkeep. It gives no speed boost. The first costs 30 diamonds, 200 stone and 50 gold, and each one after costs 15 diamonds more. Nothing back if you take it down.
- **Speed boost:** each shared waystation your birds rest at makes the rest of the trip faster: 50% for each of the first 3, then 25% each, up to 11 times normal speed. Rests get shorter by the same amount.
- **Joined-up waystations:** waystations and great trees that link up make a stretch, which could cover a few towns or a whole country, and a team can have many separate ones. If one of your nests is joined to a stretch, your birds can fly all of it, however long it is, even through places you've never been. They can't get to a separate stretch until someone builds across the gap. The range circles on the town map only show what's joined to your nests. Each phone loads a short list of its own team's stops for this: where they are and whether they're working, nothing about what's near them. Enemy towers and ambushes along the way still count: the ground on the route is looked up as the birds set off.
- **Team needs:** on the Defence page, a list of your team's places that could do with birds, wherever they are, as long as yours can fly there: rookeries whose builder has asked (it lasts 24 hours), great trees with no birds defending them (past the seedling stage, or just knocked down a stage), and watchtowers and scouting towers at half full or less. The most urgent come first. It says what's wanted, how far off it is and how long the flight takes, and nothing about enemies nearby. No pop-ups. NPC players' towers are left out.
- **Lending birds at a rookery:** tick "Let teammates lead these birds" when you send them (off by default, and you can change it later on the rookery's page). A teammate near a target can then add them to their own attack from the rookery: their own birds go first, and at least one must be theirs. You're told when they start gathering, and can take yours back until they set off. Losses and gold are shared in line with how many birds each player sent. Lent birds that survive always fly home, never staying at a captured outpost, and you get a message saying who led them and how it went.
- **Routes view:** under **More** on the town map (from level 6), it shows every stop and how they join up. Your team's colour means joined to your nests, dashed grey not joined yet, red knocked out, and amber fading within 3 days. The fog stays. Tap a stop for its state and how long your birds take to get there.
- **Ambushes** can only be set near places you've explored, on foot or with a scout.
- **Fastest route:** birds take the quickest way there, not the shortest, so they'll go a little out of their way for waystations that speed them up.
- **Travel camp:** a nest you can take anywhere, for playing away from home. The first time you set it up (free, out of range of your own nests) 25 birds join you, for good. It goes up to level 10: each level costs the same as a nest's and adds room for 5 more birds and a little range. It has its own buildings, which can't go above its level: **Bunk tents** (room for 3 more birds a level), **Campfire** (birds raised there cost 5% less a level, down to half price), **Backpack** (hold 200 more of each resource a level), **Spyglass** (a wider view and earlier attack warnings, like a Lookout Tower, and up to 3 scouts) and, from camp level 5, a **Homing whistle** (calls birds left behind from up to 10, 20, 40, 80 or 160 km, then from anywhere; they're back within an hour). Put it down again wherever you are, once every 2 hours: it keeps its level and the birds at camp. It can't go in range of your own nests, or move while its birds are flying, on an ambush or helping a teammate. Birds at outposts it can no longer reach are left behind: they keep guarding (at half mine pay) and still take up places at your camp, until you bring it back within flying range and call them home, or they're beaten and find their own way back.
- **Exploring:** drag the town map anywhere. Ground you've never been near is under fog. Going within about 2.4 km, or flying a scout over, uncovers it for good, and the places there stay on your map. Further off than you can see now, they show what they are but not who holds them. In the Planner you can plan waystations to them, or tap one of your nests to join it to your others. Or tap **Just expand my range**: pick a compass direction, or let it choose the best three spots, and it shows the new ground and outposts one more waystation would open up. **Secret waystations** has its own plan, with a switch to **ignore normal waystations** (and great trees): it then plans a route using only your nests and secret ones, so it keeps working whatever happens to the rest. What you've explored is only kept on your phone. You also see what's going on now, wherever you are, in view of your Lookout Towers and paid-up lookout posts, in range of your team's watchtowers (while they have birds), and within 200 m of outposts where you have birds.
- **Great trees:** tend your team's trees once a day each, and wood, grain and feathers drop out round them for you to tap (from up to 3 trees a day; anything left comes to you by itself). They grow by points: the first player each day adds 3, the second 2, everyone else and NPCs 1, up to 12 a day. That way a tree takes one player about 30 days and a crowd about 8. From stage 3 your team sees what's around them, from stage 4 birds can fly 2.5 km from them, and stage 5 trees are landmarks every team can see, with a weekly bonus for visiting. The numbers are in `TREE` in `js/structures.js`.
- **Building without a plan:** everything on the Build page is a picture tile, with what can go right where you're standing first and the rest faded with the reason. Tap one for its details and **Build here**. In the Planner, **Build here now** does the same, wherever you are. Each tile's details are one sentence with the rest behind **More**, and one line saying what you'll unlock next.
- **Learning as you go:** each new feature gets a card with a picture, one sentence and a Show me button that takes you there and rings the right thing in gold. Some features open when you first need them instead of by level: defending, calls for help, the travel camp, convoys, badges, and tags. Town map views appear with the feature they belong to. **How to play** (in your profile and in Settings) keeps everything you've been shown.
- **First steps:** five small goals for brand new players, one at a time, with an arrow to the nearest outpost (`js/steps.js`). They can be skipped. The menu starts with just the town map, nest and birds, and computer players leave you alone until you've finished or skipped them, reached level 3 and played for a day.
- **New features open one at a time:** each has a level, but the next only opens once you've tried the last one or put it aside, and no more than two open in a day. Players from before this kept everything they already had.
- **Guide me there:** tap **Guide me there** on any outpost's or building's card, or hold your finger on the town map to drop a flag anywhere. A gold arrow then points the way on the normal map, with the distance. Only you can see your flag.
- **Explore trips:** tap the fog on the town map to send a scout there. It flies straight out, up to 8 km from its nest, and clears the fog for 800 m either side and 1.6 km round the spot, then reports what it found. A trip costs 5 grain for every 1.6 km.
- **Scout upgrades:** range (explore trips go up to 16 km), speed (up to 6 times as fast as other birds) and sight (up to twice as far, clearing up to half as much fog again). Each Lookout Tower level from 2 opens the next one of each, bought separately, for the scouts at that nest. They cost diamonds as well as wood, grain and gold: 3 for the first in a line, up to 80 for the last.
- **Building upgrades:** the other buildings have two lines each, with the same prices and level locks, for that nest. Roost: cheaper birds (up to half price) and extra room (up to 15 birds). Training Perch: flight training (up to 30% faster to and from the nest) and long-range attacks (up to 15 points more strength from afar, so 80% with a Gold badge). Storehouse: bigger loads (up to 100 a convoy bird) and extra storage (up to 2,000 of each). Migration Tree: quicker trips (up to 30% sooner) and lucky finds (more keepsakes, and a chance of bonus gold and feathers, never diamonds).
- **Expeditions:** send a flock from the Migration Tree to a faraway place. Each place is known for something (Giza for stone, the Amazon for feathers) and brings more of it, and farther regions pay better. Scout trips are best for keepsakes, Gather for supplies, and Escort is riskier but pays gold and may bring birds that join you. A trip can go great, good, rough (a smaller load, everyone safe) or, rarely, end in disaster: no load, and up to 5 birds lost. The odds are shown before you send, with Safe, Balanced and Risky buttons to pick a flock, and you can send the same trip again when it's back. Its numbers are in `js/expeditions.js`.
- **Expedition diaries:** each flock keeps a diary that fills in while it's away. Once a trip it asks you a question, with a safe answer (a slightly better chance) and a bold one (something extra, for more risk). If you don't answer in time they play it safe. The lines and choices are in `js/diary.js`.
- **Keepsakes and trade goods:** each expedition place hides its own keepsake, and a fifth can turn up anywhere in the region. Every trip without one makes the next likelier. A finished set gives a title and a small lasting bonus (storage or expeditions, never fighting). Goods buy a backpack, a hat (both sculpted by `tools/keepergear.py`, along with the gold and diamond backpacks for inviting friends), a decoration for your nests, or supplies for one trip. The prices and bonuses are in `js/goods.js`.
- **Lead bird:** name one special bird to go in front on expeditions, one trip at a time. It takes no room, is never lost, and gains experience from every trip. Each level gives a point for one of five skills, which only help on trips it leads (`js/leadbird.js`).
- **This week in the world:** two events each week, the same for everyone, make trips to those places better. The first trip back from each brings a postcard with some gold and diamonds. The list is in `js/events.js`.
- **Team journey:** each week a team has one big trip, and every expedition anyone finishes adds 100 miles for each hour away. There are three stops, each with a present that is the same for everyone who helped. The target depends on how many helped the week before. It lives in `cells/trek-<team>-<week>`, so it needs no change to the database rules (`js/journey.js`).
- **Scouts:** train them at a nest's Lookout Tower and send them anywhere your birds can fly. Tap a flying scout (or **Fly with it**) to follow it from the air. Everywhere it flies over is shaded and opens up in the Lookout Tower view and on the town map for 2 hours, even past the tower's own range.
- **Fly with your birds:** tap any of your own birds in the air, on the main map or the town map (or **Fly with them** in the list of flights), and the camera follows them. Convoys are followed there and back. Only scouts show what they pass.
- **One device at a time:** opening the game on a second device or tab with the same account takes over from the first, which pauses and shows **Play here**. Without this, each would save over the other and birds in the air could vanish.
- **Tablet with no GPS** (such as a Kindle Fire on a phone's hotspot): in Settings, or on the first screen, tap **Link a phone and a tablet** on both, and type the tablet's code into the phone. The tablet's player then walks wherever the phone goes. The phone needs to be signed in as a different player (a guest is fine), with Bird Teams open and its screen on. Only that tablet's player gets the location, and either device can stop it.
- **Teammates' birds:** you see your teammates' attacks, reinforcements, convoys and scouts flying, with their name, on both maps. Ambushes stay hidden, and paths stop a little short of nests.
- **Rivals' birds:** other teams' birds, real players' and NPCs', show only while they're where you have eyes: near you, your Lookout Towers, lookout posts, your team's watchtowers, outposts with your birds, and your scouts. You see whose they are, not how many or where they came from. Attack warnings work as before. For real players only the last 1.6 km next to where they're going to or leaving is shared, so nests stay secret.
- **Profile badges:** each total on your profile's Stats page has five tiers: Bronze, Silver, Gold, Platinum and Diamond. Tap one to see what each needs and pays. Gold and Diamond also give a title, which you pick under Customise. What you'd already done counts. The numbers are in `js/feats.js`.
- **Birds button:** raise new birds with grain, see who's flying where, and read your news.

### Test mode (in Settings, the ☰ button)
- **Test walk:** ignore GPS and tap the map to move.
- **Fast time:** everything runs 60 times faster.
- **See everything:** no fog. Every team's birds, ambushes, rookeries and lookout posts show, and the town map loads whatever part of the world it's showing. Nothing seen this way is remembered.

## Inviting friends

Profile, then **Friends**: a QR code, a link to send (share sheet, WhatsApp, text, email, copy or a picture) and a six-letter friend code. A new player who joins with it starts with a gift (150 wood, 150 grain, 30 gold, 3 diamonds). Whoever invited them gets 50 gold and 5 diamonds when that friend reaches level 5, plus extra rewards for 1, 3, 5, 10 and 25 friends: gold, diamonds, a title other players see, and two special backpacks. The numbers are at the top of `js/invites.js`.

## Putting it online (GitHub Pages)

1. In the repository on GitHub, go to **Settings → Pages**.
2. Under "Build and deployment", set **Source** to "Deploy from a branch", choose the **main** branch and the **/ (root)** folder, then **Save**.
3. After a minute, the page shows your game's address, like `https://yourname.github.io/bird-teams/`. Open that on your phone and allow location when asked.

On its own, the game is **solo**: your progress stays on your phone.

## Playing together (shared world)

To play in the same world as other people, the game needs a free Firebase project (Google's online database and sign-in). Do this once, on a computer. It takes about 10 minutes.

**Part 1: make the project**
1. Go to <https://console.firebase.google.com> and sign in with your Google account.
2. Click **Create a project**. Call it `bird-teams`. Turn **Google Analytics off**, then click **Create project**.

**Part 2: the database**
3. In the left menu, open **Build**, then **Realtime Database**, then click **Create Database**.
4. For the location, pick **Belgium (europe-west1)**. Choose **Start in locked mode**, then **Enable**.
5. Open the **Rules** tab at the top of the database page. Delete everything in the box, paste in the whole of the file `database.rules.json` from this repository, and click **Publish**.

**Part 3: signing in**
6. In the left menu, open **Build**, then **Authentication**, then click **Get started**.
7. On the **Sign-in method** tab, turn on these three:
   - **Google**: switch it on, choose your email as the support email, and click **Save**.
   - **Email/Password**: leave the first switch off, turn on only the second switch, **Email link (passwordless sign-in)**, and click **Save**.
   - **Anonymous**: switch it on and click **Save**. This is the "Just play" guest option.
8. Still in Authentication, open the **Settings** tab, then **Authorized domains**, click **Add domain**, and type `jameshardy88.github.io`.

**Part 4: connect the game**
9. Click the cog (top left), then **Project settings**. Scroll down to **Your apps** and click the **</>** icon.
10. Nickname: `bird-teams`. Leave Firebase Hosting unticked. Click **Register app**.
11. Firebase shows some code with `const firebaseConfig = { ... }`. Copy the part between the curly brackets and send it to Claude, who will put it in `config.js`.

Once that's live, everyone who opens the game's link signs in and plays in the same world.

**Good to know:**
- The settings in `config.js` are not a password. Every web app shows them publicly. The database rules are what keep things safe.
- Your save, including where your nests are, is private: only you can read it. Other players only see your name, team, level and bird strength.
- Phones only download the area around them (squares about 2 km across), plus squares where they have birds or builds, or where their scouts are flying or have just been.
- Messages to other players ("Bob took Christ's Pieces") go into a private inbox that only they can read.
- Outposts and built things are shared, so a determined cheater could still change them. Fully stopping that needs Firebase's paid server functions. That can come later if needed.
- Solo progress on a phone moves into the shared world the first time that phone signs in. Birds left at solo outposts come home.
- **Pigeon King (testers only for now):** start a pretend event from Settings, skip through its stages or end it. It can be just for you, or a shared one that every tester within about 50 km can join: everyone fights the same mobs and the same King, and it grows with the number of players helping. A shared event is one record in `cells/king-<square>`, changed only through server transactions, so no new database rules are needed. **The timetable:** events can also start by themselves every second Wednesday at 9 in the morning, British time. The first phone to open the game in a square sets it up for everyone, in a town picked from where players have been active in the last two weeks (each phone leaves an anonymous mark by its nearest town in `cells/kingfolk-<square>`). It's off until squares are listed in `KING_AREAS` in `js/king.js`. **The truce:** from the first wave until the King goes, no team can attack another within 5 km of the Roost (`truced` in `js/king.js`). It covers attacks in person, from afar, from rookeries and by signal fire, plus ambushes, watchtowers and NPC attacks. Places held by pigeons can still be taken. Test events only stop the tester's own attacks. **The pigeon-free week:** when he's beaten, pigeons leave every outpost in the event's square (and within 5 km of the Roost) alone for 7 days, whoever holds it. Pigeon attacks already on their way turn back (`CALM` in `js/king.js`). Test events only give an hour. **Royal Birds in 3D:** `js/royalshapes.js` has a model for each of the six, plus golden ones. They sit on their Royal Perches outside the nest's gate. Their pictures in `assets/royal` are made from the models with `node tools/royalpics.js`. Send birds to the Rebel Roost from any nest that can get within 10 km of it by waystation. Pigeon mobs land on outposts in three waves; fight them ten at a time from the Roost, or from your nests if you're standing there. Most beaten birds are only bruised and rest for an hour. Royal Guards land with the last wave: optional, much tougher, and each group beaten weakens the King. He appears when every mob is beaten or on Sunday at 10am, flies to a new spot at each third of his health, and everyone who helped is paid by effort when he's gone. Beating him in person earns Crownbreaker, a title that goes from Bronze to Diamond. Beating him also wins Royal Eggs, which hatch into Royal Birds after a 5 km walk with the egg in a nest. Each has random Might, Toughness and Speed, lives in the Aviary for good, and can lead one flight at a time from its perch, or guard an outpost or great tree so your birds there defend harder (`guardWorth` in `js/rules.js`). The numbers are in `MOB` and `KING` in `js/king.js`, and Royal Birds' in `ROYAL` in `js/royal.js`. Everyone who helps earns King's Coins for the King's shop: decorations, hats and backpacks that change every second Wednesday, and another roll of a Royal Bird's stat, kept only if it's better. Beating the King, from near or far, also wins a statue of him for your nests: stone at first, then bronze, silver, gold and diamond at 5, 15, 40 and 100 wins.
- The test switches (test walk, fast time, rich mode, unlimited resources) are hidden in the shared world, since they'd be cheating.

## Files

- `index.html`, `style.css`: the page and its look.
- `js/rules.js`: all the game numbers (costs, travel times, fight maths). Change balance here.
- `js/unlocks.js`: which features open at which level, and how fast. New things open one at a time, at most two a day.
- `js/app.js`: the game itself.
- `js/npc.js`: the NPC players. There's no server: whichever phone is open in an area makes their moves, one shared turn at a time. Its numbers (how many, how often they attack) are at the top.
- `js/feats.js`: the profile badges, their tiers, rewards and titles.
- `js/link.js`: a phone lending its location to a tablet that has no GPS.
- `js/places.js`: finds outposts from OpenStreetMap.
- `js/explore.js`: the ground you've explored and the places found there, for the town map's fog. Kept on the phone only.
- `js/overview.js`: the town map, a flat map that opens on the area around you and can be dragged anywhere, with a row of one-tap views and switches for what to show.
- `js/mapviews.js`: what each view on the town map shows (danger, targets, convoys, the waystation planner, the team's routes, badges, links, earnings, team and history).
- `js/planner.js`: the planner: the best spots for waystations, watchtowers and banners, and the area round each where it still works.
- `js/invites.js`: inviting friends, the QR code and the rewards.
- `js/allies.js`: sharing flights with teammates.
- `js/trails.js`: the ground your scouts have flown over, for the Lookout Tower view and the town map.
- `js/structures.js`: things players build (banners, waystations, bird tables, watchtowers, great trees), and flight range.
- `js/king.js`: the Pigeon King event (being built, testers only so far): its timetable, the Rebel Roost (each player's own small nest for the event), the pigeon mobs, the Royal Guards and the King.
- `js/hatch.js`: the full-screen moment when a Royal Egg opens.
- `js/royal.js`: Royal Birds and their eggs: the stats, the odds, what leading does, and the portraits. Also the four Team Champions, one for each team, earned by beating 10 Pigeon Kings in person. A Royal Bird leading a flight is drawn at the front of it on the map, for your team and for rivals who can see the flight. One on guard stands on a post beside the outpost or great tree (up to three are drawn), for anyone who can see into the place.
- `js/coins.js`: King's Coins and the King's shop: what an event pays, what's for sale and when the stock changes.
- `js/camp.js`: the travel camp: when it can move, and prices.
- `js/icons.js`: the game's own drawings, shown wherever the code or a message uses an emoji, or an amount like "300 wood". Add a new one to its table.
- `js/sound.js`: the sound effects, made in code.
- `treehouse.css`: the wood and parchment look of the pop-up pages (frame, sign, buttons, lists), the town map, your profile, Expeditions, the nest and camp pages, the main map screen and the sign-in and welcome screens, on top of `style.css`. Its textures are in `assets/ui`. `signTitle()` in `js/app.js` puts each page's heading on the sign.
- `js/campscene.js`: the camp's 3D page: its tent, buildings and rope fence, shown by `js/nestscene.js` like a nest.
- `js/territory.js`: which team holds the ground, patches, borders and what they give. Its numbers are at the top.
- `js/gamemap.js`: the tilted game map (MapLibre with OpenFreeMap tiles).
- `js/models.js`: the 3D models on the map (you, outposts, nests), built with three.js.
- `js/birdshapes.js`: the team birds and pigeons on the map, flying or perched.
- `js/ground.js`: the ground pictures (grass, woods, wheat, earth, cobbles, verges) and the road and path layers.
- `js/figures.js`: the sculpted bronze statue and the scarecrow, and the shaped parts of the defence tower and gatherers' hut.
- `js/scenery.js`: the leafy trees, rocks, logs, wheat, crystals and roof tiles, the scene round each outpost, and `joinUp`, which merges a model's still pieces so the phone has less to draw. Mark anything that moves with `userData.move`.
- `js/art.js`: flat drawings: team emblems, flags and icons.
- `vendor/`: copies of MapLibre GL 4.7.1 (BSD licence, `vendor/LICENSE.txt`; one change of ours: the sky's `u_horizon` takes the map's padding into account, so the sky meets the ground) and three.js r170 (MIT licence, `vendor/THREE-LICENSE.txt`).
- `js/ask.js`: a card that asks you to type something, such as your email address.
- `js/store.js`: saving, solo or shared.
- `config.js`: the Firebase settings for a shared world.
- `database.rules.json`: who may read and write what in the shared world. Paste it into the Realtime Database Rules tab.
- `vendor/firebase/`: Firebase 10.12.2 web SDK (Apache-2.0 licence).

Map tiles © OpenFreeMap, © OpenMapTiles. Map data © OpenStreetMap contributors.
