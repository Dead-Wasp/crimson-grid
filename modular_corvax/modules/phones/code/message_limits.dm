/// How often one person may send a text
#define PHONE_SMS_COOLDOWN (1 SECONDS)
/// Messages a conversation keeps; the oldest one goes when a new one comes
#define PHONE_CONVERSATION_MAX_MESSAGES 100
/// Longest notification title shown over a phone, in characters
#define PHONE_NOTIFICATION_TITLE_MAX 32

/// Whether this phone's owner has put `number` on the block list
/obj/item/smartphone/proc/has_blocked(number)
	for(var/datum/phonecontact/blocked as anything in blocked_contacts)
		if(blocked.number == number)
			return TRUE
	return FALSE

/// Whether texts, photos and group chat invitations from `number` reach this phone
/obj/item/smartphone/proc/takes_messages_from(number)
	return !calls_only && !has_blocked(number)

/// Whether some SIM card of the round has this number
/proc/phone_number_exists(number)
	for(var/obj/item/sim_card/sim_card in SSphones.assigned_phone_numbers)
		if(sim_card.phone_number == number)
			return TRUE
	return FALSE

/// A message as typed, trimmed to the longest one a phone sends. Null when it is not text or nothing is left
/proc/phone_clean_text(text)
	if(!istext(text))
		return null
	text = trim(copytext_char(text, 1, MAX_MESSAGE_LEN + 1))
	return length(text) ? text : null

/// A phone number as typed, without spaces. Null when it is not a run of up to 15 digits
/proc/phone_clean_number(number)
	if(!istext(number))
		return null
	var/static/regex/digits = regex(@"^[0-9]{1,15}$")
	number = replacetext(number, " ", "")
	return digits.Find(number) ? number : null

/// A notification title cut to length and made safe for a balloon
/proc/phone_notification_title(title)
	return html_encode(copytext_char("[title]", 1, PHONE_NOTIFICATION_TITLE_MAX + 1))

/// Whether `user` may send a text yet; tells them when they may not
/obj/item/smartphone/proc/sms_ready(mob/user)
	if(endpost_cooldown_ready(user, "sms", PHONE_SMS_COOLDOWN))
		return TRUE
	balloon_alert(user, "слишком часто!")
	return FALSE

/// Drops the oldest messages once the conversation holds too many
/datum/phone_conversation/proc/trim_history()
	while(length(messages) > PHONE_CONVERSATION_MAX_MESSAGES)
		qdel(messages[1])
		messages.Cut(1, 2)

/// Whether an EndPost name is made only of Russian and Latin letters, digits, spaces, hyphens, underscores and dots
/proc/endpost_username_allowed(username)
	var/static/regex/allowed = regex(@"^[A-Za-zА-Яа-яЁё0-9 _.\-]+$")
	return istext(username) && allowed.Find(username)

/// An EndPost name as it is compared with others: without case or spaces, with ё as е
/proc/endpost_username_key(username)
	username = LOWER_TEXT(username)
	username = replacetext(username, " ", "")
	return replacetext(username, "ё", "е")

/// Whether another phone, or somebody who has posted, already goes by this EndPost name
/obj/item/smartphone/proc/endpost_username_taken(username)
	var/static/list/reserved_keys = list(
		"911",
		endpost_username_key(EVIL_NEWS_COMPANY),
		endpost_username_key("BianchiBank"),
		"thesupernaturalguy71",
		"mhaley71",
		"justplumbin92",
		"illuminati_truther777",
		"satanwatch_now",
	)
	var/key = endpost_username_key(username)
	if(!length(key) || (key in reserved_keys))
		return TRUE
	for(var/obj/item/smartphone/other_phone as anything in GLOB.phones_list)
		if(other_phone != src && other_phone.endpost_username && endpost_username_key(other_phone.endpost_username) == key)
			return TRUE
	for(var/list/post as anything in SSphones.endpost_posts)
		if(endpost_username_key(post["author"]) == key && !endpost_owns(post))
			return TRUE
	return FALSE

#undef PHONE_SMS_COOLDOWN
#undef PHONE_CONVERSATION_MAX_MESSAGES
#undef PHONE_NOTIFICATION_TITLE_MAX
