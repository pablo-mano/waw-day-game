# Waw-Day

A story game in a 3D Warsaw, in the browser. The story, *The Thirteenth Hour*, has ten chapters: Grandpa Felix, who repairs clocks in a workshop in Powiśle, once found a clock that strikes thirteen, took it apart and hid the parts in Warsaw. The player picks one of six characters, follows Felix's notebook from Warszawa Centralna over the Old Town, the Vistula, a tram through the W-Z tunnel, eight real clocks, a night of listening and a sundial, and puts the clock back together. You can walk, ride the scooters parked around the city, take the metro (14 stations, each with stairs and escalators down to its platforms), or order a car with the Böber app. The phone (key T) has three apps: Maps (1), Böber (2) and Messages (3), where the missions come in as text messages. A side quest leads to the 4th floor of the Snowflake office at Kasprzaka 4, for a coffee with Paweł Manowiecki.

Fourteen challenges can be played in any order from the menu or by walking up to whoever hands them out: a pierogi delivery by scooter before the bag goes cold, a photo hunt with riddles, the basilisk of the Old Town, the Golden Duck’s hundred ducats, Grandma’s shopping list by phone, a lost trip from Radom, the case of the last doughnut, a scooter race, a bench that forgot its tunes, kompot on a tray, an aria among pigeons, lost things that whistle, riddles about metro stations, and the catfish they call the President. Each gives up to three stars, kept in the browser and, for players who sign in, on their account.

## Author

Paweł Manowiecki. The email address is in the game, under Credits. The game was made as an experiment, using Claude Code with Opus 5.6, in December 2026.

## Run it

It also runs in a headset, such as a Meta Quest: open the live site in the headset's own browser and choose "Play in VR". The controllers do what the keys do, and the menus appear on a board in front of you. `public/vr` holds all of that. `paint.js` draws the page's menus onto the board, so a new menu needs no work of its own as long as it is listed in `SCREENS` in `index.js`. Three challenges need a window and are left out in VR (`FLAT` in `public/challenges/index.js`). The headset starts at the middle one of three levels of detail and steps down by itself when it cannot keep up. WebXR needs https or localhost.

The game is a static site with no build step. Serve the `public` folder and open it on a computer or a phone:

    python3 -m http.server -d public 8000

The live site is https://waw-day.vercel.app. Vercel serves `public` as it is and deploys every push to `main` in `pablo-mano/waw-day-game`.

## What is where

