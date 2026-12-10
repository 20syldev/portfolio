---
description: "Timestamp converter for Discord."
longDescription: "Generator of dynamic Discord timestamps supporting the 7 official formats. The timestamps automatically adapt to each user's time zone."
---

## About {#about}

An interface to easily generate and customize Discord timestamps.
Create dynamic date displays for your Discord messages!

## Features {#features}

The Discord Timestamp Generator is hosted at [timestamp.sylvain.sh](https://timestamp.sylvain.sh) and lets you easily create dynamic Discord timestamps.
This lightweight web application helps you generate timestamps that automatically adapt to the time zone of each Discord user.

The intuitive interface lets you select a date and a time, then choose from several display formats.
Then just copy the generated code and paste it into your Discord message for an automatic, personalized display.

## What is a Discord timestamp? {#what}

Discord timestamps are special codes using the `<t:timestamp:format>` syntax that display dates and times that automatically adapt to the local time zone of each user.
For example, a timestamp that shows "31 décembre 2021 à 18:00" to a French user will appear as "December 31, 2021 at 12:00 PM" to an American user.

## Available formats {#formats}

The tool supports all the official Discord timestamp formats:

- **Short time (t)**: 16:20
- **Long time (T)**: 16:20:00
- **Short date (d)**: 20/04/2021
- **Long date (D)**: 20 avril 2021
- **Short date and time (f)**: 20 avril 2021 à 16:20
- **Long date and time (F)**: mardi 20 avril 2021 à 16:20
- **Relative time (R)**: il y a 2 mois / dans 3 heures

The tool's selector names these formats in English (Short Time, Long Date + Short Time, Relative…). The time field has no seconds: format T therefore always shows them as 00. The preview is produced by the browser in its own language, whereas Discord applies each reader's.

## How do you use it? {#usage}

Using the generator is simple and quick:

1. Select a **date** and a **time** using the input fields
2. Choose the **format** you want from the 7 available
3. The timestamp code is generated automatically, for example `<t:1619000000:R>`
4. **Copy** the code and paste it directly into your Discord message

The timestamp will then automatically adapt to the time zone of everyone who sees it in Discord.

![The generator: a date, a time and a format give the preview in the browser's language and the code to copy into Discord.](/images/projects/timestamp/generator)

## Why use timestamps? {#why}

Timestamps are particularly useful for:

- **Organizing events**: each member sees the time in their own time zone
- **Setting deadlines**: clear display with a relative countdown
- **Communicating internationally**: no more need to specify "Paris time" or "EST"
