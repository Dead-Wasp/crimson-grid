#define BARCODE_SCANNER_CHECKIN "check_in"
#define BARCODE_SCANNER_CHECKOUT "check_out"
#define BARCODE_SCANNER_INVENTORY "inventory"

/obj/item/barcodescanner
	name = "barcode scanner"
	icon = 'icons/obj/service/library.dmi'
	icon_state ="scanner"
	desc = "Незаменимая вещь, если нужно считать штрихкод."
	throw_speed = 3
	throw_range = 5
	w_class = WEIGHT_CLASS_TINY
	custom_materials = list(/datum/material/iron = SHEET_MATERIAL_AMOUNT * 2)
	///Weakref to the library computer we are connected to.
	var/datum/weakref/computer_ref
	///The current scanning mode (BARCODE_SCANNER_CHECKIN|BARCODE_SCANNER_CHECKOUT|BARCODE_SCANNER_INVENTORY)
	var/scan_mode = BARCODE_SCANNER_CHECKIN

/obj/item/barcodescanner/Initialize(mapload)
	. = ..()
	register_item_context()
	register_context()

/obj/item/barcodescanner/add_item_context(obj/item/source, list/context, atom/target, mob/living/user)
	if(!istype(target, /obj/item/book))
		return NONE

	switch(scan_mode)
		if(BARCODE_SCANNER_CHECKIN)
			context[SCREENTIP_CONTEXT_LMB] = "Check in"
		if(BARCODE_SCANNER_CHECKOUT)
			context[SCREENTIP_CONTEXT_LMB] = "Check out"
		if(BARCODE_SCANNER_INVENTORY)
			context[SCREENTIP_CONTEXT_LMB] = "Add to inventory"
	return CONTEXTUAL_SCREENTIP_SET

/obj/item/barcodescanner/add_context(atom/source, list/context, obj/item/held_item, mob/living/user)
	if(held_item == src)
		context[SCREENTIP_CONTEXT_LMB] = "Toggle scanning mode"
		return CONTEXTUAL_SCREENTIP_SET
	return NONE

/obj/item/barcodescanner/interact_with_atom(atom/interacting_with, mob/living/user, list/modifiers)
	if(istype(interacting_with, /obj/item/book))
		return interact_with_book(interacting_with, user)
	return NONE

/obj/item/barcodescanner/proc/interact_with_book(obj/item/book/target_book, mob/living/user)
	return //CRIMSON GRID EDIT - PC

/obj/item/barcodescanner/attack_self(mob/user)
	. = ..()
	if(.)
		return
	//CRIMSON GRID EDIT - PC
	if(!GLOB.pc_networks[network_id])
		balloon_alert(user, "подключите к сети!")
		return
	switch(scan_mode)
		if(BARCODE_SCANNER_CHECKIN)
			scan_mode = BARCODE_SCANNER_CHECKOUT
			balloon_alert(user, "режим выдачи")
		if(BARCODE_SCANNER_CHECKOUT)
			scan_mode = BARCODE_SCANNER_INVENTORY
			balloon_alert(user, "режим каталогизации")
		if(BARCODE_SCANNER_INVENTORY)
			scan_mode = BARCODE_SCANNER_CHECKIN
			balloon_alert(user, "режим возврата")
	playsound(loc, 'sound/items/click.ogg', 20, TRUE)

#undef BARCODE_SCANNER_CHECKIN
#undef BARCODE_SCANNER_CHECKOUT
#undef BARCODE_SCANNER_INVENTORY
