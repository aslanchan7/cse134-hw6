---
title: Athenaeum
summary: This deckbuilding roguelike takes inspiration from games such as Inscryption. My main contribution was working on procedural generation for the map.
order: 3
role: "Sub-Team Programming Lead"
teamSize: 60
timeFrame: 6 months
tools: [Unity, C#]
image: /assets/images/athenaeum.png
imageAlt: Athenaeum title art
video: /assets/videos/athenaeum.webm
links: []
---

## Overview

This deck-building rogeulike idea draws inspiration from games like _Inscryption_, _Slay the Spire_ and many other popular card-based roguelikes. My contributions included the **proceduaral map generation**, the **shop level**, the **win and lose screens with voice lines** and parts of the **combat system**. In addition, I also led of a small team responsible for the map generation.

## Procedural Map Generation

Above you can see the concept for the map on the left and the final implementation on the right. There were a number of constraints that made the procedural generation difficult to figure out initially. Firstly, we wanted each path to go through not only the **same number** of nodes but also go through a **similar number of encounters** (the skull nodes) and **at least one event** (the \"?\" node). Not to mention, the shop nodes which we wanted there to be more than one path that would lead to a shop. Finally, we didn't want to allow the player to backtrack.

Our approach for creating the nodes was to break down the map into \"layers\". The map would always start by branching off into 2 encounter nodes as the first layer. Each subsequent layer then had a baseline chance of spawning an encounter, a shop, an event, or an empty node appearing. For a balance, we greatly increased the chance of an event node appearing at either layer 2 or 3, and again at either layer 5 or 6. We applied a similar rule the shop nodes, but at different layers.

Next came connecting the nodes together. Each node could connect to **one or two nodes** in the following layer, based on a set probability. At the end, any **unconnected nodes** were deleted.
