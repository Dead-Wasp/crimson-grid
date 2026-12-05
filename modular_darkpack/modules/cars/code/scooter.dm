/datum/storage/car/scooter
	max_slots = 4
	max_total_storage = 10
	max_specific_storage = WEIGHT_CLASS_NORMAL

/obj/darkpack_car/scooter
	name = "scooter"
	desc = "Zippy, cheap, and offers zero protection."
	icon = 'modular_darkpack/modules/cars/icons/hondadio.dmi' // 48x48
	icon_state = "base"
	visual_offset = -8

	MAP_SWITCH(pixel_w = 0, pixel_x = -8)
	MAP_SWITCH(pixel_z = 0, pixel_y = -8)

	max_integrity = 150
	max_passengers = 0
	car_storage_type = /datum/storage/car/scooter
	lockpick_difficulty = 4
	throwforce = 40

	light_range = 4

	lock_blocks_entry = FALSE
	occupants_visible = TRUE

	paint_overlay_state = "color"
	front_overlay_state = "base_front"
	front_paint_overlay_state = "color_front"	// CORVAX EDIT FIX
	rider_pixel_y = 6

	turn_speed_divisor = 5
	min_turn_speed = 1
	max_turn_speed = 6

	max_speed = 96
	eject_speed_threshold = 8

/// CORVAX EDIT : Scooter with a random factory paint job.
/obj/darkpack_car/scooter/rand/Initialize(mapload)
	paint_color = pick(
		"#7B1F1F",	// candy dark cherry Red
		"#8B0000",	// candy dark red
		"#A32626", // matte red
		"#C62828",	// sunset red
		"#D92D01",	// dragon red
		"#F1C40F",	// impact yellow
		"#D0FE1D",	// lime yellow
		"#2F5233", // matte green
		"#2E8B57",	// lush green metallic
		"#4C7B66",	// smaragd grün
		"#191970",	// midnight blue
		"#1E3A8A",	// burning blue
		"#1C3D5A", // deep ocean blue
		"#1E3F6E", // matte blue
		"#006F86",	// capri blue
		"#1C1C1C", // matte black
		"#4A4A4A",	// dark gray metallic h
		"#6E6E6E", // matte grey
		"#C0C0C0", // silver
		"#F5F5F5",	// pearl silky white
	)
	return ..()
