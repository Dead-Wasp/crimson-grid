/// Demand per sale category, created when the category is first sold or appraised
GLOBAL_LIST_EMPTY(sale_demands)

/**
 * How each category's demand behaves: list(drop per unit sold, time to recover fully, floor).
 * Categories not listed use the defaults of /datum/sale_demand.
 */
GLOBAL_LIST_INIT(sale_demand_params, list(
	"fish" = list(0.01, 15 MINUTES, 0.2),
	"game" = list(0.05, 15 MINUTES, 0.2),
	"timber" = list(0.01, 15 MINUTES, 0.2),
	"organ" = list(0.1, 15 MINUTES, 0.2),
	"gun" = list(0.1, 15 MINUTES, 0.2),
	"art" = list(0.05, 20 MINUTES, 0.3),
	"documents" = list(0.05, 15 MINUTES, 0.3),
	"trophy" = list(0.05, 15 MINUTES, 0.3),
	"regalia" = list(0.05, 15 MINUTES, 0.3),
	"meth" = list(0.03, 15 MINUTES, 0.2),
	"cocaine" = list(0.03, 15 MINUTES, 0.2),
	"weed" = list(0.03, 15 MINUTES, 0.2),
	"undersuit" = list(0.02, 15 MINUTES, 0.2),
	"suit" = list(0.02, 15 MINUTES, 0.2),
	"shoes" = list(0.02, 15 MINUTES, 0.2),
	"gloves" = list(0.02, 15 MINUTES, 0.2),
	"headwear" = list(0.02, 15 MINUTES, 0.2),
	"mask" = list(0.02, 15 MINUTES, 0.2),
	"neck" = list(0.02, 15 MINUTES, 0.2),
	"glasses" = list(0.02, 15 MINUTES, 0.2),
))

/// City-wide demand for one sale category: every unit sold lowers it, time brings it back
/datum/sale_demand
	/// Share of the payout buyers give now, from floor to 1
	var/level = 1
	/// When level was last brought up to date
	var/updated_at = 0
	/// How much one unit sold lowers level
	var/drop_per_unit = 0.05
	/// How long level takes to climb from 0 to 1
	var/recovery_time = 15 MINUTES
	/// Level never goes below this
	var/floor = 0.2

/datum/sale_demand/New(category)
	updated_at = world.time
	var/list/params = GLOB.sale_demand_params[category]
	if(params)
		drop_per_unit = params[1]
		recovery_time = params[2]
		floor = params[3]

/// Brings level up to date and returns it
/datum/sale_demand/proc/current()
	level = min(1, level + (world.time - updated_at) / recovery_time)
	updated_at = world.time
	return level

/// Sells `units` units: returns the sum of the levels each unit went for and lowers the demand
/datum/sale_demand/proc/sell(units)
	current()
	var/total = 0
	for(var/i in 1 to units)
		total += level
		level = max(floor, level - drop_per_unit)
	return total

/// Demand for `category`
/proc/get_sale_demand(category)
	var/key = "[category]"
	var/datum/sale_demand/demand = GLOB.sale_demands[key]
	if(!demand)
		demand = new /datum/sale_demand(key)
		GLOB.sale_demands[key] = demand
	return demand
