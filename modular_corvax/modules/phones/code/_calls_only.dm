// The leading underscore puts this file first among the module's: its ui_act() then answers before the others get a say

/obj/item/smartphone
	/// A phone that only dials and takes calls: no home screen, messages, EndPost, camera or settings
	var/calls_only = FALSE

/obj/item/smartphone/payphone
	calls_only = TRUE

/obj/item/smartphone/clean
	calls_only = TRUE

/obj/item/smartphone/emergency
	calls_only = TRUE

/obj/item/smartphone/ui_static_data(mob/user)
	. = ..()
	.["calls_only"] = calls_only

/obj/item/smartphone/ui_act(action, params, datum/tgui/ui)
	. = ..()
	if(. || !calls_only)
		return
	var/static/list/call_actions = list(
		"call",
		"hang",
		"accept",
		"decline",
		"mute",
		"hold_call",
		"speaker",
		"dtmf_sound",
		"terminal_sound",
		"keyboard_click",
		"clicksound",
	)
	// Anything else is answered here, so no later handler takes it
	return !(action in call_actions)
