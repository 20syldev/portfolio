---
description: "HyperPlanning schedule interface for SLAM and SISR students."
longDescription: "Custom interface to view HyperPlanning timetables. Smooth day/week navigation with saved preferences."
---

## About {#about}

This web interface is a schedule for the SLAM and SISR students of Ensitech.
The project is now archived: the site is no longer online and the code can still be browsed on GitHub.

## Features {#features}

I designed this interface to make it easier for students to check their timetables.
The schedule fetches its data directly from HyperPlanning and displays it in a clear and organized way.
The interface aims to be modern and intuitive, making it easy to move between days and weeks.

- **Smooth navigation** between days with a swipe on mobile, or scroll and arrows on PC
- **Week view** to show lessons grouped over a full week
- **Real-time indicator** that highlights the current lesson
- **Automatic detection** of the lunch break
- **Lesson details** in an expandable view (teacher, room, classes, notes)
- **Local saving** of your specialty and view preferences
- **Automatic refresh** every 5 minutes
- **Optimized** for mobile and PC

## Configuration {#config}

The schedule is configured through a `config.json` file that contains the URLs of the HyperPlanning ICS feeds for each specialty (SLAM and SISR).
This approach makes it easy to update the data sources without changing the application code.
