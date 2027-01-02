#!/usr/bin/env python3
"""Builds the charter package pages (charter-*.html) and the Google Merchant
Center product feed (google-shopping-feed.xml).

Each package gets its own page with one fixed price, because Google Shopping
needs the landing page price to match the feed. Header and footer are copied
from paynow.html so the pages stay in step with the rest of the site.

Edit PACKAGES below, then run from the repo root:
    python3 tools/make-charter-pages.py
"""
import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://wagamari.com"

INCLUDED = [
    "Captain and crew, fuel and the whole boat to yourselves",
    "Life jackets for guests of all ages and sizes",
    "Two stand-up paddleboards, one kayak and a giant floating mat",
    "Fishing rods (bait on request)",
    "10 or 18 kg of ice, bottled water, cups, glasses and plates",
    "Air-conditioned saloon and ensuite cabins",
    "Two JBL PartyBox speakers, free wifi and free corkage",
]

# seo_title / seo_desc: what Google shows in search results. Keep titles to about
# 60 characters and descriptions to about 155, or they get cut off. "name" and
# "desc" are the longer Google Shopping versions.
# card: (name, length) on the "More charters" cards. related: the four shown.
# price: the fixed price Google shows (SGD). None = no page yet.
# Full day S$1,900 and overnight S$3,600 set by Herriot 2026-12-13.
PACKAGES = [
    {
        "id": "WM-HALF-DAY",
        "slug": "charter-half-day",
        "calc": ("hours", 5, False),  # price calculator: type, guests to start with, offer the 11 pm finish
        "seo_title": "Half-day Catamaran Charter Singapore · Waga Mari",
        "seo_desc": "Private 4-hour catamaran charter in Singapore with captain and crew. Sail from Sentosa Cove to the Southern Islands, swim, paddle and BBQ. From S$1,059.",
        "card": ("Half-day escape", "4 hours"),
        "related": ["charter-sunset", "charter-full-day", "charter-overnight", "celebrations-charters"],
        "og": "assets/img/og-half-day.jpg?v=2",
        "enquiry": "Half-day (4 hours)",
        "name": "Half-day Private Catamaran Charter, Singapore",
        "h1": 'Half <span class="turq">day</span>',
        "lead": "Four hours on your own catamaran: sail out to the Southern Islands, anchor in a quiet lagoon, swim, paddle and feast before heading home.",
        "desc": "Private 4-hour charter on Waga Mari, a sailing catamaran with captain and crew, from One Degree 15 Marina, Sentosa Cove. Sail to the Southern Islands, anchor, swim, paddleboard, kayak and BBQ. Price is for Monday to Friday and includes 5 guests; extra guests S$80 each, up to 28.",
        "image": "assets/img/half-day-jump.jpg",
        "alt": "Two guests leaping off Waga Mari into the sea at anchor",
        "pos": "50% 50%",
        "price": 1059,
        "facts": [("Length", "4 hours"), ("Extra guests", "S$80 each, up to 28"), ("Extra hours", "20% of your total, from S$211.80")],
        "plan": [
            ("Boarding", "Meet us at the marina", "We meet you at Quayside Isle in Sentosa Cove and walk you down to the boat."),
            ("First hour", "Sail to the islands", "Out past Sentosa to the Southern Islands, with the sails up when the wind plays along."),
            ("At anchor", "Swim, paddle and feast", "Drop anchor in a quiet lagoon off Lazarus or St John's. Paddleboards, kayak and the floating mat go in the water, and the BBQ goes on if you've booked it."),
            ("Last hour", "Skyline from the sea", "We lift anchor and head towards Marina Bay to see the Singapore skyline from the sea. On afternoon and evening trips we'll try to catch the sunset over the water, and once it's dark you'll be right in front of the city skyline, one of the highlights of any trip."),
        ],
        "rates": [("Mon to Fri", "S$1,059", "includes 5 guests"), ("Sat, Sun &amp; public holidays", "S$1,819", "includes 10 guests")],
    },
    {
        "id": "WM-SUNSET",
        "slug": "charter-sunset",
        "calc": ("hours", 5, True),  # price calculator: type, guests to start with, offer the 11 pm finish
        "seo_title": "Sunset & Skyline Yacht Charter Singapore · Waga Mari",
        "seo_desc": "Private 4-hour sunset cruise on a sailing catamaran in Singapore. Anchor off the Southern Islands, then see the Marina Bay skyline at night. From S$1,059.",
        "card": ("Sunset & skyline", "Evening · 4 hours"),
        "related": ["romantic-charters", "charter-overnight", "charter-half-day", "celebrations-charters"],
        "og": "assets/img/og-sunset.jpg?v=2",
        "enquiry": "Sunset & skyline",
        "name": "Sunset & Skyline Private Yacht Charter, Singapore",
        "h1": 'Sunset &amp; <span class="turq">skyline</span>',
        "lead": "Cocktails as the sun drops behind the islands, then the city skyline lighting up across the water. Four hours on a boat that's all yours.",
        "desc": "Private 4-hour evening charter on Waga Mari, a sailing catamaran with captain and crew, from One Degree 15 Marina, Sentosa Cove. Sunset at anchor off the Southern Islands, then the Marina Bay skyline at night. Price is for Monday to Friday and includes 5 guests; extra guests S$80 each, up to 28.",
        "image": "assets/img/charter-sunset.jpg",
        "alt": "Waga Mari at sunset",
        "pos": "62% 50%",
        "price": 1059,
        "facts": [("Length", "4 hours, evening"), ("Extra guests", "S$80 each, up to 28"), ("Extra hours", "20% of your total, from S$211.80"), ("After 10 pm", "S$150 per hour")],
        "plan": [
            ("Late afternoon", "Board at the marina", "We meet you at Quayside Isle in Sentosa Cove and sail out to the Southern Islands."),
            ("Golden hour", "Swim and sundowners", "Anchor off the islands for a swim and drinks on deck as the sun drops."),
            ("Sunset", "Dinner with a view", "BBQ or buffet at the cockpit table if you've booked one, or bring your own, while the sky changes colour."),
            ("Last hour", "Skyline from the sea", "We lift anchor and head towards Marina Bay to see the Singapore skyline from the sea. On afternoon and evening trips we'll try to catch the sunset over the water, and once it's dark you'll be right in front of the city skyline, one of the highlights of any trip."),
        ],
        "rates": [("Mon to Fri", "S$1,059", "includes 5 guests"), ("Sat, Sun &amp; public holidays", "S$1,819", "includes 10 guests")],
    },
    {
        "id": "WM-FULL-DAY",
        "slug": "charter-full-day",
        "calc": ("full", 5, False),  # price calculator: type, guests to start with, offer the 11 pm finish
        "seo_title": "Full-day Island Hopping Yacht Charter Singapore · Waga Mari",
        "seo_desc": "Private 8-hour catamaran charter around Lazarus, St John's and Kusu islands, with captain, crew, water toys and lunch at anchor. From S$1,900.",
        "card": ("Full-day island hopping", "8 hours"),
        "related": ["charter-half-day", "charter-overnight", "charter-sunset", "larger-groups-charters"],
        "og": "assets/img/og-full-day.jpg?v=2",
        "enquiry": "Full day",
        "name": "Full-day Island Hopping Private Catamaran Charter, Singapore",
        "h1": 'Full <span class="turq">day</span>',
        "lead": "Island hopping between Lazarus, St John's and Kusu, with a long lunch at anchor and the water toys out all afternoon.",
        "desc": "Private 8-hour charter on Waga Mari, a sailing catamaran with captain and crew, from One Degree 15 Marina, Sentosa Cove. Island hopping around Lazarus, St John's and Kusu with swimming, paddleboards, kayak and lunch at anchor. Price is for Monday to Friday and includes 5 guests; extra guests S$144 each, up to 28.",
        "image": "assets/img/charter-full-day-photo.jpg",
        "alt": "Drone view of Waga Mari at anchor, guests relaxing on deck",
        "pos": "50% 50%",
        "price": 1900,
        "facts": [("Length", "8 hours"), ("Extra guests", "S$144 each, up to 28")],
        "plan": [
            ("Morning", "Board and sail out", "We meet you at Quayside Isle in Sentosa Cove and sail out to the Southern Islands."),
            ("Island hopping", "Lazarus, St John's and Kusu", "Hop between the islands and pick the quietest anchorage of the day."),
            ("Lunch", "Long lunch at anchor", "BBQ or buffet at the shaded cockpit table, or bring your own."),
            ("Afternoon", "Water toys out", "Paddleboards, kayak, the floating mat and fishing rods, all afternoon."),
            ("Last hour", "Skyline from the sea", "We lift anchor and head towards Marina Bay to see the Singapore skyline from the sea. On afternoon and evening trips we'll try to catch the sunset over the water, and once it's dark you'll be right in front of the city skyline, one of the highlights of any trip."),
        ],
        "rates": [("Mon to Fri", "S$1,900", "includes 5 guests"), ("Sat, Sun &amp; public holidays", "S$3,274", "includes 10 guests")],
    },
    {
        "id": "WM-OVERNIGHT",
        "slug": "charter-overnight",
        "calc": ("overnight", 4, False),  # price calculator: type, guests to start with, offer the 11 pm finish
        "seo_title": "Overnight Yacht Charter Singapore · Waga Mari",
        "seo_desc": "Sleep on board a private catamaran in Singapore: 4 pm to 10 am, three ensuite cabins, BBQ dinner and breakfast included. S$3,600 for up to 6 guests.",
        "card": ("Overnight at anchor", "4 pm – 10 am"),
        "related": ["romantic-charters", "charter-sunset", "charter-full-day", "charter-half-day"],
        "og": "assets/img/og-overnight.jpg?v=3",
        "enquiry": "Overnight",
        "name": "Overnight Private Catamaran Charter, Singapore",
        "h1": 'Overnight <span class="turq">at anchor</span>',
        "long_title": True,
        "lead": "Sail the islands, BBQ at sunset with the city skyline, then sleep at anchor in St John's Bay. Three ensuite cabins and a big breakfast.",
        "desc": "Private overnight charter on Waga Mari, a sailing catamaran with two crew, 4 pm to 10 am from One Degree 15 Marina, Sentosa Cove. Southern Islands sail, BBQ at sunset, a night at anchor in St John's Bay and a big breakfast. Three ensuite double cabins with bed linen and towels, up to 6 guests. BBQ dinner, breakfast and free-flow soft drinks, coffee and tea included.",
        "image": "assets/img/charter-overnight.jpg",
        "alt": "A double cabin with a made-up bed, hull windows and an opening hatch overhead",
        "pos": "50% 62%",
        "price": 3600,
        "facts": [("Times", "4 pm – 10 am"), ("Guests", "Up to 6"), ("Cabins", "3 ensuite doubles"), ("Crew", "Two on board overnight"), ("BBQ dinner", "Included"), ("Grill service", "Included, no extra cost"), ("Breakfast", "Included"), ("Soft drinks, coffee, tea", "Free flow, included"), ("Bed linen and towels", "Provided")],
        "bbq_included": True,
        "plan": [
            ("4 pm", "Board at the marina", "We meet you at Quayside Isle in Sentosa Cove, show you to your cabins and cast off."),
            ("Afternoon", "Sail the Southern Islands", "A sail round the islands, then a stop at Lazarus Island to swim, paddleboard, kayak and lounge on the floating mat."),
            ("Sunset", "BBQ dinner, included", "Our crew fires up the BBQ while you watch the sun sink into the water or behind the city skyline."),
            ("Evening", "City skyline", "Watch the Singapore skyline light up across the water."),
            ("Night", "Anchor in St John's Bay", "We anchor for the night in the calm of St John's Bay. Two Waga Mari crew stay on board all night."),
            ("Morning", "Big breakfast", "Wake up on the water to a big breakfast, included, then sail back."),
            ("10 am", "Back at the marina", ""),
        ],
        "cabins": True,
        "rates": [("Every day", "S$3,600", "up to 6 guests")],
    },
    {
        "id": "WM-ROMANTIC",
        "slug": "romantic-charters",
        "calc": ("hours", 2, True),  # price calculator: type, guests to start with, offer the 11 pm finish
        "seo_title": "Yacht Proposal, Wedding & ROM Singapore · Waga Mari",
        "seo_desc": "Yacht proposals, weddings, ROM ceremonies and anniversaries on a private catamaran in Singapore. Just the two of you or up to 28 guests, from S$1,059.",
        "card": ("Romantic voyages", "Tailored"),
        "related": ["charter-sunset", "charter-overnight", "celebrations-charters", "charter-half-day"],
        "og": "assets/img/og-romantic.jpg?v=3",
        "enquiry": "Romantic voyages",
        "feed_image": "assets/img/romantic-proposal-product.jpg?v=2",  # crop without the sail lettering
        "arch_image": "assets/img/romantic-sunset-proposal.jpg",  # "Just ask." band photo (Herriot)
        "name": "Romantic Voyages: Private Yacht for Proposals, Weddings and Anniversaries, Singapore",
        "h1": 'Yacht proposals &amp; <span class="turq">weddings</span>',
        "long_title": "two",  # half-size, so two lines match the other banners,
        "lead": "A sunset proposal, a yacht wedding in Singapore or simply a day that belongs to the two of you. Tell us your plan and we'll make it happen.",
        "desc": "Private catamaran charter on Waga Mari for proposals, weddings on board, anniversaries and romantic days out, from One Degree 15 Marina, Sentosa Cove. Tailored to you, from S$1,059 for four hours on weekdays.",
        "image": "assets/img/romantic-proposal.jpg?v=4",
        "alt": "A marriage proposal on deck under a Will You Marry Me sail",
        "pos": "40% 50%",
        "price": 1059,
        "facts": [("Length", "4 hours or longer"), ("Guests", "Just the two of you, or up to 28"), ("Extras", "Just ask")],
        "plan_title": "How we can help",
        "plan": [
            ("Your idea", "Tell us what you have in mind", "A proposal, a wedding on board, an anniversary or a surprise for someone special. Share the plan and we'll work out the details with you."),
            ("The details", "We can do just about anything", "No idea is too crazy. Just ask, and we'll help you make it happen on board."),
            ("On the water", "Find your spot", "Sail out to the Southern Islands and drop anchor somewhere quiet, just the two of you or with your family and friends."),
            ("The moment", "Sunset and skyline", "Time it for the sun sinking over the water, or for the city skyline lighting up behind you."),
        ],
        "rates": [("Mon to Fri", "S$1,059", "4 hours, includes 5 guests"), ("Sat, Sun &amp; public holidays", "S$1,819", "4 hours, includes 10 guests")],
        "occasions_title": "Proposals, weddings &amp; anniversaries",
        "occasions": [
            ("Yacht proposals", ["We've hosted multiple proposals on board. Ask the question at anchor off the Southern Islands, on the bow nets at sunset, or with the Singapore skyline lighting up behind you.",
                                 "A yacht proposal starts from S$1,059 for four hours on a weekday, with the whole boat to yourselves. Let us know if it's a surprise, and tell us if you'd like flowers, a photographer or music."]),
            ("Yacht weddings &amp; ROM", ["Yacht weddings for up to 28 guests. We've hosted wedding ceremonies on Waga Mari. Say your vows on deck with your closest people around you, then stay on for the BBQ, a toast and the sunset.",
                                          "Planning your ROM solemnisation on a yacht? A ceremony away from the Registry of Marriages needs a licensed solemniser, whom you invite yourselves. Please check the requirements for a ceremony on board with the Registry before you book. Wedding and ROM photo shoots are welcome too."]),
            ("Anniversaries for two", ["A yacht for just the two of you: swim in a quiet lagoon, have dinner at the cockpit table and sail home past the city lights.",
                                       'The weekday price is the same for two guests as for five. To make a night of it, <a href="charter-overnight.html">sleep on board</a> at anchor in St John\'s Bay.']),
        ],
        "just_ask": {
            "text": ["We don't organise your event, but we will help you make it happen. Over the years we've built up a list of people we trust: florists, photographers, event organisers, even a magician. We'll put you in touch wherever necessary and make sure it all works on board.",
                     "And we love a challenge. Bring us your craziest ideas."],
        },
    },
    {
        "id": "WM-CORPORATE",
        "slug": "corporate-charters",  # own page since 2026-12-31 (Herriot), was a band on the celebrations page
        "calc": ("hours", 5, True),
        "seo_title": "Corporate Yacht Charter Singapore · Waga Mari",
        "seo_desc": "Corporate yacht charter in Singapore for team building, client entertainment and company parties. Up to 28 guests on a private catamaran, from S$1,059.",
        "card": ("Corporate charters", "Up to 28 guests"),
        "related": ["larger-groups-charters", "charter-full-day", "charter-sunset", "celebrations-charters"],
        "og": "assets/img/og-corporate.jpg?v=1",
        "enquiry": "Corporate charter",
        "name": "Corporate Private Yacht Charters, Singapore",
        "h1": 'Corporate yacht <span class="turq">charters</span>',
        "long_title": "two",
        "lead": "Take the team out for the day or host your clients at sunset. A private catamaran in Singapore for up to 28 guests, with catering sized to your group.",
        "desc": "Private catamaran charter on Waga Mari for team building days, client entertainment and company celebrations, for up to 28 guests, from One Degree 15 Marina, Sentosa Cove. Any length, from S$1,059 for four hours on weekdays.",
        "image": "assets/img/bd-team-sundowners.jpg",
        "alt": "A group of colleagues with drinks on the foredeck at golden hour",
        "pos": "50% 55%",
        "price": 1059,
        "facts": [("Length", "Any length, from 4 hours"), ("Guests", "Up to 28"), ("Extra guests", "S$80 each (4 hours)"), ("Extra hours", "20% of your total, from S$211.80")],
        # The 11 Herriot agreed from the full customer list. Herriot has permission to use the logos (2026-12-31).
        # A None file shows as a dashed blank (logo still missing). Hollandse School is now called Holland International School.
        "corporate": {
            "title": 'A day out of <span class="turq">the office</span>',
            "text": "The whole catamaran is yours, with captain, crew and catering taken care of. Tell us how many are coming and what you have in mind and we'll take it from there.",
            "uses": [("Your group", 'Up to 28 guests on board, or <a href="larger-groups-charters.html">join two or more yachts</a>'),
                     ("Your schedule", "Any length from four hours, any day of the week, from 7 am to 11 pm"),
                     ("Your catering", '<a href="menu.html#bbq">BBQ</a> grilled on board or a <a href="menu.html#buffet">halal-certified buffet</a>, with free-flow drinks if you like')],
            "clients_title": 'In good <span class="turq">company</span>',
            # Herriot's order (2026-12-31)
            "clients": [("Google", "google"), ("Microsoft", "microsoft"), ("Dell", "dell"), ("Deloitte", "deloitte"), ("Caterpillar", "caterpillar"), ("HP", "hp"),
                        ("Lufthansa", "lufthansa"), ("DBS", "dbs"), ("KLM", "klm"), ("Burger King", "burger-king"), ("InterContinental Hotels Group", "intercontinental")],
            "schools_title": 'Schools <span class="turq">aboard</span>',
            "schools": [("Holland International School", "holland-international-school.webp"), ("Dover Court International School", "dover-court.webp"),
                        ("UWCSEA", "uwcsea"), ("Canadian International School", "canadian-international-school"), ("St.Gallen Institute of Management in Asia", "st-gallen-singapore")],
        },
        "plan_title": "What companies book",
        "plan": [
            ("Team days", "Get everyone on board", "Sail out to the Southern Islands for swimming, paddleboarding and a long lunch at anchor. No meeting rooms, no agenda unless you bring one."),
            ("Client hosting", "Impress your guests", "Sundowners at anchor, then the Singapore skyline lighting up across the water on the way home."),
            ("Company parties", "Something to toast", "A good year, a big win or a farewell. Bring your own music and drinks, with no corkage fee, or let us stock the bar."),
            ("The details", "We'll help you make it happen", "We don't organise your event, but we know people we trust: florists, photographers, event organisers, even a magician. We'll put you in touch and make sure it all works on board."),
        ],
        "plan_photos": [
            ("bd-team-boarding.jpg", "A big group in white cheering on the marina pontoon before boarding", "50% 50%", "tour-swim-platforms.jpg", "Guests on paddleboards and a floating mat behind the boat"),
            ("bd-client-skyline.jpg", "Guests on the foredeck at dusk with the Marina Bay skyline lighting up", "50% 62%", "bd-client-table.jpg", "The saloon table set for lunch with flowers, plates and a menu card"),
            ("celebrations-night.jpg", "A big group raising drinks on deck at night under string lights, with the city skyline behind", "60% 60%", "larger-groups-photo.jpg", "Two catamarans tied together at anchor with guests swimming between them"),
        ],
        "occasions_title": "Planning your day",
        "occasions": [
            ("Team building on the water", ["Two stand-up paddleboards, a kayak and a giant floating mat are included in every charter, so there's plenty to do together once we drop anchor.",
                                            'Prefer to stay dry? There\'s a shaded cockpit, bow nets to lie on and an air-conditioned saloon. See <a href="charter-full-day.html">full-day island hopping</a>.']),
            ("Client entertainment", ["A private boat gives you hours of uninterrupted time with your guests. Our crew looks after the sailing while you look after the conversation.",
                                      'For the skyline at its best, choose a late afternoon start. See <a href="charter-sunset.html">Sunset &amp; skyline</a>.']),
            ("What a corporate charter costs", ["Four hours for 20 guests on a weekday is S$2,259. A full day for the same group is S$4,060. Both include captain, crew, fuel, paddleboards, kayak and floating mat.",
                                                'Food and drinks are extra. Bringing more than 28? A trading firm recently hosted 85 guests on <a href="larger-groups-charters.html">three yachts joined together</a>.']),
        ],
        "rates": [("Mon to Fri", "S$1,059", "4 hours, includes 5 guests"), ("Sat, Sun &amp; public holidays", "S$1,819", "4 hours, includes 10 guests"), ("Full day, Mon to Fri", "S$1,900", "8 hours, includes 5 guests"), ("Full day, Sat, Sun &amp; public holidays", "S$3,274", "8 hours, includes 10 guests")],
    },
    {
        "id": "WM-CELEBRATIONS",
        "slug": "celebrations-charters",
        "calc": ("hours", 5, True),  # price calculator: type, guests to start with, offer the 11 pm finish
        "seo_title": "Birthday & Yacht Party Charter Singapore · Waga Mari",
        "seo_desc": "Plan a yacht party in Singapore on a private catamaran: birthdays, family reunions and themed parties. Up to 28 guests, from S$1,059, with BBQ or buffet.",
        "card": ("Celebrations", "Up to 28 guests"),
        "related": ["corporate-charters", "larger-groups-charters", "charter-sunset", "charter-full-day"],
        "og": "assets/img/og-celebrations.jpg?v=2",
        "enquiry": "Celebration",
        "name": "Celebrations: Private Yacht Party Charters, Singapore",
        "h1": 'Yacht parties &amp; <span class="turq">celebrations</span>',
        "long_title": "two",  # half-size, so two lines match the other banners,
        "lead": "Host your yacht party in Singapore: birthdays, family reunions, themed parties or simply a good excuse. Room for 28 on deck and catering sized to your crowd.",
        "desc": "Private catamaran charter on Waga Mari for birthdays, family reunions and themed parties, for up to 28 guests, from One Degree 15 Marina, Sentosa Cove. Any length, from S$1,059 for four hours on weekdays.",
        "image": "assets/img/celebrations-hawaiian.jpg",  # page only (Herriot 2026-12-15, was bow-party); homepage card keeps celebrations-night.jpg
        "feed_image": "assets/img/celebrations-night.jpg",
        "alt": "A Hawaiian-themed party on the bow with leis, bunting and a pink flamingo float",
        "pos": "46% 50%",
        "price": 1059,
        "facts": [("Length", "Any length, from 4 hours"), ("Guests", "Up to 28"), ("Extra guests", "S$80 each (4 hours)"), ("Extra hours", "20% of your total, from S$211.80")],
        "plan_title": "Made for the big days",
        "plan": [
            ("Birthdays", "A party on the water", "Sail out to the Southern Islands, swim and paddle at anchor, then cake and drinks on deck as the sun goes down."),
            ("Family reunions", "Everyone together", "Room for 28 on deck, from grandparents to kids, with life jackets in every size."),
            ("Themed parties", "Dress the part", "Hawaiian shirts, matching outfits, a pink flamingo or two. Bring the theme and the deck makes the backdrop."),
            ("The details", "We'll help you make it happen", "We don't organise your event, but we know people we trust: florists, photographers, event organisers, even a magician. We'll put you in touch and make sure it all works on board."),
        ],
        "occasions_title": "Birthday &amp; yacht parties",
        "occasions": [
            ("Yacht birthday parties", ["Planning a yacht birthday party in Singapore? From a first birthday to a sixtieth, you get the whole catamaran: bow nets, a shaded cockpit, an air-conditioned saloon and the sea to jump into.",
                                       'Bring the cake and we\'ll look after the rest of the table with our <a href="menu.html#bbq">BBQ</a> or a <a href="menu.html#buffet">halal-certified buffet</a>.']),
            ("Private boat parties", ["Hen and stag parties, farewells, reunions or simply a good excuse. Play your own music on two JBL PartyBox speakers and bring your own drinks with no corkage fee.",
                                      'Or let us stock the bar with <a href="menu.html#drinks">free-flow drinks</a> and <a href="menu.html#slushies">slushy frozen cocktails</a>.']),
            ("What a yacht party costs", ["Four hours for 15 guests on a weekday is S$1,859. For 20 guests on a weekend it's S$2,619. Both include captain, crew, fuel, paddleboards, kayak and floating mat.",
                                         "Food and drinks are extra. For more than 28 guests, we can <a href=\"larger-groups-charters.html\">join two or more yachts together</a>."]),
        ],
        # "Made for the big days" rows: (main photo, alt, object-position, second photo, alt) per plan item (Herriot's picks, 2026-12-15)
        "plan_photos": [
            ("bd-birthday-lights.jpg", "HAPPY BDAY marquee lights and a birthday cake under a ceiling of balloons in the saloon", "50% 60%", "bd-birthday-lunch.jpg", "Friends cheering around a birthday lunch at the table"),
            ("bd-family-cakes.jpg", "Three generations around the cockpit table with three birthday cakes", "50% 50%", "bd-family-platters.jpg", "Guests holding up platters of food in the galley"),
            ("bd-theme-lavender.jpg", "A group in matching lavender outfits posing by the mast", "50% 45%", "celebrations-bow-party.jpg", "A group of friends posing on the bow nets at sunset, giving thumbs up"),
        ],
        "rates": [("Mon to Fri", "S$1,059", "4 hours, includes 5 guests"), ("Sat, Sun &amp; public holidays", "S$1,819", "4 hours, includes 10 guests"), ("Full day, Mon to Fri", "S$1,900", "8 hours, includes 5 guests"), ("Full day, Sat, Sun &amp; public holidays", "S$3,274", "8 hours, includes 10 guests")],
    },
    {
        "id": "WM-LARGER-GROUPS",
        "slug": "larger-groups-charters",
        "seo_title": "Large Group Yacht Charter Singapore · Waga Mari",
        "seo_desc": "Too many guests for one boat? Charter two or more yachts in Singapore, joined at anchor and catered throughout. For corporate events, teams and schools.",
        "card": ("Larger groups", "Two or more yachts"),
        "related": ["corporate-charters", "celebrations-charters", "charter-full-day", "teens-camps"],
        "og": "assets/img/og-larger-groups.jpg?v=3",
        "enquiry": "Larger groups (two or more yachts)",
        "price": 3958,  # feed/JSON-LD from price: weekday 4h, 28 guests on Waga Mari + 5 on a second yacht (Herriot 2026-12-15)
        "price_text": "Tailored",  # Herriot 2026-12-15: tailored, subject to availability
        "label": "Two or more yachts · priced for your group",  # big price shows "Tailored"
        "cta": "Tell us about your group",
        "small": 'Every multi-yacht charter is quoted for your group and subject to availability. Pay by <a href="paynow.html">PayNow</a> or bank transfer, or by card for an additional 3% fee. Any questions? See our <a href="faq.html">FAQs</a> or message us.',
        "name": "Larger Groups: Two or More Private Yachts Rafted Together, Singapore",
        "h1": 'Larger <span class="turq">groups</span>',
        "lead": "Corporate gatherings, team building and school parties that need more than one boat. We charter two or more yachts, join them side by side at anchor and cater for everyone across every boat.",
        "desc": "Private multi-yacht charters from One Degree 15 Marina, Sentosa Cove, for corporate gatherings, team building events, school parties and other groups too big for one boat. Waga Mari and partner yachts sail out together to the Southern Islands and raft up side by side at anchor, with captain and crew on every yacht and catering for everyone across all vessels. Tailored to your group and subject to availability, from S$3,958 for two yachts and 33 guests for four hours on weekdays.",
        "image": "assets/img/larger-groups-aerial.jpg",  # Herriot's aerial photo (2026-12-15), replaced the line drawing
        "alt": "Aerial view of two catamarans tied together at anchor, with guests on deck, paddleboarders and a swimmer in the turquoise sea",
        "pos": "50% 50%",
        "facts": [("Yachts", "Two or more, joined at anchor"), ("Guests", "Up to 28 on Waga Mari, more on every extra yacht"), ("Crew", "Captain and crew on every yacht"), ("Catering", "For everyone, across every boat"), ("Length", "Any length, from 4 hours"), ("Availability", "Subject to availability")],
        "splits": [
            ("assets/img/larger-groups-raft.mp4", "Guests swimming and relaxing between boats and inflatable floating platforms tied together at anchor", "Made for big groups",
             ["Corporate gatherings, team building events, school parties, company celebrations: whenever your group is too big for one boat, we bring more boats.",
              "Recently we hosted a trading firm's party on three yachts for 85 guests, tied together at anchor with food and drinks flowing across all three.",
              "Tell us how many are coming and what you have in mind, and we'll put the fleet together."]),
        ],
        "plan_title": "How it works",
        "plan": [
            ("Boarding", "One meeting point", "Everyone meets at Quayside Isle in Sentosa Cove and boards their yacht together."),
            ("Sailing out", "A small fleet", "The yachts sail out to the Southern Islands side by side, so the party starts before you anchor."),
            ("At anchor", "Joined together", "We drop anchor and tie the boats together, so everyone can move between decks, swim, paddle and hang out as one group."),
            ("Food and drinks", "Catering for everyone", "BBQ, buffets and free-flow drinks served across every yacht, sized to your whole crowd."),
            ("Last hour", "Skyline from the sea", "The fleet heads back past Marina Bay for the city skyline from the water."),
        ],
        "included": [
            "Captain and crew on every yacht",
            "The yachts joined together at anchor, so your group stays together",
            "One point of contact for the whole charter, from planning to the day",
            "Catering planned for everyone, across every boat",
            "Waga Mari's paddleboards, kayak and giant floating mat for everyone to share",
        ],
        "rates": [("Two yachts, Mon to Fri", "From S$3,958", "4 hours, 33 guests (28 + 5)"), ("More yachts, weekends or longer", "Tailored", "quoted for your group")],
    },
    {
        "id": "WM-TEENS-CAMPS",
        "slug": "teens-camps",
        "seo_title": "Teen Sailing Holiday Camps Singapore · Waga Mari",
        "seo_desc": "5-day school holiday camps on a sailing catamaran in Singapore for ages 9 to 15. Swimming, paddleboarding and raft building. S$875 with lunch included.",
        "card": ("Charters 4 Teens camps", "Ages 9 to 15 · 5 days"),
        "related": ["charter-full-day", "charter-half-day", "celebrations-charters", "larger-groups-charters"],
        "og": "assets/img/og-teens-camps.jpg?v=1",
        "enquiry": "Charters 4 Teens camp",
        "product_type": "Experiences &gt; Holiday camps &gt; Singapore",
        "price": 875,  # per child, 5-day camp, food and drinks included (Herriot 2026-12-14)
        "label": "Per child · five-day camp",
        "cta": "Ask about upcoming camp dates",
        "small": 'Lunch, morning and afternoon snacks, and drinks are included. Pay by <a href="paynow.html">PayNow</a> or bank transfer, or by card for an additional 3% fee. Any questions? See our <a href="faq.html">FAQs</a> or message us.',
        "name": "Charters 4 Teens: 5-day Holiday Camps on a Sailing Catamaran, Singapore",
        "h1": 'Charters 4 Teens <span class="turq">camps</span>',
        "long_title": True,
        "lead": "Five days of jumping in, swimming, sailing and screaming with excitement on Captain Martijn's catamaran. School holiday camps in April, June, July and August for kids aged 9 to 15 who can swim.",
        "desc": "Charters 4 Teens: 5-day school holiday camps in April, June, July and August on Waga Mari, a sailing catamaran from One Degree 15 Marina, Sentosa Cove, Monday to Friday, 9 am to 2:45 pm. Swimming, paddleboarding, the floating mat, knots and raft building for kids aged 9 to 15 who can swim. S$875 per child, with lunch, snacks and drinks included.",
        "image": "assets/img/camps-helm.jpg",
        "alt": "A smiling girl at the wheel of the catamaran, with the sea behind her",
        "pos": "50% 40%",
        "facts": [("Works out at", "S$175 per day"), ("When", "April, June, July and August"),
                  ("Days", "Monday to Friday"), ("Times", "9 am – 2:45 pm"), ("Ages", "9 to 15"), ("Requirements", "Able to swim"), ("Food and drinks", "Lunch, snacks and drinks"), ("Departs", "One Degree 15 Marina")],
        "papers": [
            ("boat", "Licensed in Singapore", "Commercial Pleasure Craft Licence SZH&nbsp;1688&nbsp;E<br>Maritime and Port Authority of Singapore"),
            ("shield", "Insured up to US$500m", "Liability (P&amp;I) cover. It includes swimming, paddleboarding and other activities in the water, as well as activities on land."),
            ("heart", "CPR/AED-trained camp leader", "On every camp"),
        ],
        "trust": [("cpr", "CPR/AED-trained camp leader"), ("jacket", "Life jackets for everyone")],
        "plan_title": "What they get up to",
        "plan": [
            ("In the water", "Jump, swim and play", "Jumping off the boat, swimming and playing on the giant floating mat, plus kayaking and paddleboarding with life jackets on. The tender is in the water whenever we're at anchor."),
            ("On deck", "Sailing and knots", "Taking the helm, and learning knots like the fisherman's knot, the bowline and the clove hitch, which come in handy for pitching a tent too."),
            ("Ashore", "Island adventures", "Exploring the Southern Islands, with a BBQ and beach games."),
            ("Raft building", "Design, build and race", "Everyone sketches a raft and works out how to make it float with car tubes, wooden sticks, ropes and a variety of knots, learning the basics of materials, buoyancy and strength. Then they split into teams, build their rafts and race them."),
            ("Off grid", "New friends, no screens", "So busy having fun that they make new friends and forget all about their phones and tablets."),
        ],
        "safety": {
            "title": "Safety first,<br><span class=\"turq\">always</span>",
            "intro": "Jumping off the boat is the best part of camp and the part parents ask us about most. This is how we look after your child in the water.",
            "map_alt": "Animated drawing seen from above: the catamaran is at anchor with a team member on lookout at the back. Four children and a team member swim behind the boat, then swim to the beach and back together while the tender goes with them. Two children stay on the floating mat with a team member beside them, two more stay on the front deck with a team member and a paddleboarder in a life jacket paddles around near the boat.",
            "points": [
                ("All engines off", "The main boat's engines are never on while we swim or do watersports. Our tender turns its engine off completely before it gets close to swimmers."),
                ("All eyes on the water", "Campers are under constant supervision in the water. At least one team member watches from the boat and another from the tender at all times."),
                ("Confident swimmers only", "Every camper is at least 9 years old. Parents sign a form to confirm that their child can swim 100 metres on their own without getting into trouble."),
                ("Clear life jacket rules", "<strong>Life jackets must be worn whenever the boat is moving, in the tender and for all paddleboarding and kayaking.</strong> Boards and kayaks also need our OK first. Campers may swim behind the boat and play on the mat without one, under our supervision."),
                ("We stay together", "Nobody swims away from the boat on their own. When we swim to the beach, we all go together and the tender comes with us."),
                ("Everyone counted", "We take no more than 16 kids and we know them all by name. We count them many times a day. A full camp has five team members: three crew and two camp leaders on board. That's about one adult for every three kids."),
            ],
        },
        "splits": [
            ("assets/img/camps-captain-helm.jpg", "Captain Martijn at the helm with a laughing camper beside him", "How it started",
             ["Captain Martijn Piket came up with Charters 4 Teens in early 2021, after seeing how much children loved the water on charters during the Covid-19 pandemic.",
              "“On several chartered trips for adults, I saw how their children became uninhibited when they jumped off the boat and played in the water, without having to worry about wearing masks or observe social distancing,” he says.",
              "Being close to nature in a group, on land and at sea, builds confidence, teamwork and stamina. “Most important is that the children make new friends and are fully immersed in the off-grid programmes,” says Martijn. “It is one of those rare moments when they are so busy having fun, they totally forget about their mobile phones or tablets.”",
              '<a href="https://www.straitstimes.com/life/design-camps-for-kids-make-learning-fun#:~:text=Aye%2C%20aye%20Captain%2C%20and%20away%20we%20go" target="_blank" rel="noopener noreferrer">As featured in The Straits Times, May 2025 ↗</a>']),
        ],
        "gallery_title": "Camp life",
        "gallery": [
            ("assets/img/camps-floating-mat.jpg", "Campers playing on the yellow floating mat in the sea"),
            ("assets/img/camps-raft-tubes.jpg", "Campers with the raft they built from tyre tubes, sticks and rope"),
            ("assets/img/camps-lifejacket.jpg", "A camper in a life jacket climbing along the deck"),
            ("assets/img/camps-raft-design.jpg", "Campers sketching raft designs at the saloon table"),
            ("assets/img/camps-bow-nets.jpg", "Campers relaxing on beanbags on the bow nets"),
        ],
        "included": [
            "Captain, crew and a CPR/AED-trained camp leader",
            "Lunch, morning and afternoon snacks, and drinks every day",
            "Life jackets for everyone, and the tender in the water at anchor",
            "Paddleboards, kayak and a giant floating mat",
        ],
        "food": False,
        "know": [
            ("Drop-off", 'We sail from One Degree 15 Marina, Sentosa Cove, at 9 am and are back at 2:45 pm, Monday to Friday. Meet us at Quayside Isle, dock entrance Door 4. <a href="getting-here.html">Directions and map</a>.'),
            ("Swimming", "Campers need to be able to swim 100 metres on their own and parents sign a form to confirm it. Life jackets must be worn whenever the boat is moving, in the tender and for kayaking and paddleboarding."),
            ("Food and drinks", "Lunch, morning and afternoon snacks, and drinks are included every day."),
            ("Dates", "Camps run in the school holidays in April, June, July and August. Each camp is five days, Monday to Friday. Ask us which weeks are still open."),
        ],
        "rates": [("Five-day camp", "S$875", "per child, lunch, snacks and drinks included")],
    },
]


