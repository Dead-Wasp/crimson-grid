// Conjured flames start lit, so /obj/item/lighter/set_lit() never runs and never sets their heat
/obj/item/lighter/conjured/flame
	heat = HIGH_TEMPERATURE_REQUIRED - 100
