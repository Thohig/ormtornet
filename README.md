# The Serpent Tower (Ormtornet)

[![The tower at dusk, with the text The Serpent Tower](web/bilder/delning.png)](https://thohig.github.io/ormtornet/)

**[Play now](https://thohig.github.io/ormtornet/)** ·
**[Spela nu](https://thohig.github.io/ormtornet/)** (Ormtornet)

A free dungeon crawler for 1–8 players in the browser, from
<https://thohig.github.io/ormtornet/>. Nothing to install and no account,
and everyone can be on a different network (see Getting started). In the
middle of a tower of 9x9 rooms (11x11 for five or six, 13x13 for seven or
eight) a giant serpent is said to sleep around a treasure. Take as much as
you dare and get out before the sun goes down.

![Two wanderers in the treasure chamber, where the serpent sleeps on the gold](docs/bilder/skattkammaren.jpg)

*The treasure chamber, a frame from the trailer.*

The game can be played in Swedish or English; see Language.

The game was written in Swedish. The code, the file names, the fields in
`data/` and the documents in `docs/` are in Swedish, and this README gives
the Swedish word where it helps to find something in the code. What is new
is listed in [docs/andringar.md](docs/andringar.md) (in Swedish), and
[docs/README.md](docs/README.md) lists all the documents in English.

## Getting started

The game is played from a link on GitHub Pages. No one needs to install
anything or be on the same wifi.

1. Everyone opens <https://thohig.github.io/ormtornet/> in Chrome, Edge,
   Safari or Firefox, on a computer or a phone. The game is made for a
   computer with a keyboard and a mouse, and has a view for an upright
   phone (`docs/mobilvyn.md`): the intro, the hall, the lobby and the
   game fit a narrow screen, and the game can be played with a
   finger: tap a glowing door to walk, use the buttons at the bottom
   right to wait, attack and drink, and pinch with two fingers to zoom.
   The cards shown large, the Wanderer's Book, the end and the replay
   fit the narrow screen too.
2. The intro leads to **the hall** (salen), with all the towers that are
   open right now, their names and their state. The towers are called
   Tower 1, Tower 2 … in the order they were started during the day (Torn 1
   in Swedish). The towers are listed on the left. A click on a tower
   shows it on the right, with who is waiting there, without going in, and
   **Step in** goes into it. You can also start a new one. Behind the hall
   stands the tower at dusk, with a lantern for every wanderer in the
   tower shown on the right. The button På svenska at the top right
   switches to Swedish. The tower you last went into is marked "you
   wandered here", and while it is wandering you can select it and press
   **Go back** to come in as the same wanderer again. The tower recognises
   you by your name, which the page remembers for twelve hours, and closes
   ten minutes after the last human has left.
3. Whoever starts a new tower goes into it and plays. Friends who want to
   play together go into the same tower from the hall, where it is listed
   by its name.

There is no game master and there are no settings since 2026-12-13
([docs/utan-spelledare.md](docs/utan-spelledare.md)). The towers run on a
server, the tower keeper (tornväktaren, [docs/server.md](docs/server.md),
[docs/salen.md](docs/salen.md)). A tower shuts itself down when no one has
been there for ten minutes.

- Anyone who loses the connection goes into the same tower again in the
  same browser and gets their wanderer back. If the wandering began, or
  the tower filled up, while they were away in the lobby, the page says so.
- If the server does not answer, the intro says so, and the button becomes
  Try again.

The tower could once run in the game master's tab, with WebRTC to the
players. That was removed 2026-12-12. An old link to a tower in a tab
leads to the intro, which says that such towers no longer exist.

### The towers

All towers are the same: the difficulty Normal, and AI players that fill
up to four wanderers. The humans in the lobby can vote on how many AI
wanderers should take part, with − and + under the lanterns, just as they
vote Ready; the tower takes the middle of the votes and grows and shrinks
with the wanderers (`klivin.go`). When a human comes into the lobby, an AI
player steps aside. More than four humans can wander together, up to
eight.

Below the AI wanderers everyone can type in a seed and vote for it. When
more than half of the humans have voted for the same seed, the wandering
gets it, and the same seed with the same number of wanderers gives the
same tower. Such a wandering does not count in the annals. The end shows
the seed of the wandering (`frovalet.go`).

The size of the tower follows the number of wanderers: 9 × 9 rooms for up
to four, 11 × 11 for five or six and 13 × 13 for seven or eight. The sun
goes down after 40 rounds in a 9 × 9 tower, 50 in 11 × 11 and 60 in
13 × 13, as many more as the way to the chamber is longer. The turn time
is 30 seconds for up to four humans, 35 for five or six and 40 for seven
or eight. AI players are not counted. The turn time is worked out when the
wandering begins and stays fixed during it. The addition is small on
purpose: the round is resolved as soon as everyone has chosen, and a
higher limit only makes everyone wait longer for whoever is slow. The
wanderers always choose a class, and they can always fight each other
except in the gate rooms. The map is drawn at an angle from above in 3D; a
device without WebGL shows a text instead of the map.

If a player leaves in the middle of a wandering, an AI player takes over
the wanderer after two rounds. The AI carries on with the wanderer's
place, treasure and lives, and the others see the name marked "(AI)". If
the player comes back in the same browser, they get their steps back at
once. The move the AI chose for the round stays, but the round is not
resolved just because they came back: they have the rest of the round, at
least eight seconds, to choose another, and if they do not, the AI's move
is played (`handBack` in `takeover.go`). In the result, anyone the AI has played for is marked with "~".
Anyone who does not come back before the wandering is over is not in the
next one.

The same goes for someone who is still there but stands still: if you let
the time run out without choosing a move two rounds in a row (Wait is a
move), the AI takes over, and Now in the journey panel says that the tower
guides your steps. The next move the player chooses gives the wanderer
back at once.

If no human is connected at all, for instance when the network drops for
everyone, the tower waits: the round is paused until someone comes back,
so that the sun does not go down while the AI plays alone.

## Playing

1. The start page shows the tower in a storm at sunset while rumours about
   it fade in. Clouds drift past, it rains and lightning flashes, and
   after every flash the thunder rolls. Click anywhere, or press Enter, to
   hear the storm: a low, threatening note, wind, rain and thunder. The
   browser allows no sound before you have clicked. After 5 seconds "Enter
   the tower" fades in after a flash, and the gate begins to glimmer.
   Click it or press Enter. Anyone who has already seen the intro in the
   tab gets the button at once. The rumours are in `data/texter.json`
   under `rykten`. The wait is under `intro` → `vanta` and the prompt to
   click under `intro_ljud`.
2. The tower gives you a name, for example "Dagny Oakfoot", and the lobby
   says "The tower calls you Dagny Oakfoot." No one types a name.
3. Press Enter, or Ready in the lobby, when you are ready. Ready is a
   vote: the wandering begins at once when everyone is ready, and ten
   seconds after more than half are, and those who were not ready come
   along. The lobby shows for example "2 of 3 ready · the wandering
   begins in 8 s". The AI players have no votes, and anyone who has done
   nothing for two minutes is not counted when the majority is counted,
   but is needed for the wandering to begin at once. One human alone is a
   majority. The same goes for To the hall at the end (docs/salen.md,
   docs/missbruk.md, docs/utan-spelledare.md).

### What a player sees

A player who connects from another computer sees only the player page
(`/`), with the intro, the hall and the game in turn, and the chronicle
screen for everyone at the end (see the end below, and Fights):

1. **The intro**: the tower in the storm, the rumours and, after a while,
   "Enter the tower", which leads to the hall. The tower is rendered in
   Blender, at dusk and in the lightning, with the scales as a faint layer
   that shows more clearly in the lightning (docs/introt-i-blender.md).
   The whole passage in through the gate is shown only the first time in
   the tab. When you go into a tower from the hall, and when the page is
   reloaded in a tower, it goes straight in without the intro. The page is
   not reloaded when you go into a tower or out of it. At the top right
   are the language choice and the **sound choice**: the volume and a
   button for the music (the storm, and the wind in the tower), which is
   also behind the question mark in the tower. The choice is saved in the
   browser (`Ljudval` in `web/app.js`).
2. **The game**, where the player stays for the rest of the evening. It
   goes through three phases:
   - **the lobby**, at the foot of the tower: on the right in the hall and
     not a room in the tower (docs/lobbyn.md, docs/salen-och-lobbyn.md,
     `renderLobby` in `web/app.js`). Behind the hall stands the tower at
     dusk with a lantern for every wanderer in their colour, with their
     shape below it, which is lit when the wanderer is ready; the AI players have smaller lanterns, and
     empty hooks show the places up to four. The lobby shows the tower's
     name, the size, the difficulty and roughly how many rounds the sun
     lasts, the wanderers' names with what they wish for, the class cards
     to wish for (see Classes), the votes on the AI wanderers and the seed,
     the state ("2 of 3 ready", "the
     wandering begins in 12 s") and a large Ready (Enter). Under Ready are
     the welcome and those who come and go, and after a wandering who won
     the last one. At the bottom is Leave the tower, which leaves the
     tower but stays in the hall; The Wanderer's Book and the language
     choice are in the hall. Anyone who selects another tower in the list
     stays in their own until they press Step in there. The map, the signs
     and the room card are shown only when the wandering begins,
   - **the wandering**: the map, the sun meter, your own dot in your
     colour in the top row, and **the journey panel** (vandringspanelen)
     with the present, the room and the earlier rounds
     (docs/vandringspanelen.md). There is no log since 2026-12-13
     (docs/utan-loggen.md): everything that happens is on the game cards,
     in the journey panel or in a notice. The dot is filled when you have
     chosen a move, crossed out when you are dead and dashed when you are
     out. Every wanderer also has a shape of their own (circle, triangle,
     square, diamond, star, plus, crescent and hourglass), by the name and
     on the floor in front of the figure, for anyone who cannot tell the
     colours apart (`PLAYER_SHAPES` in `web/map.js`); hold the mouse over it for name, class and state. During the
     wandering only your own dot is shown, and the server does not send
     how things are going for those you cannot see
     (docs/bara-det-egna.md). The lobby is in the hall and has no top row;
     there the lanterns and the names show who is ready. At the end, for
     whoever shows the map, everyone's dots are in the top row with the
     name beside them, and the button To the hall on the right.
     When the wandering begins, **the entry card** (inträdeskortet) is
     turned up large in the middle of the map, with the picture of the
     class: your class and the others', the gate you step in through (only
     your own) and, the first time, the visibility (`entryCard` in
     `here.go`).
     **The journey panel** is at the bottom left of the map. From the top
     down it has Now: the move, the fight and the others in the room, then
     **the room card** (rumskortet), then the state, and last the button
     Earlier rounds (`renderNow`, `Rumskort` and `toggleLog` in
     `web/app.js`). Whoever you are fighting is shown as a card above the
     panel, with its lives as dots; a click shows it large. The room card
     is the room you stand in, without a name: the description when the
     room is new, and what you see there, described and not explained: the
     creature's own text, the other wanderers, the gold, the gate, the
     trace of a trap that has sprung (without the trap's name) and items
     that someone has left. If you go into a known, empty room it says
     "You know this room:" and the room's short description (`har_igen`).
     A room is new to you until you have seen it yourself, also when others
     have been there. If you stay and something changes, it shows everything
     you see now, and the change for a while below, such as "The figure in
     scale armour is gone." A creature that someone else felled "lies
     slain on the floor". In the darkness the card says that you cannot
     see the room, and in the cellar vaults only The cellar vaults. Fresh
     tracks in the room are on the game card Tracks, and the fistful
     and the scream in the room on cards of their own. What happens in
     another room is not heard: fights, traps, potions, gates and
     creatures are only noticed in the room where they are
     (docs/bara-det-egna.md).
     In a fight the creature is described in full the first round and then
     briefly (`kort_igen` in `data/monster.json`), such as "the
     many-legged thing". The texts are under `har_*` in `data/texter.json`
     and `spar_efter` in `data/fallor.json`. The rooms have no names for
     the players; where a text needs to mention a room it uses its short
     description (`kort` in `data/texter.json`, for example "a narrow
     passage under low vaults").
     At the top left of the map only Darkness or The cellar vaults is
     shown. In the darkness no walls are drawn around the room, so that
     the edges look unknown instead of closed. The chest with two locks is
     shown on the map and the minimap, and a collapsed room has a heap of
     stone, once you have seen it or walked into its wall.
     At the top right the status is shown as signs (tecknen): the class as
     a small class card (a click shows it large), lives, treasure,
     Strength, Defence and potions. Below them the conditions such as
     stuck, poison and darkness are shown as small dark cards for as long
     as they last, with the rounds left in the corner, and the bag with
     the items as small cards and the empty places as dashed frames. A
     click on such a card shows it large (docs/nya-kortsorter.md). Hold
     the mouse over a sign or a card and it says what it means. The
     controls are behind **?** (or the key `?` or `H`) and are shown once
     in the first wandering, until it ends. **The Wanderer's Book** (B,
     the row B in the controls, or the button in the hall and the lobby)
     says how the game works, with the tower that changes, and shows all
     the classes, items, combinations, creatures, traps, the deck of rooms,
     events and the serpent's cards, the same for everyone (`web/bok.js`, `bok.go`, `bok`
     in `data/monster.json`, `data/fallor.json`, `data/handelser.json` and
     `data/ormen.json`,
     [docs/vandrarens-bok.md](docs/vandrarens-bok.md)).
     Now in the panel shows the chosen move and the fight, and the state
     below the room shows the serpent in the chamber (and that S takes
     treasure), how long you are stuck or remain in the cellar vaults, and
     what is waiting. The answer to a move that did not happen, such as a
     wall, stays there until you choose another move, and what happened
     when the round was resolved without becoming a card (a wall, that you
     hesitated, the full spring) stays there during the next round. Anyone
     who has gone out sees there how much gold they carried out while the
     others are still inside.
     What concerns the others or the tower, such as someone connecting,
     leaving or being taken over by the tower, is a **notice** (besked)
     that stays for a while at the top of the page and fades away; that
     the tower is about to close stays until someone does something
     (`Besked` in `web/app.js`). In the lobby the notices are rows under
     Ready.
     No text on the game screen is dimmed; only what cannot be used, such
     as disconnected wanderers and taken cards, is greyed out. The map
     places itself in the part that the panel does not cover, and on a
     wide screen (at least 760 points) it also keeps the place of the game
     card on the right free, so that the card does not lie over your own
     figure. The signs at the top right have a dark background, so that
     the torches do not show through. They are small pictures from the
     game cards: the heart for lives, the stack of coins for gold, the
     sword for Strength, the shield for Defence and the bottle for
     potions. When a value changes, the change, such as +12 or −2, is
     shown for a while under the sign. The button Earlier rounds last in
     the panel, or L, unfolds Your journey under the present: the cards of
     each round, round by round, with the latest at the top and the entry
     card under The wandering begins. The panel grows upwards and the
     rounds scroll in it. They fold away with L, Esc or a click outside.
     After every round a **game card** (spelkort) is turned up on the
     right of the map with what changed you (see The game cards): a
     picture and a heading for the most important event of the round, its
     text and below it the rows of the round, the dangerous first: lives
     and gold you won or lost, items you found, poison, darkness, who you
     fought and whether the serpent woke. The next two cards of the round
     stand just as large in a row to the left of it, and the rest are
     shown as mini cards (fewer in the row on a small screen, `renderRow`
     and `trimRow` in `web/app.js`). Where you went is on the room
     card and in the earlier rounds, and the sun is in the top row, so the
     card says it only when a step failed, or in the darkness. If nothing
     has changed you, no card comes. The card slides away when you choose
     your next move, after eight seconds (four more for every card in the
     row) or at a click. The rows of the
     round are in `data/texter.json` under `sam_`,
   - **the end**: first the epilogue as a large card, and then a screen of
     its own with the placing, the wanderers as their class cards, where
     you choose a wanderer and read their book, with the wandering and how
     they got their gold, and in your own book your own journey round by
     round behind the button The whole journey, and the epilogue. The
     tower's heartbeat falls silent there. Show everyone's journey shows
     everyone's paths on the tower; Show the map exists only when there is
     no replay.
     Enter or To the hall is the only way out of the end. It is a vote:
     the tower goes back to the lobby with a new tower when everyone wants
     to, or ten seconds after more than half want to, and you can wish for
     a class again. At the same time the hall is shown with your tower on
     the right: the state with the votes, the wanderers, Back to the
     chronicle and Leave the tower. When the next tower is built, its
     lobby is shown there.

During the game the player can also see "the tower is closed" when the
tower closes and "connection lost, trying again" if the connection breaks.

The game is played in rounds. Everyone chooses their move at the same
time, and when everyone has chosen (or the turn time runs out) all the
moves are carried out at once. You can change your mind until then. Anyone
who does not choose in time stays where they are. A step into a wall is
rejected at once, so that a slip of the finger does not cost the round; in
darkness the doors are not shown on the map and you have to feel your way:
a faint dashed glow is then shown at every wall, and a wall without a door gives
a bump against the stone.

| Key        | Move                              |
|------------|-----------------------------------|
| Arrows     | go that way: ↑ is ↗ on the map, → is ↘, ↓ is ↙ and ← is ↖ |
| Space      | wait (in a fight: keep your guard up) |
| S          | take treasure in the treasure chamber, prise open the chest with two locks, or empty the offering bowl |
| D          | drink a potion                    |
| A          | attack (in a fight)               |
| Z          | change the zoom of the map: Near, Middle, Far, All |
| K          | show and hide the minimap         |
| L          | earlier rounds                    |
| T          | pull back whoever went out with the most gold, when the tower offers it |
| B          | The Wanderer's Book               |
| ? or H     | the controls                      |
| Enter      | ready, and To the hall at the end |

### Weak computers

The map draws at most 60 frames a second, and if it runs slowly it turns
off the shadows and draws at a lower resolution. `/?kvalitet=lag` in the
address does that from the start. The glowing doors on the map, and the
rooms behind them, can also be clicked with the mouse.

The sun sinks one hand's breadth per round and is shown as a meter at the
top. When half or more of the wanderers are out or dead, and at least one
of them is a human, it sinks two hand's breadths per round, so that those
who are waiting do not wait as long. Those still inside are told ("The
tower feels itself emptying"). The last three rounds go as usual. The
share and the step are `sol_fortare_andel` and `sol_fortare_steg` in
`data/fallor.json` (0 turns it off), and the AI players count on the
rounds that are left.
Go out through a gate to leave the tower: one in every corner, and in a
tower of 11 × 11 or more also one in the middle of every side. Any gate
will do. Whoever gets out with treasure counts, and the one with the most
treasure wins. Whoever is still inside when the sun has gone down is lost.
At the end everyone gets a place: first those who got out, by treasure
(empty-handed last of them), then those who were left inside and last the
dead, and equal places are shared. Whoever was left inside with gold is
shown as "lost with 193 gold", and their book mentions the gold. Everyone
is told their own ("You came in place 2 of 5"). If you carry no gold, the
gate asks first: go the same way once more, the same or the next round, if
you want to leave empty-handed.

The treasure and the chosen moves of others are not shown until the game
is over.

The rooms next to a gate never get a trap or a creature from the deck of
rooms (`isDanger` and `nextToPort` in `leken.go`), so that no one loses
lives on the first step in. Two rooms next to each other never have
the same name, and the room types are used as evenly as possible, so that
it is possible to tell the others which room you are in. No one gets shut
in: the rooms are built when someone looks into them, and should a new
room close off the part of the tower it belongs to, it gets one more door
towards an unknown room (`keepWayOut` in `game.go`).

### Who sees whom

You only see yourself and rooms you have walked through yourself on the
map. It is the only mode of the game. The other wanderers are seen only
when you stand in the same room, already in the lobby. Where you last saw
someone there is a faint ring with their shape, in their colour. The mark disappears when
you see the wanderer again.

The map looks like a game board in torchlight. The floors are hewn
flagstones, the walls have copings, the doors are of wood and the gates
are gateways with towers. The rooms are furnished after their kind, for
example with pillars, a well, bookshelves or a forge. The room you stand
in is lit by a torch, the neighbouring rooms lie in gloom and the rooms
further off almost in darkness. The wanderers and the creatures are
miniatures on round bases, and a trap that has sprung is shown as what it
is: a grating, a hole in the floor, a bell and so on. When you go into a
room that is new on your own map, it falls down like a tile and is laid in
place.

At first you only know the room you start in, and the map grows from
there. The map follows the room you stand in: it is in the middle, with a
lighter floor and a thin frame in your colour. At the edges of the tower
the view only goes a little outside the tower, so that the gates are
visible and a room in the corner does not end up under the buttons. You
choose how close the map goes: Near (3 × 3 rooms), Middle (5 × 5), Far
(9 × 9) or All that you know. Z cycles between them, and the buttons at
the bottom right of the map go one level closer or further out. The scroll
wheel zooms gradually, so that you can stop between the levels, and a
click on the name of the level switches between your level and All. The
map starts at Middle (Near on a phone), and the page remembers your choice on that device.
If a gate or the chamber you know of, or a wanderer you see, lies outside
the view, a small arrow at the edge points that way, with the same mark as
on the map. The others' gates are unknown until you go into them yourself.
Who starts at which gate is drawn by lot when the wandering begins, and
everyone is told only their own. The order in the list and the colour say
nothing about the gate, and when someone comes to the tower it does not
say at which gate. Only whoever stands in the gate room sees someone go
out through it.

The minimap shows everything you have discovered, flat and turned like the
map, so that north points up and to the right: the rooms, the doors (a
line towards a room you have not been in is a way you have not gone), the
gates, the chamber once you have found it (and found it again, when it has moved), and where you stand. A dashed
frame shows what the map shows right now. It is at the top left of the
map; a click switches between your zoom and All, and K hides and shows it.

What happens in another room is not told: not that someone falls into
the cellar vaults or comes up, that a trap springs, or that someone goes
out or dies (docs/bara-det-egna.md). The exception is the echo trap,
which shows everyone where the victim is. Whoever stands in the room
where someone dies sees it, and hears the coins rattle if the dead
carried gold. The room then remembers who fell there, and whether
someone has already taken the gold (`har_fall` and `har_guld_taget`).

When the wandering is over, everyone is visible again. Anyone who has died
sees nothing of the tower while they wait for the end: the map and the
minimap are hidden.

Every wanderer has their own map. It shows only rooms you have walked
through yourself, with the marks of the traps and the creatures in them.
Of a creature in another room you see only that it stands there, not what
it does, its life or that it falls.
The rooms still exist only once in the tower: a trap springs only on the
first to go in, and whoever comes after sees the mark. The sound of a new
room is heard only by the one who went in, and the tower does not tell
about others' new rooms. If you want to know what the tower looks like you
have to tell each other. When the wandering is over the whole tower is
visible to everyone.

Even when you cannot see the others, you can guess where they are:

- **Tracks:** if you go into a room that someone else has left during the
  last 3 rounds, you see fresh footprints and which way they lead, but not
  whose they are. The number of rounds is `spar_rundor` in
  `data/fallor.json`. In darkness you see no tracks.
- **No sounds through the walls:** what happens in another room is not
  heard (docs/bara-det-egna.md). The tracks are on the game card The
  tracks, and only the echo trap is heard in the whole tower.

The texts are in `data/texter.json` under `spar`, `spar_ut` and
`kort_spar`, and the texts without a gate under `ansluter`, `valkommen`
and `start_port`. AI wanderers who come and go get no notice.

It used to be possible to choose that everyone is visible all the time, or
that the map is shared. Those choices are removed; see
[docs/synlighet.md](docs/synlighet.md).

When the wandering is over, the epilogue is turned up as a large card,
with the serpent's eyes and the heading The truth: what the tower was, up
to four explanations of what you have met yourself, and your own sentence.
A click lets it slide away (`showEpilogCard` in `web/app.js`), and all the
explanations are in the chronicle and on the card The truth last in Your
journey (docs/du-forstar-och-sanningen.md). Then the chronicle is on a
screen of its own. At the top is **the placing**, the wanderers as their
class cards in the order of the placing, turned up one at a time from the
last place: the place in the corner (★ for the winner, whose card is
golden and has a larger picture), the picture of the class with a cross
for anyone who died, the name with a stripe in their colour, a title for
whoever alone has the most of something (the greediest, the robber, the
hunter, the explorer …), the gold and below it their greatest moment. A
click on a card opens their book below the row with the card, **the gold
book** (guldboken, `guldbok.go`, [docs/guldboken.md](docs/guldboken.md),
[docs/berattelsen-i-guldboken.md](docs/berattelsen-i-guldboken.md)).
It tells who they were and how it went. Then come the highlights, at most
four of the weightiest events of the chronicle that are about them, each
with a game card beside it and told with when it happened counted from the
one before ("Two rounds later the serpent woke …") (`berattelse.go`,
[docs/berattelsen.md](docs/berattelsen.md)). The tower's own events, such
as a gate that closes, are with those who were inside when they happened,
but only when they do not have enough of their own. After them comes the
way of the gold, from the first coin to the gate, with what they lost on
the way, without what a highlight has already told, and last the ending,
where the winner has the card The winner. Behind the button Round by round
there is a row for every time the gold changed, with plus or minus and
what they carried afterwards. There is no shared story of the wandering;
you read each one's wandering in their book.

Your own book also has the button **The whole journey**, which shows your
own journey round by round below the book. Below the placing is the
epilogue. Which events count, how much they weigh and how many go into a
book is under `spelkort.berattelse` in `data/texter.json`, the texts under
`ber_*` and those of the books under `gb_*`.

The button **Show everyone's journey** shows **the replay** (`replay.go`,
`web/repris.js`, [docs/repris.md](docs/repris.md)): the tower as it turned
out, flat like the minimap, where everyone's paths grow round by round in
each one's colour, with the gold each one carried below the map. It plays
by itself and can be paused, scrubbed and closed with Escape.

In a tower in the cloud, **Share the replay** is beside it. It copies a
link to the page `repris.html` on GitHub Pages, where anyone with the link
can watch the replay and the placing for 30 days, without playing
([docs/niva4.md](docs/niva4.md), Delade repriser). The tower keeper saves
every wandering in the cloud, shared or not.

**The annals of the tower** are in The Wanderer's Book on GitHub Pages:
the ten who carried the most gold out of the towers in the cloud, this
week and ever. Only someone who got out and played
the whole wandering themselves counts, and your own rows are marked you.
The end screen says where you came.

The chronicle, the events round by round (`kronika_*` in
`data/texter.json`), is what the highlights and the greatest moment are
built from. It has not been shown on the screen since 2026-11-24.

### Classes

In the lobby the class cards stand in a row (docs/klassen-i-lobbyn.md). A
click on a card shows it large, and Wish under the card makes it your
wish; one more click removes it. The cards show how many wish for them,
and at every name it says what the wanderer wishes for, so that a clash
shows in time. When the wandering begins the tower deals out the classes
(`onskan.go`): whoever alone wished for a class gets it, and if several
wish for the same class a lot drawn from the seed of the wandering
decides, so that the same seed and the same wishes give the same classes.
Whoever lost the draw or did not wish for anything gets a class that no
one else has, and the entry card says who got your wish. No class exists
twice in the same tower until all six are taken; with seven or eight
wanderers the classes come round again. The AI players get their classes
last, after their personality. The class is shown in the list of wanderers
and lasts one wandering: in the lobby of the next tower everyone wishes
again.

| Class | Strength / Defence | Advantage | Weakness |
|---|---|---|---|
| The Sellsword | 3 / 2 | hits hardest of all | gets half the gold on a coin card in the deck of rooms |
| The Thief | 2 / 2 | a quarter more gold from the chamber and twice as much of a dead wanderer's gold (the extra comes from the tower), turns one more card when a room is empty (once per room, whatever it is), no one notices when the serpent stirs at their fistful, snatches half in a fight against wanderers | never takes a potion they find; the potion card is put at the bottom of the deck |
| The Herbwife | 1 / 2 | starts with two potions, a potion gives three lives, a potion she finds gives one life at once, resists poison | loses far more treasure when the serpent wakes |
| The Mapmaker | 1 / 2 | sees what is hidden in their own room: the trap in time so that they step past it (except in darkness), a chance of their own (one in four) of a secret passage in a new room, on top of the deck of rooms, and the doors in darkness too | if they flee from a fight, the blow at their back always hits |
| The Snake Charmer | 2 / 2 | feels the serpent's warmth one room further away than others, sees in the chamber how many wake cards are left, the serpent does not hurt them when it wakes | gets half the gold on a coin card in the deck of rooms |
| The Pilgrim | 0 / 4 | stronger guard, a potion when the tower changes, recognises cursed items | never strikes other wanderers, can only defend themselves |

Strength (Kraft) is how easily the class hits in a fight and Defence
(Försvar) how hard it is to hit (see Fights). Names, descriptions, texts
and numbers are in `data/klasser.json`. What the advantage and the
weakness do is governed by the class's `id` in `classes.go` and where the
game happens. `styrka` is on the class card. When the wandering begins,
the entry card shows your own class and the others' ("You are the pilgrim.
With you go the thief, the herbwife and the sellsword.", `klass_vald`).
The classes cannot be turned off.

### Fights between wanderers

If two wanderers stand in the same room with no creature, they can fight
with A, as against the creatures. If several stand there, the tower
chooses the opponent: whoever attacked you last round, otherwise whoever
came into the tower first. Now in the panel says who. If both attack, both
strike, and each hits with their own chance. Whoever does not attack can
be hit even if they walk out of the room; whoever waits keeps their guard
up and is harder to hit, whoever drinks or takes treasure is easier. Every
hit costs 1 life and snatches a third of the opponent's gold (at least 1).
Whoever kills takes everything. How much someone carries is not shown, but
you get a hint when you meet them, which also says whether they carry more
or less than you.
The gate rooms are sanctuary, and every round with a fight makes the
serpent a little more restless. AI players only attack humans, except when
all the wanderers are AI players. The fighting cannot be turned off.

### Playing against the computer

AI players fill every tower up to four wanderers, and whoever goes in
alone plays against three. The computer players stand ready at the gates
and have no votes; the round begins when the humans are ready. In the
explanations of the dots they are shown as "(computer)".

- They only see what a human would see: known rooms, creatures in known
  rooms and their own treasure. They do not see unknown rooms, the serpent
  cards or others' treasure.
- They explore towards the middle until they have felt the serpent's
  warmth in a room they stood in, and then towards where it was warmest
  (`botWarmHint` in `varme.go`), take
  treasure in the chamber as long as the serpent sleeps deeply enough, and
  head for the nearest gate when the sun is getting low, the bag is full
  or their lives are running out.
- If they have lost the way out, for instance after a fall through the
  floor, they search towards the gates instead of towards the middle when
  they carry treasure or the sun is beginning to sink.
- How few lives they go home or drink at is given in `data/ai.json` for
  the lives in the data files and is recalculated for the wanderer's own
  lives, so that a cautious wanderer with few lives on Nightmare does not
  turn back in the gate.
- In a fight they attack, and flee when the next blow can kill them.
- If they see someone die in their room, they sometimes go back there for
  the gold, but only with at least half their lives left and
  plenty of time. How readily is `guldlust` in `data/ai.json`. They give
  up after ten rounds. On the way out they make a detour of at most two
  steps to a room they know the place of.
- If they carry the serpent's gaze they go towards the wanderer they last
  saw to get rid of it, and the aggressive ones hunt and attack whoever
  has a price on them (`ai_blick.go`). They only know where the others are
  when they have seen them, and remember it for six rounds.
- There are three personalities that take turns: a bold one, a cautious
  one and a plunderer.
- The clues about what the tower is go only to humans.

Names, personalities and thinking time are in `data/ai.json`.

### The game cards

What happens to you during a round becomes a card from the same deck as
the serpent cards (`spelkort.go`, the pictures in `web/kort.js`). After
the round the most important one is turned up on the right of the map with
a picture, a heading and the text of the event, and below it are the rows
of the round. If several things happen in the same round, the next two
stand to the left of it in a row, the same size and with their text, and
the row stays longer the more cards it has. On a small screen the row is
shorter, so that it never reaches your room in the middle of the map and
the keys at the doors (`rowSize` in `web/app.js`). The cards that do not
fit are shown as small cards at the bottom of the card. The order, the most
important first, is under `spelkort` in `data/texter.json`. A round
without a card of its own has Round N as its heading and a torch as its
picture.

The cards show only what happened to you. Traps and creatures have their
short description as the heading, never the name.

- **The traps** each have a picture: the grating, the floor that gives
  way, the floor that turns, the arrows, the mist, the snake pit, the
  skin, the bell, the gust of wind, the echo, the sour pool and the
  teeth. If you stepped past a
  trap with the amulet you get the same card toned down.
- **The creatures** each have a picture. The card comes when the creature
  appears, with the creature's own text, and in every round of the fight
  with how the round went. If you fell it the picture is crossed out, and
  the card says how the blow went and what you got. In the darkness the
  creature is not seen, and then no card comes when it appears.
- **A fight against a wanderer** gives both a card with two shadows and
  the other's name, and how the blow fell. Lives and gold are on the rows
  of the card.
- **The items** each have a picture. The card has the name of the item and
  what it does. If a cursed item shows its other side, the card is turned
  once more and goes dark.
- **Potions** and **gold** you find when you turn a room's card, and the
  potion you drink, each give a card. The numbers are on the rows of the
  card.
- **The cellar vaults** give a card when you come up; that you fell down
  is on the trap's card. If you try to walk when you are stuck, the panel
  answers that you cannot go on, and the condition cards show both.
- **The clues** come between the rounds and are shown at once as a card of
  their own (the message `kort`). If a game card is already up, the new
  one is added to the row; otherwise it waits until the first has gone.
- **Large cards** in the middle of the map: the awakening, a gate that
  closes, and the sun when three rounds are left and when it goes down are
  shown to everyone still inside (the message `storkort`), the sun also to
  anyone who is out or dead, and that you get out only to you. The entry
  card comes when the wandering begins (the message `intrade`). A new
  round replaces the game card that is up; a large card waits only for
  another large card.
- **The last card of the wandering**, out, dead or left inside when the
  sun went down, is at the top of Your journey.
- **The cards of the book**: in a wanderer's book at the end every
  highlight has its game card beside it, and the winner's book has the
  card The winner at the ending. The cards are turned up one at a time
  when the book is opened.
- **The class card**: the class is shown at the top right of the map as a
  small class card. A click shows it large, with the advantage and the
  weakness.
- **The entry card**: when the wandering begins, large in the middle of
  the map with the picture of the class (see What a player sees).
- **The mini cards**: every round in Your journey has the cards of the
  round as small game cards with the picture and the heading. A click on a
  mini card, or Enter, shows the card large with its text; one more click
  or Escape closes it. On the row with numbers in Your journey the serpent
  cards are merged, "The serpent sleeps ×3".

### The tower's events

From round 4 something can happen in the tower at the end of a round:
light falls through the loopholes so that the darkness does not bite, a
ceiling collapses, the dead one walks or a bell tolls. The bell can also
stop, a heavy purse clink, a spawn crawl out of the wall or the serpent
dream. The traps can fall asleep for a while or show themselves, so that everyone sees the next
trap in time and steps past it, the floor can turn warm so that the warmth
is felt two rooms further away for a while, a new passage can open towards
the chamber, or a creature can withdraw in the middle of a long fight.
What is noticed in the whole tower gives everyone inside a game card,
without saying where; what happens in one room, such as a collapse or a
new passage, is noticed only by whoever stands there
(docs/bara-det-egna.md). The events and their texts are in
`data/handelser.json` (see [docs/handelser.md](docs/handelser.md)).

Five events let the wanderers affect each other (`vandrarhandelser.go`),
and so does the chest with two locks, a card in the deck of rooms.
The gate can let whoever carries the least gold pull back the one who went
out with the most (T, or the button Pull back), without saying who it is,
with half the gold staying safe outside, but only when the sun lasts at
least six more rounds (`sol_minst_rundor` in `data/handelser.json`).
Whoever is pulled in ends up three rooms in along the way they went out,
and a quarter of the gold that comes back in goes to whoever pulls. The
one who pulls also gets the serpent's gaze, which wakes the serpent more
easily and passes on to whoever you meet; the serpent can also turn its
gaze on a wanderer as an event of its own. The tower can put a price on
whoever carries the most (only they and whoever meets them hear the gold
clink), a magpie can move an item from one wanderer to another, a chest
with two locks has a lock for each (alone you take half and the next takes
the rest, and with two in the room whoever prises it open takes
everything), and the floor can turn so that two wanderers change places.
Whoever was pulled in and then died is in the placing with the gold that
was already safe outside ("pulled in and died, 30 gold safe outside").

### The treasure chamber and the serpent

The chamber can lie almost anywhere in the tower: not in the outer ring,
not closer to any gate than three rooms, and no one has it more than three
rooms closer than the others (`plats` in `data/ormen.json`, see
[docs/ormens-plats.md](docs/ormens-plats.md)). The serpent's breath is
felt as warmth in the room you stand in, without a direction (`varme.go`,
docs/bara-det-egna.md): next to the chamber the walls are warm and the
floor trembles, two rooms away the air is lukewarm, and from level 2 a
faint warmth sits in the stone three rooms away too. The warmth is last on
the room card, in the darkness too. The floor at the crossroads slopes
towards the chamber. There you can take treasure (S) once per round. Every
time, a serpent card is drawn from a deck:

- **Sleeps** or **stirs**: you get 15–45 gold and the card is removed from
  the deck. The others in the chamber see who took (except when the Thief
  takes), and notice if the serpent stirs. No one else in the tower hears
  the fistful.
- **Wakes**: the card stays in the deck. Everyone in the chamber loses
  half their treasure and 2 lives and is thrown out through a random
  opening, and does nothing more that round. The hissing is heard in the
  whole tower.

When the serpent has woken it crawls to a new chamber, with the same
rules. The old one becomes an ordinary room, where 15–45 gold is left on
the floor for whoever comes first, and everyone in the tower hears the
serpent move.

Since only the sleep cards are removed, the risk grows with every fistful.
The deck starts with 13 sleep cards and 2 wake cards on Normal. When the
serpent has woken a new deck is shuffled with 2 fewer sleep cards than the
last time. If you stand in the chamber you see how deeply the serpent
sleeps and hear the breaths come faster.

The cards are shown like this:

- **The serpent card.** The card you draw is the round's game card on the
  right of the map: the name (The serpent sleeps, The serpent stirs), a
  picture of the serpent, the text of the card and the gold. Only you see
  it.
- **The sleep meter.** In the chamber the journey panel shows a meter in
  three steps for how deeply the serpent sleeps, which breathes slowly
  when it sleeps deeply and fast when it is close to waking. The Snake
  Charmer also sees the wake cards that are left as small cards beside it.
- **The awakening.** When the serpent wakes everyone sees the card The
  serpent wakes large in the middle of the map, with what they noticed.
  Whoever stood in the chamber sees what they lost.
- **The deck.** Next to the heap of gold on the map lies the deck face
  down and the drawn cards face up. If you stand in the chamber the deck
  shrinks and the drawn cards grow, in the same three steps as the sleep
  meter. Others see piles that do not change. When the serpent wakes the
  drawn cards fly back into the deck.
- **The chronicle.** Your journey shows the card you drew with a small
  card beside it. At the end the gold book says how many fistfuls each one
  took and which card every fistful gave (Round by round); the whole
  chronicle with the row of numbers has not been there since 2026-11-24.

The names of the cards are under `namn` in `data/ormen.json`.

### Fights

A new room can have a creature instead of a trap. Everyone who knows the
room sees it on their own map. If you stand in the same room as a creature you are in a
fight. The only choice in a fight is to **attack** (A): then both you and
the creature strike, and each hits with its own chance (see
[docs/bara-anfall.md](docs/bara-anfall.md)).

The chance comes from two values. **Strength** is how easily you hit and
**Defence** how hard you are to hit. Every class has its own (`kraft` and
`forsvar` in `data/klasser.json`), and every creature its own
(`data/monster.json`). The chance to hit is `bas + per_steg × (Strength −
the opponent's Defence)` within `min` and `max` (`traff` in
`data/monster.json`). Items such as the sword, the shield and the scale
mail add theirs (`kraft` and `forsvar` in `data/foremal.json`). Your own
values are among the signs (the sword for Strength and the shield for
Defence, green when an item raises them) and on the class cards; you never
see those of the creatures. Now in the panel says in words how the fight
looks: "You hit easily · it hits sometimes".

A long fight gets easier in both directions. When someone has fought the
same creature four rounds in a row (`trott_efter`), both hit 10 percentage
points more easily for every further round (`trott_per_runda`), and
whoever is fighting gets a row saying that the blows come more easily now.
A pause starts the count again.

You can also do something else while the creature stands there, but then
it may attack. How often depends on its **temper** (`lynne`, in per cent),
so it pays to learn the creatures:

- **waiting** (space) is keeping your guard up: the creature hits less
  well (`garden`), and you do not strike,
- **drinking** and **taking** are possible, but the creature hits more
  easily (`oberedd`),
- **walking** is fleeing: the creature may strike at your back before you
  are out.

If you stand still without choosing anything, no guard is kept. If you
defeat a creature you get its gold. Whoever carries The holed coin makes
the creatures more ill-tempered.

The creatures also wander by themselves. At the start of every round a
creature can go through an open door to a neighbouring room, sometimes out
into parts of the tower that no one has found yet. There it waits until
someone goes in. A creature that is with a wanderer stays and fights, and
none wanders in to a wanderer on its own. The creatures never go into the
gate rooms or the chamber. Nothing is heard from another room, so no
one hears it move. How often they wander is `vandra_chans` in
`data/monster.json`, and a kind can have its own chance in `vandrar` (the
Bone Keeper almost never moves, the Bile Ghast often, the Brooder never).

There are nine creatures. Three are easy: the Flutterers are hard to hit
but only take one blow, the Scale Hound almost always attacks but takes
little, and the Brooder never leaves its room and leaves you alone, but
takes time to fell and carries a lot of gold. The Thieving Snake never
wounds: a hit takes up to 15 gold (`stjal`) and then it flees through a
door at the end of the round. Whoever fells it gets all it has taken, from
others too, and it leaves anyone without gold alone (`tjuvorm.go`). On the
map it borrows the Serpent Spawn's figure, darker. On the map the creatures are
figures from Blender (docs/figurer-ur-blender.md); `modell.storlek` in
`data/monster.json` makes one larger or smaller.

The creatures are always run by the tower. The round does not wait for
anyone who dies.

Whoever dies stays on the map and waits for the end screen (since
2026-12-14): Now says "You are dead and wait for the end", and the
earlier rounds cannot be unfolded. The dead see nothing of where the
others are and cannot reveal anything to the living. **Your journey**, the
cards of each round, round by round, is at the end in your own book (The
whole journey): where the card only says "−2 lives", it says what it came
from ("Arrows from small holes in the wall: −2 lives"), what killed you
and which creature you felled. Rounds where you only stayed put are merged
("Round 10–12"), a round when you were stuck says "You were stuck", and it
says when the tower steered the wanderer.

### Rooms and traps

When someone goes into a new room a trap can spring. A mark in the room
then shows everyone that something has happened there.

| Trap                 | What happens                                        |
|----------------------|-----------------------------------------------------|
| The Portcullis       | you are stuck for 2 rounds                          |
| The Collapsing Floor | 1 damage, you fall down into the cellar vaults for 2 rounds and come up at most three rooms away, next to a room you have been in (`kallare_upp_inom` in `fallor.json`), and turn the card of the room if no one has been there; no one sees where you are |
| The Turning Room     | you are thrown out through a random opening         |
| The Arrow Trap       | 2 damage                                            |
| The Poison Mist      | 1 damage now and 1 damage per round for 2 rounds    |
| The Snake Pit        | 2 damage and stuck for 1 round                      |
| The Shed Skin        | stuck for 1 round                                   |
| The Bell             | the sun sinks 2 extra steps for everyone            |
| The Darkness         | the lantern goes out for 4 rounds; you only see your own room |
| The Echoing Hall     | everyone is told where you are                      |
| The Sour Pool        | a fifth of the gold is eaten away, no lives         |
| The Teeth            | 1 damage and stuck for 1 round                      |

You have 7 lives on the difficulty Normal, whatever the class. Whoever reaches zero lives dies. Everyone starts
with one potion, and the Herbwife with two.

**The deck of rooms** (rummens lek, `leken.go`, `data/leken.json`,
docs/rummens-lek.md): the tower has a card for every room except the gates
and the chamber, shuffled from the seed. When a room is built it draws its
card. A creature stands there from the start and is seen before you go in,
a trap springs on the first to go in, and the rest are turned by the first
to go in: coins (8–22 gold), a potion, an item, a secret passage or
nothing. The shares are in `leken.json` as parts of the number of rooms:
on 9 × 9 there are 15 creatures, 24 traps, 8 coins, 5 items, 4 potions and
4 passages. The deck also has one of every fixed card (`fasta`): the
spring, the chest with two locks, the loose scale, the piece of map (the
rooms around you on your own map), the dry niche (one life for whoever
found it and waits there, space), the whetstone (+1 Strength for five rounds),
the offering bowl (25–35 gold with S, and a wake card in the serpent's
deck) and the hiding place (S hides half the gold under a loose stone,
which only the one who hid it can take out; if they die, the next to step
in takes it). The rest, 8, are empty. On levels 2 and 3 empty cards in the
rest of the deck are swapped for the dark ones (`morka`): the nest, the
trapdoor and the hand in the wall (10–20 gold to the chamber), and the
loose stone, the cold gold, the shed skin (the warmth two rooms further
out for three rounds) and the sinking light (the sun one round for
everyone, never into the last four); docs/fler-kort-i-leken.md. When a
kind has run out, it has run out. The rooms next to the gates never draw a
creature or a trap. There is nothing to search for. The state in the
journey panel says how many cards are left, whoever stands in the same
room sees what another turned, and The Wanderer's Book has the tab Deck of
rooms with all the cards and the numbers. Whoever carries one part of a
combination and turns an empty card sees the next card, and if it is the
other part they take it. A potion (D) gives back 2 lives and removes
poison.

### Items

You carry at most three items (`max_bara` in `data/foremal.json`). They
are in the bag at the top right of the map, below the signs: a place for
every item you can carry, with the item as a small card with its picture,
and during the wandering a dashed frame for every empty place. A new item
glows for a while. A click shows the item's card large, with the name, the
description and Strength or Defence. A cursed item goes dark with the word
cursed only when the curse has shown itself, and an item that turns after
some rounds has the rounds left in the corner. All items work by
themselves; you never use them. If you find one when the bag is full it
stays in the room, and the next to come in there takes it. Whoever dies
drops their items and their gold in the room. Whoever goes in there, or is
still standing there when the round is over, takes the gold, and the dead
one is told at the end whether the gold got out and with whom. The items
do not come along to the next tower. The chronicle tells who found what.

| Item | What it does |
|---|---|
| A rope with its hook | if you fall through the floor you do not end up in the cellar vaults (once) |
| The scale amulet | the next trap does not spring, but the mark is shown (once) |
| A spare wick | the lantern withstands one darkness (once) |
| A dented shield | Defence +1, until it has taken three hits from creatures |
| Rusty sword | Strength +1 |
| Scale mail | Defence +2, but if you flee from a fight the blow at your back always hits |
| The bag with a false bottom | half of what you lose when the serpent wakes or someone snatches gold is hidden |
| A dowsing rod | pulls down towards a door when there is gold in the room behind it and no one has opened it (eight times) |
| A lulling flute | if you draw a card that wakes the serpent you get to draw again (once) |
| Smoke powder | if you flee from a fight the creature has no time to strike (once) |
| A mirror shard | if you step into a trap you see it in the shard in time and step past it, except in the darkness (three times) |
| A throwing knife | if a creature appears in your room it takes one damage before the fight begins (once) |
| The Snare | if you wait (space) in an ordinary room without a creature or a trap, with at least two doors, you set a trap there (once). It springs on the next to go in but not on you; you see it on the map and get a card with the direction when it snaps shut (`gillret.go`) |
| An hourglass of bone | when the sun goes down the gate waits one more round for you (once) |

Cursed items look valuable and are worth gold when you get out, but you
only notice the other side when you carry them:

| Item | Worth | The other side |
|---|---|---|
| The black pearl | 40 | every fistful from the chamber puts a wake card in the deck |
| The holed coin | 25 | the creatures attack more often |
| The sword with the red hilt | 15 | Strength +2, but every round in a fight when you do not attack it takes a life |
| The crown of rust | 30 | whoever stands in the neighbouring room sees you |
| The serpent's skin | 30 | one fistful in four from the chamber draws a wake card |

Some items have two sides: they **turn** when the sun has sunk a way, or
when you have carried them long enough
([docs/tva-sidor.md](docs/tva-sidor.md)):

| Item | First | Then |
|---|---|---|
| The serpent's eye | the serpent's warmth is felt two rooms further away (`varme.go`) | from level 3 of the revelation every fistful puts a wake card in the deck |
| The egg | worth 50 gold | after 12 rounds it hatches: a spawn in your room |
| The knife that remembers | Strength +1 for every life it takes, at most +3 | the creatures attack more often, +10 in temper for every life |
| The glow-worm | the darkness does not bite, and the creature in your room is clearly seen: Strength +1 against creatures | after 10 rounds the light attracts, and the creatures in your room attack more often |

If you carry two items that belong together they are joined into a new
one, and a place in the bag becomes free. This works even when the bag is
full. The descriptions hint at what fits together, without saying it. What
works through the whole wandering in the parts goes on working, with its
curses ([docs/kombinationer.md](docs/kombinationer.md)):

| The parts | Becomes | What it does |
|---|---|---|
| The holed coin + the rope | The pendulum | in an empty room it swings over gold under the floor, 5–10 gold (three times, then the coin remains); worth 25, the creatures attack more often as with the coin |
| The mirror shard + the spare wick | The light mirror | the lantern does not go out, and if you step into a trap you see it in time and step past it (three times) |
| The scale amulet + the serpent's skin | The scale mantle | the creatures attack half as often when you do not attack; worth 30, with the curse of the skin |
| The black pearl + the crown of rust | The crown with the pearl | worth 100 instead of 70, with both curses |

Names, texts, how often they turn up and how long they last are in
`data/foremal.json`, and how many item cards the deck of rooms has under
`andelar` → `foremal` in `leken.json`.

If you reload the page you get your wanderer back: the page remembers the
name the tower gave you, in the tab and in the browser. After 12 hours
without playing the name is forgotten, so that every evening gives a new
one.
In the lobby the wandering does not start until ten seconds after someone
has left, so that anyone who reloads the page has time to get back.

## The revelation (spoiler warning)

Do not read this if you are going to play without knowing.

The tower is the serpent. The walls are its body, the vaults its ribs, the
stairs its spine, the treasure chamber its stomach and the gate its mouth.
The players discover it gradually, in four levels that follow the sun:

| Level | When (share of sun left) | Text | Picture | Sound |
|-------|--------------------------|------|---------|-------|
| 1 | over 70 % | small oddities: warm walls, a sweet smell, scale-shaped stones | ordinary walls | a faint, slow thud |
| 2 | 70–40 % | the tower breathes | the chalk lines swell and shrink | the thud becomes a heart |
| 3 | 40–15 % | evidence: ribs, vertebrae, half-dissolved remains | walls like ribs, the colour of flesh, heartbeats in waves | a faster heart, gurgling |
| 4 | under 15 % | it is almost said outright; the gate closes | red, the gate becomes a mouth with teeth | a loud, fast heart |

- Every room has descriptions for all four levels, and players standing in
  the same room can get different texts.
- Every fourth round, and at every new step, every human player gets a
  clue.
  Everyone draws from the same texts, each from their own deck, so that
  each one can understand the whole picture by themselves.
- The clues are drawn from the tower's level, or from the wanderer's own
  if they have come further: 2 when they feel the warmth from the chamber,
  3 in the chamber and 4 when they have woken the serpent. Whoever passes
  the tower's level gets a clue at once (`clueLevelOf` in `reveal.go`,
  docs/ledtradarna.md).
- Whoever has walked into a trap, met a creature or woken the serpent gets
  a clue about just that instead of an ordinary one, when the level is
  high enough (`upplevt` in `avslojande.json`, `livedClue` in
  `reveal.go`).
- Once on every level every player hears an **echo**, a voice from someone
  who walked in the tower before: on level 1 with the first clue and then
  when the level changes (`ekon` in `avslojande.json`,
  `dealEchoes` in `reveal.go`). The echoes took over the texts of the
  letters 2026-12-13. The echo also comes as a game card, which is in Your
  journey: An echo on level 1, and The tower changes with the row about
  the change of level when the level changes (`kort_eko` and
  `kort_forandras`).
- The sun meter has a notch at each of the limits (`granser`), and the
  notch lights up when the sun has passed it and the tower has changed.
- When the game is over the epilogue says outright what the tower was, and
  the gate closes. The epilogue also explains to each one the traps and
  creatures they have met (the grating that crashed down was the teeth,
  the turning rooms the bowels ...), the serpent first and the rest in the
  order they met them (`explanations` in `reveal.go`). This goes for
  everyone, including whoever went out early.

The tower once had a secret to compete for: the serpent's name in three
parts, which you found in the tower and whispered with V to become
initiated. It was removed 2026-12-13
([docs/utan-hemligheten.md](docs/utan-hemligheten.md)); what remains is
the tower that wakes.

The omens, which gave away a room two or three steps away, were removed
2026-12-16: you only know what you see (docs/bara-det-egna.md).

### The tower changes

The tower changes:

- From level 3 the traps that belong to the serpent's body become more
  common in new rooms: the collapsing floor, the turning room, the snake
  pit and the shed skin (`forandring.fallvikter`).
- On level 4 the gates close one at a time, every third round
  (`port_stangs_var`), first the one that lies furthest from the
  wanderers. The round before, everyone inside gets a warning. The last
  gate never closes. The map shows a closed gate with the doors shut and
  red iron bands, and no one gets out through it.

The revelation cannot be turned off (since 2026-11-23).

## Developing on your own computer

The towers only exist in the cloud; it has not been possible to play on a
local network since 2026-12-13
([docs/utan-spelledare.md](docs/utan-spelledare.md)). To try a change
without pushing to `main`, `go run .` (or `./starta.sh`, which also
rebuilds the map when `klient/` has changed) starts a tower keeper on your
own computer with the pages, built as for GitHub Pages (`dev.go`):

```bash
./starta.sh
```

Open <http://localhost:8080/>. The intro, the hall, Step in and the towers
work as on the link, and the towers read `data/` when they start, so a
change there applies in the next tower. The pages in `web/` are built into
the program, so after a change there it needs to be restarted. It requires
Go (`brew install go`). Stop it with Ctrl+C.

Shorter wanderings for testing are given to the towers with
`-torn-flaggor`:

```bash
go run . -torn-flaggor "-sol 12 -turtid 5s"
```

A forgotten tower shuts itself down:

- after 10 minutes without any connected player,
- at the latest when no one has done anything for 12 hours, even if tabs
  are open, and
- in the lobby and at the end when no human has made a move, pressed Ready
  or chosen a class for 30 minutes, even if connections are open.

One minute before, everyone connected gets a warning. The times are
changed with `-autostopp`, `-autostopp-max` and `-autostopp-lobby`, and
`0` turns the rule off.

### Flags

Without a mode the program runs the tower keeper for development (see
above).

- `-addr 127.0.0.1:8080` address and port (for a tower: `unix:/path`)
- `-data data` the folder with the data files
- `-torn-flaggor "…"` more flags for the towers, for testing, for example `"-sol 12 -turtid 3s -min 1"`
- `-sol 0` (to the towers) the number of rounds before the sun goes down; `0` is automatic by the size of the tower (40 on 9 × 9, 50 on 11 × 11, 60 on 13 × 13), and two more rounds for every room that the chamber lies further from a gate than the middle does
- `-turtid 0` (to the towers) the longest time to choose a move per round; `0` is automatic by the number of humans (30–40 seconds)
- `-min 2` (to the towers) the smallest number of wanderers to begin, computer players included
- `-fro 0` (to the towers) the seed of the first wandering. Every wandering writes its seed in the terminal. If you start with the same seed and the wanderers make the same moves, the tower is the same, room by room, so that an odd wandering can be played again. `0` gives a random seed. A wandering with a chosen seed does not count in the annals
- `-spara-drag file` (to the towers) saves the moves of every wandering in the file, so that the wandering can be played again; the latest wandering overwrites the one before
- `-spela-om file` plays the wandering in the file once more and says whether it went the same way (see Playing a wandering again below)
- `-autostopp 10m`, `-autostopp-max 12h` and `-autostopp-lobby 30m` when the towers shut themselves down (see above; `0` = never)
- `-simulera 500` plays 500 wanderings with only AI players and writes how it went (see Simulating below), with `-ai 4`, `-svarighet normal` and `-sprak sv`
- `-kontrollera` checks the data files and exits
- `-sida folder` writes the pages for GitHub Pages to the folder and exits. Prefer `verktyg/bygg-sida.sh` (see The site for GitHub Pages below)
- `-moln` runs a tower for the tower keeper ([docs/server.md](docs/server.md)): the language is read as JSON on stdin, and the tower writes a line `{"t":"redo",…}` when it is listening. Used with `-addr unix:/path`. The tower keeper also gives it `-tornnamn`, the tower's number during the day, for its name in the hall
- `-vaktare` runs the tower keeper on the server, which starts the towers in cloud mode and passes `/ormtornet/<code>/` on to them ([docs/server.md](docs/server.md)). It has flags of its own: `-origins` (the sites that may use the towers, default `https://thohig.github.io`), `-uttag` (the folder for the towers' sockets, default `RUNTIME_DIRECTORY` from systemd), `-tillstand` (the folder for the outcomes and the replays, default `STATE_DIRECTORY` from systemd), `-max-torn 20` and `-livslangd 24h` (a tower is closed by then at the latest), and `-torn-flaggor` and the three `-autostopp` are passed on to the towers
- `-version` writes the tower's version (the start of the commit when it is built on GitHub, otherwise `utveckling`) and exits

## Changing the content

All the content is in the folder `data/`. On the link, the content in
`main` when the site was last built applies, so a change shows there only
after a push. On your own computer (see Developing on your own computer)
every new tower reads the files when it starts.

The tower checks the files when it starts and refuses to start if
something is wrong. The error is written in the terminal with the file and
the field, for example a misspelt field, a chance that is not between 0
and 1, an id that exists twice or a class in `ai.json` that is not in
`klasser.json`. Fields that begin with `_` are comments and may stand
anywhere.

Rooms, traps and creatures have no names for the players. `namn` is only
in the files and in the simulation. The players get the description and
what they see and hear, and where a text needs to mention something it
uses its short description: `kort` for the rooms ("a narrow passage under
low vaults") and the traps ("a grate of spiked iron bars"), and `kort`,
`kort_bestamd` and `kort_igen` for the creatures ("something pale and
many-legged", "the pale many-legged thing", "the many-legged thing").
`kort_igen` is used in the fight from the second round. A test requires
that all of them have these in both languages.

Traps, creatures, items and classes have a field `bild`: the motif on
their game card or class card, one of those that `web/kort.js` can draw.
The tower says so if the picture does not exist. `verktyg/kortbilder.html`
shows all the motifs; open it with `python3 -m http.server 8095` in the
root of the repo and <http://localhost:8095/verktyg/kortbilder.html>.

Creatures, traps, events and serpent cards have a field `bok`: what they
do or what they are like, in words, for The Wanderer's Book
(`data/monster.json`, `data/fallor.json`, `data/handelser.json` and
`data/ormen.json`). The tower refuses to start if any of them lacks it.
The text must not mention the names or say outright what the tower is, and
no chances in numbers. Numbers such as damage and rounds are written in
the text, so they have to be changed there when they are changed in the
fields. The items and the classes are shown with their descriptions and
need no `bok`. See [docs/vandrarens-bok.md](docs/vandrarens-bok.md).

- `texter.json` rooms, descriptions, general texts and the wait in the intro. Every room type has its furnishing on the map under `modell.inredning`, with the names in `klient/src/inredning.ts`
- `fallor.json` rules (lives, potions, how long the tracks are visible, the sun that sinks faster when half are out or dead, and how close you come up from the cellar vaults) and traps
- `leken.json` the deck of rooms: the share of every kind of card, the gold on a coin card and the texts when a card is turned
- `ormen.json` the serpent cards, the treasure in the chamber and what happens when the serpent wakes
- `handelser.json` the tower's random events and their game cards (see
  [docs/handelser.md](docs/handelser.md))
- `monster.json` the creatures (lives, damage, gold, Strength, Defence and temper, how often they wander, texts, and the colour and size of the model on the map) and the fights
- `ai.json` the names, personalities and thinking time of the computer players
- `namn.json` the names the tower gives the wanderers (a first name and a byname, at most 16 characters together) and the name of the towers in the hall (`tornnamn`)
- `svarighet.json` the presets for difficulty (see below)
- `klasser.json` the classes: name, advantage (on the class card), weakness, lives, potions, numbers and texts, and the colour and size of the figure on the map
- `foremal.json` the items: mark in the bag, name, description, how often, how long and texts
- `avslojande.json` level limits, clues, texts at a change of level, the
  echoes, new explanations of the traps, the epilogue and how the tower
  changes. The room descriptions for every level (`"1"` to `"4"`) are in
  `texter.json`.
- `spelarsidan.json` the player page's own texts: the intro, the hall and the lobby, the controls, the panels and the buttons, and The Wanderer's Book (`bok_*`, with the sections of the Basics in the order under `bok_grunder`)
- `en/` the translations into English (see Language below)

### Language

The tower can be shown in Swedish or English, and every wanderer sees it
in their own language, even when two stand in the same room. The intro and
the hall have the button **På svenska** (**In English**) at the top right,
and inside the tower the same choice is behind the question mark. The
choice is saved in the browser; without a choice it is Swedish if the
browser's first language is Swedish, otherwise English (`PageLang` in
`web/app.js`). If the language is changed in the middle of a wandering,
the room card and the cards that are already there stay as they are, and
the rest comes in the new language. The hall shows the name of the tower
in your own language and the other one fainter below.

The tower reads the data files in both languages and merges them into one
Data where every text that differs is in both languages as a marker
(`tvasprak.go`). The game code uses the texts as usual, and the language
is chosen for every recipient when something is sent. The outcomes and the
replays are saved with both languages, and the tower keeper hands out the
annals and a shared replay in the reader's language (the parameter
`sprak`). The simulation reads one language (`-sprak`). The build puts the
player page's texts in both languages in `texter/`, with the rumours of
the intro.

The Swedish files are the base. The translation is in `data/en/` with the
same file names and contains only texts. Numbers and choices are only in
the Swedish files, so that a change to the balance is made in one place.
Lists such as classes, creatures, traps and difficulties are joined by
their ids:

```json
{ "klasser": [ { "id": "kartritare", "namn": "The Mapmaker" } ] }
```

What is not translated is shown in Swedish. The tower refuses to start if
the translation has a field that does not exist in Swedish, an
id that does not exist, a number, or a placeholder such as `{namn}` that
the Swedish text does not have. `-kontrollera` writes how many texts in
every file are translated, and a test requires that everything is
translated.

The pages fetch their texts from `/texter/spelarsidan.js?sprak=en` (see
`web/texter.js`), and `/intro` and `/bok` take the same parameter. The
HTML has only keys (`data-t="nyckel"`), and the scripts write texts with
`t("nyckel")`. If the language is changed, open pages fetch the new texts
without being reloaded.

The exception is the title of the pages. It is "Ormtornet" already in the
HTML, so that a shared link shows the name and the tab has a name while
the page is loading. Then it is replaced by the title in the tower's
language:

| Page | Swedish | English |
|---|---|---|
| The player page | Ormtornet | The Serpent Tower |

The title is `sidans_titel` in `data/spelarsidan.json`.


### Difficulty

`svarighet.json` has four presets: Easy, Normal, Hard and Nightmare. A
preset can change the number of lives (`liv`), the share of traps
(`fallchans`) and creatures (`varelsechans`) in the deck of rooms, the
number of sleep cards (`sovkort`) and wake cards (`vaknakort`) in the
serpent deck, the damage when the serpent wakes (`ormskada`) and how large
a share of the treasure is lost (`skatt_forlust`). `skada` is added to the
damage from all traps and creatures that do damage (none does less than
1), and `sol` multiplies the rounds of the sun when the sun is automatic
(1.25 gives 50 rounds instead of 40). `kammarskatt` multiplies the gold in
every fistful from the treasure chamber. What is not in a preset is taken
from the other data files. Normal is therefore empty, and then the files
apply as they are. `standard` is the preset that applies when nothing else
is chosen. The lobby shows the difficulty.

| Preset    | Lives | Trap | Creature | Damage | Sun    | Sleep cards | Wake cards | Serpent damage | Loss | Fistful |
|-----------|-------|------|----------|--------|--------|-------------|------------|----------------|------|---------|
| Easy      | 8     | 25 % | 12 %     |        | × 1.25 | 17          | 2          | 1              | 35 % | 15–45   |
| Normal    | 7     | 32 % | 20 %     |        |        | 13          | 2          | 2              | 50 % | 15–45   |
| Hard      | 5     | 36 % | 24 %     |        |        | 11          | 2          | 2              | 60 % | 19–56   |
| Nightmare | 6     | 43 % | 30 %     | +1     |        | 9           | 3          | 3              | 75 % | 23–68   |

For every trap you can change the name, the weight (how often it turns
up), the damage, the number of rounds, the mark on the map and the texts.
What the trap does is governed by its `id` in `events.go`. The trap
texts have no placeholders; other texts have ones such as `{namn}`,
`{horn}`, `{riktning}` and `{rum}`, which the tower fills in. The descriptions of the rooms are under the levels `"1"` to
`"4"`.

## Structure

- `main.go` reads the flags and starts the tower keeper, a tower or a tool
- `dev.go` the tower keeper with the pages on your own computer, for development
- `game.go` the tower, the rooms, the wanderers, the rounds and what each one sees
- `seed.go` the seed: the seed of every wandering
- `frovalet.go` the seed that the humans in the lobby vote on
- `names.go` the names the tower gives the wanderers, from `data/namn.json`
- `lobbyn.go` the lobby: what the player page shows about the tower before the wandering begins
- `settings.go` the tower's settings and the AI players that fill up
- `klivin.go` the towers' fixed settings and the AI players that make room
- `rosterna.go` the votes: when the wandering begins and when another wandering begins
- `host.go` the addresses of the pages in the tower: `/intro`, `/bok` and `/texter/`
- `activity.go` the automatic shutdown of a forgotten tower
- `takeover.go` the AI takes over an absent wanderer or one who stands still
- `pvp.go` fights between wanderers
- `vandrarhandelser.go` the events between the wanderers, among them the tower that pulls back whoever went out
- `tornhandelser.go` the tower's random events, each with a game card
- `guld.go` the gold of the dead and the loose gold, which stay in the room
- `gillret.go` the snare: a trap that a wanderer sets
- `events.go` traps and potions
- `leken.go` the deck of rooms: the cards, how they are drawn and turned
- `serpent.go` the treasure chamber and the serpent cards
- `monster.go` creatures, fights and how the creatures wander
- `reveal.go` the revelation: levels, clues and epilogue
- `chronicle.go` the chronicle of the wandering
- `here.go` the room card: the description of the room and what is there, and the entry card
- `sounds.go` tracks and sounds from the neighbouring rooms
- `summary.go` the summary of the round, the rows on the game card
- `spelkort.go` the game cards: the cards of the round in order, the cards
  between the rounds and the large cards (the pictures in `web/kort.js`)
- `berattelse.go` the highlights in the wanderers' books, the titles and
  the greatest moment at the end
- `guldbok.go` the gold book: the wanderer's book at the end, with the
  highlights and how they got their gold
- `vaktare_annaler.go` the annals of the tower: the lists and `GET /ormtornet/annaler`
- `vaktare_repris.go` the tower keeper's replays: `utfall.jsonl`,
  `repriser/<id>.json.gz`, the clean-up and `GET /ormtornet/repris/<id>`
- `replay.go` the replay: where everyone stood round by round, at the end
- `difficulty.go` the presets for difficulty
- `classes.go` the classes
- `onskan.go` the wish: the class everyone wishes for in the lobby, and how the tower deals the classes out
- `items.go` the items, and the hourglass's round when the sun has gone down (`portGrace`)
- `bok.go` The Wanderer's Book: the contents of the book on `GET /bok`,
  and as `texter/bok.<language>.json` for the hall on Pages
- `varme.go` the serpent's warmth in your own room, and how the AI searches for it
- `lattare.go` the events that make the way to the chamber a little easier: the spring, the traps, the warm way, the passage and the creature that withdraws
- `change.go` the tower that changes: the trap weights and the gates that close
- `ai.go` computer-controlled wanderers, `ai_lockelse.go` what they hear and go after, and `ai_blick.go` how they seek out the others to pass on the serpent's gaze or hunt a price
- `data.go` reads the data files
- `validate.go` checks the data files when the tower starts
- `simulate.go` simulates wanderings with only AI players (`-simulera`)
- `spelaom.go` writes down the moves of a wandering and plays it again (`-spara-drag`, `-spela-om`)
- `regelversion.go` the version of the rules (`version` under `regler` in `data/fallor.json`), for the annals and the playback
- `version.go` the tower's version (the commit it was built from) and the protocol number between the pages and the tower
- `moln.go` a tower in cloud mode (`-moln`): the socket it listens on, the settings on stdin and the line that says it is ready
- `utfall.go` the outcome: what a tower in the cloud tells the tower keeper about its state and its finished wanderings (`GET /moln/lage`, `GET /moln/utfall`, only through the socket)
- `vaktare.go` the tower keeper (`-vaktare`): starts the towers, checks the keys, the Origin and the limits, and passes `/ormtornet/<code>/…` on to the tower's socket; also `GET /ormtornet/halsa` and `POST /ormtornet/nytt`
- `vaktare_salen.go` the hall: all the towers right now, `GET /ormtornet/torn`
- `vaktare_klivin.go` Step in: a place in the tower that has waited longest, or in a new one, `POST /ormtornet/kliv-in`
- `vaktare_nummer.go` the towers' numbers, Tower 1, Tower 2 … in the order they are started during the day
- `vaktare_utfall.go` asks the towers for their state and their outcomes
- `vaktare_byte.go` the change of version without stopping the towers (`systemctl reload`, SIGHUP)
- `vaktare_matt.go` the memory and processor time of every tower, for `/ormtornet/halsa?detaljer` and the cloud test
- `takt.go` the rate limit: a token bucket per address in the tower keeper and per connection in the tower ([docs/missbruk.md](docs/missbruk.md))
- `deploy/` the files for the server: `ormtornet.service` (systemd), `ormtornet-deploy` (the only command the deployment key may run: checks a new program, switches to it and switches back if it does not answer) and `installera.sh` (sets the server up, once) ([docs/server.md](docs/server.md), Utläggningen)
- `verktyg/provspelare.mjs` a robot that play-tests as a human over the
  websocket and collects all the texts (see Play-testing with robots)
- `verktyg/provsammanfattning.mjs` adds up what the play-testers saw and
  says what was never seen
- `verktyg/textkontroll.mjs` the rules that flag broken texts, and
  `verktyg/textkontroll.prov.mjs` which tests them
- `verktyg/salen.prov.mjs` tests that an error after Start a new tower
  stays in the hall, and that the hall says so when the rate limit stops
  the question about the towers (429) (a step of its own in Kontroll, and
  also run by `go test` when node is installed)
- `verktyg/webbprov.mjs` the browser test: a short wandering on two
  computers and a phone in Chromium (see The browser test)
- `verktyg/lagesprov.mjs` the state test: made-up states on the player page
  that seldom come up in the browser test (see The state test)
- `verktyg/klientjakt.mjs` the edge cases on the player page in a browser
  that the browser test does not walk through (a lost connection, two
  tabs, a tower that closes, the language button, cards shown large). It
  prints observations to read by hand and is not part of Kontroll; the
  header lists the cases and the tower flags each one needs.
- `verktyg/molnprov.mjs` the cloud test: many towers on a tower keeper on
  your own computer (see The cloud test)
- `verktyg/kortbilder.html` shows all the pictures of the game cards and class cards, and the icons
- `verktyg/rensa-motiv.py` makes `web/kortmotiv.js` from the pictures in
  `modeller/kort/`, which are changed in Inkscape
- `lang.go` the languages: the translations in `data/en/` are laid over the Swedish texts
- `tvasprak.go` every wanderer their own language: the data with both languages as markers, and the language that is chosen when something is sent
- `web/texter.js` the texts of the pages: `t()`, `applyTexts()` and the change of language
- `ws.go` a small websocket implementation without dependencies; it pings
  every connection and closes one that has been silent for a minute
- `sida.go` writes the pages for GitHub Pages (`-sida`).
  It also puts what search engines and shared links read last in the head
  of the page (`metaTags`): the description in both languages
  (`meta_titel` and `meta_beskrivning` in `data/spelarsidan.json`) and
  the picture `web/bilder/delning.png`.
- `verktyg/bygg-sida.sh` builds everything for GitHub Pages into `sida/`
- `verktyg/rendera-introt.py` builds the intro's tower in Blender, saves
  it in `modeller/intro/tornet.blend` and renders the pictures in
  `web/bilder/`:
  `/Applications/Blender.app/Contents/MacOS/Blender --background
  --factory-startup --python verktyg/rendera-introt.py`
  (docs/introt-i-blender.md)
- `verktyg/anpassa-kaykit.py` adapts KayKit Knight (CC0) to the style of
  the game in Blender, as a trial; the model is not in the repo
  (docs/fria-modeller.md)
- `verktyg/rendera-trailer.py`, `verktyg/trailer.mjs`,
  `verktyg/klipp-trailer.mjs` (with `klipp-trailer.py`) and
  `verktyg/trailer.json` make the trailer: the outside rendered in
  Blender, the inside filmed from a wandering in the trailer mode
  (`web/trailer.js`), and the two cut together with the texts in both
  languages and the game's own sound. Everything is read from and written
  to `trailer/`, which is not checked in
  ([docs/trailer.md](docs/trailer.md))
- `modeller/` the sources in Blender: `intro/tornet.blend` (the tower in
  the intro), `figurer/` (the scripts that turn a sculpture into a
  figure for the map, and the exported figures;
  [docs/figurer-ur-blender.md](docs/figurer-ur-blender.md)), and the
  scripts that build a model from nothing: `ormen/bygg.py` (the serpent)
  and `rummen/bygg.py` (the hoard, the furniture and the thief snake)
- `.github/workflows/kontroll.yml` checks the formatting, the tests and
  the scripts at every push, and `sida.yml` publishes on GitHub Pages at
  every push to `main`
- `web/` the client: HTML, CSS and JavaScript without a framework
  - `index.html` and `app.js` the player page: the intro, the hall with
    the lobby, and the game
  - `natet.js` the way to the tower in the cloud from GitHub Pages and
    from the tower keeper on your own computer
  - `salen.js` the hall with all the towers in the cloud
  - `map.js` works out the view and zoom of the map, so that the map
    follows the room the wanderer stands in. It creates the map, or shows
    a text where WebGL is missing
  - `minikarta.js` the minimap with everything the wanderer has discovered
  - `repris.js` the replay on the end screen
  - `repris.html` and `repris-sida.js` a shared replay from the tower in
    the cloud, on GitHub Pages
  - `bok.js` The Wanderer's Book: the tabs and the cards
  - `audio.js` all the sound, made with the Web Audio API, including the
    storm in the intro, and the volume and the music that the player
    chooses
  - `kort.js` the game cards' and class cards' pictures as SVG, the icons
    and the mini cards
  - `kortmotiv.js` the pictures themselves, made by
    `verktyg/rensa-motiv.py` from `modeller/kort/*.svg` (do not touch it by
    hand)
  - `bilder/` the tower in the intro and behind the hall, rendered in
    Blender by `verktyg/rendera-introt.py` (do not touch them by hand)
  - `style.css` the look
  - `ikon.svg`, `ikon.png`, `ikon-32.png` and `favicon.ico` the tower's
    icon in the tabs and on the home screen. The small ones are drawn by
    `verktyg/appikon` (`icon_32x32.png`), since Safari does not use the
    SVG
  - `iso/iso.js` the map at an angle from above, built from `klient/` (do
    not touch it by hand). It reads the view from `map.js`
  - `iso/modeller/` the figures from Blender, one `.glb` for each class
    and creature, and the serpent, the hoard and the furniture, copied from `klient/public/modeller/` by the build. The
    map fetches a figure the first time it is seen, and shows a plain
    cloak with a hood until it has loaded
  - `trailer.js` the trailer mode: only the map, with a camera that a
    script steers (`?trailer` in the address). The players never see it
- `klient/` the map at an angle from above in TypeScript with Three.js
  (see [docs/isometrisk.md](docs/isometrisk.md)), built with Vite. The map
  is `src/main.ts` (what the pages reach, as the global `IsoKarta`),
  `src/karta.ts` (the tower, the light, the tiles and the serpent
  deck), `src/modeller.ts` (the wanderers, the creatures, the bases and
  the traps, and the figures from Blender), `src/rorelser.ts` (the
  figures' movements for what they did during the round),
  `src/inredning.ts` (the furnishing of the rooms), `src/krita.ts` (the
  textures: stone, masonry, wood, chalk and the cards) and `src/typer.ts`
  (the shape of the state the tower sends, `stateMsg` in `game.go`).
  `skiss/` and `vite.skiss.config.ts` build the sketches in
  `docs/skisser/` and are not part of the game. The built script `web/iso/iso.js` is checked in, so that the
  game builds without Node. After a change in `klient/src/`:

  ```bash
  cd klient && npm install && npm run bygg
  ```

  `starta.sh` rebuilds the script by itself when the source is newer and
  Node is available.

## Testing locally

Start the tower keeper on your own computer (see Developing on your own
computer) and open `http://localhost:8080` in two tabs: one starts a new
tower in the hall and the other goes into it. Every tab in the same
browser is a wanderer of its own. For a quick test,
`go run . -torn-flaggor "-sol 8 -turtid 10s"` is suitable.

The game logic has tests:

```bash
go test ./...
```

### The site for GitHub Pages

From GitHub Pages the towers are on the server, with the tower keeper
([docs/server.md](docs/server.md), [docs/salen.md](docs/salen.md)). The
pages get the address of the server from the environment variable
`ORMTORNET_MOLN` when they are built, and `web/natet.js` sends the tower's
`fetch` and WebSocket there when the link has `&moln=1`. Without a link
the intro shows the hall. `go run .` does this by itself (dev.go); by hand
it is:

```bash
go run . -vaktare -addr 127.0.0.1:8790 -origins http://localhost:8000
```

```bash
ORMTORNET_MOLN=http://127.0.0.1:8790/ormtornet verktyg/bygg-sida.sh
```

```bash
python3 -m http.server 8000 -d sida
```

Open `http://localhost:8000/`. The build puts a version number (`?v=`) on
the pages' scripts, styles and pictures, so that a new version takes
effect at once even though Pages lets the browser keep the files for a
while.

At every push to `main` the GitHub Action `Sida`
(`.github/workflows/sida.yml`) builds the same thing and publishes it on
GitHub Pages, at `https://<name>.github.io/ormtornet/`. This requires that
the repo is public and that Pages is turned on in the repo's settings
(Settings, Pages, Source: GitHub Actions).

The same workflow deploys the tower keeper to the server in the job
`tornvaktaren`, before the site, with the files in `deploy/`
([docs/server.md](docs/server.md), Utläggningen). The job is skipped as
long as the secrets are missing. If the deployment fails the site is not
published, except when the workflow is run by hand with the choice
`utan-servern`.

### Playing a wandering again

The tower writes down every wanderer's moves round by round, the AI
players' too, so that a wandering can be played again on your own computer
and the same thing happen (`spelaom.go`):

```bash
go run . -torn-flaggor "-spara-drag /tmp/drag.json"
```

```bash
go run . -spela-om /tmp/drag.json
```

The playback writes where every wanderer stands and what they choose every
round, and last whether it went as when the wandering was played. It warns
if the tower's version or the rules (`version` under `regler`) have
changed since then; then it can go differently, and that is how you try a
fix on a wandering that was really played. In the cloud the moves are in
the outcome, and the tower keeper saves them in the replay's file but does
not hand them out. `-spela-om` also reads such a file, packed or not.

The AI players choose their moves with a randomness of their own
(`botRng`), separate from the tower's, since they choose when their timer
runs out. The tower's randomness therefore depends only on the seed and
the moves.

### Simulating

To see how the numbers in `data/` work, the tower can play many wanderings
with only AI players, without a browser and without waiting:

```bash
go run . -simulera 500 -ai 4 -svarighet svar
```

It takes less than a second. The output says how many got out with and
without treasure, died or were left in the dark, how much treasure they
carried, what they died of, how often the serpent woke and how it went for
every class. The settings come from `-ai`, `-svarighet`, `-sprak` and
`-sol`. The wanderings get seeds in sequence from `-fro`, so the same
command gives the same result, and a single wandering can be run again
with `-simulera 1 -fro` and its seed.

In the simulation the AI players get the classes in turn instead of after
their personality, so that every class is played equally often and equally
often by every personality. The table Personligheterna shows how it went
for the bold one, the cautious one and the plunderer, with the share that
won (had the most treasure of those who got out), gold per wanderer and
the share that reached the chamber (took at least one fistful). The table
Klasserna has furthest to the right a column per personality with the
share that got out with treasure, and two more tables show gold per
wanderer and the share that won for every class and personality. With
`-ai 6` every personality plays equally often. In real wanderings the AI
players still choose after their personality.

### Play-testing with robots

The simulation plays inside the Go code. To test what a human meets, with
the connection, the lobby with the wish, the end and all the texts, there
is a robot that connects as a human over the websocket:

```bash
go run . -addr 127.0.0.1:8096 -torn-flaggor "-turtid 15s"
```

and in another terminal, one robot per player:

```bash
ORMTORNET_ANTAL=2 node verktyg/provspelare.mjs 8096 Alva 10 provlogg.txt & ORMTORNET_ANTAL=2 node verktyg/provspelare.mjs 8096 Bertil 10 provlogg.txt & wait
```

The robots go in with Step in and end up in the same tower, and wait with
Ready until as many as `ORMTORNET_ANTAL` are there (default 1); AI players
fill up to four. With `ORMTORNET_SPRAK=en` they play in English. Every
robot plays ten wanderings and writes everything it gets to
`provlogg.txt`, with the name first on every line: the game cards (`▣`
with the heading), the room card (`▢`), the notices (`»`) and the answers
in Now in the journey panel (`…`). Lines that look broken are marked with
`<<< MISSTÄNKT` and the rule, for example a placeholder that is left, "1
rundor", "1 lives", the same word twice or Swedish words in an English
wandering. The texts in the cards of the round, the game cards, the
chronicle and the rest of what the tower sends are also checked, and a
broken text there is written once on a line that begins with `MISSTÄNKT`,
so that `grep MISSTÄNKT provlogg.txt` shows everything. The rules are in
`verktyg/textkontroll.mjs`; add an error to
`verktyg/textkontroll.prov.mjs` when a rule needs to be sharper, and run
`node verktyg/textkontroll.prov.mjs` (it is also done in CI). The result
of every wandering is on a line that begins with `RESULTAT`. A robot whose
tower closes or dies before it has played all its wanderings writes a line
that begins with `AVBRUTEN` and exits with code 1, and the summary counts
those lines.

Every robot has a **temperament** (lynne) that decides how it plays:
`forsiktig` goes out early and flees from fights, `girig` takes fistfuls
until the serpent almost wakes, `nyfiken` goes into all the unknown rooms
next to it and goes after everything it hears, `vild` fights everyone and
pulls back whoever went out, and `vilsen` often goes the wrong way. The
temperament is given after the name (`Alva:girig`) or in
`ORMTORNET_LYNNE`, and otherwise it is drawn by lot. All temperaments
listen: a direction in what they hear draws them there, and it is written
on a line that begins with `HÖR` (docs/manskliga-provspelare.md).
With `ORMTORNET_TAKT=manniska` the robots think like humans, mostly 2–8
seconds and sometimes so long that the round runs out (`HANN INTE`), and
sometimes let the time choose the class; the default is the fast pace. At
both paces they sometimes press the wrong key, into a wall, S in an
ordinary room or empty-handed towards the gate, or change their mind, on a
line that begins with `FELSTEG`; the line after shows what the tower
answered.

With the chance `ORMTORNET_FRANVARO` per wandering (default 0.3, 0 turns
it off) a robot also does something that humans do: stands still until the
AI takes over and then takes the wanderer back (`STILLA`), closes the page
and comes back after 10–30 seconds (`BORTA` and `TILLBAKA`) or changes
language in the middle of the wandering (`SPRÅK`). At the end it sometimes
goes To the hall and steps into a new tower (`TILL SALEN`). With
`ORMTORNET_SEN=<seconds>` the robot waits and then goes into an open tower
in the hall where there are already humans, or steps in if nothing comes
within a minute (`SEN`). If the wandering begins before it gets in, the
tower says that the wandering has already begun, and the robot goes back
to the hall and looks again. A robot that has no one else in the lobby
becomes ready after 20 seconds.

After every wandering the robot writes a line `SÅG` with the game cards it
got, the conditions, the items, whether it reached the chamber and how it
ended. Add them up afterwards:

```bash
node verktyg/provsammanfattning.mjs provlogg.txt
```

The summary says how often the robots reached the chamber, what they did
as humans and which events, items and game cards were never seen, that is,
what the test has not tested.
Requires Node 22 or later. The play-test of 2026-11-21 is described in
[docs/provspel/provspel-2026-11-21.md](docs/provspel/provspel-2026-11-21.md).

### The cloud test

`verktyg/molnprov.mjs` opens many towers on a tower keeper on the same
computer, lets the robots play in them and measures the memory and the
processor time per tower ([docs/server.md](docs/server.md)):

```bash
go run . -vaktare -addr 127.0.0.1:8790 -origins http://localhost:8000 -autostopp 45s -torn-flaggor "-turtid 3s -min 1"
```

```bash
node verktyg/molnprov.mjs --torn 20 --vandringar 2
```

With `--robotar 8` eight robots play in every tower, and with
`--klivin 8` eight more robots step in with Step in. Finally it tests that
the tower keeper has saved the replays and that the annals answer. The
robots' logs end up in a temporary folder (or `--loggar`), and at the end
come the number of wanderings, suspect lines and a table of the memory.
Every other tower and its robots play in English. The test ends with
`LYCKAT` and exit code 0 only when everything went well; otherwise
`MISSLYCKAT` with the reasons (a tower that did not open, a robot that was
cut off, a suspect line, an error from the tower, a failed Step in, a
replay that could not be fetched, or the time running out) and exit code
1. Robots still running when the time is out are stopped. The test cannot
close the towers: they close by themselves when the robots have left
(`-autostopp`), and the test waits `--vanta` seconds (60) for that and
says how many are left. A robot may pretend to be away for up to 30
seconds, so a shorter `-autostopp` closes the tower on it. With `--fullt 1`
and as many towers as `-max-torn`, every Step in must be told that it is
full while the other wanderings go on. A
robot can also connect to a tower in the cloud by itself, with the whole
address instead of the port:
`node verktyg/provspelare.mjs "ws://127.0.0.1:8790/ormtornet/<code>/ws?nyckel=<key>" Alva 1`.

### The browser test

The robots only see what the tower sends. What goes wrong on the page,
such as a mini card that cannot be clicked or the keys at the doors lying
over each other, is found by the browser test:

```bash
node verktyg/webbprov.mjs webbprov sv
```

It builds and starts the tower keeper on your own computer (the sun 8
rounds) and plays a wandering in three browsers at the same time, a large
computer (1440 × 900), a small one (1024 × 700) and a phone (390 × 844
with a touch screen, `docs/mobilvyn.md`). The large one starts a new tower
in the hall and the other two go into it from the hall; AI players fill up
to four. The large one plays with the arrow keys, the small one clicks
with the mouse on the glowing doors, and the phone plays with taps
only: the glowing doors and the touch buttons at the bottom right
(wait, and attack in a fight). The phone also opens the controls, which
must not list keys, pinches with two fingers, which must zoom the map and
not the page, and pulls the sheet up and down. Along the way it looks for

- errors in the scripts and in the console, and files that cannot be
  fetched,
- broken texts on the page (the same rules as the robots),
- a page that is wider than the screen,
- doors that lie over each other on the screen, that lie under the row of
  game cards, or that cannot be clicked (with what lay over them, or why
  the click did not go through),
- a mini card that does not open the card view, and that space plays after
  the card view has been closed,
- a reload in the middle of the wandering that does not tell the room
  again,
- on the phone: a door (with the room behind it) or a touch button smaller than a
  finger, a tap that does not choose a move, and a wait button that is
  missing (a game card lying over a door is not a finding there; the
  phone taps the card away first),
- and wanderers that are missing from the result.

It takes a picture of every phase in all three browsers (the intro, the hall,
the lobby, the wandering, the card view, the reload and the end) and
writes everything it found to `rapport.txt` in the folder (`webbprov/` if
none is given; it is not checked in). If something cannot be clicked on
the small computer, for instance because the game card lies over it, it is
written on a line that begins with `OBS` and says what lay over it; that
does not count as a finding, and the test presses the key instead. A click
that does not go through in ten seconds, for instance on a wanderer on the
end screen, becomes a finding that says what lay over it or why. With `en`
the wandering is played in English. It exits with 1 if something was found
and takes a minute or two. It does not give up after a certain time but when
the wandering has stood still for two minutes. With `BROMSA=8` in front of
the command the pages run eight times slower (Chromium only), as on a
computer with a lot to do; the test should find nothing then either. It is
also run at every push, as the job
`webbprov` in Kontroll (`.github/workflows/kontroll.yml`), and if it finds
something the pictures are saved as the artifact `webbprov` for two weeks.

The test requires Go, Node 22 and Playwright with Chromium. If you do not
have Playwright:

```bash
cd klient && npm install --no-save playwright && npx playwright install chromium
```

### The state test

Some things on the player page seldom happen in a short wandering. The
state test starts a tower on your own computer, goes into it, cuts the page
loose and hands it made-up states instead:

```bash
node verktyg/lagesprov.mjs webbprov
node verktyg/lagesprov.mjs webbprov webkit
```

The last word is the browser: `chromium` (the default), `firefox` or
`webkit`, the engine of Safari. The browser test takes the same word after
the language.

It tries a phone and a computer. Now it checks that the keys at the doors
never lie over each other, in every kind of room at every zoom, and that
the class card shown large gives way to a move and to the cards of the
round, that the touch buttons that only come in some rooms can be pressed,
that the row of game cards loses no card when it shrinks, that the light of
the gold follows the chamber, that no sounds pile up after a
reload, and what Enter and space do after a click on a button. Pictures of
what went wrong are saved in the folder, and the exit code is 1 if something
was found. It takes well under a minute on a Mac and is not part of
Kontroll.

## Licence

The Serpent Tower has the MIT licence ([LICENSE](LICENSE)): the code, the
texts in `data/` and the pictures may be used, changed and distributed
freely, as long as the copyright and the licence text come along.

What comes from others has its own terms:

- The map uses [three.js](https://threejs.org/) (MIT, Copyright ©
  2010–2026 three.js authors), which is built into `web/iso/iso.js`.
- The figures on the map are made in Blender for the game
  ([docs/figurer-ur-blender.md](docs/figurer-ur-blender.md)). They are
  inspired by the style of KayKit, but no model from others is in the
  repo ([docs/fria-modeller.md](docs/fria-modeller.md)).
