/datum/action/beastmaster_command/sic_em
	name = "Команда: фас"
	desc = "Приказывает всем слугам атаковать указанную цель."
	button_icon_state = "attack"

/datum/action/beastmaster_command/sic_em/Trigger(mob/clicker, trigger_flags)
	. = ..()
	if(!.)
		return

	if(!ishuman(owner))
		return

	var/mob/living/carbon/human/H = owner
	var/any_command_activated = FALSE

	for(var/mob/living/minion in H.beastmaster_minions)
		if(QDELETED(minion))
			continue

		var/datum/component/obeys_commands/obeys = H.minion_command_components[minion]
		if(!obeys)
			continue

		for(var/command_key in obeys.available_commands)
			var/datum/pet_command/cmd = obeys.available_commands[command_key]
			if(istype(cmd, /datum/pet_command/attack/beastmaster))
				cmd.try_activate_command(H, radial_command = TRUE)
				any_command_activated = TRUE
				break

	if(any_command_activated)
		to_chat(H, span_notice("Укажите цель для атаки..."))

/datum/pet_command/attack/beastmaster/proc/restore_owner_command(mob/living/parent)
	if(!parent?.ai_controller)
		return

	var/list/friends = parent.ai_controller.blackboard[BB_FRIENDS_LIST]
	if(friends && length(friends))
		var/mob/living/carbon/human/owner = friends[1]
		if(ishuman(owner))
			var/datum/action/beastmaster_command/toggle_follow/toggle = locate() in owner.actions
			var/datum/component/obeys_commands/obeys = owner.minion_command_components[parent]
			if(toggle && obeys)
				if(toggle.is_following)
					var/datum/pet_command/follow/follow_cmd = obeys.available_commands["Follow"]
					follow_cmd?.set_command_active(parent, owner)
				else
					var/datum/pet_command/idle/stay_cmd = obeys.available_commands["Stay"]
					stay_cmd?.set_command_active(parent, owner)
