## Phones

Module ID: PHONE_MEDIA

### Description:

Corvax additions to the darkpack smartphone (`modular_darkpack/modules/phones`).

- **EndPost feed and notifications** (`code/endpost_feed.dm`, `code/endpost_notifications.dm`): post ids, comments and replies, likes, rate limits, a per-phone notification toggle.
- **Phone book** (`code/phone_book.dm`).
- **Camera, gallery and MMS** (`code/phone_photos.dm`).
- **Group chats** (`code/group_chats.dm`).
- **Message limits and the block list** (`code/message_limits.dm`).

#### Camera and gallery

- The Camera app's shutter button sends `camera_shoot`. In the ordinary mode the player's cursor turns into a camera (`icons/camera_pointer.dmi`, through `client.mouse_override_icon`) and the phone listens to `COMSIG_MOB_CLICKON`. A left click on the map takes the photo and ends aiming; a right click, or a click while the phone is not in hand or its screen is off, only ends it. Clicks on the HUD pass through. Closing the window also ends aiming. Aiming does not start while the client already has a cursor override (a Discipline being aimed, another phone), and ending it restores the cursor only if it is still the camera.
- The shutter works only with the phone in a hand. Aiming ends when the phone leaves the hand (`COMSIG_ITEM_DROPPED`: dropped, pocketed, knocked out) or its holder leaves the body (`COMSIG_MOB_LOGOUT`). A click on something that is not on the map (an item in a hand or a bag) ends aiming without a photo and goes through as an ordinary click. A click on a tile out of view takes no photo and does not start the per-person camera cooldown (`PHONE_CAMERA_COOLDOWN`).
- `camera_flip` switches selfie mode (`camera_selfie`): the shutter then takes the photo around the holder's own tile at once, with no aiming.
- A fresh shot is not saved at once: it becomes `pending_photo` and takes over the viewfinder with two buttons, `photo_keep` (into the gallery) and `photo_discard` (deleted, its asset unregistered). The shutter does nothing until one is pressed. Otherwise the viewfinder shows the newest saved photo, not a live view. The gallery shows one photo at a time with arrows and a strip of thumbnails.
- The photo is an ordinary tg camera photo: the phone holds an `/obj/item/camera/phone` (made on the first shot, so idle phones carry no light component) and calls `attempt_picture()` on the clicked turf. The default aperture of 2 gives 3 by 3 tiles, 96 by 96 pixels. The tg checks apply: the turf must be in view, the camera has a 2 second cooldown and a flash.
- The gallery holds 9 photos (`PHONE_GALLERY_MAX`). When it is full the camera refuses to shoot. Photos live on the phone, not the SIM card.
- A photo is a `/datum/phone_photo`: an id and the picture registered as the browser asset `phone_photo_<id>.png`. Chats and posts keep a reference to the same datum, so deleting a photo from the gallery does not remove it from a chat or a post it was sent to. Everything that keeps a photo calls `hold()` and later `release()` (a message does both through `set_photo()` and its `Destroy()`); when the last holder lets go the asset is unregistered, so photos nobody shows any more do not pile up in the asset cache. `phone_photo_assets()` lists every photo the phone can show (gallery, chats, groups, the EndPost feed while open); `deliver_phone_photos()` sends them and waits for the client to have them before any data naming them goes out.
- Photo actions take a gallery id; the server looks it up in the phone's own gallery, so a window cannot attach a photo it does not have.

#### MMS

`send_photo_message` adds a `/datum/phone_message` with `photo` set and the text «Фотография» to both conversations; the window shows the image instead of the text, the conversation list shows the text. Received photos can only be viewed, not saved. One person sends a photo, to a number or to a group, at most once in 3 seconds (`PHONE_MMS_COOLDOWN`).

#### Group chats

- `/datum/phone_group_chat` lives in `GLOB.phone_group_chats` and belongs to phone numbers: a SIM card moved to another phone takes its groups along.
- Up to 10 numbers including the creator (`PHONE_GROUP_MAX_MEMBERS`). Any member may add a number or leave; a chat nobody is left in is deleted.
- Limits against flooding: a chat needs at least one other number; only numbers that some SIM card has can be added; a number is in at most 10 chats (`PHONE_GROUP_MAX_PER_NUMBER`), which also stops others adding it to more; a chat keeps its last 100 messages (`PHONE_GROUP_MAX_MESSAGES`); one person starts a chat once in 10 seconds, writes once a second and adds a number once in 2 seconds. A chat whose remaining numbers no SIM card has is deleted when a member leaves.
- Messages are `/datum/phone_message` with `number` as the sender. Who joined and left is stored as a service line (`event`, `event_number`) and worded for each member with the names their own phone knows.
- A new message is pushed to every member phone with the window open and notifies the others the way a text does.

