SEALED STARS  /  REBEL OPERATIONS DESK
Age of Rebellion • Foundry Virtual Tabletop V14 • version 1.0.0

INSTALL (RECOMMENDED)
1. Back up your world. Close Foundry or return to Setup.
2. Extract the ZIP. Copy the entire sealed-stars folder into your Foundry
   User Data/Data/modules directory. The result must be:
   Data/modules/sealed-stars/module.json
   (not Data/modules/sealed-stars/sealed-stars/module.json).
   For hosted Foundry, use the host's file manager or module upload workflow.
3. Start Foundry, launch your world as GM, open Game Settings > Manage Modules,
   enable Sealed Stars | Rebel Operations Desk, and accept the reload.
4. On the first GM load the module creates one scene and eight player-readable
   journals. It will not activate a scene or create any actors automatically.
5. Open the Sealed Stars scene from the scene navigation bar or Scenes sidebar.
   Click GM SETUP in the bottom-right of the artwork. Choose the four character
   actors and optionally replace the default journal links with your ship actor,
   navigation scene, shared inventory actor or other existing world documents.
6. Click Save bindings. Players need existing permission to open their sheets
   and journals. To open a linked scene, set its Navigation accessibility to
   All Players (or activate it). Set the landing scene to All Players too if
   necessary. Right-click the scene and Activate when you want players to see it.
7. Test as a player. If needed, zoom out to fit the full desk, then use Foundry's
   normal pan/zoom. Players can use navigation to return to the active desk.

RECOVERY / OPTIONAL MANUAL IMPORT
If the module did not create the scene, open the browser console (F12) as GM
while inside your world, and run:
  await game.modules.get("sealed-stars").api.install()
The same line works as a Script macro, restricted to the GM. It creates only
missing desk/journals and preserves existing assigned/cleared links.
To open setup without using the desk:
  await game.modules.get("sealed-stars").api.setup()

The included scene-import.json is an alternative blank V14 scene template.
Only use it if automatic creation did not work: create a blank Scene, right-click
it, select Import Data, and select scene-import.json. The image path requires
this module folder to remain installed. Enable the module and run the install
macro above to make the eight journals and populate the default links. Do not
import it after successful auto-installation, or you may create a duplicate.
Without the enabled module, the scene is only a static image; the click targets,
portrait labels and hologram are provided by the module, not by Monk's tiles.

CONTROLS
Personnel: opens assigned actors; names/portraits update from those actors.
Flight operations: animated original fictional vessel, opens linked actor,
scene or journal. It does not automatically change hull type with your actor.
Navigation: opens map journal or linked scene. The baked star chart is a
fictional schematic, not a canon Star Wars map. Add your own map if desired.
Supply: opens a manual credit/cargo journal or linked inventory actor.
Duty roster / Destiny log: editable reference journals, not live system counters.
Mission brief, Session log, Contacts: editable shared journal templates.
GM Setup: GM-only binding interface. Existing document permissions are not changed.
The static GM Setup label remains visible to players but has no clickable control.
No secret GM data should be stored in the eight shared starter journals.

FILES
assets/console.webp: 1920x1080 original desk artwork including static ship frame.
assets/hologram.webm: eight-second silent looping VP9 video, overlay at 606,300.
assets/thumb.webp: preview thumbnail.
assets/console-source.svg: editable vector artwork before ship and grain.
scripts/main.mjs, styles/desk.css: interaction layer and installation logic.
scene-import.json: manual scene template, no world-specific UUIDs.

COMPATIBILITY AND TESTING
This package targets the Foundry V14 level-based Scene API. The public FFG system
listing was verified for V13, not V14, when checked on 2026-12-01; a V14-compatible
FFG build is needed to use actual FFG character sheets in a V14 world. The desk
uses core Foundry documents and does not require Monk's Active Tile Triggers.
JavaScript syntax, JSON, media dimensions and archive integrity were checked.
No live Foundry V14 server was available, so runtime behavior is not certified.
Try in a backup/test world first. If clicks are offset, report your Foundry build,
browser, UI scale, active canvas modules and a screenshot of the problem.

Original fan-made artwork and code; not an official Star Wars/FFG product.
