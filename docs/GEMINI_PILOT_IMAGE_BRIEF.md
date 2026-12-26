# Mission X — Gemini image-generation brief (friends-first pilot)

## Purpose and trust rules

Generate 54 separate, photorealistic illustrative images for the Mission X friends-first prototype: 9 fictional accommodation concepts × 6 views each.

These are synthetic editorial illustrations, NOT photographs of real properties. The corresponding sample listings, host labels, prices and availability are fictional. Never describe an image as a real home, verified owner, real vacancy or proof that a property exists. The pilot UI must keep its Sample listing and Not bookable labels visible.

Do not imitate a real person's home, use real owner names, display readable house numbers, exact addresses, phone numbers, personal documents, university logos, business logos, watermarks or real identifiable landmarks. Do not include maps, coordinates or text inside images. No people, faces, vehicles with readable registration plates, keys, contracts or payment screens.

## Output plan

- 9 fictional sample concepts.
- 6 individual images per concept; 54 total.
- Landscape 4:3 composition, high resolution, suitable for a property-card crop and a detail gallery.
- Prefer WebP output. If Gemini exports PNG/JPEG, convert to WebP after downloading.
- Save files using the exact names in the catalogue below.
- Never make a six-image collage/contact sheet. Every output must be one separate image file.
- For each concept, generate all six images in the same Gemini conversation. Reuse the first image as a visual reference so furniture, room layout, finishes and windows remain consistent across the six viewpoints.
- Time-of-day guidance is a visual lighting direction, not a claimed photograph timestamp.

## Master prompt — paste once at the start of each concept's Gemini conversation

You are creating an original, photorealistic editorial image set for a student-accommodation marketplace prototype named Mission X. The accommodation is an entirely fictional visual concept used only for interface usability testing. Create realistic, believable middle-market student housing in Kolkata, West Bengal, India; not a luxury hotel, resort or glossy real-estate advertisement.

All images must be synthetic illustrations, not depictions of a known real address or actual property. Do not imply that the property exists. Do not include people, faces, readable text, logos, watermarks, house numbers, street signs, exact landmarks, phone numbers, identity documents, keys, contracts or payment information. Do not add a map or any location label. Use ordinary, practical furniture and plausible Indian student-rental proportions. Keep surfaces clean and well-maintained but not unrealistically luxurious.

Create one landscape 4:3 image per request, not a collage or contact sheet. Use natural camera perspective, realistic materials, accurate room scale, balanced exposure and documentary-style interior photography. Do not add typography or decorative text. For this fictional concept, maintain the same room architecture, bed positions, wall colour, window placement, furniture and finish palette in every subsequent view. I will provide the six scene directions one at a time.

## Per-image prompt template

For the same fictional Mission X sample accommodation concept and using the previously generated image as a visual continuity reference, create ONE separate landscape 4:3 photorealistic image. Concept name: [CONCEPT]. Area inspiration only: [NEIGHBOURHOOD], Kolkata; do not depict or identify any real building or landmark. Visual direction: [STYLE]. View: [SCENE]. Lighting direction: [TIME OF DAY]. Preserve the same floor plan, furniture, colours, window positions and materials as the reference images. Natural documentary interior photography, realistic student-rental scale, no people, no text, no logos, no watermark, no collage, no contact sheet, no house numbers or exact identifying features. This is an illustrative AI-generated concept, not a real property photograph.

## Nine concepts

| # | Fictional concept | Area inspiration | Visual direction |
|---|---|---|---|
| 01 | Greenline Student PG | New Town · Action Area I | Modest bright PG, sage accents, warm oak, twin beds, practical dining |
| 02 | Lakeview Study PG | Salt Lake · Sector I | Pale blue-grey textiles, light wood, compact desk and storage |
| 03 | Courtyard Shared PG | Rajarhat | Three-person room, muted terracotta, cream walls, sensible clearance |
| 04 | Maple Shared Flat | Kestopur | Warm off-white, olive textiles, shared kitchen, ordinary flat furnishings |
| 05 | Cedar Lane Student Flat | Baguiati | Soft blue accents, pale timber, airy but compact shared flat |
| 06 | Urban Nest Apartment | New Town · Action Area II | Contemporary attainable flat, charcoal details, warm wood, cream upholstery |
| 07 | Northstar Residential Mess | Salt Lake · Sector III | Homely residential mess, cream walls, green details, practical dining |
| 08 | Citylight Student Mess | New Town · Action Area II | No-frills mess, cool neutrals, blue-grey bedding, metal storage |
| 09 | Bidhannagar Riverside Mess | Bidhannagar | Calm everyday residence, bamboo textures, warm white, moss-green fabrics |

## Six separate views for every concept

| Asset order | Exact filename | View and time-of-day direction |
|---|---|---|
| 01 | 01-bedroom-wide.webp | Wide main bedroom showing the full bed arrangement, storage, windows and walking space; soft morning light around 8:00 AM. |
| 02 | 02-bedroom-reverse.webp | Opposite viewpoint of the same bedroom; preserve all layout details; late morning around 10:30 AM. |
| 03 | 03-study-corner.webp | Study desk, chair, task light, shelf and charging area; calm afternoon around 2:30 PM. |
| 04 | 04-kitchen-dining.webp | Shared kitchen and compact dining area, realistically sized and tidy; bright late afternoon around 4:30 PM. |
| 05 | 05-bathroom.webp | Clean modest bathroom photographed respectfully from the doorway; neutral daylight around 11:00 AM. |
| 06 | 06-common-area.webp | Shared lounge, corridor or generic building approach appropriate to the concept; warm early evening around 5:15 PM. Avoid identifying signage. |

The six filenames repeat inside each of the nine concept folders. The pilot listing manifest already defines the required folder paths and scene/time direction.

## Destination folder layout

Place the image files in this exact public folder structure:

- public/pilot/listings/greenline-student-pg/ — six files
- public/pilot/listings/lakeview-study-pg/ — six files
- public/pilot/listings/courtyard-shared-pg/ — six files
- public/pilot/listings/maple-shared-flat/ — six files
- public/pilot/listings/cedar-lane-flat/ — six files
- public/pilot/listings/urban-nest-apartment/ — six files
- public/pilot/listings/northstar-residential-mess/ — six files
- public/pilot/listings/citylight-student-mess/ — six files
- public/pilot/listings/bidhannagar-riverside-mess/ — six files

## Quality-control checklist

1. Exactly 54 individual image files; no collages.
2. Six files exist in each of the nine folders.
3. Each six-image group depicts one consistent fictional room/property concept.
4. Images contain no people, text, logos, real addresses, house numbers or identifying landmarks.
5. Files are compressed WebP, ideally about 150–350 KB each where visual quality permits.
6. Every pilot page continues to label its listing as a synthetic, not-bookable sample.
7. Do not upload sample imagery into the real property-photos Supabase bucket. These assets belong only to the /pilot prototype route.

## Handoff

After all images are generated, place them in the folder structure above and zip the top-level pilot folder. Share that ZIP with the Mission X project maintainer. The assets can then be checked, integrated into public/pilot/listings/, committed to the feature branch and pulled into the local project. Real owner photographs must later use the authenticated draft-upload and approval process, not this synthetic sample asset set.
