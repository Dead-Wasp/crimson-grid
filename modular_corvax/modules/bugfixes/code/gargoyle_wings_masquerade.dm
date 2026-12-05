/obj/item/organ/wings/functional/gargoyle
	/// Throttles the spread wings Masquerade check to once per turn
	COOLDOWN_DECLARE(wings_masquerade_cooldown)
	/// TRUE while an outfit is being equipped: outfits put clothing on regardless of the wings
	var/outfit_equipping = FALSE

/obj/item/organ/wings/functional/gargoyle/on_life(seconds_per_tick)
	. = ..()
	if(!COOLDOWN_FINISHED(src, wings_masquerade_cooldown))
		return
	COOLDOWN_START(src, wings_masquerade_cooldown, 1 TURNS)
	if(!wings_seen())
		return
	var/mob/living/carbon/human/human_owner = owner
	if(!istype(human_owner) || !human_owner.has_conscious_witness())
		return
	SEND_SIGNAL(owner, COMSIG_MASQUERADE_VIOLATION, wings_open ? "летает на крыльях" : "ходит с расправленными крыльями")

/// Whether onlookers can see the spread wings for what they are
/obj/item/organ/wings/functional/gargoyle/proc/wings_seen()
	var/datum/bodypart_overlay/mutant/wings/functional/gargoyle/overlay = bodypart_overlay
	if(overlay.hidden || (owner.obscured_slots & overlay.slot_blocker))
		return FALSE
	var/datum/action/gargoyle_statue_form/statue = locate() in owner.actions
	return !statue?.active

/// Whether spread wings are in the way of wearing this item in this slot
/obj/item/organ/wings/functional/gargoyle/proc/blocks_equip(obj/item/equip_target, slot)
	var/datum/bodypart_overlay/mutant/wings/functional/gargoyle/overlay = bodypart_overlay
	if(outfit_equipping || overlay.hidden)
		return FALSE
	if(slot & (ITEM_SLOT_HANDS | ITEM_SLOT_LPOCKET | ITEM_SLOT_RPOCKET | ITEM_SLOT_SUITSTORE))
		return FALSE
	return !!(equip_target.flags_inv & overlay.slot_blocker)

/// Tucks the wings if worn clothing covers them, so they never count as spread under it
/obj/item/organ/wings/functional/gargoyle/proc/tuck_if_covered()
	var/datum/bodypart_overlay/mutant/wings/functional/gargoyle/overlay = bodypart_overlay
	if(owner.obscured_slots & overlay.slot_blocker)
		overlay.hidden = TRUE

/mob/living/carbon/human/can_equip(obj/item/equip_target, slot, disable_warning = FALSE, bypass_equip_delay_self = FALSE, ignore_equipped = FALSE, indirect_action = FALSE)
	var/obj/item/organ/wings/functional/gargoyle/wings = get_organ_slot(ORGAN_SLOT_EXTERNAL_WINGS)
	if(istype(wings) && wings.blocks_equip(equip_target, slot))
		if(!disable_warning)
			balloon_alert(src, "мешают расправленные крылья")
		return FALSE
	return ..()

/datum/outfit/equip(mob/living/carbon/human/user, visuals_only = FALSE)
	var/obj/item/organ/wings/functional/gargoyle/wings = user.get_organ_slot(ORGAN_SLOT_EXTERNAL_WINGS)
	if(!istype(wings))
		return ..()
	wings.outfit_equipping = TRUE
	. = ..()
	wings.outfit_equipping = FALSE
	wings.tuck_if_covered()
