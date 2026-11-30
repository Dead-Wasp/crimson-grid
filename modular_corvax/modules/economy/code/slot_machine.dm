// Upstream values from slotmachine.dm, which undefines its own copies
#define SLOT_JACKPOT_BONUS 10000
#define SLOT_FREESPIN_CREDIT 20
#define SLOT_WINNING_FREESPIN 1

/obj/machinery/computer/slot_machine/give_money(amount)
	return ..(round(amount * SLOT_PRIZE_MULT))

/obj/machinery/computer/slot_machine/give_prizes(usrname, mob/living/user)
	// The jackpot pays money + bonus straight out, so the stored money is set to give the cut prize
	if(!(trap_path && check_middle_row_all(trap_path)) && check_middle_row_all(jackpot_path))
		money = round((money + SLOT_JACKPOT_BONUS) * SLOT_PRIZE_MULT) - SLOT_JACKPOT_BONUS
	var/balance_before = balance
	. = ..()
	if(winning == SLOT_WINNING_FREESPIN && balance - balance_before == SLOT_FREESPIN_CREDIT)
		balance -= round(SLOT_FREESPIN_CREDIT * (1 - SLOT_PRIZE_MULT))

#undef SLOT_JACKPOT_BONUS
#undef SLOT_FREESPIN_CREDIT
#undef SLOT_WINNING_FREESPIN
