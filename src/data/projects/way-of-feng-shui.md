---
title: Way of Feng Shui
summary: This game is a 3D house furnishing puzzle game where the player needs to follow the rules of Feng Shui to score points and pass the level. I was the programming lead of the team.
order: 1
role: "Programming Lead"
teamSize: 10
timeFrame: 6 weeks
tools: [Unity 3D, C#]
image: /assets/images/way-of-feng-shui.png
imageAlt: Way of Feng Shui title art
video: /assets/videos/way-of-feng-shui.webm
links: []
---

## Overview

Way of Feng Shui is a **3D house furnishing puzzle game** which was developed over the course of 6 weeks. The project was inspired by games such as The Sims and Animal Crossing, especially their house furnishing gameplay. This game creates a similar experience for the user which is reflected in its art style and music.

As the **programming lead** of the team, I contributed in every aspect of the project. More specifically, I helped **create and delegate tasks**, give constructive feedback on implementations of systems, maintain an **agile-like development** methodology, as well as having a good understanding of the codebase overall. My personal contributions were the grid system, the ability to place, remove, and rotate furniture and finally all of the UI elements and its functionality.

## Grid System

The grid system was the first system we developed for this project as it was central to everything else we were planning to achieve. After discussing with the team, we opted for a grid based game instead of allowing the player to place furniture freely as we could use the discrete positions of furniture (provided by having a grid) to calculate score as well as 'rule breaks.'

To make sure the system could be reused across different room layouts, I built the grid to be completely scalable, meaning any room could be dropped in and the grid would generate itself based on the given dimensions.

One nuance I ran into early on was handling rotation for furniture pieces, since the pivot point behaves differently depending on whether the grid length of the object is even or odd. An object with an odd-length footprint has a clean center cell to rotate around, while an even-length footprint doesn't, so I had to adjust the offset calculations separately for each case to make sure furniture rotated in place instead of visibly shifting.

Finally, in order for the grid lines to appear perfectly each time, no matter the dimensions of the room, I made shader using **Unity's Shader Graph**.
