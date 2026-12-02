/// Image hosts players may link to. Other clients load these links, so an unlisted host would learn their addresses
GLOBAL_LIST_INIT(safe_image_hosts, list(
	"files.catbox.moe",
	"images2.imgbox.com",
	"i.gyazo.com",
	"postimages.org",
	"i.postimg.cc",
	"toyhou.se",
	"filegarden.com",
	"file.garden",
	"file.house",
))

/// TRUE if `url` is a plain https link to an image on one of GLOB.safe_image_hosts
/proc/is_safe_image_url(url)
	if(!istext(url) || length(url) > MAX_MESSAGE_LEN)
		return FALSE
	// No userinfo, query, quotes or brackets: the host part must be exactly what the browser will contact
	var/static/regex/url_format = regex(@"^https://([a-z0-9.-]+)/[a-z0-9/._~%-]+\.(jpg|jpeg|png|webp)$", "i")
	if(!url_format.Find(url))
		return FALSE
	return (LOWER_TEXT(url_format.group[1]) in GLOB.safe_image_hosts)