FOOD = [
    ("Signature BBQ", "S$50 per guest", "Prime cuts from Huber's Butchery, grilled on board by our crew."),
    ("Buffets", "From S$469 for 10 guests", "Five halal-certified menus, served hot in self-heating boxes."),
    ("Grill service", "S$150", "Bring whatever you'd like to grill and our crew does the cooking."),
    ("Drinks", "Free flow from S$15 per guest", "Prosecco, wine, beer and soft drinks, or frozen cocktails at S$350 per 5 litres."),
]

# menu.html section each food tile opens
FOOD_LINKS = {"Signature BBQ": "bbq", "Buffets": "buffet", "Grill service": "grill", "Drinks": "drinks"}

GOOD_TO_KNOW = [
    ("Boarding", 'Meet us at Quayside Isle, dock entrance Door 4, about 15 minutes before your charter. <a href="getting-here.html">Directions and map</a>.'),
    ("Weather", "It's almost always better at sea than on the mainland. If it's ever unsafe, we reschedule at no charge."),
    ("Bring your own", "Food and drinks are welcome, with no corkage fee. Please keep red wine to the saloon and cockpit table."),
    ("Payment", 'PayNow or bank transfer, or card for an additional 3% fee. See our <a href="faq.html">FAQs</a> and <a href="terms.html">terms</a> for cancellations.'),
]