#### EndPost photos

A post, a comment or a reply may carry one photo from the gallery; text may then be empty.

#### Data flow

All of it goes to the window as static data and is pushed with `push_phone_state()` when it changes: the darkpack `ui_data()` does not call its parent, so nothing can be added there from this module. A phone runs one delivery at a time; changes made while it runs go out in one more pass. The server/window contract is listed in `tgui/packages/tgui/darkpack_interfaces/Telephone/index.tsx` (`Data`).

#### Calls-only phones

`/obj/item/smartphone/var/calls_only` (`code/_calls_only.dm`) is set on the stationary phones: `payphone`, `clean`, `emergency`. Such a phone shows only the dialer and the call screens, with no home screen, navigation bar, settings, contacts or apps, and its `ui_act()` answers every action that is not part of a call, so nothing else reaches the other handlers. The file name starts with an underscore so that this `ui_act()` runs before the module's other ones. Texts, photos, group chat invitations and EndPost notifications do not reach such a phone either.

#### Message limits and the block list

- A text must be text, at most `MAX_MESSAGE_LEN` characters, to a number of up to 15 digits; one person sends one a second. A conversation keeps its last 100 messages. Before this the upstream handler took any value: a list sent as the text crashed the recipient's Messages screen for good.
- The block list used to be a list and nothing more. `takes_messages_from()` now keeps texts and photos from a blocked number off the phone (the sender still sees them as sent), stops that number adding the phone to a group chat, and in a chat both are already in hides its messages and their notifications. Calls are not affected.
- A notification is titled with the name the receiving phone knows the sender by, cut to 32 characters. It used to be the name the sender had saved the recipient under, so a text could arrive signed with any name.
- `911`, `BianchiBank`, and the EndPost authors used by the blackout, economy crash, sarcophagus and szlachta events are reserved even before their first post.
- EndPost usernames are unique and cannot be the news company's. A name is made only of Russian and Latin letters, digits, spaces, hyphens, underscores and dots (`endpost_username_allowed()`), which keeps out invisible characters, other alphabets and emoji. Names are compared by `endpost_username_key()`: without case or spaces, with ё as е. A Russian letter and the Latin one drawn the same are different letters on purpose. Changing a name is checked on the server, not only hidden in the window. Cancelling the prompt no longer wipes the name.
- A like goes at once to the phone that gave it and to everyone else in batches, at most once in 10 seconds: before, each like sent the whole feed to every phone with EndPost open.

### TG Proc/File Changes:

- `modular_darkpack/modules/phones/code/_phone.dm`: `format_conversation()` sends `photo`; `ui_interact()` delivers photos before the window opens; `ui_act()` `send_message` validates and rate-limits; `send_text_message()` honours `takes_messages_from()` and titles the notification with the recipient's name for the sender; `endpost_registration()` checks the right to rename and uniqueness; `ui_data()` no longer runtimes without a SIM card (PHONE_MEDIA)
- `modular_darkpack/modules/phones/code/phone_texting.dm`: `add_message()` trims the history (PHONE_MEDIA)
- `modular_darkpack/modules/phones/code/phone_procs.dm`: `receive_notification()` cuts and encodes the title in the balloon; it carried group chat names, published names and EndPost usernames as raw HTML (PHONE_MEDIA)

### Modular Overrides:

- `code/phone_photos.dm`, `code/group_chats.dm`, `code/_calls_only.dm`: `/obj/item/smartphone/ui_static_data()`, `ui_act()`, `ui_close()`, `Destroy()`; vars on `/obj/item/smartphone` and `/datum/phone_message`. These run because the darkpack definitions call `..()`.
- `code/endpost_feed.dm`: posts and comments carry `photo`.

### Defines:

- `code/phone_photos.dm`: `PHONE_GALLERY_MAX`, `PHONE_MMS_COOLDOWN`, `PHONE_CAMERA_POINTER`
- `code/group_chats.dm`: `PHONE_GROUP_*`

### Included files that are not contained in this module:

- `tgui/packages/tgui/darkpack_interfaces/Telephone/`: `ScreenCamera.tsx`, `ScreenGallery.tsx`, the photo picker, and edits marked `CRIMSON EDIT ADDITION - phone media` in `index.tsx`, `ScreenHome.tsx`, `ScreenMessages.tsx`, `ScreenEndpostFeed.tsx`, `ScreenPhone.tsx`.

### Credits:

- Corvax team
