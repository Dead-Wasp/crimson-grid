/datum/antagonist/ert
	var/martial_art_to_grant
	var/list/bonus_skills

/datum/antagonist/ert/on_gain()
	. = ..()
	grant_combat_kit()

/datum/antagonist/ert/proc/grant_combat_kit()
	var/mob/living/carbon/human/H = owner?.current
	if(!istype(H))
		return

	if(!isnull(martial_art_to_grant))
		var/art_path = martial_art_to_grant
		var/already_has = locate(art_path) in H.martial_arts
		if(!already_has)
			var/datum/martial_art/new_art = new art_path(H)
			if(!new_art.teach(H))
				qdel(new_art)
				stack_trace("ERT grant_combat_kit: failed to teach [art_path] to [H]")

	if(!length(bonus_skills))
		return
	for(var/stat_path, minimum in bonus_skills)
		var/datum/st_stat/stat_check = stat_path
		if(!ispath(stat_check, /datum/st_stat))
			stack_trace("ERT bonus_skills: [stat_path] is not a valid /datum/st_stat path")
			continue
		if(stat_check::abstract_type == stat_check)
			continue
		var/current = H.st_get_stat(stat_path)
		if(isnull(current) || current < minimum)
			H.st_set_stat(stat_path, minimum)
