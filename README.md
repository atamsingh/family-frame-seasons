# Seasons

Your [Family Frame](https://github.com/atamsingh/family-frame) dresses up for the time of year: birches in the snow, blossom, lanterns
for Lunar New Year, pumpkins, lamps for Diwali. Afterwards it changes back by itself.

![Twelve walls by day](docs/day.jpg)

In the evening they turn dark. Here with see-through tiles:

![The same twelve in the evening](docs/evening.jpg)

| | When | On the wall | The screensaver, and what a touch does |
|---|---|---|---|
| **Winter** | December to February | Birches, a cabin and cardinals. Northern lights and owls in the evening | Snow under northern lights. Snowflakes fly from your finger |
| **Spring** | March to May | An orchard in blossom, and tulips | Petals on the wind. More of them |
| **Summer** | June to August | Sailing boats, and two chairs by the lake. A sunset | Fireflies and dandelion seeds. The fireflies come to you |
| **Autumn** | September to November | Woods in every colour, and a fox asleep | Falling leaves. A gust of wind |
| **New Year** | December 31 and January 1 | A city under fireworks | Slow, quiet fireworks. One where you touch |
| **Lunar New Year** | From 3 days before, 10 days | Lanterns, plum blossom, lucky clouds | Lanterns that rise. The nearest one lights up |
| **Easter** | The week before, to Easter Monday | Painted eggs, daffodils and a rabbit | Eggs that roll over the hills. One hatches |
| **Vaisakhi** | April 11 to 14 | Ripe wheat, kites, marigolds and a dhol | Kites. One comes to you |
| **Canada Day** | June 29 to July 1 | Maple leaves, mountains and a red canoe | Maple leaves in loops. Red and white fireworks |
| **Halloween** | October 15 to 31 | Pumpkins, bats and shy ghosts | The same, in the dark. A pumpkin lights up |
| **Diwali** | From 3 days before, about 6 days | Lamps on every roof, rangoli, marigolds | Lamps on the water, and rangoli that draws itself. A small one of your own |
| **Christmas** | December 1 to 30 | Firs in the snow, with lights | Strings of lights in the snow. They twinkle around your finger |

![The twelve screensavers](docs/screensaver.jpg)

When two are on at once, the shortest one wins. So Diwali goes before Halloween, and Halloween before autumn.
The seasons are those of the northern half of the world.

## Add it

In your frame, open Settings, press **Seasons**, and paste:

```
atamsingh/family-frame-seasons
```

Then untick the days your family doesn't keep, and add your own, like a birthday. Your frame looks for new ones once a day, unless you
switch that off.

## Add or change a day

You need [Family Frame's guide](https://github.com/atamsingh/family-frame/blob/main/contributions/seasons.md) next to this.

1. **Its dates** go in `seasons.json`. Never change an `id`: it's how a frame remembers which days a family keeps. Give every day a
   different length from the days around it, or it's left to chance which one wins. The tests check that.
2. **How it looks** is a folder with a `theme.json` and its pictures. The pictures of all themes but Christmas come from the scripts in
   `draw`. Change one there and run `node draw/draw.mjs winter`, or draw your own SVG.
3. **The screensaver** is `screensaver.js`, one for all days. A day chooses its scene in `show`, and can bring colours:

   ```json
   "show": { "scene": "petals", "colors": ["#ffffff", "#f0c348"] }
   ```

   There are `snow`, `petals`, `fireflies`, `leaves`, `fireworks`, `lanterns`, `eggs`, `kites`, `maple`, `spooks`, `diyas` and `lights`.
   Anything else, or nothing, gives `drift`: soft lights. For a new scene, write a class like the others and add it to `SCENES`.
4. Run `node --test`, look at every picture as the guide says, change `version` in `seasons.json`, commit, and tag the commit with the same
   number, like `v1.1.0`. **Every frame takes the newest tag by itself**, so a mistake reaches walls too.

## The dates

**The dates of Lunar New Year, Easter and Diwali stop after 2032.** From 2033 those three don't show until someone adds more years. The other
days carry on.

| | 2027 | 2028 | 2029 | 2030 | 2031 | 2032 |
|---|---|---|---|---|---|---|
| Lunar New Year | Feb 6 | Jan 26 | Feb 13 | Feb 3 | Jan 23 | Feb 11 |
| Easter Sunday | Mar 28 | Apr 16 | Apr 1 | Apr 21 | Apr 13 | Mar 28 |
| Vaisakhi | Apr 14 | Apr 13 | Apr 13 or 14 | Apr 13 or 14 | Apr 14 | Apr 13 |
| Diwali | Oct 28 | Oct 17 | Nov 5 | Oct 25 | Nov 13 | Nov 2 |

They were looked up in December 2026:

- **Lunar New Year**: [timeanddate.com](https://www.timeanddate.com/holidays/canada/lunar-new-year) up to 2031,
  [China Highlights](https://www.chinahighlights.com/travelguide/festivals/when-chinese-new-year.htm) for every year, and the
  [Hong Kong Observatory](https://www.hko.gov.hk/en/gts/time/calendar/text/files/T2032e.txt) for 2032.
- **Easter**, the Western one: [timeanddate.com](https://www.timeanddate.com/holidays/canada/easter-sunday) up to 2031,
  [CalendarDate](https://www.calendardate.com/easter_2032.htm) for 2032, and
  [Wikipedia](https://en.wikipedia.org/wiki/List_of_dates_for_Easter) for every year. In 2031 Easter Sunday falls right before Vaisakhi, so
  that year Easter is on for only three days, up to the Sunday.
- **Diwali** is the day of Lakshmi Puja in North America: [Drik Panchang for New York](https://www.drikpanchang.com/festivals/lakshmipuja/festivals-lakshmipuja-timings.html?geoname-id=5128581&year=2027)
  up to 2031, [timeanddate.com for the United States](https://www.timeanddate.com/holidays/us/diwali) up to 2030,
  [Calendar Yearly for the United States](https://calendar-yearly.com/festivities/us/diwali) for 2031 and 2032, and
  [CalendarDate](https://www.calendardate.com/diwali_2032.htm) for 2032. In 2027, 2030 and 2031 it's a day later in
  India. Both days are in the dates here.
- **Vaisakhi** is on April 13 or 14, depending on the year and on the calendar: [Drik Panchang for New York](https://www.drikpanchang.com/festivals/vaisakhi/vaisakhi-date-time.html?geoname-id=5128581&year=2028) up to
  2031, [ProKerala](https://www.prokerala.com/festivals/vaisakhi.html) up to 2030, and
  [Wikipedia](https://en.wikipedia.org/wiki/Vaisakhi). For 2032 there was no page with the day itself. April 13 is when the same moment of the sun
  falls, as in the leap year 2028. It's on from April 11 to 14 every year, so either day is in it.

## Good to know

- **Kind to screens.** In the screensaver everything bright keeps moving, the time too, and it's darker still from about nine in the evening
  until six. Over three pretend hours, no spot was brighter on average than 25% of white. Most stayed under 15%.
- **Kind to slow tablets.** It draws at most 30 pictures a second, and fewer pixels when a screen can't keep up.
- **Calm.** On a screen that's set to show less movement, everything goes slower.
- It uses only the fonts that come with every frame. All pictures were drawn for this. Christmas comes from
  [its own theme](https://github.com/atamsingh/family-frame-theme-christmas).

[MIT](LICENSE)
