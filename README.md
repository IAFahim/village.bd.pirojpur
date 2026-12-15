# কদমতলা · Kadamtala

An explorable, stylized village in Pirojpur Sadar, Bangladesh, built around **22.620649497590605, 89.95863529653963**. The village and its nighttime story share the same continuous 3D space.

## Run

Download the repository, unzip it, and open `index.html` in a WebGL-capable browser. No account, server, or Internet connection is needed. Choose **Walk** from the opening view. Use WASD and drag to look, or use the touch arrows. Switch between Day, Dusk, and Night without leaving your position. Use the starting-place menu to visit the roadside market, about 150 meters from the story shops. The optional sound is ambient; it isn't needed to follow the story.

## How the scene is layered

1. **Map:** an extract of OpenStreetMap road centerlines, building outlines, water polygons and canal lines centered on the supplied pin.
2. **Ground:** a stylized low-relief floodplain, road shoulders, crossing, banks and canopy. Heights, widths and plantings are authored, not surveyed.
3. **Village:** the paved bazaar spine and clusters of trees lead to a tea stall, tailor, grocer, raised courtyard, kitchen and sleeping room. The walkable rooms are fictional composites; the background shells aren't furnished. The homestead and story shops are additions. The separate roadside market details one existing mapped shell with a walkable produce counter, grocer and tea bay, all fictional uses rather than records of real businesses. The market name and district are documented, but this scene does not claim the exact boundary or assign real shop uses to the mapped buildings.
4. **Dusk and night:** ordinary objects and thresholds carry the narrative. Walk the same route after changing the time. There are no dialogue boxes or quest markers.

## Sources and limits

- © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The committed `map.js` is the modified map data: coordinates projected into local meters, clipped, and filtered. Seven road segments, four canal segments, eight water polygons and 270 footprint records are in the extract, not all rendered as background shells.
- [OSM source extract](https://api.openstreetmap.org/api/0.6/map?bbox=89.9528,22.6155,89.9644,22.6258), fetched 2026-12-15. Original response SHA-256: `9061afbe60475daaf5cfe34420ad2e722bc0b77ddfa116050a27e25fe66ddc49`. To rebuild from an extract: `python pack.py osm.xml > map.js`.
- [Pirojpur Sadar participatory rural appraisal](https://www.p3udpudd.gov.bd/documents/pra/Rural_PRA_Pirojpur_Sadar_Upazila.pdf), map 13. [Sadai rural market directory](https://www.sadai.gov.bd/market-directory?page=156). [LGED Pirojpur Sadar road map](https://oldweb.lged.gov.bd/UploadedDocument/Map/BARISAL/perojpur/perojpur-s/perojpur-s.pdf#page=1). The owner's map image was used privately as a visual reference and is not distributed here.
- [Banglapedia: rural architecture](https://en.banglapedia.org/index.php?title=Architecture%2C_Rural) for raised compounds and pond relationships; [Khulna tea stall interior](https://commons.wikimedia.org/wiki/File:Inside_bamboo_frame_roadside_tea_stall_Khulna.jpg) as a regional visual reference. No photograph is redistributed.
- Three.js r159 is vendored for offline use under the [upstream MIT notice](THREE-LICENSE.txt). This notice doesn't set the license of the original village code.

The homestead pond, shop interiors, people and supernatural events are fictional. This is a playable first section, not a complete geographic recreation or a photorealistic survey.
