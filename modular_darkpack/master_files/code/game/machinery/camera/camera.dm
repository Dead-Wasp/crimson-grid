/obj/machinery/camera/on_observed_violation(atom/source, atom/movable/player_breacher)
	if(!can_use())
		return
	. = ..()
	if(.)
		//	CORVAX EDIT ORIGINAL: SSmasquerade.log_phone_message("[c_tag || name] recorded footage of [player_breacher] doing something inexplicable.", src)
		var/message = "[c_tag || name] заснял(а) на камеру, как [player_breacher.declent_ru(NOMINATIVE)] вытворяет что-то необъяснимое."
		SSmasquerade.log_surveillance(message, is_breach ? hearing_args[HEARING_SPEAKER] : null, \
			notice = "Свидетельство о нарушении маскарада записалось на камеру, похоже оно теперь на устройстве прослушки.")