# Lifebuoy with the Waga Mari logo inside, beside the "Safety first" heading
LIFEBUOY = '<svg class="safe__buoy" viewBox="-90 -90 180 180" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="8"><circle cx="-62" cy="-62" r="12"/><circle cx="-62" cy="62" r="12"/><circle cx="62" cy="-62" r="12"/><circle cx="62" cy="62" r="12"/></g><circle r="86" fill="var(--navy)"/><path fill="currentColor" fill-rule="evenodd" d="M89 0A89 89 0 1 1 -89 0A89 89 0 1 1 89 0ZM54 0A54 54 0 1 0 -54 0A54 54 0 1 0 54 0ZM77.0 25.0A81 81 0 0 1 25.0 77.0L19.5 56.7A60 60 0 0 0 56.7 19.5ZM-25.0 77.0A81 81 0 0 1 -77.0 25.0L-56.7 19.5A60 60 0 0 0 -19.5 56.7ZM-77.0 -25.0A81 81 0 0 1 -25.0 -77.0L-19.5 -56.7A60 60 0 0 0 -56.7 -19.5ZM25.0 -77.0A81 81 0 0 1 77.0 -25.0L56.7 -19.5A60 60 0 0 0 19.5 -56.7Z"/><g transform="scale(.42) translate(-100 -70)" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="14" d="M14 12C29.66 12 41.34 52 57 52C72.66 52 84.34 12 100 12C115.66 12 127.34 52 143 52C158.66 52 170.34 12 186 12"/><path stroke-width="9" d="M6 70H194"/><path stroke-width="14" d="M14 128C29.66 128 41.34 88 57 88C72.66 88 84.34 128 100 128C115.66 128 127.34 88 143 88C158.66 88 170.34 128 186 128"/></g></svg>'
def mark(x, y, scale, colour):  # Waga Mari logo, middle at x, y (188 wide before scaling)
    return (f'<g transform="translate({x} {y}) scale({scale}) translate(-100 -70)" fill="none" stroke="{colour}" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="17" d="M14 12C29.66 12 41.34 52 57 52C72.66 52 84.34 12 100 12C115.66 12 127.34 52 143 52C158.66 52 170.34 12 186 12"/>'
            '<path stroke-width="12" d="M6 70H194"/><path stroke-width="17" d="M14 128C29.66 128 41.34 88 57 88C72.66 88 84.34 128 100 128C115.66 128 127.34 88 143 88C158.66 88 170.34 128 186 128"/></g>')


