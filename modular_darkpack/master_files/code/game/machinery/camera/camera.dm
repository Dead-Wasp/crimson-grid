/obj/machinery/camera/on_observed_violation(atom/source, atom/movable/player_breacher)
	if(!can_use())
		return
	. = ..()
	if(.)
		//	CORVAX EDIT ORIGINAL: SSmasquerade.log_phone_message("[c_tag || name] recorded footage of [player_breacher] doing something inexplicable.", src)
		var/mob/living/breacher = player_breacher
		var/message = "[c_tag || name] заснял(а) на камеру, как [breacher.declent_ru(NOMINATIVE)] вытворяет что-то необъяснимое."
		SSmasquerade.log_surveillance(message, breacher, \
			notice = "Свидетельство о нарушении маскарада записалось на камеру. Похоже, оно теперь на устройстве прослушки.")
