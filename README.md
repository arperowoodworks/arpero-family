# Arpero Family · Missions (preview)
GTA-style mission app for Oscar & Kerissa. Kerissa sends missions (errands) to Oscar; they show as pins on a map + cards. Accept → Mission complete → MISSION PASSED + respect points. Either person can send missions to the other.

- Static PWA (index.html). Map: Leaflet + MapLibre with OpenFreeMap vector tiles (OpenStreetMap data), custom style in map-style.json.
- Data: Firestore project arpero-shop, collection families/arpero/missions (same family allowlist rules and sign-in as the classic app).
- Demo with sample data, nothing saved: ?demo=1 (add &as=wife to view as Kerissa).
- Classic app (groceries, pantry, budget) stays at https://arperowoodworks.github.io/arpero-family/ and is linked from the menu.