def teammate(skin, hair, long=False, leader=False):  # front view, same white cap and light blue top as the team in the safety map
    back = f'<path d="M15 24C13 44 14 50 17 54H47C50 50 51 44 49 24Z" fill="{hair}"/>' if long else f'<path d="M18 20V32H46V20Z" fill="{hair}"/>'
    locks = (f'<path d="M19 26C15 36 14 50 17 62Q22 63 24 58C21 48 20 38 21 27ZM45 26C49 36 50 50 47 62Q42 63 40 58C43 48 44 38 43 27Z" fill="{hair}"/>'
             '<path d="M24.500 31.500L22.800 30M39.500 31.500L41.200 30" stroke="#14233a" stroke-width="1.200" stroke-linecap="round"/>' if long else "")
    whistle = ('<path d="M24 52L32 66L40 52" fill="none" stroke="#f3c34a" stroke-width="2.5" stroke-linejoin="round"/><rect x="27.500" y="65" width="9" height="7" rx="3" fill="#f3c34a"/>' if leader else "")
    return (f'<svg viewBox="2 -1 60 81" aria-hidden="true" focusable="false">{back}<path d="M4 80V68C4 57 12 52 22 51H42C52 52 60 57 60 68V80Z" fill="#84acd9"/>'
            f'<path d="M26 42H38V51C38 57 26 57 26 51Z" fill="{skin}"/><path d="M19 24H45V32C45 41 39 47 32 47C25 47 19 41 19 32Z" fill="{skin}"/>'
            '<circle cx="27" cy="33" r="1.700" fill="#14233a"/><circle cx="37" cy="33" r="1.700" fill="#14233a"/><path d="M27.500 39Q32 43 36.500 39" fill="none" stroke="#14233a" stroke-width="1.800" stroke-linecap="round"/>'
            f'{locks}'
            f'<path d="M16.500 25C15 9 21 1 32 1C43 1 49 9 47.500 25Q32 20 16.500 25Z" fill="#fff"/><circle cx="32" cy="1" r="1.800" fill="#cfd8e4"/>'
            f'{mark(32, 11.8, .086, "#14233a")}{mark(46.5, 69, .085, "#fff")}'
            f'<path d="M15 25.500Q32 17 49 25.500Q51 30.500 46 29.300Q32 25.500 18 29.300Q13 30.500 15 25.500Z" fill="#84acd9"/>{whistle}</svg>')


