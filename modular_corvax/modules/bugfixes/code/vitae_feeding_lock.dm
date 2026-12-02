/// Marks a mob that one Kindred is already feeding vitae, so a second one cannot join in
/datum/status_effect/receiving_vitae
	id = "receiving_vitae"
	alert_type = null
	tick_interval = STATUS_EFFECT_NO_TICK
	/// Who started feeding first
	var/datum/weakref/feeder_ref

/datum/status_effect/receiving_vitae/on_creation(mob/living/new_owner, mob/living/feeder, feeding_time)
	feeder_ref = WEAKREF(feeder)
	duration = feeding_time
	return ..()

/**
 * Reserves the target for this feeder until the feeding ends
 *
 * * target - who is about to be fed
 * * feeding_time - how long the feeding lasts, the reservation expires on its own after it
 */
/datum/action/cooldown/mob_cooldown/give_vitae/proc/claim_vitae_target(atom/target, feeding_time)
	var/mob/living/living_target = astype(target)
	if(!living_target)
		return TRUE
	var/datum/status_effect/receiving_vitae/feeding = living_target.has_status_effect(/datum/status_effect/receiving_vitae)
	if(feeding)
		var/mob/living/feeder = feeding.feeder_ref?.resolve()
		if(feeder && feeder != owner)
			owner.balloon_alert(owner, "уже поят кровью!")
			return FALSE
		qdel(feeding)
	living_target.apply_status_effect(/datum/status_effect/receiving_vitae, owner, feeding_time + 1 SECONDS)
	return TRUE

/// Frees the target once this feeder is done with it
/datum/action/cooldown/mob_cooldown/give_vitae/proc/release_vitae_target(atom/target)
	var/mob/living/living_target = astype(target)
	var/datum/status_effect/receiving_vitae/feeding = living_target?.has_status_effect(/datum/status_effect/receiving_vitae)
	if(feeding?.feeder_ref?.resolve() == owner)
		qdel(feeding)
