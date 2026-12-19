(function (root) {
  const aliases = {
    reds: ["rood", "red"], oranges: ["oranje", "orange"], yellows: ["geel", "yellow"],
    greens: ["groen", "green"], cyans: ["cyaan", "cyan", "turquoise"],
    blues: ["blauw", "blue"], purples: ["paars", "purple", "violet", "violetkleurig"],
    lilac: ["lila", "lilac", "lavendel", "lavender"], pinks: ["roze", "pink"],
    browns: ["bruin", "brown"], blacks: ["zwart", "black"],
    greys: ["grijs", "grey", "gray"], whites: ["wit", "white"],
    neutrals: ["neutraal", "neutral"], light: ["licht", "light", "pale", "pastel"],
    dark: ["donker", "dark", "deep"]
  };

  function tags(marker) {
    const [r, g, b] = [1, 3, 5].map(i => parseInt(marker.hex.slice(i, i + 2), 16) / 255);
    const max = Math.max(r, g, b), min = Math.min(r, g, b), delta = max - min;
    const saturation = max ? delta / max : 0;
    let hue = 0;
    if (delta) {
      if (max === r) hue = ((g - b) / delta) % 6;
      else if (max === g) hue = (b - r) / delta + 2;
      else hue = (r - g) / delta + 4;
      hue = (hue * 60 + 360) % 360;
    }
    const result = new Set([marker.family]);
    const name = marker.name.toLowerCase();
    if (max < .22 || /\bblack\b/.test(name)) result.add("blacks");
    if (saturation < .16) result.add("greys");
    if (max > .82 && saturation < .15) result.add("whites");
    if (max > .72 && (r + g + b) / 3 > .57) result.add("light");
    if (max < .48 || (r + g + b) / 3 < .32) result.add("dark");
    if ((hue < 70 && saturation > .17 && max < .7) ||
        /\b(brown|umber|chocolate|walnut|chestnut|brunette|cacao|caramel)\b/.test(name)) result.add("browns");
    if ((hue >= 245 && hue < 315 && saturation > .1) || /\b(purple|violet|lilac|lavender|mauve)\b/.test(name)) result.add("purples");
    if ((hue >= 255 && hue < 315 && max > .65 && saturation < .58) || /\b(lilac|lavender)\b/.test(name)) result.add("lilac");
    for (const [tag, word] of Object.entries({
      reds: "red", oranges: "orange", yellows: "yellow", greens: "green",
      cyans: "cyan", blues: "blue", pinks: "pink"
    })) {
      if (new RegExp(`\\b${word}\\b`).test(name)) result.add(tag);
    }
    if (/\b(grey|gray)\b/.test(name)) result.add("greys");
    if (/\bwhite\b/.test(name)) result.add("whites");
    return result;
  }

  function matches(marker, query) {
    const markerTags = tags(marker);
    const words = `${marker.code} ${marker.name} ${marker.hex} ${[...markerTags].flatMap(tag => aliases[tag] || [])}`.toLowerCase();
    return query.toLowerCase().trim().split(/\s+/).every(term => words.includes(term));
  }

  const subjects = [
    { words: ["denneboom", "dennenboom", "spar", "pine", "pine tree", "fir tree"],
      groups: [["greens"], ["browns"]] },
    { words: ["strand", "kust", "beach", "coast"],
      groups: [["blues", "cyans"], ["yellows", "browns"]] },
    { words: ["stromend water", "rivier", "beek", "flowing water", "river", "stream"],
      groups: [["blues", "cyans"], ["light", "whites"]] },
    { words: ["landschap", "landschappen", "landscape", "landscapes"],
      groups: [["greens"], ["blues", "cyans"]] }
  ];

  function subjectsFor(query) {
    const term = query.toLowerCase().trim();
    if (!term) return [];
    return subjects.filter(subject => subject.words.some(word => word.startsWith(term)));
  }

  function subjectFor(query) {
    return subjectsFor(query)[0];
  }

  function paletteScore(palette, query) {
    const matchingSubjects = subjectsFor(query);
    const term = query.toLowerCase().trim();
    const text = `${palette.title} ${palette.category}`.toLowerCase();
    let score = !term || text.includes(term) ||
      palette.markers.some(marker => matches(marker, query)) ? 1 : 0;
    for (const subject of matchingSubjects) {
      const groups = subject.groups.map(group => palette.markers.filter(marker =>
        group.some(tag => tags(marker).has(tag))));
      const hasDistinctMarkers = groups[0].some(first => groups[1].some(second => first.code !== second.code));
      if (hasDistinctMarkers) score = Math.max(score, groups[0].length + groups[1].length);
    }
    return score;
  }

  const api = { tags, matches, aliases, subjectFor, paletteScore };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.colorSearch = api;
})(globalThis);