# The five team members of a full camp, in the head of the safety panel
SAFE_TEAM = f"""<div class="safe__team"><p>Five team members on a full camp of 16 children</p><ul>
      <li><span>{teammate("#e8b88f", "#5a3a25")}{teammate("#a86f47", "#1f1713")}{teammate("#f2c9a0", "#9a5630", True)}</span><b>3 crew</b></li>
      <li><span>{teammate("#f2c9a0", "#b98546", True, True)}{teammate("#d9a273", "#1f1713", False, True)}</span><b>2 camp leaders</b></li>
    </ul></div>"""
# Captain Martijn's qualifications with the issuers' logos (same list as #trust on the homepage). Herriot has permission to show the logos.
PAPER_ICONS = {
    "boat": '<path d="M12 3v13M12 4c4 2.2 6 5.8 6.6 10H12M12 7c-2.800 1.700-4.500 4-5.200 7H12M3 17.500h18l-1.800 3.200H5z"/>',
    "shield": '<path d="M12 3l7.500 2.800v5.400c0 4.600-3 8-7.500 9.800-4.500-1.800-7.500-5.200-7.500-9.800V5.800zM8.500 12l2.500 2.500 4.500-5"/>',
    "heart": '<path d="M12 20.500S3.500 15.500 3.500 9.300A4.600 4.600 0 0 1 12 6.900a4.600 4.600 0 0 1 8.500 2.400c0 6.200-8.500 11.200-8.500 11.200zM4 12h4l1.600-2.800 2.600 5.200 1.700-2.400h2.600"/>',
}
CERTS = """<ul class="certs">
          <li><span class="certs__logo"><img loading="lazy" src="assets/img/logo-mpa.webp?v=2" width="248" height="260" alt="Maritime and Port Authority of Singapore logo"></span><div><b>Powered Pleasure Craft Driving Licence (PPCDL)</b><small>Maritime and Port Authority of Singapore, for pleasure craft under 24 metres</small></div></li>
          <li><span class="certs__logo"><img loading="lazy" src="assets/img/logo-issa.webp?v=2" width="260" height="260" alt="International Sailing Schools Association logo"></span><div><b>Master of Yacht Unlimited</b><small>International Sailing Schools Association (ISSA)</small></div></li>
          <li><span class="certs__logo"><img loading="lazy" src="assets/img/logo-cwo.webp?v=2" width="395" height="200" alt="CWO, Commissie Watersport Opleidingen, logo"></span><div><b>CWO 4 keelboat instructor</b><small>Commissie Watersport Opleidingen, the Netherlands</small></div></li>
        </ul>"""
