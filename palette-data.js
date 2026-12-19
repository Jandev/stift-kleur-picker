(function (root) {
  const categories = [
    ["pastel", "Pastel", 20], ["cozy", "Cozy & warm", 20], ["vintage", "Vintage & retro", 20],
    ["nature", "Natuur & botanisch", 20], ["dark", "Donker & sfeervol", 20],
    ["joyful", "Vrolijk & kleurrijk", 20], ["spring", "Lente", 10], ["summer", "Zomer", 10],
    ["autumn", "Herfst", 10], ["winter", "Winter & kerst", 10], ["skin", "Huidtinten", 20],
    ["hair", "Haarkleuren", 20], ["animals", "Dieren & vachten", 30], ["materials", "Materialen", 20]
  ];

  function makePalettes(markers) {
    const familyMap = {
      pastel:["pinks","purples","blues","greens"], cozy:["oranges","yellows","reds","neutrals"],
      vintage:["pinks","purples","browns","greens","neutrals"], nature:["greens","cyans","yellows","browns"],
      dark:["purples","blues","reds","neutrals"], joyful:["reds","oranges","yellows","greens","pinks","blues"],
      spring:["pinks","greens","yellows","purples"], summer:["blues","cyans","yellows","oranges"],
      autumn:["oranges","yellows","reds","neutrals"], winter:["blues","purples","neutrals","cyans"],
      skin:["oranges","reds","pinks","neutrals","yellows"], hair:["oranges","reds","yellows","neutrals","purples"],
      animals:["neutrals","browns","oranges","greens","blues"], materials:["neutrals","oranges","yellows","blues","greens"]
    };
    const specialPools = {
      nature:["greens","cyans","yellows","neutrals"], vintage:["pinks","purples","oranges","neutrals"],
      animals:["neutrals","oranges","reds","greens"], materials:["neutrals","oranges","blues","greens"]
    };
    const out = [];
    categories.forEach(([key, name, count]) => {
      for (let i = 0; i < count; i++) {
        let selected;
        if (specialPools[key]) {
          selected = specialPools[key].map((family, n) => {
            const pool = markers.filter(marker => marker.family === family);
            return pool[(i * 13 + n * 41) % pool.length];
          });
        } else {
          let pool = markers.filter(marker => familyMap[key].includes(marker.family));
          if (!pool.length) pool = markers;
          const start = (i * 37 + key.length * 11) % pool.length;
          selected = [0, 1, 2].map((_, n) => pool[(start + n * 29 + i) % pool.length]);
        }
        if (selected.some(Boolean)) {
          const unique = [...new Map(selected.filter(Boolean).map(marker => [marker.code, marker])).values()].slice(0, 4);
          if (unique.length < 3) unique.push(...markers.slice(i * 7, i * 7 + 3 - unique.length));
          out.push({
            id: `${key}-${i + 1}`, category: key, title: `${name} ${i + 1}`,
            markers: [...new Map(unique.map(marker => [marker.code, marker])).values()]
          });
        }
      }
    });
    return out;
  }

  const api = { categories, makePalettes };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.paletteData = api;
})(globalThis);
