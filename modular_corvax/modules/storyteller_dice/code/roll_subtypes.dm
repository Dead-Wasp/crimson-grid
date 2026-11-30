/datum/storyteller_roll/attack/cqc
	bumper_text = "CQC атака"

/datum/storyteller_roll/attack/cqc/kick
	bumper_text = "CQC пинок"
	difficulty = 7

/datum/storyteller_roll/attack/cqc/restrain
	bumper_text = "CQC захват"
	applicable_stats = list(STAT_STRENGTH, STAT_BRAWL)
	difficulty = 7

/datum/storyteller_roll/attack/cqc/consecutive
	bumper_text = "последовательный CQC"
	successes_needed = 2

/datum/storyteller_roll/attack/cqc/disarm
	bumper_text = "CQC разоружение"
	difficulty = 7

/datum/storyteller_roll/damage/cqc
	bumper_text = "CQC повреждения"

/datum/storyteller_roll/damage/cqc/consecutive
	bumper_text = "последовательный CQC"
	bonus = 2