# Icons for the highlighted safety box ("trust"): .h is the filled shape, .p the navy detail lines
TRUST_ICONS = {
    "cpr": '<path class="h" d="M12 21C5.5 16.2 2.5 12.6 2.5 8.7A5.2 5.2 0 0 1 12 5.8a5.2 5.2 0 0 1 9.5 2.9c0 3.9-3 7.5-9.5 12.3Z"/><path class="p" d="M5.5 12h3.7l1.6-3.2 2.6 5.8 1.5-2.6h3.6"/>',
    "jacket": '<path class="h" d="M6.6 2.5h2.6c.2 2.6 1.2 4.6 2.8 6 1.6-1.4 2.6-3.4 2.8-6h2.6c.6 0 1 .4 1 1 0 2.7.5 4.6 2 6.2.3.3.4.6.4 1V20a1.5 1.5 0 0 1-1.5 1.5H4.7A1.5 1.5 0 0 1 3.2 20v-9.3c0-.4.1-.7.4-1 1.5-1.6 2-3.5 2-6.2 0-.6.4-1 1-1Z"/><path class="p" d="M12 8.5v13M3.2 13h17.6M3.2 17.3h17.6"/><path class="b" d="M10.3 11.8h3.4v2.4h-3.4ZM10.3 16.1h3.4v2.4h-3.4Z"/>',
}


def money(p):
    return f"S${p:,.2f}".replace(".00", "")


def more_card(p):
    name, length = p["card"]
    price = p.get("price_text") or money(p["price"])
    if p["slug"] == "teens-camps":
        price += " per child"
    elif len(p["rates"]) > 1 and not p.get("price_text"):
        price = "From " + price
    return (f'<a class="pkg__mcard" href="{p["slug"]}.html">'
            f'<img loading="lazy" src="{p["image"]}" alt="" style="object-position:{p["pos"]}">'
            f'<span class="pkg__mtx"><strong>{html.escape(name)}</strong><span>{length}</span><b>{price}</b></span></a>')


def included(pkg):
    cab = ("Air-conditioned saloon and three ensuite cabins with bed linen and towels" if pkg.get("cabins")
           else "Air-conditioned saloon and two ensuite cabins for changing and showers")
    return [cab if i.startswith("Air-conditioned saloon") else i for i in pkg.get("included", INCLUDED)]


# Pages outside the charter pages that carry the calculator, with the heading level it gets there
CALC_PAGES = {"faq.html": "h3", "index.html": "h3", "menu.html": "h2"}


def calc_data():
    """Every charter the calculator can price, for its "Which charter?" question (data-charters, read by assets/price-calc.js)."""
    order = ["Half-day (4 hours)", "Full day", "Sunset & skyline", "Overnight", "Corporate charter", "Celebration", "Romantic voyages"]  # as in the enquiry form
    pk = sorted((p for p in PACKAGES if p.get("calc")), key=lambda p: order.index(p["enquiry"]))
    return [{"charter": p["enquiry"], "type": p["calc"][0], "guests": p["calc"][1], "late": p["calc"][2], "incl": included(p), "page": p["slug"] + ".html"} for p in pk]


def shared_calc(page_html):
    """Fills the calc markers on CALC_PAGES with a calculator that offers every charter, and keeps its file versions in step."""
    data = calc_data()
    versions = re.findall(r"assets/((?:price-calc|price-pdf|pdf-kit|pdf-popup|date-picker)\.(?:js|css))\?v=(\d+)", page_html)
    for name, level in CALC_PAGES.items():
        f = ROOT / name
        s = f.read_text()
        assert s.count("<!-- calc -->") == 1, name
        box = (f'<div class="pc" id="price" data-price-calc data-h="{level}" data-charters=\'' + html.escape(json.dumps(data, ensure_ascii=False)) + "'>"
               '<noscript>See <a href="index.html#rates">all rates</a> to work out your price.</noscript></div>')
        s = re.sub(r"(<!-- calc -->).*?(<!-- /calc -->)", lambda m: m[1] + box + m[2], s, flags=re.S)
        for file, v in versions:
            s = re.sub(re.escape(file) + r"\?v=\d+", f"{file}?v={v}", s)
        f.write_text(s)
        print("updated", name)


