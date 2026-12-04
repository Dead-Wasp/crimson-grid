/datum/status_effect/jitter/on_apply()
	. = ..()
	if(.)
		RegisterSignal(owner, COMSIG_MOVABLE_Z_CHANGED, PROC_REF(stop_shake_on_z_layer_change))

/datum/status_effect/jitter/on_remove()
	UnregisterSignal(owner, COMSIG_MOVABLE_Z_CHANGED)
	return ..()

/// Stops the running shake: the client keeps drawing it on the old plane offset, so the mob turns into a black silhouette
/datum/status_effect/jitter/proc/stop_shake_on_z_layer_change(datum/source, turf/old_turf, turf/new_turf, same_z_layer)
	SIGNAL_HANDLER

	if(same_z_layer)
		return
	animate(owner)
