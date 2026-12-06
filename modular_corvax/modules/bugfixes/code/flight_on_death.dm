// Fliers land when they pass out or die instead of staying in the air.

// Corax only take off and land with the flight button, which the unconscious cannot press.
/datum/action/innate/togglecorvidflight/update_status_on_signal(datum/source, new_stat, old_stat)
	. = ..()
	var/mob/living/basic/corvid/corvid = owner
	if(!istype(corvid) || !IS_UNCONSCIOUS_OR_CRIT(corvid) || !HAS_TRAIT_FROM(corvid, TRAIT_MOVE_FLYING, ACTION_TRAIT))
		return
	corvid.remove_traits(list(TRAIT_MOVE_FLYING, TRAIT_NO_FLOATING_ANIM), ACTION_TRAIT)
	corvid.AddElementTrait(TRAIT_WADDLING, INNATE_TRAIT, /datum/element/waddling)
	corvid.update_icon(UPDATE_ICON)

/datum/action/innate/toggle_fera_flight/update_status_on_signal(datum/source, new_stat, old_stat)
	. = ..()
	var/mob/living/carbon/human/fera_mob = owner
	if(!istype(fera_mob) || !IS_UNCONSCIOUS_OR_CRIT(fera_mob) || !HAS_TRAIT_FROM(fera_mob, TRAIT_MOVE_FLYING, ACTION_TRAIT))
		return
	fera_mob.remove_traits(list(TRAIT_MOVE_FLYING, TRAIT_NO_FLOATING_ANIM), ACTION_TRAIT)
	if(!HAS_TRAIT(fera_mob, TRAIT_WADDLING))
		fera_mob.AddElementTrait(TRAIT_WADDLING, INNATE_TRAIT, /datum/element/waddling)
	fera_mob.update_body_parts()

// Wings land the owner from on_life, which a dead body no longer runs.
/obj/item/organ/wings/functional/gargoyle/on_death(seconds_per_tick)
	. = ..()
	if(wings_open)
		toggle_flight(owner)

/datum/discipline_power/obtenebration/tenebrous_form/post_gain(post_gain_applied)
	. = ..()
	if(owner)
		RegisterSignal(owner, COMSIG_LIVING_DEATH, PROC_REF(on_owner_death), override = TRUE)

/// Drops the shadow form, and with it the flight, when its owner dies
/datum/discipline_power/obtenebration/tenebrous_form/proc/on_owner_death(mob/living/source, gibbed)
	SIGNAL_HANDLER
	if(active && source == owner)
		try_deactivate(direct = TRUE)
