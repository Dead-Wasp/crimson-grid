/datum/quirk/darkpack/homestuck
	name = "Home Stuck"
	ru_name = "Хоумстак"
	desc = "Окружающим трудно разобрать вашу речь."
	value = 0
	icon = FA_ICON_HOUSE_USER
	allowed_splats = list(SPLAT_KINDRED, SPLAT_GHOUL)
	included_clans = list(VAMPIRE_CLAN_MALKAVIAN)

/datum/quirk/darkpack/homestuck/add(client/client_source)
	quirk_holder.AddComponent(/datum/component/speechmod, replacements = list("a"="4", "A"="4", "i"="1", "I"="1", "e"="3", "E"="3", "а"="4", "А"="4", "и"="1", "И"="1", "е"="3", "Е"="3"), uppercase = TRUE)

/datum/quirk/darkpack/persistent_scars
	name = "Persistent Scars"
	ru_name = "Стойкие шрамы"
	desc = "У вас есть шрамы, которые, кажется, держатся дольше обычного."
	value = 0
	icon = FA_ICON_HAND_DOTS
	allowed_splats = list(SPLAT_KINDRED)

/datum/quirk/darkpack/ghoul_armblade
	name = "Armblade"
	ru_name = "Костяной клинок"
	desc = "С помощью Преображения в одной из ваших рук спрятан ужасающе острый костяной клинок."
	value = 5
	icon = FA_ICON_PERSON_RIFLE
	allowed_splats = list(SPLAT_GHOUL)
	included_clans = list(VAMPIRE_CLAN_TZIMISCE)

/datum/quirk/darkpack/ghoul_armblade/add_unique(client/client_source)
	var/mob/living/carbon/human/human_holder = quirk_holder
	var/obj/item/organ/cyberimp/arm/toolkit/tzimisce/arm_blade = new()
	arm_blade.Insert(human_holder)

/datum/quirk/darkpack/item_quirk/gun_license
	name = "Concealed Carry Permit"
	ru_name = "Разрешение на скрытое ношение"
	desc = "У вас есть разрешение на скрытое ношение небольшого огнестрельного оружия."
	value = 2
	icon = FA_ICON_GUN

/datum/quirk/darkpack/item_quirk/gun_license/add_unique(client/client_source)
	var/mob/living/carbon/human/holder = astype(quirk_holder)
	var/obj/item/card/carry_permit/permit = new(get_turf(holder))
	permit.link_human(holder)
	give_item_to_holder(
		permit,
		list(
			LOCATION_LPOCKET,
			LOCATION_RPOCKET,
			LOCATION_BACKPACK,
			LOCATION_HANDS,
		),
		flavour_text = "Это ваше разрешение на скрытое ношение.",
		notify_player = TRUE,
	)

/obj/item/card/carry_permit
	/// Owner
	var/owner = ""
	/// If the ID is a counterfit.
	var/fake = FALSE
	/// If the NAME does not belong to the person.
	var/fake_identity = FALSE
	var/datum/storyteller_roll/investigation/examine_roll

/obj/item/card/carry_permit/Initialize(mapload)
	. = ..()
	var/mob/living/carbon/human/user = null
	if(ishuman(loc)) // In pockets
		user = loc
	else if(ishuman(loc?.loc)) // In backpack
		user = loc.loc
	if(user)
		link_human(user)

/obj/item/card/carry_permit/proc/link_human(mob/living/carbon/human/user)
	if(HAS_TRAIT(user, TRAIT_ILLEGAL_IDENTITY))
		fake = TRUE
		fake_identity = TRUE

	if(fake_identity)
		owner = user.generate_random_mob_name(TRUE)
	else
		owner = user.real_name

/obj/item/card/carry_permit/examine(mob/user)
	. = ..()
	if(!examine_roll)
		examine_roll = new()
		examine_roll.reroll_cooldown = 1 SCENES
	var/roll_result = examine_roll.st_roll(user, src)
	if(owner)
		. += span_notice("В нём указано, что оно принадлежит [owner.declent_ru(GENITIVE)] и выдано местным полицейским управлением.")
		if(fake && (roll_result == ROLL_SUCCESS))
			. += span_notice("Похоже на грубую подделку.")