def page(pkg, head, foot, waves):
    url = f"{SITE}/{pkg['slug']}.html"
    img = f"{SITE}/{pkg.get('feed_image', pkg['image'])}"
    price = pkg.get("price_text") or money(pkg["price"])
    title = pkg["seo_title"]
    ld = {
        "@context": "https://schema.org",
        "@type": "Product",
        "@id": url + "#product",
        "sku": pkg["id"],
        "name": pkg["name"],
        "description": pkg["desc"],
        "image": [img],
        "url": url,
        "brand": {"@type": "Brand", "name": "Waga Mari"},
        "offers": {
            "@type": "Offer",
            "url": url,
            "price": f"{pkg['price'] or 0:.2f}",
            "priceCurrency": "SGD",
            "availability": "https://schema.org/InStock",
            "itemCondition": "https://schema.org/NewCondition",
            "seller": {"@type": "Organization", "name": "Waga Mari Yacht Charters Pte Ltd"},
            # A charter is a service: nothing is shipped (matches "free delivery" in Merchant Center)
            "shippingDetails": {
                "@type": "OfferShippingDetails",
                "shippingRate": {"@type": "MonetaryAmount", "value": "0", "currency": "SGD"},
                "shippingDestination": {"@type": "DefinedRegion", "addressCountry": "SG"},
                "deliveryTime": {
                    "@type": "ShippingDeliveryTime",
                    "handlingTime": {"@type": "QuantitativeValue", "minValue": 0, "maxValue": 0, "unitCode": "DAY"},
                    "transitTime": {"@type": "QuantitativeValue", "minValue": 0, "maxValue": 0, "unitCode": "DAY"},
                },
            },
            # Nothing to return; cancellations follow the refund table in terms.html section 6
            # (matches "no returns" in Merchant Center)
            "hasMerchantReturnPolicy": {
                "@type": "MerchantReturnPolicy",
                "applicableCountry": "SG",
                "returnPolicyCategory": "https://schema.org/MerchantReturnNotPermitted",
                "merchantReturnLink": f"{SITE}/terms.html#t6",
            },
        },
    }
    meta = (
        f'<title>{html.escape(title)}</title>\n'
        '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
        '<meta name="claude:viewport-fit-sides" content="cover">\n'
        f'<meta name="description" content="{html.escape(pkg["seo_desc"])}">\n'
        '<meta property="og:type" content="product">\n'
        '<meta property="og:site_name" content="Waga Mari Yacht Charters">\n'
        f'<meta property="og:title" content="{html.escape(title)}">\n'
        f'<meta property="og:description" content="{html.escape(pkg["lead"])}">\n'
        f'<meta property="og:url" content="{url}">\n'
        f'<link rel="canonical" href="{url}">\n'
        f'<meta property="og:image" content="{SITE}/{pkg["og"]}">\n'
        f'<meta property="og:image:secure_url" content="{SITE}/{pkg["og"]}">\n'
        '<meta property="og:image:type" content="image/jpeg">\n'
        '<meta property="og:image:width" content="1200">\n'
        '<meta property="og:image:height" content="630">\n'
        f'<meta property="og:image:alt" content="{html.escape(pkg["alt"])}">\n'
        + (f'<meta property="product:price:amount" content="{pkg["price"]:.2f}">\n'
           '<meta property="product:price:currency" content="SGD">\n' if pkg.get("feed", True) else "")
        +         '<meta name="twitter:card" content="summary_large_image">\n'
    )
    h = re.sub(r"<title>.*?<meta name=\"twitter:card\"[^>]*>\n", lambda m: meta, head, flags=re.S)
    h = h.replace("</head>", '<link rel="stylesheet" href="assets/charter.css?v=42">\n</head>')
    if pkg.get("just_ask"):  # italic serif accent for the "Just ask." band
        h = h.replace("</head>", '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@1,500;1,800&display=swap">\n</head>')
    if pkg.get("feed", True):  # Product data only for fixed-price packages listed on Google Shopping
        h = h.replace("</head>", '<script type="application/ld+json">\n'
                      + json.dumps(ld, indent=2, ensure_ascii=False) + "\n</script>\n</head>")
    facts = "".join(f"<li><span>{k}</span><strong>{v}</strong></li>" for k, v in pkg["facts"])
    incl = "".join(f"<li>{html.escape(i)}</li>" for i in included(pkg))
    book = "index.html?charter=" + pkg["enquiry"].replace(" ", "%20").replace("&", "%26").replace("(", "%28").replace(")", "%29") + "#enquire"
    plan = ""
    if pkg.get("plan"):
        steps = "".join(
            f'<li><span class="pkg__when">{w}</span><div><strong>{t}</strong>' + (f"<p>{d}</p>" if d else "") + "</div></li>"
            for w, t, d in pkg["plan"])
        plan = f'<div class="wrap pkg__sec"><h2>{pkg.get("plan_title") or ("How the night goes" if pkg.get("cabins") else "How the day goes")}</h2><ol class="pkg__plan">{steps}</ol></div>'
        if pkg.get("plan_photos"):
            ph = pkg["plan_photos"]; rows = []; notes = []
            for i, (w, t, d) in enumerate(pkg["plan"]):
                if i >= len(ph):
                    notes.append(f'<p class="bd__note"><strong>{t}.</strong> {d}</p>')
                    continue
                a, aa, pos, b, ba = ph[i]
                flip = " bd__row--flip" if i % 2 else ""
                rows.append(f'<article class="bd__row rv{flip}"><div class="bd__ph"><div class="bd__frame"><img class="bd__a" loading="lazy" src="assets/img/{a}" alt="{aa}" style="object-position:{pos}"></div><img class="bd__b" loading="lazy" src="assets/img/{b}" alt="{ba}"></div><div class="bd__txt"><span class="pkg__when">{w}</span><h3>{t}</h3><p>{d}</p></div></article>')
            plan = f'<div class="wrap pkg__sec pkg__sec--bd"><h2>{pkg["plan_title"]}</h2><div class="bd">{"".join(rows)}</div>{"".join(notes)}</div>'
    occ = ""
    if pkg.get("occasions"):  # text cards for the occasions people search for
        cards = "".join(f'<div class="pkg__tile"><h3>{t}</h3>{"".join(f"<p>{x}</p>" for x in paras)}</div>' for t, paras in pkg["occasions"])
        occ = f'<div class="wrap pkg__sec"><h2>{pkg["occasions_title"]}</h2><div class="pkg__food pkg__occ">{cards}</div></div>'
    ask = ""
    if pkg.get("just_ask"):
        a = pkg["just_ask"]
        paras = "".join(f"<p>{t}</p>" for t in a["text"])
        sub = f'<p class="pkg__asksub">{a["sub"]}</p>' if a.get("sub") else ""
        tags = "".join(f"<li>{t}</li>" for t in a.get("tags", []))
        tags = f'<ul class="pkg__tags">{tags}</ul>' if tags else ""
        ask = f"""<div class="wrap pkg__sec"><div class="pkg__ask">
    <div class="pkg__askph"><img loading="lazy" src="{pkg.get('arch_image', pkg.get('feed_image', pkg['image']))}" alt=""></div>
    <a class="pkg__asklink" href="{book}" tabindex="-1" aria-hidden="true"></a>
    <i class="pkg__wave" aria-hidden="true"></i><i class="pkg__hearts" aria-hidden="true"></i>
    <svg class="pkg__boat" viewBox="0 -20 100 112" aria-hidden="true" focusable="false"><path class="b-sail" d="M47,-12 L47,45 L14,45 Z"/><path class="b-sail" d="M51,-6 L51,45 L88,45 Z"/><path d="M49,-16 L49,50"/><path class="b-flag" d="M49,-16 L59,-12.5 L49,-9 Z"/><path class="b-deck" d="M8,50 H94"/><path class="b-hull" d="M10 50C17.5 50 23 66 30.5 66C38 66 43.6 50 51 50C58.5 50 64.1 66 71.5 66C79 66 84.6 50 92 50"/><path class="b-line" d="M6,70 H94"/><path class="b-hull b-refl" d="M10 90C17.5 90 23 74 30.5 74C38 74 43.6 90 51 90C58.5 90 64.1 74 71.5 74C79 74 84.6 90 92 90"/></svg>
    <span class="pkg__lift" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span>
    <div class="pkg__asktx"><h2>Just <em>ask.</em></h2>{sub}{paras}{tags}
    <a class="btn btn--pink" href="{book}">Just ask (us!) <svg viewBox="0 0 24 24"><path d="M4 12h15M13 6l6 6-6 6"/></svg></a></div>
  </div></div>"""
    corp = ""
    if pkg.get("corporate"):  # navy band under the prices: what companies book, then who has sailed
        c = pkg["corporate"]
        uses = "".join(f"<li><strong>{t}</strong><span>{d}</span></li>" for t, d in c["uses"])
        def ticker(items, cls=""):  # the set twice per half, two identical halves, so the loop has no gap; copies are hidden from screen readers
            def one(copy):
                return "".join(
                    (f'<li{" aria-hidden=true" if copy else ""}><img src="assets/img/clients/{f if "." in f else f + ".svg"}" alt="{"" if copy else html.escape(n)}"></li>' if f
                     else f'<li class="logos__blank"{" aria-hidden=true" if copy else ""}>{html.escape(n)}</li>') for n, f in items)
            reps = 4 if len(items) < 8 else 2
            return f'<div class="logos{cls}"><ul style="--n:{len(items) * reps // 2}">{"".join(one(k) for k in range(reps))}</ul></div>'
        corp = f"""<div class="wrap pkg__incl"><section class="corp" id="corporate">
    <div class="corp__intro"><h2>{c["title"]}</h2><p>{c["text"]}</p>
    <a class="btn btn--pink" href="{book}">Plan your charter <svg viewBox="0 0 24 24"><path d="M4 12h15M13 6l6 6-6 6"/></svg></a></div>
    <ul class="corp__uses">{uses}</ul>
    <div class="corp__clients"><h3>{c["clients_title"]}</h3>{ticker(c["clients"])}
    <h3>{c["schools_title"]}</h3>{ticker(c["schools"], " logos--back")}</div>
  </section></div>"""
    incl_html = f"""<div class="wrap pkg__incl">
    <h2>Always included</h2>
    <ul class="ticks">{incl}</ul>
  </div>"""
    # Romantic page (Herriot): Just ask straight under the prices, then How we can help, then Always included
    safety = ""
    if pkg.get("safety"):  # navy panel: map of a swim (tools/make-safety-map.py) with numbered points
        sf = pkg["safety"]
        pts = "".join(f"<li><h3>{t}</h3><p>{x}</p></li>" for t, x in sf["points"])
        safety = f"""<div class="wrap pkg__sec"><div class="safe">
    <div class="safe__head"><h2>{LIFEBUOY}<span>{sf["title"]}</span></h2><div><p>{sf["intro"]}</p>{SAFE_TEAM}</div></div>
    <picture><source media="(max-width: 600px) and (prefers-reduced-motion: reduce)" srcset="assets/img/camps-safety-map-phone-still.svg?v=3" width="360" height="718"><source media="(prefers-reduced-motion: reduce)" srcset="assets/img/camps-safety-map-still.svg?v=3" width="1120" height="340"><source media="(max-width: 600px)" srcset="assets/img/camps-safety-map-phone.svg?v=3" width="360" height="718"><img class="safe__map" loading="lazy" src="assets/img/camps-safety-map.svg?v=3" width="1120" height="340" alt="{html.escape(sf["map_alt"])}"></picture>
    <ol class="safe__pts">{pts}</ol>
  </div></div>"""
    calc = jump = ""
    if pkg.get("calc"):  # filled in by assets/price-calc.js
        data = calc_data()  # opens on this page's own charter; the guest can switch right there (Martijn, Dec 2026)
        own = next(i for i, c in enumerate(data) if c["charter"] == pkg["enquiry"])
        calc = (f'<div class="wrap pkg__incl"><div class="pc" id="price" data-price-calc data-at="{own}" data-own="{own}" data-charters=\'' + html.escape(json.dumps(data, ensure_ascii=False))
                + '\'><noscript>See <a href="index.html#rates">all rates</a> to work out your price.</noscript></div></div>')
        jump = '\n      <a class="pc-jump" href="#price">Build your quote</a>'
        h = h.replace("</head>", '<link rel="stylesheet" href="assets/date-picker.css?v=4">\n<link rel="stylesheet" href="assets/pdf-popup.css?v=2">\n<link rel="stylesheet" href="assets/price-calc.css?v=26">\n</head>')
        foot = foot.replace("</body>", '<script src="assets/date-picker.js?v=7"></script>\n<script src="assets/price-calc.js?v=29"></script>\n<script src="assets/pdf-kit.js?v=3"></script>\n<script src="assets/price-pdf.js?v=11"></script>\n</body>')
    top = "\n  ".join(x for x in ([ask, calc, plan, occ, incl_html] if ask else [corp, calc, incl_html, safety, plan, occ]) if x)
    cabins = ""
    if pkg.get("cabins"):
        cabins = """<div class="wrap pkg__sec pkg__split">
    <div class="pkg__ph"><img loading="lazy" src="assets/img/tour-bathroom.jpg" alt="An ensuite bathroom with a shower, basin and mirrored cabinets"></div>
    <div><h2>Your cabins</h2><p>Waga Mari is a French-built Lagoon 450F with four air-conditioned double cabins. On an overnight charter three are yours, each with its own bathroom, separate shower and basin, so nobody queues. Your two crew use the fourth.</p><p>The air-conditioned saloon, the shaded cockpit table and the flybridge are all yours too.</p><p class="pkg__small">Photo: Nicolas Claris</p></div>
  </div>"""
    splits = "".join(f"""<div class="wrap pkg__sec pkg__split">
    <div class="pkg__ph">{f'<video src="{img}" poster="{img[:-4]}-poster.jpg" autoplay muted loop playsinline preload="metadata" aria-label="{html.escape(alt)}"></video>' if img.endswith(".mp4") else f'<img loading="lazy" src="{img}" alt="{html.escape(alt)}" style="object-position:50% 25%">'}</div>
    <div><h2>{h}</h2>{"".join(f"<p>{t}</p>" for t in paras)}</div>
  </div>""" for img, alt, h, paras in pkg.get("splits", []))
    papers = ""
    if pkg.get("papers"):  # short version of the homepage trust section; sits well below the swim-safety block
        rows = "".join(f"""
      <li><svg viewBox="0 0 24 24" aria-hidden="true">{PAPER_ICONS[icon]}</svg><h3>{k}</h3><p>{v}</p></li>""" for icon, k, v in pkg["papers"])
        papers = f"""<div class="wrap pkg__sec"><div class="papers">
    <h2>Licensed and <span class="turq">insured</span></h2><p>The paperwork behind every camp.</p>
    <ul class="papers__facts">{rows}
    </ul>
    <div class="papers__captain"><h3>The Captain's qualifications</h3>{CERTS}</div>
  </div></div>"""
    gallery = ""
    if pkg.get("gallery"):
        figs = "".join(f'<img loading="lazy" src="{img}" alt="{html.escape(alt)}">' for img, alt in pkg["gallery"])
        gallery = f'<div class="wrap pkg__sec"><h2>{pkg.get("gallery_title", "Gallery")}</h2><div class="pkg__gallery">{figs}</div></div>'
    food_items = FOOD
    if pkg.get("bbq_included"):
        food_items = [(t, "Included" if t == "Signature BBQ" else p, d) for t, p, d in FOOD if t not in ("Grill service", "Drinks")]
        food_items += [
            ("Grill service", "Included at no additional cost", "Bring anything extra you'd like grilled and our crew cooks it with the BBQ."),
            ("Drinks", "Soft drinks, coffee and tea included", "Free flow all evening. Prosecco, wine and beer can be added if you like."),
        ]
    food = "".join(f'<a class="pkg__tile pkg__tile--go" href="menu.html#{FOOD_LINKS[t]}"><h3>{t} <svg class="pkg__go" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg></h3><p class="pkg__tp">{p}</p><p>{d}</p></a>' for t, p, d in food_items)
    food_note = ("Your BBQ dinner, breakfast, soft drinks, coffee and tea are included. Add a buffet, alcohol or cocktails at least 3 days ahead."
                 if pkg.get("bbq_included") else "Book catering at least 3 days ahead, or the BBQ at least one day ahead.")
    know = "".join(f"<div><dt>{k}</dt><dd>{v}</dd></div>" for k, v in pkg.get("know", GOOD_TO_KNOW))
    rates = ""
    if len(pkg["rates"]) > 1:
        rates = '<ul class="pkg__rates">' + "".join(f"<li><span>{d}</span><strong>{p}</strong><small>{n}</small></li>" for d, p, n in pkg["rates"]) + "</ul>"
    trust = ""
    if pkg.get("trust"):  # highlighted safety note above the facts
        items = "".join(f'<li><svg viewBox="0 0 24 24" aria-hidden="true">{TRUST_ICONS[i]}</svg><strong>{t}</strong></li>' for i, t in pkg["trust"])
        trust = f'<ul class="pkg__trust">{items}</ul>'
    label = pkg.get("label") or ("Private charter · from" if len(pkg["rates"]) > 1 else f"Private charter · {pkg['rates'][0][0].lower()}")
    cta = pkg.get("cta", "Check dates and enquire")
    cta_cls = " btn--dates" if cta.startswith("Check dates") else ""  # date checks are gold (theme.css)
    cta_cal = '<svg class="cal" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>' if cta_cls else ""  # calendar icon (moves not on hover: price-calc.css)
    small = pkg.get("small", 'Prices are nett, with no GST or service charge. Pay by <a href="paynow.html">PayNow</a> or bank transfer, or by card for an additional 3% fee. See all <a href="index.html#rates">rates</a> and our <a href="terms.html">terms</a>.')
    food_sec = "" if pkg.get("food") is False else f"""<div class="wrap pkg__sec">
    <h2>Food &amp; drinks</h2>
    <div class="pkg__food">{food}</div>
    <p class="pkg__small">{food_note} <a href="menu.html">See the full menu</a>.</p>
  </div>"""
    by_slug = {p["slug"]: p for p in PACKAGES}
    more = "".join(more_card(by_slug[s]) for s in pkg["related"])
    body = f"""<main>
<section class="page-hero page-hero--slim">
  <div class="wrap">
    <h1{' class="h1--long h1--two"' if pkg.get('long_title') == 'two' else ' class="h1--long"' if pkg.get('long_title') else ''}><span>{pkg['h1']}</span></h1>
    <p>{pkg['lead']}</p>
  </div>
  {waves}
</section>
<section class="pkg">
  <div class="wrap pkg__grid">
    <div class="pkg__ph"><img src="{pkg['image']}" alt="{html.escape(pkg['alt'])}" style="object-position:{pkg['pos']}"></div>
    <div class="pkg__card">
      <p class="pkg__label">{label}</p>
      <p class="pkg__price">{price}</p>
      {rates}{trust}
      <ul class="pkg__facts">{facts}</ul>
      <a class="btn btn--pink{cta_cls}" href="{book}">{cta_cal}{cta} <svg viewBox="0 0 24 24"><path d="M4 12h15M13 6l6 6-6 6"/></svg></a>{jump}
      <p class="pkg__small">{small}</p>
    </div>
  </div>
  {top}
  {cabins}
  {splits}
  {papers}
  {gallery}
  {food_sec}
  <div class="wrap pkg__sec">
    <h2>Good to know</h2>
    <dl class="pkg__know">{know}</dl>
    <a class="btn btn--pink{cta_cls}" href="{book}">{cta_cal}{cta} <svg viewBox="0 0 24 24"><path d="M4 12h15M13 6l6 6-6 6"/></svg></a>
  </div>
  <div class="wrap pkg__sec">
    <h2>More charters</h2>
    <div class="pkg__more">{more}</div>
  </div>
</section>
</main>
"""
    return h + body + foot


