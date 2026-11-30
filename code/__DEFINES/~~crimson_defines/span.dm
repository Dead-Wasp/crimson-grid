// No italics
#define span_tooltip_alt(tip, main_text) ("<span data-component=\"Tooltip\" data-content=\"" + html_encode(tip) + "\" class=\"tooltip_alt\">" + main_text + "</span>") // CORVAX EDIT CHANGE - CHAT_XSS. ORIGINAL: #define span_tooltip_alt(tip, main_text) ("<span data-component=\"Tooltip\" data-content=\"" + tip + "\" class=\"tooltip_alt\">" + main_text + "</span>")
#define span_oocplain(str) ("<span class='oocplain'>" + str + "</span>")
