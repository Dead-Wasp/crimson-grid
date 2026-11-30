/// What the pawnbroker says when a sale fills up the market for its category
GLOBAL_LIST_INIT(pawnbroker_full_market_phrases, list(
	"Такого добра у меня уже навалом.",
	"Опять это? Склад и так забит.",
	"Возьму, но больше много за такое не дам.",
))

/// Share of the cost paid after a negotiation that got `successes`
/proc/sale_multiplier(successes)
	return clamp(SALE_MULT_BASE + SALE_MULT_PER_SUCCESS * successes, SALE_MULT_MIN, SALE_MULT_MAX)

/// Units one sale of `sold` counts as: a stack sells per sheet
/proc/sale_units(obj/item/sold)
	if(isstack(sold))
		var/obj/item/stack/stack = sold
		return stack.amount
	return 1

/// Price the pawnshop pays for `sold`, see negotiate_price()
/obj/lombard/proc/negotiate_sale_price(obj/item/sold, mob/living/user, datum/component/selling/selling_comp, negotiation_success_count)
	return negotiate_price(selling_comp.cost, selling_comp.object_category, sale_units(sold), user, negotiation_success_count)

/**
 * Price the buyer pays for `units` units of `cost` each. Lowers the demand for `category`.
 *
 * * negotiation_success_count - successes of the roll for a bulk sale; rolls anew when null
 */
/obj/lombard/proc/negotiate_price(cost, category, units, mob/living/user, negotiation_success_count)
	var/successes = negotiation_success_count
	if(isnull(successes))
		if(!sell_roll)
			sell_roll = new()
		successes = sell_roll.st_roll(user, src)
	var/datum/sale_demand/demand = get_sale_demand(category)
	var/level_before = demand.current()
	var/demand_total = demand.sell(units)
	if(level_before >= SALE_DEMAND_LOW && demand.level < SALE_DEMAND_LOW)
		owner?.realistic_say(pick(GLOB.pawnbroker_full_market_phrases))
	return round(cost * sale_multiplier(successes) * demand_total)