def feed(pkgs):
    items = []
    for p in pkgs:
        url = f"{SITE}/{p['slug']}.html"
        e = html.escape
        items.append(f"""    <item>
      <g:id>{p['id']}</g:id>
      <g:title>{e(p['name'])}</g:title>
      <g:description>{e(p['desc'])}</g:description>
      <g:link>{url}</g:link>
      <g:image_link>{SITE}/{p.get('feed_image', p['image'])}</g:image_link>
      <g:availability>in_stock</g:availability>
      <g:price>{p['price']:.2f} SGD</g:price>
      <g:condition>new</g:condition>
      <g:brand>Waga Mari</g:brand>
      <g:identifier_exists>no</g:identifier_exists>
      <g:product_type>{p.get('product_type', 'Experiences &gt; Yacht charters &gt; Singapore')}</g:product_type>
      <g:shipping>
        <g:country>SG</g:country>
        <g:service>No shipping, board at Sentosa Cove</g:service>
        <g:price>0.00 SGD</g:price>
      </g:shipping>
    </item>""")
    return ('<?xml version="1.0" encoding="UTF-8"?>\n'
            '<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">\n  <channel>\n'
            '    <title>Waga Mari Yacht Charters</title>\n'
            f'    <link>{SITE}/</link>\n'
            '    <description>Private catamaran charters in Singapore</description>\n'
            + "\n".join(items) + "\n  </channel>\n</rss>\n")


def main():
    src = (ROOT / "paynow.html").read_text()
    head = src[: src.index("<main>")]
    # faint animated logo in the hero banner, same as paynow/faq/getting-here
    waves = re.search(r'<svg class="waves waves--anim".*?</svg>', src, re.S).group(0)
    foot = src[src.index("</main>") + len("</main>\n"):]
    live = [p for p in PACKAGES if p["price"] or p.get("price_text")]
    for p in live:
        (ROOT / f"{p['slug']}.html").write_text(page(p, head, foot, waves))
        print("wrote", p["slug"] + ".html")
    shared_calc((ROOT / "charter-half-day.html").read_text())
    (ROOT / "google-shopping-feed.xml").write_text(feed([p for p in live if p.get("feed", True)]))
    print("wrote google-shopping-feed.xml with", len([p for p in live if p.get("feed", True)]), "items")


if __name__ == "__main__":
    main()