- `public/game.js`: player, camera, story flow, menus, minimap
- Language: the first of the browser's languages that is Polish or English is the suggestion (`liked` in `game.js`); buttons on the loading screen and next to the name in the menu (`.langs`) switch it, and the choice is kept
- `public/phone.js`: the phone. Small in the corner, it holds the minimap (drawn by `game.js`) and the objective; open, it has Maps, Böber and Messages. `APPS` lists the apps in the order of their keys. The messages of the story are `SMS` in `story.js`, by step, and those of the challenges are `sms` in `challenges/text.js`; a new step or challenge needs one
- `public/touch.js`: playing by touch: a stick on the left half of the screen, looking around on the right half, and buttons that press the game's keys. It switches on at the first touch and off at the first key or mouse button. Hints that name a key need a second wording in `WORDS` or, for a part of a longer text, in `SAY`; a challenge with keys of its own needs its buttons in `MORE`; an objective a `tap` next to its `more`.
- `public/voices.js`: the characters speak. Each line has an mp3 in `public/voices`, named after who says what (`voices/key.js`), and the browser loads it when it is needed. A changed line is silent until it is recorded again: `node tools/make_voices.mjs --dry` lists what is missing, and without `--dry` it records it, for money, with ElevenLabs (Polish) and OpenAI (English). A new character needs voices in `CAST` there. OpenAI switches its speech models off on 2027-01-06
- `public/measure.js`: with `?pomiar` in the address the menu measures how smoothly the game runs, by day and by night, on a screen or in a headset
- `public/lite.js`: what is drawn on a phone with the graphics on "Low": less far, fewer shadows. It goes down a level by itself when pictures come late, and remembers it
- `public/world.js`: ground, buildings, river, bridges, trees, route finding
- `public/stream.js`: what is built when. Landmarks, 480 m squares of plain houses and the zoo are built only when the player gets near (700 m, further for tall buildings), a little in each frame, and taken away again further off; until then a plain mass from the map outlines stands there. Collisions, roads and the minimap are always there. To add a landmark, list it in `landmarks/index.js` as before: its place comes from the blocks it replaces, and one that replaces none needs a line in `AT`, or it is built at the start with a warning in the console. A big one should be a generator (`function*`) with a `yield` between its parts, so that no frame takes long. Meshes keep no copy outside the graphics card, so do not read `geometry.attributes` of a `Kit` after it has been drawn
- `public/streets.js`: where the roadway is, the pavements and zebra crossings people use, and the lanes cars drive in
- `public/landmarks`: hand-made models. `kit.js` has the building blocks (walls with windows, cornices, columns, roofs), `centre.js`, `oldtown.js`, `route.js`, `squares.js`, `campus.js`, `arts.js` (Zachęta and the National Philharmonic), `norblin.js` (Fabryka Norblina with its walkable passages), `florian.js`, `modern.js`, `museum.js`, `muzeum.js` (the National Museum and the palm on Rondo de Gaulle'a), `walls.js`, `wola.js`, `rondo.js` and `zbawiciela.js` the landmarks, `sejm.js` the Sejm, `syrena.js` the mermaid by the Vistula, `koszyki.js` Hala Koszyki with its walkable food hall, gallery, courtyard and glazed lane (walls and floors in metres in the building's own frame, and the guests in the hall), `wallmap.js` the outline of the old town walls, `index.js` says which map blocks each one replaces
- `public/ways.js`: places on two levels: ground that is lowered for a road in a cutting, and covered ways under the streets with their floors, walls and escalators. `landmarks/wz.js` uses it for the W-Z route (cuttings, tunnel, escalators to Castle Square), `landmarks/bridges.js` draws Świętokrzyski and Śląsko-Dąbrowski. `landmarks/poniatowski.js` replaces the map's straight ramp for Poniatowski Bridge with the viaduct, the eight spans, the towers, the stairs and the slip roads; it also moves the roads and footways there onto the right level. `landmarks/srednicowy.js` adds the cross-city railway east of its tunnel (cutting, banks, the truss bridge, two stops, trains) and ends footpaths that would run into its banks. The W-Z tunnel's road and tram lines are in `data/wz.json`, the railway in `data/rail.json` (Overture Maps), because `tools/build_city.py` leaves out everything in tunnels
- `public/intro.js`: the film after loading (a day in Warsaw from before dawn to 16:20, when the story starts; any key or click skips it) and the scenes that go on behind the menu. `filmed` and `scenes` list the shots; to add one, copy an entry. It is left out for players who ask their system for less motion, and when coming back to the menu from the game
- `public/light.js`: the light of the day. While somebody plays, a day passes in 24 minutes (`HOUR`), starting at 16:20; the clock stops in the pause menu and during the fountain show, and the options can hold it at day or night. `Daylight.set(hour)` moves sun and moon and sets sky, haze and lights. Street lamps are not real lights: the ones near the player are painted into a small picture seen from above, and `lamplit` makes every standard material look up there how much light falls on it. **A material with its own `onBeforeCompile` has to call `lamplit(s)` in it**, or it stays dark under the lamps. `shining` makes some vertex colours of a material glow at night (car lights, tram windows), `beam` is the light of a headlight on the road. The map knows the lamps of about half the streets; `moreLamps` in `world.js` adds the others, so their places are made up
- `public/landmarks/ujazdow.js`: Ujazdów Castle with its four towers and the terrace over the escarpment, which one can walk on, and the Laboratory next to it
- `public/landmarks/buw.js`: the University Library: the copper front on Dobra, the glazed street one can walk through, the hall stairs, and the roof garden with its paths, footbridges and plants (outlines and paths from OpenStreetMap, in metres in the building's own frame)
- `public/landmarks/elektrownia.js`: Elektrownia Powiśle: boiler house, turbine hall, offices, flats and switch houses, after the architects' plan and sections. All measures are in the boiler house's own frame
- `public/decks.js`: floors to stand on above the ground, for the library's roof, stairs and footbridges. A block with `abs` only stops somebody at its own height, so it can be a railing on a roof
- `public/actors.js`: people, cars, trams, scooter
- `public/things.js`: parked scooters, notebook pages, barrel organ, car horns
- `public/sound.js`: the sounds of the city: steps, birds, wind, the river, cars, trams, the scooter, the metro, doors and paper. All are made in code, there are no recordings. `LOUD` at the top sets how loud they are together
- `public/transport.js`: metro stations and rides, the Böber car
- `public/metro`: the stations under the ground. `plans.js` has their plans in metres (rooms, stairs, platforms, taken from OpenStreetMap by hand), `station.js` turns a plan into meshes and says where one can walk, `trains.js` runs the trains, `index.js` ties them to the game. A platform with `side` has one track, and faces another one across the rails (Centrum). u must run towards Kabaty on M1 and towards Bródno on M2. To add a station, write its plan; without one it stays a kiosk with a menu
- `public/ads.js`: the advertisements: light boxes on the pavements (`NEAR` lists the places) and posters in the metro (`POSTERS` in `metro/mesher.js` says how many kinds there are). `EVENT` holds the advertised event with its date, words and address; key E in front of a poster shows them with a link that opens the sign-up page in a new window. After `over` the posters show Böber instead and the link is gone. In a headset the posters are only a picture
- `public/office.js`: the 4th floor of the Snowflake office and the coffee side quest. The room stands inside the landmark at its true height, so its windows show the real city
- `public/landmarks/powstanie.js`: the Warsaw Rising Museum with its lookout tower, the Memory Wall and the brick houses of its courtyard; the soldiers on the banners and the lettering on the wall are drawn, not real photographs or names
- `public/landmarks/polin.js`, `krasinski.js`: the POLIN Museum with the Monument to the Ghetto Heroes, and Krasiński Palace
- `public/landmarks/nowemiasto.js`: the New Town market square: St Casimir's Church with its convent, the well and the houses around. Church, convent front and well follow photographs on Wikimedia Commons, the houses are by eye
- `public/fountains.js`: the Multimedia Fountain Park. By day the water plays by itself; key E at the edge of the pond starts the evening show, for which the sun goes down, and afterwards it is the hour again that it was before. `PLAY` holds the choreography (height and colour of each group of jets at a given second), `SCORE` the music, `story` the pictures on the water screen, `GROUND` the levelled ground under the basins
- `public/landmarks/nozyk.js`: the Nożyk Synagogue on Twarda, in metres from its front along the building
- `public/zoo`: the Warsaw Zoo. `index.js` builds the grounds from `data/zoo.json` (fences, ponds, houses, boards) and says who lives where (`HERDS`), `animals.js` has the animals, `shape.js` the way they are modelled, posed and coloured, `herd.js` what they do all day, `text.js` the boards in both languages
- `public/landmarks/magdalena.js`, `koneser.js`: in Praga, the Orthodox cathedral of St Mary Magdalene, and the former Koneser vodka factory with its square (rectification building and chimney, spirit store, bottling plant, workers' building, hotel, guardhouse with the gate)
- `public/challenges`: the challenges from the menu, one file each. `index.js` starts and scores them, `base.js` has what they share, `text.js` their words. To add one, write a class like the others and list it in `index.js`
- `public/river.js`: sailing on the Vistula: the boat, its captain, two landing stages, the current, sandbanks, the tour boat with its waves, and the steps of chapter 3 that happen on the water. Places are given as metres downstream and metres from the middle of the river. Bridges add their piers to `world.piers`, so a new model that stands in the river should do the same. A step with `boat: true` in `story.js` is played on board, and a game that is opened again goes on from its start
- `public/dials.js`: the eight real clocks: where they are, their stories in both languages, the thirteenth ticking, and the hands, which show the hour of the game. `public/landmarks/clocks.js` has the houses behind the smaller ones (Simonetti's shop on Marszałkowska, Pod Lwem, Piekarska, the New Town, Mariensztat); the Royal Castle, the Palace of Culture and the Institute have theirs in their own models
- `public/clocks.js`: finding and winding those clocks in the game
- `public/workshop.js`: Felix's workshop, outside and inside
- `public/tram.js`: driving Zygmunt's tram from Dworzec Wileński over the bridge and through the W-Z tunnel. `JERK` and `LIMIT` say how rough a drive the pendulum on board survives
- `public/chapters.js`: chapters 5 to 10: the gears, the ticking at night, the sundial, the two puzzles and the end
- `public/story.js`: the characters (`WHO`), objectives, dialogue, letters and credits, in English and Polish
- `public/report.js`: the form for bug reports and mission ideas in the menu
- `api/reports.js`: the Vercel Function that saves them in the database
- `server/issues.js`: makes a GitHub issue without personal data from a report
- `public/save.js`: the saved game: keeps this browser and the player's account in step, and draws the menu panel
- `api/session.js`, `api/save.js`: signing in with Google, and the saves on the server. `server` has what the functions share
- `public/privacy.html`: what is stored about players. Update it when that changes
- `public/data`: the city, made by the scripts in `tools`

The icon, link preview and analytics addresses in `public/index.html` point to waw-day.vercel.app. Change them if the game gets its own domain.

## Bug reports and mission ideas

The menu item "Feedback" sends to `/api/reports`, which saves to a Neon Postgres database (`waw-day-reports` in the Vercel project's Storage tab, Frankfurt). Vercel provides `DATABASE_URL`; it is never in the repository or in the browser. The function makes its tables on the first report.

To read them, open the database in Vercel and use its Query page:

    SELECT id, created_at, kind, title, message, context FROM reports WHERE env = 'production' ORDER BY id DESC;

Nothing public can read them. Reports from preview deployments go to the same database with `env = 'preview'`. One address can send 5 an hour, and all players together 500 a day. The text comes from strangers, so treat it as plain text wherever you show it.

Each new report is also emailed through Resend. That needs three environment variables in Vercel: `RESEND_API_KEY` and `RESEND_EMAIL_DOMAIN`, which the Resend integration sets, and `REPORT_EMAIL_TO`, the address that gets the reports. Without them reports are only saved. The free Resend plan sends 100 emails a day; reports above that are still in the database.

Each report also becomes a public issue in this repository, labelled `bug` or `feature request`, and the player gets the link. The original text is never published. `server/issues.js` blacks out emails, links, handles and long numbers, asks Claude through Vercel AI Gateway (zero data retention) for an anonymous description with `[redacted]` in place of personal data, and has a second request check it. If any step fails or finds something, there is no issue, and the email about the report says why. At most 50 issues are made a day.

This needs OIDC tokens turned on in the Vercel project (Settings, Security), AI Gateway credit in the team, and `GITHUB_ISSUES_TOKEN` in Vercel for production only: a fine-grained GitHub token of the repository's owner, for this repository, with only "Issues: read and write". Preview deployments have no token, so they publish nothing and send the draft, or the reason there is none, back to the browser in the answer to `/api/reports` instead.

## Saved games

The game saves itself in the browser (`waw.*` in localStorage): the step of the story, the place on the map, the chosen character, pages, clocks found, scooters and challenge results. A player who signs in with Google also gets the save on an account, in the same database: `players` (only the number Google gives the account), `player_sessions` and `player_saves`. The functions make the tables on the first sign-in.

Signing in needs `GOOGLE_CLIENT_ID` in Vercel: a client of the type "Web application" from the Google Cloud console, with the address of the site under "Authorized JavaScript origins". It is public, and no client secret is used. Without it the menu says that signing in is not available, and the rest works.

Each save has a revision number, so a device that is behind cannot overwrite a newer save. When both have something new, the better result of each challenge is kept, and the player is asked only if the two are at different places in the story. To save something new, add it to `pack` and `unpack` in `public/save.js` and to `clean` in `server/players.js`.

With the plain Python server above the form shows an error, because there is no function behind it. Test the function against an empty Postgres:

    npm install
    TEST_DATABASE_URL=postgres://localhost/waw_test npm test

## Rebuild the city data

Needs `pyarrow shapely numpy scipy pillow`. Overture keeps only recent releases, so update the release date in `tools/fetch_overture.py` first.

    mkdir -p work
    python tools/fetch_overture.py buildings building
    python tools/fetch_overture.py buildings building_part
    python tools/fetch_overture.py transportation segment
    for t in water land_use land infrastructure; do python tools/fetch_overture.py base $t; done
    python tools/build_city.py
    python tools/build_zoo.py

The map covers 7.7 by 5.5 km, from the west end of Kasprzaka to Praga. To change the area, edit the bounds in both `tools/build_city.py` and the first lines of `public/world.js`.

## Sources

- Map and buildings: © OpenStreetMap contributors, ODbL, with Microsoft and Esri Community Maps building data, through Overture Maps Foundation. The files in `public/data` are derived from this database and are available under the ODbL.
- Terrain: Terrain Tiles (Mapzen, Tilezen), produced using Copernicus data and information funded by the European Union, EU-DEM layers.
- People: Microsoft Rocketbox, MIT. Paweł in the Snowflake office is put together from two of them; `tools/make_pawel.py` (needs `numpy pillow svgelements`) paints the textures, including the Snowflake logo on the shirt, which `OFFICE_LOGO` does not switch off.
- three.js, MIT. fflate, MIT. Barlow font, SIL OFL 1.1 (in `public/fonts`).
- Metro stations: entrances, corridors and platforms stand close to where OpenStreetMap has them, straightened, and moved a few metres where a stairwell would open in a road or a house of the game; a few entrances are left out. The stairs from the halls to the platforms are partly guessed, and so is which entrances have escalators; depths, finishes and trains were made by eye from published descriptions. The lettering on the walls is our own, in the spirit of Wojciech Fangor's work on line M2, not a copy of it.
- Fountain Park: outlines of the pond and the two long basins from OpenStreetMap; the numbers of nozzles and the size of the water screen from the City of Warsaw and OASE. Where the jets stand, how high they go, the place of the children's fountain and of the bench, and the whole show with its music and pictures are our own.
- Warsaw Zoo: the grounds, gates, fences, enclosures, ponds and houses stand where OpenStreetMap has them. Which animal lives in most enclosures is guessed (the map names only a few, such as the flamingos, the red panda and the monkeys' islands), and so are the look of the houses and the kinds of fence. The animals were modelled in code for this project; no photographs or third-party models are used.
- Hala Koszyki: modelled from the drawings and photographs that JEMS Architekci published. The shop and stall names and what they sell are invented, and the stairs to the gallery stand where the game needs them.
- Fabryka Norblina: outlines from OpenStreetMap, looks by eye from photographs on Wikimedia Commons (none included); the mural is a new drawing. The Łucka Street side, the backs, the machines' places and some heights are guessed.
- Landmark models: made for this project in code, by eye from photographs; no photographs or third-party models are included. The University Library was made without photographs, from OpenStreetMap and published descriptions; the order of its eight copper pages, the exact passages on them, heights and windows are guessed. The Orthodox cathedral and the Koneser factory follow photographs on Wikimedia Commons and aerial imagery, with heights estimated from them. The Snowflake logo outline is from Simple Icons, CC0; the logo is a trademark of Snowflake Inc. The Warta and mBank signs are drawn by hand from photographs of the towers; the logos are trademarks of TUiR Warta S.A. and mBank S.A.
