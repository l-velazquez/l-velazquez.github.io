"""Extract the Wi-Fi tutorial's view count from YouTube's public channel feed."""
import json
import sys
import xml.etree.ElementTree as ET

VIDEO_ID = "L97bvgQvoRM"
feed = ET.parse(sys.stdin.buffer)
for entry in feed.findall("{http://www.w3.org/2005/Atom}entry"):
    if entry.findtext("{http://www.youtube.com/xml/schemas/2015}videoId") != VIDEO_ID:
        continue
    stats = entry.find(".//{http://search.yahoo.com/mrss/}statistics")
    views = stats.get("views", "") if stats is not None else ""
    if not views.isascii() or not views.isdecimal() or int(views) <= 0:
        sys.exit("Missing or invalid YouTube view count")
    print(json.dumps({"videoId": VIDEO_ID, "views": int(views)}))
    break
else:
    sys.exit("Tutorial missing from the channel feed")
