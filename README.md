# DecoTime Kleurboek

Een statische webapp voor de DecoTime 300-markerset. Open `index.html` via een lokale webserver, bijvoorbeeld `python3 -m http.server 4173`, en ga naar `http://localhost:4173`.

Kleurnummers, namen en indicatieve digitale kleurwaarden zijn afkomstig van [JoyInk's DecoTime 300-set](https://joyink.app/nl/markers/sets/decotime-twinmarkers-300-stuks-koffer-770); ze zijn niet onafhankelijk geverifieerd bij de fabrikant. Schermkleuren zijn geen betrouwbare weergave van de inkt op papier. De zoekgroepen zijn benaderingen op basis van naam en digitale kleur, geen officiële classificatie. Een kleur kan in meerdere groepen vallen.

Zoeken naar dennenboom, strand, stromend water of landschap toont suggesties op basis van de kleuren in een palet. Ook een deel van een zoekterm vindt de bijbehorende suggesties. Deze paletten zijn niet handmatig samengesteld of inhoudelijk gecontroleerd voor het onderwerp.

Favorieten, bezit, taal, thema en afgevinkte papieren proeflagen blijven lokaal op het apparaat staan. Wis je browsergegevens, dan verdwijnen ze. De webapp kan na het eerste bezoek offline worden gebruikt.

Test de kleurzoekfunctie met `node --test tests/color-search.test.js`. De Azure Static Web Apps-workflow publiceert de statische bestanden.
