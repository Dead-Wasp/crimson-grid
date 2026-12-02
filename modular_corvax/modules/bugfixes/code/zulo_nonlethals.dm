/datum/status_effect/tased/on_apply()
	if(HAS_TRAIT(owner, TRAIT_TASER_PEPPER_IMMUNE))
		owner.visible_message(span_warning("Электроды впиваются в [owner.declent_ru(ACCUSATIVE)], но ток ничего не делает."))
		return FALSE
	return ..()

/obj/item/melee/baton/security/handtaser/baton_effect(mob/living/target, mob/living/user, stun_override, clumsy)
	if(HAS_TRAIT(target, TRAIT_TASER_PEPPER_IMMUNE))
		return FALSE
	return ..()

/obj/item/melee/baton/security/handtaser/get_stun_description(mob/living/target, mob/living/user)
	if(!HAS_TRAIT(target, TRAIT_TASER_PEPPER_IMMUNE))
		return ..()
	return list(
		"visible" = span_warning("[capitalize(user.declent_ru(NOMINATIVE))] бьёт [target.declent_ru(ACCUSATIVE)] [declent_ru(INSTRUMENTAL)], но разряд ничего не делает."),
		"local" = span_warning("[capitalize(user.declent_ru(NOMINATIVE))] бьёт вас [declent_ru(INSTRUMENTAL)]. Вы едва чувствуете разряд."),
	)

/mob/living/carbon/human/is_pepper_proof(check_flags = ALL)
	if(HAS_TRAIT(src, TRAIT_TASER_PEPPER_IMMUNE))
		return src
	return ..()
