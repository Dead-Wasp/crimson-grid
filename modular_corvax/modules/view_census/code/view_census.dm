#define VIEW_CENSUS_TOP_TYPES 40

/// Map sending cost grows with what stands in players' view, this counts it by type every ten minutes into view_census.log
SUBSYSTEM_DEF(view_census)
	name = "View Census"
	wait = 10 MINUTES
	ss_flags = SS_NO_INIT | SS_BACKGROUND
	runlevels = RUNLEVEL_GAME
	var/list/client/currentrun = list()
	var/list/type_counts = list()
	var/views_counted = 0
	var/movables_counted = 0
	var/most_movables = 0
	var/images_counted = 0
	var/most_images = 0

/datum/controller/subsystem/view_census/fire(resumed)
	if(!resumed)
		start_census()
	while(length(currentrun))
		var/client/player = currentrun[length(currentrun)]
		currentrun.len--
		if(player?.mob)
			count_view(player)
		if(MC_TICK_CHECK)
			return
	write_report()

/datum/controller/subsystem/view_census/proc/start_census()
	currentrun = GLOB.clients.Copy()
	type_counts = list()
	views_counted = 0
	movables_counted = 0
	most_movables = 0
	images_counted = 0
	most_images = 0

/datum/controller/subsystem/view_census/proc/count_view(client/player)
	var/turf/center = get_turf(player.mob)
	if(!center)
		return
	var/list/size = getviewsize(player.view)
	var/half_width = round(size[1] / 2)
	var/half_height = round(size[2] / 2)
	var/turf/low = locate(max(1, center.x - half_width), max(1, center.y - half_height), center.z)
	var/turf/high = locate(min(world.maxx, center.x + half_width), min(world.maxy, center.y + half_height), center.z)
	var/movables = 0
	for(var/turf/seen as anything in block(low, high))
		for(var/atom/movable/thing as anything in seen)
			type_counts[thing.type]++
			movables++
	views_counted++
	movables_counted += movables
	most_movables = max(most_movables, movables)
	var/images = length(player.images)
	images_counted += images
	most_images = max(most_images, images)

/datum/controller/subsystem/view_census/proc/write_report()
	if(!views_counted)
		return
	var/list/lines = list("round time [round(STATION_TIME_PASSED() / (1 MINUTES))] min, views [views_counted], \
		movables per view [round(movables_counted / views_counted)] (max [most_movables]), \
		client images [round(images_counted / views_counted)] (max [most_images]), \
		street blood [length(GLOB.street_blood)], npcs [length(GLOB.alive_npc_list)] alive of [length(GLOB.npc_list)], mobs [length(GLOB.mob_list)]")
	var/list/sorted = sortTim(type_counts, GLOBAL_PROC_REF(cmp_numeric_dsc), associative = TRUE)
	for(var/i in 1 to min(VIEW_CENSUS_TOP_TYPES, length(sorted)))
		var/thing_type = sorted[i]
		lines += "\t[sorted[thing_type]]\t[round(sorted[thing_type] / views_counted, 0.1)] per view\t[thing_type]"
	WRITE_LOG("[GLOB.log_directory]/view_census.log", jointext(lines, "\n"))

#undef VIEW_CENSUS_TOP_TYPES
