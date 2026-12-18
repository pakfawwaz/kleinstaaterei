// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is surviving as a small state, through marriage, patrons and armies that can turn on you, tense and readable over centuries of one-year turns?
// Date: 2026-12-10
// Static data: eras, rulers, states, tasks, unit types, colonial sites and geography.
'use strict';

const ERAS = [
  { name: 'Late Middle Ages', start: 1356 },
  { name: 'Renaissance & Reformation', start: 1492 },
  { name: 'Age of Absolutism', start: 1618 },
  { name: 'Revolution & Restoration', start: 1789 },
  { name: 'Industrial Age', start: 1850 },
  { name: 'Age of World Wars', start: 1914 },
  { name: 'Modern Age', start: 1946 },
];
const ERA_ECON = [1, 1.4, 2, 3, 5, 9, 18];   // money scale per era
const ERA_POW = [1, 1.6, 2.5, 3.5, 5.5, 11, 24]; // combat power per man of an up-to-date army
const ERA_MOB = [0.008, 0.009, 0.011, 0.014, 0.02, 0.045, 0.012]; // share of people an AI keeps under arms
const ERA_UPKEEP = [15, 20, 28, 40, 65, 120, 220]; // battalion upkeep per year (thousands of coin)
function eraOf(year) { let e = 0; ERAS.forEach((x, i) => { if (year >= x.start) e = i; }); return e; }
function currencyOf(year) { return year < 1873 ? 'fl.' : year < 2002 ? 'M' : '€'; }
function currencyName(year) { return year < 1873 ? 'Gulden' : year < 2002 ? 'Mark' : 'Euro'; }
function mapStyleOf(year) { return year < 1500 ? 0 : year < 1750 ? 1 : year < 1900 ? 2 : 3; }

// Heraldry. tinctures: o or, a argent, g gules, z azure, v vert, s sable, p purpure.
const TINCT = { o: '#d4a52a', a: '#f1ece0', g: '#b0242c', z: '#2d4f93', v: '#2f7a4c', s: '#26211d', p: '#6b3d7a' };
// arms: { f: field, d: division, d2: second tincture, c: charge, cc: charge tincture }

// ---- The ladder of titles. A state climbs one step at a time: the Emperor grants a step until 1806, after that the ruler proclaims it. ----
// lvl orders the steps; from/before are the years a step can be taken; a crown before 1806 needs land outside the Empire, as Prussia had.
const RANKS = [
  { t: 'Lord', state: 'Lordship', lvl: 0 },
  { t: 'Count', state: 'County', lvl: 1 },
  { t: 'Prince', state: 'Principality', lvl: 2 },
  { t: 'Duke', state: 'Duchy', lvl: 3 },
  { t: 'Elector', state: 'Electorate', lvl: 4, from: 1618, before: 1806 },
  { t: 'Grand Duke', state: 'Grand Duchy', lvl: 4, from: 1806 },
  { t: 'King', state: 'Kingdom', lvl: 5, from: 1701 },
];
// where the titles the game starts with sit on that ladder
const RANK_LEVEL = { Lord: 0, Count: 1, Landgrave: 2, Margrave: 2, Marquis: 2, Prince: 2, Duke: 3, Archduke: 4, Elector: 4, 'Grand Duke': 4, King: 5 };
const RANK_STATE_WORD = /^(Lordship|County|Landgraviate|Margraviate|Marquisate|Principality|Princely County|Duchy|Archduchy|Electorate|Grand Duchy|Kingdom) of /;
// ---- The thirteen rulers of 1356 the player can choose ----
const RULERS = {
  lux: { person: 'Wenceslaus', reg: 'I', title: 'Duke', state: 'Duchy of Luxembourg', house: 'Luxembourg', age: 19,
    spouse: 'brb', blurb: 'Young duke, married to the heiress of Brabant. A rich marriage, and a dangerous one.', diff: 'Moderate' },
  wue: { person: 'Eberhard', reg: 'II', title: 'Count', state: 'County of Württemberg', house: 'Württemberg', age: 41,
    spouse: 'minor', blurb: 'The Quarreller. Tough, land-hungry, surrounded by Swabian cities that hate him.', diff: 'Moderate' },
  hol: { person: 'Henry', reg: 'II', title: 'Count', state: 'County of Holstein', house: 'Schauenburg', age: 39,
    spouse: 'minor', blurb: 'Iron Henry. A coast on two seas, Danish kings next door: a navy comes early.', diff: 'Hard' },
  hes: { person: 'Henry', reg: 'II', title: 'Landgrave', state: 'Landgraviate of Hesse', house: 'Hesse', age: 54,
    spouse: 'minor', blurb: 'The Iron Landgrave. Central lands with no sea and powerful archbishops around.', diff: 'Moderate' },
  mei: { person: 'Frederick', reg: 'III', title: 'Margrave', state: 'Margraviate of Meissen', house: 'Wettin', age: 24,
    spouse: 'minor', blurb: 'The Strict. Silver mines in the hills, Bohemia and Brandenburg at the gates.', diff: 'Easy' },
  mec: { person: 'Albert', reg: 'II', title: 'Duke', state: 'Duchy of Mecklenburg', house: 'Mecklenburg', age: 38,
    spouse: 'minor', blurb: 'Newly raised to duke. Baltic ports, Hanseatic towns and Swedish ambitions.', diff: 'Moderate' },
  sav: { person: 'Amadeus', reg: 'VI', title: 'Count', state: 'County of Savoy', house: 'Savoy', age: 22,
    spouse: null, blurb: 'The Green Count. Alpine passes between France and Italy; unmarried.', diff: 'Moderate' },
  jue: { person: 'William', reg: 'I', title: 'Duke', state: 'Duchy of Jülich', house: 'Jülich', age: 57,
    spouse: 'minor', blurb: 'Raised to duke this very year. Small, old and wedged between Cologne and Brabant.', diff: 'Hard' },
  bad: { person: 'Rudolf', reg: 'VI', title: 'Margrave', state: 'Margraviate of Baden', house: 'Zähringen', age: 21,
    spouse: null, blurb: 'Upper Rhine lands facing France. Unmarried and without an heir.', diff: 'Hard' },
  old: { person: 'Conrad', reg: 'I', title: 'Count', state: 'County of Oldenburg', house: 'Oldenburg', age: 47,
    spouse: 'minor', blurb: 'Marsh and moor by the North Sea. Frisian peasants who answer to no one.', diff: 'Hard' },
  nas: { person: 'John', reg: 'I', title: 'Count', state: 'County of Nassau-Dillenburg', house: 'Nassau', age: 17,
    spouse: null, blurb: 'A boy count in iron country. The house will one day wear crowns, if it lives.', diff: 'Very hard' },
  fer: { person: 'Aldobrandino', reg: 'III', title: 'Marquis', state: 'Marquisate of Ferrara', house: 'Este', age: 21,
    spouse: 'minor', blurb: 'Ferrara is held of the Pope, Modena of the Emperor. Venice, Milan and Bologna all want the Po.', diff: 'Hard' },
  mar: { person: 'Engelbert', reg: 'III', title: 'Count', state: 'County of the Mark', house: 'La Marck', age: 23,
    spouse: 'minor', blurb: 'Coal under the fields, Cologne on the border. Slow now, rich later.', diff: 'Hard' },
};

// ---- States of 1356 on the map (the thirteen above are here too) ----
// kind: lay (a ruling house), church (elected prince-bishop or abbot), city, republic.
// offmap: a power outside the Empire. It holds no province and acts only through events (and, later, conquest).
const STATES = [
  { id: 'lux', name: 'Luxembourg', lon: 6.13, lat: 49.61, size: 3, kind: 'lay', lean: 'builder', arms: { f: 'a', d: 'barry', d2: 'z', c: 'lion', cc: 'g' }, lang: 'de' },
  { id: 'wue', name: 'Württemberg', lon: 9.18, lat: 48.78, size: 3, kind: 'lay', lean: 'warlike', arms: { f: 'o', d: 'barry', d2: 's' }, lang: 'de' },
  { id: 'hol', name: 'Holstein', lon: 9.9, lat: 54.1, size: 2, kind: 'lay', lean: 'warlike', arms: { f: 'g', c: 'mullet', cc: 'a' }, lang: 'de' },
  { id: 'hes', name: 'Hesse', lon: 9.48, lat: 51.15, size: 3, kind: 'lay', lean: 'builder', arms: { f: 'z', c: 'lion', cc: 'a' }, lang: 'de' },
  { id: 'mei', name: 'Meissen', lon: 13.47, lat: 51.16, size: 3, kind: 'lay', lean: 'builder', arms: { f: 'o', c: 'lion', cc: 's' }, lang: 'de' },
  { id: 'mec', name: 'Mecklenburg', lon: 11.42, lat: 53.63, size: 3, kind: 'lay', lean: 'warlike', arms: { f: 'o', c: 'bull', cc: 's' }, lang: 'de' },
  { id: 'sav', name: 'Savoy', lon: 5.92, lat: 45.57, size: 3, kind: 'lay', lean: 'diplomat', arms: { f: 'g', d: 'cross', d2: 'a' }, lang: 'fr' },
  { id: 'jue', name: 'Jülich', lon: 6.36, lat: 50.92, size: 2, kind: 'lay', lean: 'builder', arms: { f: 'o', c: 'lion', cc: 's' }, lang: 'de' },
  { id: 'bad', name: 'Baden', lon: 8.24, lat: 48.76, size: 2, kind: 'lay', lean: 'builder', arms: { f: 'o', d: 'bend', d2: 'g' }, lang: 'de' },
  { id: 'old', name: 'Oldenburg', lon: 8.21, lat: 53.14, size: 2, kind: 'lay', lean: 'warlike', arms: { f: 'o', d: 'barry', d2: 'g' }, lang: 'de' },
  { id: 'nas', name: 'Nassau', lon: 8.28, lat: 50.74, size: 2, kind: 'lay', lean: 'diplomat', arms: { f: 'z', c: 'lion', cc: 'o' }, lang: 'de' },
  { id: 'mar', name: 'the Mark', lon: 7.8, lat: 51.68, size: 2, kind: 'lay', lean: 'builder', arms: { f: 'o', d: 'fesschequy', d2: 'g' }, lang: 'de' },

  // the great houses
  { id: 'aut', name: 'Austria', full: 'Duchy of Austria', house: 'Habsburg', lon: 16.37, lat: 48.2, size: 9, kind: 'lay', lean: 'diplomat', major: true, arms: { f: 'g', d: 'fess', d2: 'a' }, lang: 'de' },
  { id: 'boh', name: 'Bohemia', full: 'Kingdom of Bohemia', house: 'Luxembourg-Bohemia', lon: 14.42, lat: 50.08, size: 8, kind: 'lay', lean: 'diplomat', major: true, arms: { f: 'g', c: 'lion', cc: 'a' }, lang: 'cz' },
  { id: 'bav', name: 'Bavaria', full: 'Duchy of Bavaria', house: 'Wittelsbach', lon: 11.57, lat: 48.14, size: 6, kind: 'lay', lean: 'warlike', major: true, arms: { f: 'a', d: 'lozengy', d2: 'z' }, lang: 'de' },
  { id: 'pal', name: 'the Palatinate', full: 'Electoral Palatinate', house: 'Wittelsbach-Palatine', lon: 8.69, lat: 49.41, size: 3, kind: 'lay', lean: 'builder', major: true, arms: { f: 's', c: 'lion', cc: 'o' }, lang: 'de' },
  { id: 'bra', name: 'Brandenburg', full: 'Margraviate of Brandenburg', house: 'Wittelsbach-Brandenburg', lon: 13.4, lat: 52.52, size: 6, kind: 'lay', lean: 'warlike', major: true, arms: { f: 'a', c: 'eagle', cc: 'g' }, lang: 'de' },
  { id: 'sax', name: 'Saxony', full: 'Duchy of Saxe-Wittenberg', house: 'Ascania-Saxony', lon: 12.65, lat: 51.87, size: 2, kind: 'lay', lean: 'builder', arms: { f: 'o', d: 'barry', d2: 's' }, lang: 'de' },
  { id: 'bru', name: 'Brunswick', full: 'Duchy of Brunswick-Lüneburg', house: 'Welf', lon: 10.52, lat: 52.27, size: 4, kind: 'lay', lean: 'warlike', major: true, arms: { f: 'g', c: 'lion', cc: 'o' }, lang: 'de' },
  // princes, counts and lords
  { id: 'brb', name: 'Brabant', full: 'Duchy of Brabant', house: 'Brabant', lon: 4.35, lat: 50.85, size: 3, kind: 'lay', lean: 'builder', arms: { f: 's', c: 'lion', cc: 'o' }, lang: 'nl' },
  { id: 'hld', name: 'Holland', full: 'County of Holland', house: 'Wittelsbach-Holland', lon: 4.6, lat: 52.2, size: 3, kind: 'lay', lean: 'builder', arms: { f: 'o', c: 'lion', cc: 'g' }, lang: 'nl' },
  { id: 'hai', name: 'Hainaut', full: 'County of Hainaut', house: 'Avesnes', lon: 3.95, lat: 50.45, size: 2, kind: 'lay', lean: 'builder', arms: { f: 'o', d: 'quarterly', d2: 's' }, lang: 'fr' },
  { id: 'nam', name: 'Namur', full: 'Margraviate of Namur', house: 'Dampierre-Namur', lon: 4.87, lat: 50.47, size: 1, kind: 'lay', lean: 'builder', arms: { f: 'o', c: 'lion', cc: 's' }, lang: 'fr' },
  { id: 'gel', name: 'Guelders', full: 'Duchy of Guelders', house: 'Wassenberg', lon: 5.86, lat: 51.84, size: 2, kind: 'lay', lean: 'warlike', arms: { f: 'z', c: 'lion', cc: 'o' }, lang: 'nl' },
  { id: 'kle', name: 'Cleves', full: 'County of Cleves', house: 'Cleves', lon: 6.14, lat: 51.79, size: 1, kind: 'lay', lean: 'builder', arms: { f: 'g', d: 'cross', d2: 'o' }, lang: 'de' },
  { id: 'ber', name: 'Berg', full: 'County of Berg', house: 'Jülich-Berg', lon: 7.18, lat: 51.0, size: 1, kind: 'lay', lean: 'builder', arms: { f: 'a', c: 'lion', cc: 'g' }, lang: 'de' },
  { id: 'ben', name: 'Bentheim', full: 'County of Bentheim', house: 'Bentheim', lon: 7.16, lat: 52.3, size: 1, kind: 'lay', lean: 'builder', arms: { f: 'g', c: 'mullet', cc: 'o' }, lang: 'de' },
  { id: 'lip', name: 'Lippe', full: 'Lordship of Lippe', house: 'Lippe', lon: 8.9, lat: 51.94, size: 1, kind: 'lay', lean: 'diplomat', arms: { f: 'a', c: 'mullet', cc: 'g' }, lang: 'de' },
  { id: 'hoy', name: 'Hoya', full: 'County of Hoya', house: 'Hoya', lon: 9.14, lat: 52.8, size: 1, kind: 'lay', lean: 'builder', arms: { f: 'o', c: 'bull', cc: 's' }, lang: 'de' },
  { id: 'lau', name: 'Lauenburg', full: 'Duchy of Saxe-Lauenburg', house: 'Ascania-Lauenburg', lon: 10.6, lat: 53.45, size: 1, kind: 'lay', lean: 'builder', arms: { f: 'o', d: 'barry', d2: 's' }, lang: 'de' },
  { id: 'wer', name: 'Werle', full: 'Lordship of Werle', house: 'Werle', lon: 12.4, lat: 53.6, size: 1, kind: 'lay', lean: 'builder', arms: { f: 'o', c: 'bull', cc: 's' }, lang: 'de' },
  { id: 'pom', name: 'Pomerania', full: 'Duchy of Pomerania', house: 'Griffins', lon: 14.55, lat: 53.43, size: 4, kind: 'lay', lean: 'builder', arms: { f: 'a', c: 'eagle', cc: 'g' }, lang: 'de' },
  { id: 'anh', name: 'Anhalt', full: 'Principality of Anhalt', house: 'Ascania-Anhalt', lon: 12.0, lat: 51.84, size: 1, kind: 'lay', lean: 'builder', arms: { f: 'a', c: 'eagle', cc: 'g' }, lang: 'de' },
  { id: 'mns', name: 'Mansfeld', full: 'County of Mansfeld', house: 'Mansfeld', lon: 11.5, lat: 51.6, size: 1, kind: 'lay', lean: 'builder', arms: { f: 'a', d: 'barry', d2: 'g' }, lang: 'de' },
  { id: 'thu', name: 'Thuringia', full: 'Landgraviate of Thuringia', house: 'Wettin-Thuringia', lon: 11.03, lat: 50.98, size: 2, kind: 'lay', lean: 'builder', arms: { f: 'z', c: 'lion', cc: 'a' }, lang: 'de' },
  { id: 'swb', name: 'Schwarzburg', full: 'County of Schwarzburg', house: 'Schwarzburg', lon: 11.1, lat: 50.72, size: 1, kind: 'lay', lean: 'diplomat', arms: { f: 'z', c: 'lion', cc: 'o' }, lang: 'de' },
  { id: 'hen', name: 'Henneberg', full: 'County of Henneberg', house: 'Henneberg', lon: 10.6, lat: 50.5, size: 1, kind: 'lay', lean: 'builder', arms: { f: 'o', c: 'eagle', cc: 's' }, lang: 'de' },
  { id: 'reu', name: 'Reuss', full: 'Lordship of Plauen', house: 'Reuss', lon: 12.1, lat: 50.6, size: 1, kind: 'lay', lean: 'diplomat', arms: { f: 's', c: 'lion', cc: 'o' }, lang: 'de' },
  { id: 'sil', name: 'Silesia', full: 'Silesian Duchies', house: 'Silesian Piasts', lon: 17.03, lat: 51.11, size: 4, kind: 'lay', lean: 'builder', arms: { f: 'o', c: 'eagle', cc: 's' }, lang: 'de' },
  { id: 'wal', name: 'Waldeck', full: 'County of Waldeck', house: 'Waldeck', lon: 9.06, lat: 51.2, size: 1, kind: 'lay', lean: 'builder', arms: { f: 'o', c: 'mullet', cc: 's' }, lang: 'de' },
  { id: 'kat', name: 'Katzenelnbogen', full: 'County of Katzenelnbogen', house: 'Katzenelnbogen', lon: 7.85, lat: 50.3, size: 1, kind: 'lay', lean: 'builder', arms: { f: 'o', c: 'lion', cc: 'g' }, lang: 'de' },
  { id: 'spo', name: 'Sponheim', full: 'County of Sponheim', house: 'Sponheim', lon: 7.3, lat: 49.85, size: 1, kind: 'lay', lean: 'builder', arms: { f: 'a', d: 'lozengy', d2: 'g' }, lang: 'de' },
  { id: 'lor', name: 'Lorraine', full: 'Duchy of Lorraine', house: 'Lorraine', lon: 6.18, lat: 48.69, size: 3, kind: 'lay', lean: 'diplomat', arms: { f: 'o', d: 'bend', d2: 'g' }, lang: 'fr' },
  { id: 'bar', name: 'Bar', full: 'Duchy of Bar', house: 'Montbéliard', lon: 5.16, lat: 48.77, size: 1, kind: 'lay', lean: 'diplomat', arms: { f: 'z', c: 'crossp', cc: 'o' }, lang: 'fr' },
  { id: 'bur', name: 'Burgundy', full: 'County of Burgundy', house: 'Burgundy', lon: 5.9, lat: 47.1, size: 2, kind: 'lay', lean: 'diplomat', arms: { f: 'z', c: 'lion', cc: 'o' }, lang: 'fr' },
  { id: 'zol', name: 'Nuremberg Burgraviate', full: 'Burgraviate of Nuremberg', house: 'Hohenzollern', lon: 11.58, lat: 49.95, size: 2, kind: 'lay', lean: 'diplomat', arms: { f: 'a', d: 'quarterly', d2: 's' }, lang: 'de' },
  { id: 'fue', name: 'Fürstenberg', full: 'County of Fürstenberg', house: 'Fürstenberg', lon: 8.5, lat: 47.95, size: 1, kind: 'lay', lean: 'builder', arms: { f: 'o', c: 'eagle', cc: 'g' }, lang: 'de' },
  { id: 'tyr', name: 'Tyrol', full: 'County of Tyrol', house: 'Meinhardiner', lon: 11.4, lat: 47.27, size: 2, kind: 'lay', lean: 'builder', arms: { f: 'a', c: 'eagle', cc: 'g' }, lang: 'de' },
  { id: 'gor', name: 'Gorizia', full: 'County of Gorizia', house: 'Meinhardiner-Görz', lon: 13.62, lat: 45.94, size: 1, kind: 'lay', lean: 'builder', arms: { f: 'z', c: 'lion', cc: 'o' }, lang: 'it' },
  { id: 'mil', name: 'Milan', full: 'Lordship of Milan', house: 'Visconti', lon: 9.19, lat: 45.46, size: 5, kind: 'lay', lean: 'warlike', arms: { f: 'a', c: 'tower', cc: 'z' }, lang: 'it' },
  { id: 'sca', name: 'Verona', full: 'Lordship of Verona', house: 'della Scala', lon: 10.99, lat: 45.44, size: 2, kind: 'lay', lean: 'warlike', arms: { f: 'g', c: 'key', cc: 'a' }, lang: 'it' },
  { id: 'gon', name: 'Mantua', full: 'Lordship of Mantua', house: 'Gonzaga', lon: 10.79, lat: 45.16, size: 1, kind: 'lay', lean: 'diplomat', arms: { f: 'o', d: 'barry', d2: 's' }, lang: 'it' },
  { id: 'mon', name: 'Montferrat', full: 'Marquisate of Montferrat', house: 'Palaiologos', lon: 8.2, lat: 45.08, size: 2, kind: 'lay', lean: 'diplomat', arms: { f: 'a', d: 'chief', d2: 'g' }, lang: 'it' },
  // the Church
  { id: 'col', name: 'Cologne', full: 'Archbishopric of Cologne', lon: 7.1, lat: 50.75, size: 2, kind: 'church', lean: 'pious', arms: { f: 'a', d: 'cross', d2: 's' }, lang: 'de' },
  { id: 'mai', name: 'Mainz', full: 'Archbishopric of Mainz', lon: 8.27, lat: 50.0, size: 2, kind: 'church', lean: 'pious', arms: { f: 'g', c: 'wheel', cc: 'a' }, lang: 'de' },
  { id: 'tri', name: 'Trier', full: 'Archbishopric of Trier', lon: 6.75, lat: 49.85, size: 2, kind: 'church', lean: 'pious', arms: { f: 'a', d: 'cross', d2: 'g' }, lang: 'de' },
  { id: 'wur', name: 'Würzburg', full: 'Prince-Bishopric of Würzburg', lon: 9.93, lat: 49.79, size: 2, kind: 'church', lean: 'pious', arms: { f: 'g', d: 'chief', d2: 'a' }, lang: 'de' },
  { id: 'bam', name: 'Bamberg', full: 'Prince-Bishopric of Bamberg', lon: 10.89, lat: 49.89, size: 1, kind: 'church', lean: 'pious', arms: { f: 'o', c: 'lion', cc: 's' }, lang: 'de' },
  { id: 'mag', name: 'Magdeburg', full: 'Archbishopric of Magdeburg', lon: 11.63, lat: 52.13, size: 2, kind: 'church', lean: 'pious', arms: { f: 'g', d: 'perfess', d2: 'a' }, lang: 'de' },
  { id: 'hal', name: 'Halberstadt', full: 'Prince-Bishopric of Halberstadt', lon: 11.05, lat: 51.9, size: 1, kind: 'church', lean: 'pious', arms: { f: 'a', d: 'perpale', d2: 'g' }, lang: 'de' },
  { id: 'hil', name: 'Hildesheim', full: 'Prince-Bishopric of Hildesheim', lon: 9.95, lat: 52.15, size: 1, kind: 'church', lean: 'pious', arms: { f: 'g', d: 'perpale', d2: 'o' }, lang: 'de' },
  { id: 'bre', name: 'Bremen', full: 'Archbishopric of Bremen', lon: 8.95, lat: 53.35, size: 2, kind: 'church', lean: 'pious', arms: { f: 'g', c: 'key', cc: 'a' }, lang: 'de' },
  { id: 'mue', name: 'Münster', full: 'Prince-Bishopric of Münster', lon: 7.63, lat: 51.96, size: 2, kind: 'church', lean: 'pious', arms: { f: 'z', d: 'fess', d2: 'o' }, lang: 'de' },
  { id: 'osn', name: 'Osnabrück', full: 'Prince-Bishopric of Osnabrück', lon: 8.05, lat: 52.27, size: 1, kind: 'church', lean: 'pious', arms: { f: 'a', c: 'wheel', cc: 'g' }, lang: 'de' },
  { id: 'pad', name: 'Paderborn', full: 'Prince-Bishopric of Paderborn', lon: 8.75, lat: 51.72, size: 1, kind: 'church', lean: 'pious', arms: { f: 'g', d: 'cross', d2: 'o' }, lang: 'de' },
  { id: 'utr', name: 'Utrecht', full: 'Prince-Bishopric of Utrecht', lon: 5.12, lat: 52.09, size: 2, kind: 'church', lean: 'pious', arms: { f: 'g', d: 'cross', d2: 'a' }, lang: 'nl' },
  { id: 'lie', name: 'Liège', full: 'Prince-Bishopric of Liège', lon: 5.57, lat: 50.63, size: 2, kind: 'church', lean: 'pious', arms: { f: 'g', c: 'tower', cc: 'o' }, lang: 'fr' },
  { id: 'ful', name: 'Fulda', full: 'Prince-Abbey of Fulda', lon: 9.68, lat: 50.55, size: 1, kind: 'church', lean: 'pious', arms: { f: 'a', d: 'cross', d2: 's' }, lang: 'de' },
  { id: 'spe', name: 'Speyer', full: 'Prince-Bishopric of Speyer', lon: 8.43, lat: 49.32, size: 1, kind: 'church', lean: 'pious', arms: { f: 'a', d: 'cross', d2: 'g' }, lang: 'de' },
  { id: 'kon', name: 'Constance', full: 'Prince-Bishopric of Constance', lon: 9.17, lat: 47.66, size: 1, kind: 'church', lean: 'pious', arms: { f: 'a', d: 'cross', d2: 'g' }, lang: 'de' },
  { id: 'bas', name: 'Basel', full: 'Prince-Bishopric of Basel', lon: 7.59, lat: 47.56, size: 1, kind: 'church', lean: 'pious', arms: { f: 'a', c: 'crossp', cc: 'g' }, lang: 'de' },
  { id: 'pas', name: 'Passau', full: 'Prince-Bishopric of Passau', lon: 13.46, lat: 48.57, size: 1, kind: 'church', lean: 'pious', arms: { f: 'a', c: 'wheel', cc: 'g' }, lang: 'de' },
  { id: 'sal', name: 'Salzburg', full: 'Archbishopric of Salzburg', lon: 13.05, lat: 47.8, size: 2, kind: 'church', lean: 'pious', arms: { f: 'o', d: 'perpale', d2: 'g' }, lang: 'de' },
  { id: 'tre', name: 'Trent', full: 'Prince-Bishopric of Trent', lon: 11.12, lat: 46.07, size: 1, kind: 'church', lean: 'pious', arms: { f: 'a', c: 'eagle', cc: 's' }, lang: 'it' },
  { id: 'aqu', name: 'Aquileia', full: 'Patriarchate of Aquileia', lon: 13.2, lat: 46.06, size: 2, kind: 'church', lean: 'pious', arms: { f: 'z', c: 'eagle', cc: 'o' }, lang: 'it' },
  // Prussia and Livonia (outside the Empire)
  { id: 'teu', name: 'the Teutonic Order', full: 'State of the Teutonic Order', lon: 19.03, lat: 54.04, size: 6, kind: 'church', lean: 'warlike', major: true, arms: { f: 'a', d: 'cross', d2: 's' }, lang: 'de', outside: true },
  { id: 'erm', name: 'Ermland', full: 'Prince-Bishopric of Ermland', lon: 20.48, lat: 54.1, size: 1, kind: 'church', lean: 'pious', arms: { f: 'g', c: 'crossp', cc: 'a' }, lang: 'de', outside: true },
  { id: 'liv', name: 'the Livonian Order', full: 'Livonian Order', lon: 25.27, lat: 57.31, size: 5, kind: 'church', lean: 'warlike', arms: { f: 'a', d: 'cross', d2: 'g' }, lang: 'de', outside: true },
  { id: 'rig', name: 'Riga', full: 'Archbishopric of Riga', lon: 24.1, lat: 56.95, size: 2, kind: 'church', lean: 'pious', arms: { f: 'g', c: 'key', cc: 'a' }, lang: 'de', outside: true },
  { id: 'dor', name: 'Dorpat', full: 'Prince-Bishopric of Dorpat', lon: 26.72, lat: 58.38, size: 1, kind: 'church', lean: 'pious', arms: { f: 'g', c: 'key', cc: 'a' }, lang: 'de', outside: true },
  { id: 'ose', name: 'Ösel-Wiek', full: 'Prince-Bishopric of Ösel-Wiek', lon: 23.54, lat: 58.94, size: 1, kind: 'church', lean: 'pious', arms: { f: 'a', c: 'eagle', cc: 's' }, lang: 'de', outside: true },
  { id: 'cou', name: 'Courland', full: 'Prince-Bishopric of Courland', lon: 21.67, lat: 57.22, size: 1, kind: 'church', lean: 'pious', arms: { f: 'g', c: 'crossp', cc: 'a' }, lang: 'de', outside: true },
  // northern Italy beyond the Empire's line, and Tuscany
  { id: 'ven', name: 'Venice', full: 'Republic of Venice', lon: 12.25, lat: 45.5, size: 4, kind: 'republic', lean: 'builder', major: true, arms: { f: 'z', c: 'lion', cc: 'o' }, lang: 'it', outside: true },
  { id: 'gen', name: 'Genoa', full: 'Republic of Genoa', lon: 8.93, lat: 44.41, size: 3, kind: 'republic', lean: 'builder', arms: { f: 'a', d: 'cross', d2: 'g' }, lang: 'it', outside: true },
  { id: 'flo', name: 'Florence', full: 'Republic of Florence', lon: 11.25, lat: 43.77, size: 3, kind: 'republic', lean: 'builder', arms: { f: 'a', c: 'fleur', cc: 'g' }, lang: 'it', outside: true },
  { id: 'sie', name: 'Siena', full: 'Republic of Siena', lon: 11.33, lat: 43.38, size: 1, kind: 'republic', lean: 'builder', arms: { f: 'a', d: 'perfess', d2: 's' }, lang: 'it', outside: true },
  { id: 'luc', name: 'Lucca', full: 'Republic of Lucca', lon: 10.5, lat: 43.84, size: 1, kind: 'republic', lean: 'builder', arms: { f: 'a', d: 'perfess', d2: 'g' }, lang: 'it', outside: true },
  { id: 'pis', name: 'Pisa', full: 'Republic of Pisa', lon: 10.42, lat: 43.62, size: 1, kind: 'republic', lean: 'builder', arms: { f: 'g', c: 'crossp', cc: 'a' }, lang: 'it', outside: true },
  { id: 'pap', name: 'the Papal lands', full: 'Papal States (Romagna and Bologna)', lon: 11.34, lat: 44.49, size: 3, kind: 'church', lean: 'diplomat', major: true, arms: { f: 'g', c: 'key', cc: 'o' }, lang: 'it', outside: true },
  { id: 'fer', name: 'Ferrara', lon: 11.62, lat: 44.84, size: 2, kind: 'lay', lean: 'diplomat', arms: { f: 'z', c: 'eagle', cc: 'a' }, lang: 'it', outside: true },
  { id: 'cra', name: 'Padua', full: 'Lordship of Padua', house: 'Carrara', lon: 11.88, lat: 45.41, size: 1, kind: 'lay', lean: 'warlike', arms: { f: 'g', c: 'wheel', cc: 'a' }, lang: 'it', outside: true },
  { id: 'mal', name: 'Rimini', full: 'Lordship of Rimini', house: 'Malatesta', lon: 12.57, lat: 44.06, size: 1, kind: 'lay', lean: 'warlike', arms: { f: 'a', d: 'fesschequy', d2: 'g' }, lang: 'it', outside: true },
  // free cities and the Swiss
  { id: 'lub', name: 'Lübeck', full: 'Free City of Lübeck', lon: 10.69, lat: 53.87, size: 1, kind: 'city', lean: 'builder', arms: { f: 'a', d: 'perfess', d2: 'g' }, lang: 'de' },
  { id: 'ham', name: 'Hamburg', full: 'Free City of Hamburg', lon: 9.99, lat: 53.55, size: 1, kind: 'city', lean: 'builder', arms: { f: 'g', c: 'tower', cc: 'a' }, lang: 'de' },
  { id: 'nur', name: 'Nuremberg', full: 'Free City of Nuremberg', lon: 11.08, lat: 49.45, size: 1, kind: 'city', lean: 'builder', arms: { f: 'z', c: 'eagle', cc: 'o' }, lang: 'de' },
  { id: 'ffm', name: 'Frankfurt', full: 'Free City of Frankfurt', lon: 8.68, lat: 50.11, size: 1, kind: 'city', lean: 'builder', arms: { f: 'g', c: 'eagle', cc: 'a' }, lang: 'de' },
  { id: 'aug', name: 'Augsburg', full: 'Free City of Augsburg', lon: 10.9, lat: 48.37, size: 1, kind: 'city', lean: 'builder', arms: { f: 'g', d: 'perpale', d2: 'a' }, lang: 'de' },
  { id: 'ulm', name: 'Ulm', full: 'Free City of Ulm', lon: 9.99, lat: 48.4, size: 1, kind: 'city', lean: 'builder', arms: { f: 's', d: 'perfess', d2: 'a' }, lang: 'de' },
  { id: 'reg', name: 'Regensburg', full: 'Free City of Regensburg', lon: 12.1, lat: 49.02, size: 1, kind: 'city', lean: 'builder', arms: { f: 'g', c: 'key', cc: 'a' }, lang: 'de' },
  { id: 'str', name: 'Strasbourg', full: 'Free City of Strasbourg', lon: 7.75, lat: 48.58, size: 1, kind: 'city', lean: 'builder', arms: { f: 'a', d: 'bend', d2: 'g' }, lang: 'de' },
  { id: 'met', name: 'Metz', full: 'Free City of Metz', lon: 6.18, lat: 49.12, size: 1, kind: 'city', lean: 'builder', arms: { f: 'a', d: 'perpale', d2: 's' }, lang: 'fr' },
  { id: 'swi', name: 'the Swiss', full: 'Swiss Confederacy', lon: 8.31, lat: 47.05, size: 3, kind: 'republic', lean: 'warlike', arms: { f: 'g', c: 'crossp', cc: 'a' }, lang: 'de' },
  // powers outside the Empire: no provinces, only events and their armies
  { id: 'fra', name: 'France', full: 'Kingdom of France', house: 'Valois', lon: 2.35, lat: 48.86, size: 0, kind: 'crown', lean: 'warlike', major: true, foreign: true, offmap: true, men: 30000, arms: { f: 'z', c: 'fleur', cc: 'o' }, lang: 'fr' },
  { id: 'den', name: 'Denmark', full: 'Kingdom of Denmark', house: 'Estridsen', lon: 12.57, lat: 55.68, size: 0, kind: 'crown', lean: 'warlike', major: true, foreign: true, offmap: true, men: 9000, arms: { f: 'o', c: 'lion', cc: 'z' }, lang: 'dk' },
  { id: 'pol', name: 'Poland', full: 'Kingdom of Poland', house: 'Piast', lon: 19.94, lat: 50.06, size: 0, kind: 'crown', lean: 'diplomat', major: true, foreign: true, offmap: true, men: 16000, arms: { f: 'g', c: 'eagle', cc: 'a' }, lang: 'pl' },
  { id: 'hun', name: 'Hungary', full: 'Kingdom of Hungary', house: 'Anjou-Hungary', lon: 19.04, lat: 47.5, size: 0, kind: 'crown', lean: 'warlike', major: true, foreign: true, offmap: true, men: 16000, arms: { f: 'g', d: 'barry', d2: 'a' }, lang: 'hu' },
  { id: 'swe', name: 'Sweden', full: 'Kingdom of Sweden', house: 'Bjälbo', lon: 18.07, lat: 59.33, size: 0, kind: 'crown', lean: 'warlike', major: true, foreign: true, offmap: true, men: 8000, arms: { f: 'z', c: 'crossp', cc: 'o' }, lang: 'de' },
  { id: 'rus', name: 'Novgorod', full: 'Republic of Novgorod', house: 'Rurikids', lon: 30.3, lat: 59.9, size: 0, kind: 'crown', lean: 'warlike', major: true, foreign: true, offmap: true, men: 10000, arms: { f: 'g', c: 'eagle', cc: 'o' }, lang: 'de' },
];
// how an outside power's army grows by age
// how far an AI state may grow, as a multiple of its base limit in config, by era
const CAP_ERA = [1, 1.2, 1.5, 1.8, 2.2, 2.6, 2.6];
const OFFMAP_GROWTH = [1, 1.4, 2, 2.8, 4, 7, 4];

// The Empire's outer border in 1356, as lon/lat: drawn as a dashed line inside the land in play.
const HRE_BORDER = [
  [3.2, 54.0], [3.3, 51.45], [3.75, 51.15], [3.55, 50.75], [3.2, 50.45], [3.2, 50.1], [4.2, 49.95], [4.9, 49.6], [5.05, 49.0],
  [5.0, 48.5], [5.35, 47.95], [5.25, 47.5], [5.3, 46.95], [5.1, 46.4], [4.85, 46.15], [5.15, 45.85], [5.65, 45.55], [5.95, 45.0],
  [6.9, 44.4], [7.0, 44.1], [7.2, 43.65], [7.2, 42.9], [12.0, 42.9], [11.9, 43.3], [12.2, 43.6], [11.8, 44.1], [11.4, 44.3], [11.1, 44.6], [11.3, 45.35], [11.75, 45.85], [12.6, 45.85], [13.0, 45.6], [13.75, 45.55], [14.5, 45.45],
  [15.5, 45.8], [16.05, 46.45], [16.45, 47.05], [17.1, 47.95], [17.55, 48.65], [18.75, 49.45], [18.55, 50.25], [18.15, 50.95],
  [17.6, 51.6], [16.5, 51.95], [15.95, 52.35], [16.3, 53.0], [17.0, 53.6], [17.45, 54.3], [17.4, 55.0], [14.5, 55.25],
  [11.3, 54.65], [10.25, 54.45], [9.9, 54.35], [9.0, 54.3], [8.55, 54.3], [8.3, 54.6], [6.0, 54.3],
];
// The land in play: the Empire, plus Prussia and Livonia in the north-east and northern Italy down to Tuscany.
const PLAY_BORDER = [
  [3.2, 54.0], [3.3, 51.45], [3.75, 51.15], [3.55, 50.75], [3.2, 50.45], [3.2, 50.1], [4.2, 49.95], [4.9, 49.6], [5.05, 49.0],
  [5.0, 48.5], [5.35, 47.95], [5.25, 47.5], [5.3, 46.95], [5.1, 46.4], [4.85, 46.15], [5.15, 45.85], [5.65, 45.55], [5.95, 45.0],
  [6.9, 44.4], [7.0, 44.1], [7.2, 43.65], [7.2, 42.9], [14.2, 42.9], [14.0, 44.6], [14.5, 45.45],
  [15.5, 45.8], [16.05, 46.45], [16.45, 47.05], [17.1, 47.95], [17.55, 48.65], [18.75, 49.45], [18.55, 50.25], [18.15, 50.95],
  [17.6, 51.6], [16.5, 51.95], [15.95, 52.35], [16.3, 53.0], [16.9, 53.45], [17.5, 53.35], [18.2, 53.05], [18.8, 52.95],
  [19.5, 53.1], [20.2, 53.15], [21.0, 53.3], [22.0, 53.5], [22.8, 54.2], [22.9, 55.0], [21.9, 55.4], [21.4, 55.95],
  [21.6, 56.05], [22.5, 56.4], [23.5, 56.35], [24.6, 56.25], [25.6, 56.15], [26.6, 55.75], [27.5, 56.0], [28.1, 56.6],
  [27.8, 57.4], [27.4, 57.9], [27.7, 58.4], [27.4, 58.9], [28.1, 59.3], [28.3, 59.9], [20.5, 59.9], [20.5, 56.6],
  [20.0, 55.6], [17.4, 55.0], [14.5, 55.25], [11.3, 54.65], [10.25, 54.45], [9.9, 54.35], [9.0, 54.3], [8.55, 54.3], [8.3, 54.6], [6.0, 54.3],
];
// labels for the lands beyond the border, by map style (Latin in the old styles)
const OUTSIDE_LANDS = [
  { lon: 3.0, lat: 48.2, old: 'Regnum Franciae', new: 'France' },
  { lon: 9.4, lat: 56.3, old: 'Regnum Daniae', new: 'Denmark' },
  { lon: 14.6, lat: 58.4, old: 'Regnum Sueciae', new: 'Sweden' },
  { lon: 19.6, lat: 51.6, old: 'Regnum Poloniae', new: 'Poland' },
  { lon: 25.2, lat: 54.6, old: 'Magnus Ducatus Lituaniae', new: 'Lithuania' },
  { lon: 18.6, lat: 46.8, old: 'Regnum Hungariae', new: 'Hungary' },
  { lon: 16.6, lat: 44.6, old: 'Regnum Croatiae', new: 'Croatia' },
  { lon: 5.6, lat: 43.75, old: 'Provincia', new: 'Provence' },
];

// Minor lordship titles by kind; minors fill every province no named state takes.
const MINOR_KINDS = [
  { kind: 'lay', fmt: 'County of {}', w: 5 },
  { kind: 'lay', fmt: 'Lordship of {}', w: 3 },
  { kind: 'city', fmt: 'Imperial City of {}', w: 2 },
  { kind: 'church', fmt: 'Prince-Bishopric of {}', w: 1.5 },
  { kind: 'church', fmt: 'Imperial Abbey of {}', w: 1 },
  { kind: 'lay', fmt: 'Barony of {}', w: 1 },
];

// Province names by language: prefix + suffix.
const NAMES = {
  de: { a: ['Alten', 'Neu', 'Hohen', 'Rot', 'Schwarz', 'Wald', 'Kloster', 'Lauen', 'Wolfen', 'Falken', 'Rosen', 'Ehren', 'Hirsch', 'Adler', 'Eichen', 'Linden', 'Stein', 'Mühl', 'Wester', 'Oster', 'Lich', 'Marien', 'Königs', 'Schön', 'Blanken', 'Arns', 'Ravens', 'Isen', 'Sonnen', 'Grafen', 'Weiden', 'Kirch', 'Brunn', 'Gold', 'Hagen', 'Wart', 'Dornen', 'Elm', 'Fels', 'Wiesen'],
        b: ['burg', 'berg', 'stein', 'feld', 'au', 'heim', 'hausen', 'bach', 'dorf', 'tal', 'rode', 'furt', 'eck', 'hagen', 'stadt', 'wald', 'born', 'ingen', 'lingen', 'fels'] },
  fr: { a: ['Beau', 'Mont', 'Ville', 'Roche', 'Château', 'Bel', 'Clair', 'Haute', 'Saint-Ger', 'Val', 'Fon', 'Ver'], b: ['mont', 'ville', 'court', 'fort', 'lieu', 'champ', 'vaux', 'mer', 'gny', 'lles'] },
  nl: { a: ['Bree', 'Zand', 'Ooster', 'Wester', 'Hoog', 'Nieuw', 'Dor', 'Hil', 'Mid', 'Zut'], b: ['dam', 'hoven', 'veen', 'dijk', 'recht', 'wijk', 'loo', 'meer', 'burg', 'hem'] },
  cz: { a: ['Kut', 'Bud', 'Pis', 'Kol', 'Tá', 'Mlad', 'Hrad', 'Lit', 'Jih', 'Pard'], b: ['ín', 'ov', 'ice', 'any', 'bor', 'ná', 'ec', 'lava', 'avá', 'ubice'] },
  pl: { a: ['Gniez', 'Kra', 'Nowy ', 'Stary ', 'Biał', 'Ostr', 'Kal', 'Płoc', 'Sier', 'Łęcz'], b: ['no', 'ów', 'ice', 'sk', 'ystok', 'ica', 'adz', 'yca', 'ów', 'na'] },
  hu: { a: ['Győ', 'Sop', 'Esz', 'Pécs', 'Vesz', 'Kör', 'Szom', 'Tata', 'Pápa', 'Zala'], b: ['r', 'ron', 'tergom', 'vár', 'prém', 'mend', 'bathely', 'bánya', 'egerszeg', 'hely'] },
  it: { a: ['Castel', 'Monte', 'Villa', 'San ', 'Borgo', 'Ponte', 'Rocca', 'Val'], b: ['franco', 'lago', 'rosso', 'verde', 'nuovo', 'alto', 'fiore', 'mare'] },
  dk: { a: ['Hol', 'Ny', 'Ros', 'Vor', 'Ring', 'Skan', 'Hel', 'Ribe'], b: ['borg', 'sted', 'by', 'købing', 'lev', 'rup', 'holm', 'ør'] },
};

// Real city names for capital provinces of named states.
const CAPITAL_NAMES = {
  lux: 'Luxembourg', wue: 'Stuttgart', hol: 'Kiel', hes: 'Kassel', mei: 'Meissen', mec: 'Schwerin', sav: 'Chambéry',
  jue: 'Jülich', bad: 'Baden', old: 'Oldenburg', nas: 'Dillenburg', mar: 'Hamm', aut: 'Vienna', boh: 'Prague', bav: 'Munich',
  pal: 'Heidelberg', bra: 'Berlin', sax: 'Wittenberg', bru: 'Brunswick', col: 'Bonn', mai: 'Mainz', tri: 'Trier',
  wur: 'Würzburg', swi: 'Lucerne', brb: 'Brussels', hld: 'The Hague', lub: 'Lübeck', nur: 'Nuremberg', tyr: 'Innsbruck',
  sal: 'Salzburg', pom: 'Stettin', sil: 'Breslau', lor: 'Nancy', thu: 'Gotha', hai: 'Mons', nam: 'Namur', gel: 'Nijmegen',
  kle: 'Kleve', ber: 'Düsseldorf', ben: 'Bentheim', lip: 'Detmold', hoy: 'Hoya', lau: 'Lauenburg', wer: 'Güstrow',
  anh: 'Dessau', mns: 'Mansfeld', swb: 'Arnstadt', hen: 'Schleusingen', reu: 'Plauen', wal: 'Arolsen', kat: 'Rheinfels',
  spo: 'Kreuznach', bar: 'Bar-le-Duc', bur: 'Dole', zol: 'Bayreuth', fue: 'Donaueschingen', gor: 'Gorizia', mil: 'Milan',
  sca: 'Verona', gon: 'Mantua', mon: 'Casale', teu: 'Marienburg', erm: 'Heilsberg', liv: 'Wenden', rig: 'Riga', dor: 'Dorpat', ose: 'Hapsal',
  cou: 'Pilten', ven: 'Venice', gen: 'Genoa', flo: 'Florence', sie: 'Siena', luc: 'Lucca', pis: 'Pisa', pap: 'Bologna', fer: 'Ferrara', cra: 'Padua', mal: 'Rimini', bam: 'Bamberg', mag: 'Magdeburg', hal: 'Halberstadt', hil: 'Hildesheim',
  bre: 'Stade', mue: 'Münster', osn: 'Osnabrück', pad: 'Paderborn', utr: 'Utrecht', lie: 'Liège', ful: 'Fulda', spe: 'Bruchsal',
  kon: 'Meersburg', bas: 'Porrentruy', pas: 'Passau', tre: 'Trento', aqu: 'Udine', ham: 'Hamburg', ffm: 'Frankfurt',
  aug: 'Augsburg', ulm: 'Ulm', reg: 'Regensburg', str: 'Strasbourg', met: 'Metz',
};

const NAMES_M = ['Johann', 'Heinrich', 'Friedrich', 'Ludwig', 'Wilhelm', 'Karl', 'Otto', 'Albrecht', 'Rudolf', 'Ulrich', 'Konrad', 'Georg', 'Ernst', 'Philipp', 'Maximilian', 'Christian', 'August', 'Moritz', 'Ferdinand', 'Eberhard', 'Adolf', 'Leopold', 'Joseph', 'Franz', 'Anton', 'Gustav'];
const NAMES_F = ['Anna', 'Elisabeth', 'Margarete', 'Katharina', 'Agnes', 'Sophie', 'Maria', 'Johanna', 'Luise', 'Charlotte', 'Amalie', 'Dorothea', 'Helene', 'Mathilde', 'Adelheid', 'Barbara', 'Christine', 'Wilhelmine', 'Theresa', 'Caroline'];
const SURNAMES = ['von Arnim', 'von Bredow', 'von der Schulenburg', 'von Waldburg', 'von Hohenlohe', 'von Stolberg', 'von Erbach', 'von Isenburg', 'von Solms', 'von Leiningen', 'von Wied', 'von Sayn', 'von Bentheim', 'von Lippe', 'von Waldeck', 'von Reuss', 'von Schwarzburg', 'von Castell', 'von Fugger', 'von Thurn', 'Keller', 'Brandt', 'Hartmann', 'Vogel', 'Lindner', 'Kessler', 'Baumann', 'Seidel'];

// ---- Tasks of government. Names by era index 0..6 ('' = not yet). ----
// fits: unit categories that give the fitting-pair bonus when under a ministry covering this task.
const TASKS = [
  { id: 'justice', fits: ['pol'],
    task: ['Justice', 'Justice', 'Justice', 'Justice', 'Justice', 'Justice', 'Justice'],
    min: ['Chancery', 'Chancery', 'Privy Chancery', 'Ministry of Justice', 'Ministry of Justice', 'Ministry of Justice', 'Ministry of Justice'],
    who: ['Chancellor', 'Chancellor', 'Privy Chancellor', 'Minister of Justice', 'Minister of Justice', 'Minister of Justice', 'Minister of Justice'],
    lack: 'Stability falls 3 a year', fitText: 'Gendarmes under justice: +2 stability a year' },
  { id: 'revenue', fits: ['pol'],
    task: ['Revenue', 'Revenue', 'Treasury', 'Finance', 'Finance', 'Finance', 'Finance'],
    min: ['Treasury Chamber', 'Court Chamber', 'Court Chamber', 'Ministry of Finance', 'Ministry of Finance', 'Ministry of Finance', 'Ministry of Finance'],
    who: ['Chamberlain', 'Chamber President', 'Chamber President', 'Minister of Finance', 'Minister of Finance', 'Minister of Finance', 'Minister of Finance'],
    lack: 'Only half of taxes are collected', fitText: 'Customs guards under finance: +6% taxes' },
  { id: 'defence', fits: ['inf', 'cav', 'art', 'arm'],
    task: ['Defence', 'War', 'War', 'War', 'War', 'War', 'Defence'],
    min: ['Marshalcy', 'War Council', 'Court War Council', 'Ministry of War', 'Ministry of War', 'Ministry of War', 'Ministry of Defence'],
    who: ['Marshal', 'War Councillor', 'President of the War Council', 'Minister of War', 'Minister of War', 'Minister of War', 'Minister of Defence'],
    lack: 'Discipline -0.2 and armies cost 25% more', fitText: 'Field army under war: +0.1 discipline, +1 loyalty a year' },
  { id: 'peace', era: 1, fits: ['pol'],
    task: ['', 'Keeping the Peace', 'Police', 'Internal Security', 'Interior', 'Interior', 'Interior'],
    min: ['', 'Office of the Landfriede', 'Police Commission', 'Ministry of Police', 'Ministry of the Interior', 'Ministry of the Interior', 'Ministry of the Interior'],
    who: ['', 'Bailiff-General', 'Police President', 'Minister of Police', 'Minister of the Interior', 'Minister of the Interior', 'Minister of the Interior'],
    lack: 'Unrest rises 4 a year', fitText: 'Police under the interior: -3 unrest a year per battalion, +1 stability' },
  { id: 'church', era: 1, until: 3, fits: [],
    task: ['', 'Church Affairs', 'Consistory', 'Worship', '', '', ''],
    min: ['', 'Church Council', 'Consistory', 'Ministry of Worship', '', '', ''],
    who: ['', 'Superintendent', 'President of the Consistory', 'Minister of Worship', '', '', ''],
    lack: 'Stability falls 2 a year (4 in the Reformation)', fitText: '' },
  { id: 'foreign', era: 1, fits: [],
    task: ['', 'Embassies', 'Foreign Affairs', 'Foreign Affairs', 'Foreign Affairs', 'Foreign Affairs', 'Foreign Affairs'],
    min: ['', 'Privy Council for Embassies', 'Cabinet Ministry', 'Ministry of Foreign Affairs', 'Foreign Office', 'Foreign Office', 'Ministry of Foreign Affairs'],
    who: ['', 'Councillor for Embassies', 'Cabinet Minister', 'Foreign Minister', 'Foreign Secretary', 'Foreign Minister', 'Foreign Minister'],
    lack: 'Other courts accept 20% less often', fitText: '' },
  { id: 'trade', era: 1, fits: ['pol'],
    task: ['', 'Trade & Mint', 'Commerce', 'Commerce', 'Commerce', 'Economy', 'Economy'],
    min: ['', 'Mint Office', 'Commerce College', 'Ministry of Commerce', 'Ministry of Commerce', 'Ministry of Economics', 'Ministry of Economics'],
    who: ['', 'Mint Master', 'President of Commerce', 'Minister of Commerce', 'Minister of Commerce', 'Minister of Economics', 'Minister of Economics'],
    lack: 'Trade and resource income -40%', fitText: 'Customs guards under commerce: +6% taxes' },
  { id: 'navy', era: 1, coast: true, fits: ['ship', 'mar'],
    task: ['', 'Naval Affairs', 'Naval Affairs', 'Naval Affairs', 'Naval Affairs', 'Naval Affairs', 'Naval Affairs'],
    min: ['', 'Admiralty', 'Admiralty', 'Admiralty', 'Ministry of the Navy', 'Ministry of the Navy', 'Naval Staff'],
    who: ['', 'Admiral', 'Lord Admiral', 'Admiral', 'Minister of the Navy', 'Minister of the Navy', 'Chief of Naval Staff'],
    lack: 'No ships can be built; the coast is open to raids', fitText: 'Ships and marines under the navy: naval power +25%' },
  { id: 'colonies', era: 1, needs: 'navy', fits: ['mar'],
    task: ['', 'Overseas Trade', 'Overseas Trade', 'Colonies', 'Colonies', 'Colonies', 'Overseas Territories'],
    min: ['', 'Overseas Company', 'Overseas Company', 'Colonial Office', 'Colonial Office', 'Colonial Ministry', 'Ministry for Overseas Territories'],
    who: ['', 'Company Director', 'Company Director', 'Colonial Secretary', 'Colonial Secretary', 'Colonial Minister', 'Minister for Overseas Territories'],
    lack: 'Colonies cannot be founded and their unrest rises', fitText: 'Marines under colonies: colonial unrest -2 a year' },
  { id: 'learning', era: 2, fits: [],
    task: ['', '', 'Learning', 'Education', 'Education & Science', 'Education & Science', 'Science'],
    min: ['', '', 'Academy', 'Ministry of Education', 'Ministry of Education', 'Ministry of Education', 'Ministry of Science'],
    who: ['', '', 'President of the Academy', 'Minister of Education', 'Minister of Education', 'Minister of Education', 'Minister of Science'],
    lack: 'Research -35%', fitText: '' },
  { id: 'industry', era: 4, fits: [],
    task: ['', '', '', '', 'Railways & Works', 'Industry', 'Industry & Energy'],
    min: ['', '', '', '', 'Ministry of Public Works', 'Ministry of Industry', 'Ministry of Industry'],
    who: ['', '', '', '', 'Minister of Public Works', 'Minister of Industry', 'Minister of Industry'],
    lack: 'Industry grows at half speed', fitText: '' },
  { id: 'welfare', era: 5, fits: ['pol'],
    task: ['', '', '', '', '', 'Labour & Health', 'Social Affairs'],
    min: ['', '', '', '', '', 'Ministry of Labour', 'Ministry of Social Affairs'],
    who: ['', '', '', '', '', 'Minister of Labour', 'Minister of Social Affairs'],
    lack: 'Unrest rises 3 a year and growth slows', fitText: '' },
];

// ---- Battalion types. cat: inf cav art arm pol ship mar. pow: power per man. ----
// look: drawing recipe for the figure (headgear, weapon, mount, vehicle, hull)
const UNITS = [
  { id: 'menatarms', name: 'Men-at-arms', era: 0, cat: 'inf', pow: 1.0, men: 400, look: { hat: 'kettle', arm: 'halberd' } },
  { id: 'pikemen', name: 'Pikemen', era: 0, cat: 'inf', pow: 1.08, men: 400, look: { hat: 'sallet', arm: 'pike' } },
  { id: 'crossbow', name: 'Crossbowmen', era: 0, cat: 'inf', pow: 1.05, men: 400, look: { hat: 'hood', arm: 'crossbow' } },
  { id: 'knights', name: 'Knights', era: 0, cat: 'cav', pow: 3.2, men: 150, look: { hat: 'greathelm', arm: 'lance', mount: 'barded' } },
  { id: 'bombards', name: 'Bombards', era: 0, cat: 'art', pow: 3.5, men: 120, look: { gun: 'bombard' } },
  { id: 'watch', name: 'Town Watch', era: 0, cat: 'pol', pow: 0.5, men: 200, look: { hat: 'cap', arm: 'lantern' } },
  { id: 'landsknecht', name: 'Landsknechts', era: 1, cat: 'inf', pow: 1.55, men: 500, look: { hat: 'beret', arm: 'pike' } },
  { id: 'arquebus', name: 'Arquebusiers', era: 1, cat: 'inf', pow: 1.65, men: 500, look: { hat: 'morion', arm: 'arquebus' } },
  { id: 'reiters', name: 'Reiters', era: 1, cat: 'cav', pow: 3.6, men: 250, look: { hat: 'burgonet', arm: 'pistol', mount: 'horse' } },
  { id: 'culverins', name: 'Culverins', era: 1, cat: 'art', pow: 5, men: 150, look: { gun: 'culverin' } },
  { id: 'carrack', name: 'Carracks', era: 1, cat: 'ship', pow: 1.4, men: 300, look: { hull: 'carrack' } },
  { id: 'galleon', name: 'Galleons', era: 1, cat: 'ship', pow: 2.2, men: 350, look: { hull: 'galleon' } },
  { id: 'musketeers', name: 'Musketeers', era: 2, cat: 'inf', pow: 2.45, men: 600, look: { hat: 'tricorn', arm: 'musket' } },
  { id: 'grenadiers', name: 'Grenadiers', era: 2, cat: 'inf', pow: 2.7, men: 600, look: { hat: 'mitre', arm: 'grenade' } },
  { id: 'dragoons', name: 'Dragoons', era: 2, cat: 'cav', pow: 4.2, men: 400, look: { hat: 'tricorn', arm: 'carbine', mount: 'horse' } },
  { id: 'cuirassiers', name: 'Cuirassiers', era: 2, cat: 'cav', pow: 5, men: 350, look: { hat: 'lobster', arm: 'sabre', mount: 'heavyhorse' } },
  { id: 'fieldguns', name: 'Field Guns', era: 2, cat: 'art', pow: 8, men: 200, look: { gun: 'fieldgun' } },
  { id: 'landreiter', name: 'Landreiter', era: 2, cat: 'pol', pow: 1.2, men: 200, look: { hat: 'tricorn', arm: 'staff', mount: 'pony' } },
  { id: 'seesoldaten', name: 'Sea Soldiers', era: 2, cat: 'mar', pow: 2.4, men: 500, look: { hat: 'cocked', arm: 'boarding' } },
  { id: 'shipline', name: 'Ships of the Line', era: 2, cat: 'ship', pow: 4, men: 600, look: { hull: 'shipline' } },
  { id: 'frigate', name: 'Frigates', era: 2, cat: 'ship', pow: 3, men: 300, look: { hull: 'frigate' } },
  { id: 'lineinf', name: 'Line Infantry', era: 3, cat: 'inf', pow: 3.4, men: 800, look: { hat: 'shako', arm: 'musket' } },
  { id: 'jaeger', name: 'Jäger', era: 3, cat: 'inf', pow: 3.7, men: 700, look: { hat: 'jaegerhat', arm: 'rifle' } },
  { id: 'hussars', name: 'Hussars', era: 3, cat: 'cav', pow: 5.6, men: 500, look: { hat: 'busby', arm: 'sabre', mount: 'horse' } },
  { id: 'horseart', name: 'Horse Artillery', era: 3, cat: 'art', pow: 11, men: 250, look: { gun: 'horsegun' } },
  { id: 'gendarmerie', name: 'Gendarmerie', era: 3, cat: 'pol', pow: 1.8, men: 400, look: { hat: 'bicorne', arm: 'carbine' } },
  { id: 'customs', name: 'Customs Guard', era: 3, cat: 'pol', pow: 1.4, men: 300, look: { hat: 'kepi', arm: 'staff' } },
  { id: 'steamfrig', name: 'Steam Frigates', era: 3, cat: 'ship', pow: 5.5, men: 350, look: { hull: 'steamer' } },
  { id: 'riflemen', name: 'Riflemen', era: 4, cat: 'inf', pow: 5.5, men: 1000, look: { hat: 'pickel', arm: 'rifle' } },
  { id: 'uhlans', name: 'Uhlans', era: 4, cat: 'cav', pow: 7, men: 600, look: { hat: 'czapka', arm: 'lance', mount: 'horse' } },
  { id: 'fieldart', name: 'Field Artillery', era: 4, cat: 'art', pow: 18, men: 300, look: { gun: 'breech' } },
  { id: 'pioneers', name: 'Pioneers', era: 4, cat: 'inf', pow: 5, men: 800, look: { hat: 'pickel', arm: 'spade' } },
  { id: 'police', name: 'State Police', era: 4, cat: 'pol', pow: 2.6, men: 500, look: { hat: 'policeshako', arm: 'baton' } },
  { id: 'seebat', name: 'Marine Battalion', era: 4, cat: 'mar', pow: 5.5, men: 900, look: { hat: 'sailorcap', arm: 'rifle' } },
  { id: 'ironclad', name: 'Ironclads', era: 4, cat: 'ship', pow: 9, men: 400, look: { hull: 'ironclad' } },
  { id: 'cruiser', name: 'Cruisers', era: 4, cat: 'ship', pow: 11, men: 500, look: { hull: 'cruiser' } },
  { id: 'infantry', name: 'Infantry', era: 5, cat: 'inf', pow: 11, men: 1000, look: { hat: 'stahl', arm: 'rifle' } },
  { id: 'mg', name: 'Machine Gunners', era: 5, cat: 'inf', pow: 15, men: 700, look: { hat: 'stahl', arm: 'mg' } },
  { id: 'tanks', name: 'Tanks', era: 5, cat: 'arm', pow: 60, men: 300, look: { veh: 'tankww' } },
  { id: 'heavyart', name: 'Heavy Artillery', era: 5, cat: 'art', pow: 38, men: 400, look: { gun: 'howitzer' } },
  { id: 'cavalry5', name: 'Cavalry', era: 5, cat: 'cav', pow: 9, men: 600, look: { hat: 'stahl', arm: 'carbine', mount: 'horse' } },
  { id: 'dreadnought', name: 'Dreadnoughts', era: 5, cat: 'ship', pow: 30, men: 1000, look: { hull: 'dreadnought' } },
  { id: 'destroyer', name: 'Destroyers', era: 5, cat: 'ship', pow: 16, men: 250, look: { hull: 'destroyer' } },
  { id: 'mechinf', name: 'Mechanized Infantry', era: 6, cat: 'inf', pow: 26, men: 700, look: { veh: 'apc' } },
  { id: 'armour', name: 'Armour', era: 6, cat: 'arm', pow: 110, men: 250, look: { veh: 'mbt' } },
  { id: 'spart', name: 'Self-propelled Artillery', era: 6, cat: 'art', pow: 80, men: 300, look: { veh: 'spg' } },
  { id: 'special', name: 'Special Forces', era: 6, cat: 'inf', pow: 40, men: 400, look: { hat: 'beretmod', arm: 'carbinemod' } },
  { id: 'borderguard', name: 'Border Guard', era: 6, cat: 'pol', pow: 8, men: 500, look: { hat: 'capmod', arm: 'carbinemod' } },
  { id: 'navalinf', name: 'Naval Infantry', era: 6, cat: 'mar', pow: 30, men: 600, look: { hat: 'helmmod', arm: 'carbinemod' } },
  { id: 'missilefrig', name: 'Missile Frigates', era: 6, cat: 'ship', pow: 90, men: 200, look: { hull: 'missilefrig' } },
  { id: 'patrol', name: 'Patrol Boats', era: 6, cat: 'ship', pow: 25, men: 60, look: { hull: 'patrol' } },
];
const UNIT = Object.fromEntries(UNITS.map(u => [u.id, u]));
const CAT_NAME = { inf: 'infantry', cav: 'cavalry', art: 'artillery', arm: 'armour', pol: 'police', ship: 'ships', mar: 'marines' };

// Echelon names by number of battalions (land) or ships (naval).
function echelonOf(n, naval) {
  if (naval) return n <= 1 ? 'Squadron' : n <= 4 ? 'Flotilla' : n <= 9 ? 'Naval Division' : 'Fleet';
  return n <= 1 ? 'Battalion' : n <= 4 ? 'Regiment' : n <= 8 ? 'Brigade' : n <= 16 ? 'Division' : n <= 36 ? 'Corps' : 'Army';
}

// ---- Inventors: fields and what they invent, by era ----
const FIELDS = {
  military: { name: 'Military', inv: ['a better crossbow lock', 'the wheel-lock', 'the socket bayonet', 'the percussion cap', 'the breech-loading rifle', 'the light machine gun', 'night optics'] },
  economy: { name: 'Economy', inv: ['double-entry ledgers', 'the bill of exchange', 'the state bank', 'the joint-stock company', 'the savings bank', 'the cash register', 'the payment card'] },
  industry: { name: 'Industry', inv: ['the water-driven hammer', 'the blast furnace', 'the stocking frame', 'the steam pump', 'the coke furnace', 'the assembly line', 'the industrial robot'] },
  navigation: { name: 'Navigation', inv: ['the sea compass', 'the astrolabe chart', 'the marine chronometer', 'the steam paddle', 'the screw propeller', 'the radio direction finder', 'satellite navigation'] },
  medicine: { name: 'Medicine', inv: ['the plague quarantine', 'the herbal pharmacopoeia', 'smallpox inoculation', 'the vaccine', 'antisepsis', 'the antibiotic', 'the vaccine programme'] },
  admin: { name: 'Administration', inv: ['the land register', 'the printed ordinance', 'cameral science', 'the civil code', 'the census', 'punched-card records', 'the computer registry'] },
};

// ---- Colonial sites: real areas. kinds allowed: t trade post, p port city, s settler colony ----
const SITES = [
  { id: 'senegambia', name: 'Senegambia (Gorée)', lon: -17.4, lat: 14.7, region: 'West Africa', era: 1, kinds: 'tp', val: 1.0 },
  { id: 'goldcoast', name: 'Gold Coast', lon: -1.4, lat: 5.1, region: 'West Africa', era: 1, kinds: 'tp', val: 1.4 },
  { id: 'cameroon', name: 'Cameroon Coast', lon: 9.7, lat: 4.0, region: 'West Africa', era: 4, kinds: 'tp', val: 1.0 },
  { id: 'loango', name: 'Loango Coast', lon: 11.9, lat: -4.8, region: 'West Africa', era: 1, kinds: 'tp', val: 0.9 },
  { id: 'swafrica', name: 'Lüderitz Bay', lon: 15.2, lat: -26.6, region: 'Southern Africa', era: 4, kinds: 'tps', val: 0.8 },
  { id: 'cape', name: 'Cape of Good Hope', lon: 18.4, lat: -33.9, region: 'Southern Africa', era: 2, kinds: 'tps', val: 1.3 },
  { id: 'zanzibar', name: 'Zanzibar Coast', lon: 39.2, lat: -6.2, region: 'East Africa', era: 1, kinds: 'tp', val: 1.2 },
  { id: 'mozambique', name: 'Mozambique Island', lon: 40.7, lat: -15.0, region: 'East Africa', era: 1, kinds: 'tp', val: 1.0 },
  { id: 'madagascar', name: 'Madagascar', lon: 49.4, lat: -18.1, region: 'East Africa', era: 2, kinds: 'tps', val: 0.9 },
  { id: 'mauritius', name: 'Mauritius', lon: 57.5, lat: -20.2, region: 'Indian Ocean', era: 2, kinds: 'tps', val: 1.0 },
  { id: 'surat', name: 'Surat (Gujarat)', lon: 72.8, lat: 21.2, region: 'India', era: 1, kinds: 'tp', val: 1.6 },
  { id: 'goa', name: 'Malabar Coast (Goa)', lon: 73.8, lat: 15.5, region: 'India', era: 1, kinds: 'tp', val: 1.7 },
  { id: 'calicut', name: 'Calicut', lon: 75.8, lat: 11.25, region: 'India', era: 1, kinds: 'tp', val: 1.5 },
  { id: 'tranquebar', name: 'Coromandel (Tranquebar)', lon: 79.8, lat: 11.0, region: 'India', era: 1, kinds: 'tp', val: 1.3 },
  { id: 'ceylon', name: 'Ceylon', lon: 79.9, lat: 6.9, region: 'India', era: 1, kinds: 'tp', val: 1.5 },
  { id: 'bengal', name: 'Bengal (Hooghly)', lon: 88.4, lat: 22.9, region: 'India', era: 2, kinds: 'tp', val: 1.8 },
  { id: 'malacca', name: 'Malacca', lon: 102.2, lat: 2.2, region: 'East Indies', era: 1, kinds: 'tp', val: 1.8 },
  { id: 'java', name: 'Java (Batavia)', lon: 106.8, lat: -6.2, region: 'East Indies', era: 2, kinds: 'tp', val: 1.7 },
  { id: 'spice', name: 'Spice Islands (Banda)', lon: 129.9, lat: -4.5, region: 'East Indies', era: 1, kinds: 'tp', val: 2.0 },
  { id: 'macau', name: 'Pearl River (Macau)', lon: 113.5, lat: 22.2, region: 'China & Japan', era: 1, kinds: 'tp', val: 1.9 },
  { id: 'formosa', name: 'Formosa', lon: 120.2, lat: 23.0, region: 'China & Japan', era: 2, kinds: 'tp', val: 1.3 },
  { id: 'nagasaki', name: 'Nagasaki (Dejima)', lon: 129.9, lat: 32.7, region: 'China & Japan', era: 1, kinds: 't', val: 1.6 },
  { id: 'kiautschou', name: 'Kiautschou Bay', lon: 120.3, lat: 36.1, region: 'China & Japan', era: 4, kinds: 'tp', val: 1.2 },
  { id: 'newguinea', name: 'New Guinea Coast', lon: 147.0, lat: -6.0, region: 'Pacific', era: 4, kinds: 'tp', val: 0.8 },
  { id: 'samoa', name: 'Samoa', lon: -171.8, lat: -13.8, region: 'Pacific', era: 4, kinds: 'tp', val: 0.7 },
  { id: 'stthomas', name: 'St. Thomas', lon: -64.9, lat: 18.3, region: 'Caribbean', era: 2, kinds: 'tp', val: 1.2 },
  { id: 'tobago', name: 'Tobago', lon: -60.7, lat: 11.2, region: 'Caribbean', era: 2, kinds: 'tps', val: 1.1 },
  { id: 'curacao', name: 'Curaçao', lon: -68.9, lat: 12.2, region: 'Caribbean', era: 2, kinds: 'tp', val: 1.2 },
  { id: 'guiana', name: 'Guiana Coast', lon: -55.2, lat: 5.8, region: 'South America', era: 2, kinds: 'tps', val: 1.2 },
  { id: 'venezuela', name: 'Venezuela Coast (Coro)', lon: -69.7, lat: 11.4, region: 'South America', era: 1, kinds: 'tps', val: 1.1 },
  { id: 'pernambuco', name: 'Pernambuco', lon: -34.9, lat: -8.0, region: 'South America', era: 1, kinds: 'tps', val: 1.3 },
  { id: 'santacatarina', name: 'Santa Catarina', lon: -49.0, lat: -26.9, region: 'South America', era: 3, kinds: 'ps', val: 1.1 },
  { id: 'plata', name: 'Río de la Plata', lon: -58.4, lat: -34.6, region: 'South America', era: 2, kinds: 'tps', val: 1.2 },
  { id: 'hudson', name: 'Hudson Valley', lon: -74.0, lat: 40.7, region: 'North America', era: 2, kinds: 'tps', val: 1.4 },
  { id: 'delaware', name: 'Delaware Bay', lon: -75.3, lat: 39.6, region: 'North America', era: 2, kinds: 'tps', val: 1.2 },
  { id: 'newfoundland', name: 'Newfoundland', lon: -52.7, lat: 47.6, region: 'North America', era: 1, kinds: 'ts', val: 0.8 },
  { id: 'texas', name: 'Texas Hill Country', lon: -97.0, lat: 28.6, region: 'North America', era: 3, kinds: 's', val: 1.0 },
];
const SITE = Object.fromEntries(SITES.map(s => [s.id, s]));
const KIND_NAME = { t: 'Trade post', p: 'Port city', s: 'Settler colony' };
const STAGES = ['Colony', 'Crown Colony', 'Protectorate', 'Dominion', 'Vassal State'];
const RIVAL_POWERS = [
  { id: 'Portugal', from: 1490, c: '#3d7a3d' }, { id: 'Spain', from: 1500, c: '#c9a227' }, { id: 'the Dutch', from: 1595, c: '#d0702a', state: 'hld', flag: 'dutchRepublic' },
  { id: 'England', from: 1600, c: '#a33' }, { id: 'France', from: 1620, c: '#2d4f93', state: 'fra' }, { id: 'Denmark', from: 1620, c: '#8a2433', state: 'den' },
  { id: 'Sweden', from: 1640, c: '#3a6db0', state: 'swe' }, { id: 'Prussia', from: 1690, c: '#444', state: 'bra' }, { id: 'Belgium', from: 1880, c: '#b8860b' },
];

// ---- Geography of the Empire map (lon, lat). Seas are polygons; islands are land inside them. ----
const MAP_BOUNDS = { lon0: 2.0, lon1: 28.4, lat0: 43.2, lat1: 59.8 };
const SEAS = [
  { name: 'North Sea', pts: [[2, 59.8], [5.0, 59.8], [5.2, 59.0], [5.6, 58.6], [6.6, 58.1], [7.8, 58.05], [8.6, 58.3], [9.6, 58.95], [10.3, 59.3], [10.5, 59.8], [11.0, 59.8], [11.1, 59.1], [11.6, 58.3], [11.8, 57.7], [12.1, 57.2], [12.6, 56.6], [12.45, 56.3], [12.7, 56.05], [12.85, 55.6], [12.6, 55.65], [12.6, 56.05], [12.0, 56.1], [11.5, 56.0], [10.9, 56.45], [10.6, 57.0], [10.5, 57.6], [9.9, 57.55], [9.4, 57.15], [8.6, 57.1], [8.2, 56.65], [8.25, 56.4], [8.15, 56.1], [8.4, 55.5], [8.55, 55.1], [8.35, 54.9], [8.95, 54.5], [8.6, 54.35], [8.85, 54.0], [8.7, 53.87], [8.55, 53.55], [8.1, 53.5], [7.2, 53.65], [7.2, 53.35], [6.6, 53.45], [5.9, 53.38], [5.4, 53.2], [4.75, 52.95], [4.6, 52.46], [4.27, 52.1], [4.1, 51.98], [3.7, 51.6], [3.55, 51.45], [2.9, 51.23], [2.37, 51.05], [2, 51.0]] },
  { name: 'Baltic Sea', pts: [[10.9, 56.45], [10.25, 56.15], [9.9, 55.85], [9.55, 55.7], [9.5, 55.5], [9.45, 55.05], [9.45, 54.8], [10.0, 54.6], [10.2, 54.4], [10.8, 54.35], [11.1, 54.45], [10.85, 53.95], [11.45, 53.9], [12.1, 54.17], [12.5, 54.45], [13.1, 54.3], [13.4, 54.62], [13.75, 54.2], [14.0, 54.0], [14.5, 53.95], [15.57, 54.18], [16.9, 54.6], [17.55, 54.76], [18.4, 54.75], [18.6, 54.55], [18.65, 54.35], [19.3, 54.35], [19.9, 54.55], [20.3, 54.7], [20.0, 54.95], [21.1, 54.95], [21.1, 55.7], [21.05, 56.1], [21.0, 56.5], [21.2, 57.0], [21.6, 57.4], [22.6, 57.75], [23.2, 57.1], [23.8, 56.98], [24.1, 57.05], [24.4, 57.3], [24.35, 58.0], [24.5, 58.38], [23.6, 58.55], [23.5, 59.0], [23.5, 59.25], [24.0, 59.35], [24.75, 59.45], [25.6, 59.55], [26.5, 59.45], [27.5, 59.42], [28.0, 59.45], [28.4, 59.55], [28.4, 59.8], [18.8, 59.8], [18.4, 59.4], [18.9, 59.1], [17.9, 58.75], [16.7, 58.5], [16.5, 57.8], [16.6, 57.25], [16.35, 56.65], [15.85, 56.1], [15.5, 56.15], [14.6, 56.05], [14.3, 55.6], [14.2, 55.4], [13.0, 55.35], [12.85, 55.6], [12.7, 56.05], [12.6, 55.65], [12.3, 55.3], [11.9, 55.2], [11.2, 55.25], [11.1, 55.45], [11.0, 55.7], [11.5, 56.0], [10.9, 56.45]] },
  { name: 'Adriatic Sea', pts: [[13.95, 43.2], [13.6, 43.55], [13.1, 43.85], [12.6, 44.05], [12.3, 44.4], [12.4, 44.85], [12.3, 45.2], [12.4, 45.45], [12.9, 45.65], [13.5, 45.75], [13.8, 45.6], [13.6, 45.3], [13.75, 44.95], [13.95, 44.85], [14.1, 45.2], [14.45, 45.33], [14.9, 45.0], [15.3, 44.4], [15.6, 44.0], [16.2, 43.5], [16.9, 43.2]] },
  { name: 'Ligurian Sea', pts: [[2.9, 43.2], [3.2, 43.3], [3.6, 43.4], [4.2, 43.5], [4.8, 43.4], [5.3, 43.3], [5.9, 43.2], [6.5, 43.2], [6.8, 43.4], [7.1, 43.55], [7.4, 43.73], [7.9, 43.8], [8.3, 44.1], [8.6, 44.33], [8.95, 44.42], [9.4, 44.25], [9.85, 44.07], [10.2, 43.9], [10.32, 43.55], [10.5, 43.2]] },
];
const ISLANDS = [
  [[9.7, 55.5], [10.1, 55.6], [10.6, 55.45], [10.8, 55.2], [10.6, 55.0], [10.1, 55.05], [9.75, 55.25]],
  [[11.0, 54.85], [11.5, 54.65], [12.0, 54.6], [12.1, 54.85], [11.6, 54.95], [11.0, 54.95]],
  [[14.7, 55.3], [15.15, 55.15], [14.85, 54.98], [14.7, 55.1]],
  [[18.1, 57.25], [18.3, 57.0], [18.75, 57.4], [19.1, 57.85], [18.8, 57.95], [18.4, 57.7]],
  [[16.4, 56.2], [16.6, 56.3], [17.05, 57.2], [16.95, 57.35], [16.55, 56.75]],
  [[21.85, 58.3], [22.3, 58.6], [23.0, 58.6], [23.35, 58.45], [22.9, 58.25], [22.1, 57.92], [21.95, 58.1]],
  [[22.15, 58.9], [22.6, 59.08], [23.0, 58.85], [22.6, 58.7], [22.3, 58.75]],
];
const RIVERS = [
  { name: 'Rhine', pts: [[9.5, 46.7], [9.55, 47.2], [9.6, 47.5], [9.0, 47.65], [8.6, 47.6], [7.6, 47.55], [7.55, 48.0], [7.8, 48.6], [8.2, 49.0], [8.45, 49.5], [8.3, 50.0], [7.8, 50.1], [7.6, 50.35], [7.1, 50.75], [6.95, 50.95], [6.75, 51.3], [6.6, 51.75], [6.1, 51.85], [5.0, 51.8], [4.3, 51.9]] },
  { name: 'Danube', pts: [[8.2, 47.95], [9.0, 48.1], [10.0, 48.4], [11.0, 48.75], [12.1, 49.0], [13.0, 48.7], [13.45, 48.57], [14.3, 48.3], [15.3, 48.25], [16.4, 48.2], [17.1, 48.1], [18.0, 47.75], [18.9, 47.8], [19.05, 47.5], [19.0, 46.5], [18.9, 45.6], [19.3, 45.0], [20.3, 44.8], [21.5, 44.7], [22.5, 44.6]] },
  { name: 'Elbe', pts: [[15.6, 50.7], [15.8, 50.2], [15.0, 50.1], [14.4, 50.35], [14.0, 50.65], [13.75, 51.05], [13.47, 51.16], [13.0, 51.56], [12.65, 51.87], [12.25, 51.85], [11.63, 52.13], [11.9, 52.6], [11.5, 53.0], [10.8, 53.3], [10.0, 53.55], [9.5, 53.6], [8.7, 53.87]] },
  { name: 'Oder', pts: [[17.6, 49.6], [17.9, 50.0], [17.9, 50.65], [17.0, 51.1], [16.0, 51.5], [15.6, 51.9], [14.6, 52.35], [14.3, 52.8], [14.5, 53.4], [14.25, 53.85]] },
  { name: 'Weser', pts: [[9.65, 51.4], [9.4, 51.85], [9.15, 52.25], [9.1, 52.8], [8.8, 53.08], [8.55, 53.55]] },
  { name: 'Main', pts: [[11.8, 50.0], [10.9, 49.9], [10.2, 50.05], [9.9, 49.8], [9.5, 49.75], [9.15, 49.95], [8.95, 50.1], [8.3, 50.0]] },
  { name: 'Moselle', pts: [[6.8, 47.9], [6.2, 48.7], [6.15, 49.1], [6.4, 49.5], [6.65, 49.75], [7.0, 49.9], [7.6, 50.35]] },
  { name: 'Vistula', pts: [[19.9, 50.05], [21.0, 50.6], [21.6, 51.5], [21.0, 52.25], [19.5, 52.6], [18.6, 53.0], [18.8, 53.5], [18.9, 54.3]] },
  { name: 'Ems', pts: [[8.4, 51.8], [7.6, 52.1], [7.3, 52.3], [7.3, 53.0], [7.2, 53.35]] },
  { name: 'Inn', pts: [[10.0, 46.5], [11.4, 47.27], [12.2, 47.6], [12.9, 48.2], [13.45, 48.57]] },
  { name: 'Meuse', pts: [[5.6, 48.1], [5.5, 48.9], [4.85, 49.75], [4.8, 50.4], [5.6, 50.6], [5.7, 51.2], [5.8, 51.7], [5.0, 51.8]] },
  { name: 'Po', pts: [[7.1, 44.7], [7.7, 45.05], [8.5, 45.1], [9.2, 45.05], [9.7, 45.05], [10.4, 44.95], [11.0, 44.95], [11.6, 44.9], [12.4, 44.95]] },
  { name: 'Adige', pts: [[10.5, 46.8], [11.15, 46.5], [11.12, 46.07], [11.0, 45.55], [11.0, 45.44], [11.8, 45.2], [12.3, 45.15]] },
  { name: 'Arno', pts: [[11.7, 43.8], [11.25, 43.77], [10.6, 43.7], [10.3, 43.68]] },
  { name: 'Neman', pts: [[25.9, 54.0], [24.9, 54.9], [23.9, 54.9], [23.0, 55.05], [22.0, 55.07], [21.3, 55.3]] },
  { name: 'Daugava', pts: [[28.4, 55.85], [26.5, 55.9], [25.3, 56.5], [24.1, 57.0]] },
  { name: 'Pregel', pts: [[22.3, 54.6], [21.2, 54.65], [20.5, 54.7]] },
];
// Mountains: [lon, lat, radius in degrees, height 0..1]
const MOUNTAINS = [
  [6.6, 45.4, 0.75, 1], [7.4, 45.9, 0.7, 1], [8.3, 46.4, 0.7, 1], [9.4, 46.5, 0.7, 1], [10.4, 46.7, 0.65, 1], [11.5, 46.9, 0.6, 1],
  [12.6, 47.0, 0.6, 1], [13.8, 47.2, 0.6, 0.9], [15.0, 47.4, 0.5, 0.7], [6.3, 46.9, 0.35, 0.6], [7.0, 48.2, 0.35, 0.55],
  [8.2, 48.2, 0.4, 0.55], [10.6, 51.75, 0.25, 0.6], [12.9, 50.5, 0.45, 0.55], [13.4, 49.0, 0.5, 0.5], [15.8, 50.65, 0.4, 0.6],
  [19.4, 49.3, 0.55, 0.8], [10.8, 50.6, 0.3, 0.45], [8.0, 50.9, 0.3, 0.4], [6.6, 50.3, 0.35, 0.4],
  [7.0, 44.3, 0.55, 0.85], [8.9, 44.55, 0.35, 0.55], [9.8, 44.4, 0.35, 0.6], [10.6, 44.2, 0.35, 0.65], [11.4, 43.95, 0.35, 0.6],
  [12.2, 43.7, 0.4, 0.6], [13.0, 43.35, 0.4, 0.7], [21.0, 49.2, 0.55, 0.65], [15.6, 44.7, 0.5, 0.6], [8.3, 59.4, 0.9, 0.6],
];
// Resource spots: [resource, lon, lat, radius]
const RESOURCE_SPOTS = [
  ['coal', 7.2, 51.45, 0.6], ['coal', 6.95, 49.3, 0.35], ['coal', 18.8, 50.3, 0.5], ['coal', 12.5, 50.7, 0.35], ['coal', 14.1, 50.1, 0.3], ['coal', 6.1, 50.8, 0.3], ['coal', 5.6, 50.6, 0.3],
  ['iron', 8.0, 50.85, 0.4], ['iron', 11.9, 49.4, 0.4], ['iron', 14.9, 47.5, 0.4], ['iron', 6.0, 49.3, 0.45], ['iron', 10.6, 51.8, 0.3],
  ['silver', 13.3, 50.9, 0.35], ['silver', 15.27, 49.95, 0.3], ['silver', 11.7, 47.35, 0.3], ['silver', 10.4, 51.8, 0.25],
  ['salt', 10.4, 53.25, 0.3], ['salt', 13.1, 47.7, 0.35], ['salt', 11.97, 51.48, 0.3], ['salt', 20.0, 50.0, 0.4],
  ['wool', 11.25, 43.77, 0.45], ['wool', 9.19, 45.46, 0.35], ['iron', 9.4, 45.9, 0.3], ['salt', 12.3, 45.3, 0.3],
  ['wool', 3.4, 51.0, 0.6], ['wool', 4.5, 50.9, 0.4], ['wool', 10.0, 48.4, 0.4], ['wool', 12.9, 50.8, 0.35],
];
const RESOURCE_INFO = {
  grain: 'Grain: +0.2% growth', wine: 'Wine: +10% trade income', wool: 'Wool & cloth: +15% trade income', timber: 'Timber: ships cost 20% less',
  salt: 'Salt: +20% trade income', silver: 'Silver: +15% wealth before 1650', iron: 'Iron: battalions cost 15% less; +30% industry', coal: 'Coal: +60% industry after 1760',
};

// ---- World chart polygons (lon, lat), coarse. ----
const WORLD = {
  land: [
    [[-166, 68], [-156, 71], [-140, 70], [-125, 70], [-110, 68], [-95, 68], [-85, 70], [-80, 63], [-94, 59], [-90, 57], [-82, 55], [-79, 51], [-77, 56], [-77, 61], [-71, 61], [-65, 60], [-61, 56], [-57, 52], [-60, 47], [-66, 45], [-70, 43], [-70, 41.5], [-74, 40.5], [-76, 38], [-76, 35], [-80, 32], [-81, 30], [-80, 26], [-81.5, 25.5], [-82.5, 28], [-84, 30], [-89, 30], [-94, 29.5], [-97, 27.5], [-97.5, 25], [-97, 21], [-95, 18.5], [-91, 19], [-90.5, 21], [-87, 21.5], [-88, 17], [-84, 15.5], [-83.5, 11], [-81.5, 9], [-79.5, 9.5], [-77.5, 8.5], [-78.5, 7], [-80, 7.5], [-81, 8], [-85.5, 10], [-87.5, 13], [-92, 14.5], [-96, 15.7], [-101.5, 17.5], [-105.5, 20.5], [-105.5, 23], [-109, 26], [-112, 29], [-114.7, 31.7], [-112.5, 27], [-110, 23], [-112, 25], [-114.5, 28], [-115.8, 30.4], [-117, 32.5], [-120.5, 34.5], [-122.5, 37.5], [-124, 40.5], [-124, 46], [-123, 48.5], [-127, 50.5], [-131, 54], [-135, 57.5], [-140, 59.7], [-147, 60.5], [-152, 59], [-158, 57], [-162, 55], [-157, 58.5], [-162, 60], [-165, 62.5], [-164.5, 64.5], [-168, 65.5]],
    [[-77.5, 8.5], [-75.5, 10.5], [-72, 11.8], [-71.5, 10.5], [-68, 10.5], [-64, 10.7], [-61.5, 10.5], [-60, 8.5], [-57, 6], [-52, 5], [-50, 1.5], [-48.5, -1], [-44, -2.5], [-39, -3.5], [-35, -5.5], [-35, -9], [-38.5, -13], [-39, -17], [-41, -22], [-44, -23], [-48.5, -26], [-48.5, -28.5], [-52, -32], [-54, -34.5], [-57.5, -35], [-57, -38], [-62, -39], [-65, -41], [-64, -42.5], [-65.5, -45], [-67.5, -46.5], [-66, -48], [-68.5, -50], [-69, -52], [-68.5, -54.8], [-71.5, -54], [-74.5, -52], [-75.5, -48], [-74, -44], [-73.5, -40], [-73.2, -37], [-71.5, -33], [-71.3, -28], [-70.5, -23], [-70.2, -18.5], [-72, -17], [-76, -14], [-78.5, -9], [-81.2, -5.5], [-80, -2.5], [-80.5, 0], [-78.5, 2], [-77.5, 4], [-77.4, 7]],
    [[-17, 21], [-16.5, 24], [-14.5, 26.2], [-13, 27.8], [-9.8, 30], [-9.6, 32.5], [-6.8, 34], [-5.9, 35.8], [-2, 35.1], [3, 36.8], [10, 37.2], [11, 35.5], [10.2, 34], [11.5, 33.1], [15.3, 32.3], [19, 30.3], [20, 32], [23, 32.6], [25, 31.7], [29, 30.9], [32.3, 31.3], [33.5, 28], [35.5, 24], [37.5, 18.5], [39.5, 15.5], [43.2, 12.7], [44, 10.5], [51.2, 11.8], [51, 10.4], [48, 4.5], [44, -0.5], [40.5, -2.5], [39.2, -5], [39.5, -8.5], [40.5, -10.5], [40.5, -15], [35.5, -21.5], [35.5, -24], [32.9, -26], [32.5, -28.5], [30, -31.3], [27.5, -33.5], [25, -34], [22, -34.2], [20, -34.8], [18.4, -34.2], [18, -32], [16.5, -28.6], [15, -26.5], [14.5, -22], [11.8, -17], [12.3, -13.5], [13.7, -10.5], [13.2, -8.7], [12.2, -6], [11.8, -4], [9.4, -1], [9.5, 1], [9.7, 3.8], [8.5, 4.5], [6, 4.3], [4, 6.4], [1.5, 6.1], [-2, 4.8], [-4.5, 5.2], [-7.5, 4.4], [-11, 6.8], [-13.3, 8.5], [-15, 10.8], [-16.7, 12.5], [-17.2, 14.7], [-16.3, 19], [-16.5, 21]],
    [[-9.5, 43.2], [-8.9, 42], [-9.4, 39], [-8.9, 37], [-6.2, 36.4], [-5.5, 36.0], [-4.4, 36.7], [-2, 36.8], [-0.4, 38.4], [0.2, 39.6], [0.9, 41], [3.2, 42], [3.1, 43.1], [4.8, 43.4], [7.5, 43.8], [8.8, 44.4], [10.3, 43.6], [11.2, 42.4], [12.5, 41.5], [14.2, 40.8], [15.7, 40.0], [15.6, 38.2], [16.6, 38.5], [17.1, 39.0], [16.5, 39.6], [17.2, 40.4], [18.5, 40.1], [17.9, 40.7], [16, 41.9], [14.5, 42.1], [13.5, 43.6], [12.3, 44.6], [12.4, 45.5], [13.7, 45.7], [14.6, 45.2], [15.2, 44.2], [16.5, 43.5], [18, 42.6], [19.5, 41.8], [19.4, 40.4], [20.2, 39.5], [21.1, 38.3], [22.1, 37.0], [22.5, 36.4], [23.2, 36.4], [23, 37.5], [24, 38.2], [22.9, 40.5], [24.3, 40.8], [26, 40.8], [26.6, 40.2], [26.2, 39.4], [26.9, 38.4], [27.4, 37.1], [28.2, 36.7], [29.6, 36.2], [30.6, 36.8], [32.5, 36.1], [34.6, 36.8], [36.2, 36.6], [35.8, 35.4], [35.9, 34.3], [35.0, 32.8], [34.3, 31.3], [34.9, 29.5], [35.2, 28], [37, 25], [39, 21.5], [41, 18], [42.8, 15.2], [43.3, 12.7], [45, 12.8], [48.5, 14], [52, 15.5], [55.2, 17.4], [57.4, 18.9], [59.8, 22.5], [58.5, 23.6], [56.4, 24.9], [56.1, 26.2], [54.5, 24.3], [51.6, 24.3], [50.8, 25.3], [50.1, 26.8], [48.6, 28], [48, 30], [50, 30.2], [51.5, 27.9], [54.7, 26.5], [56.4, 27.1], [57.3, 25.8], [61.6, 25.2], [66.6, 25.4], [67.5, 24], [68.7, 23.2], [70.2, 22.5], [72.6, 21.4], [72.8, 19], [73.4, 16], [74.4, 14], [75.6, 11.5], [76.5, 9], [77.5, 8], [78.2, 8.9], [79.3, 10.3], [79.9, 11.9], [80.3, 15.6], [81.3, 16.4], [82.3, 17], [84.9, 19.3], [87, 21.5], [88.7, 21.6], [90.5, 22.4], [91.8, 22.3], [92.4, 20.7], [94.3, 18.2], [94.5, 16.2], [97.6, 16.5], [97.7, 15], [98.5, 13], [98.3, 11], [98.7, 8.4], [100.3, 6.3], [101, 4], [103.4, 1.4], [104.2, 1.4], [103.5, 4.5], [102.2, 6.2], [100.5, 8.3], [99.9, 9.8], [100.1, 13.3], [100.9, 13.4], [102.6, 12.2], [104.9, 10.4], [105, 8.6], [106.7, 10.4], [109.2, 11.6], [109.3, 13.4], [108.3, 16.1], [106.7, 17.5], [105.7, 18.9], [106.7, 20.7], [108.3, 21.6], [110.4, 21.2], [110.4, 20.3], [111, 21.5], [113.5, 22.2], [116.5, 22.9], [119.3, 25.4], [119.9, 26.6], [121.5, 28.6], [121.9, 30.8], [120.7, 32.5], [119.2, 34.7], [120.3, 36.1], [122.5, 37.4], [121.6, 37.5], [119, 37.2], [118.9, 38.4], [117.6, 38.9], [118, 39.2], [119.5, 39.9], [121, 40.8], [122.3, 40.5], [121.4, 39.1], [122.2, 39.2], [124.3, 39.9], [125.2, 38], [126.7, 37.4], [126.4, 34.6], [127.5, 34.6], [129.2, 35.1], [129.4, 36.8], [128.4, 38.7], [127.5, 39.8], [129.7, 40.9], [130.6, 42.4], [133, 42.8], [135.5, 43.8], [138.2, 46.4], [140.3, 48.9], [140.6, 51.9], [141.4, 53.3], [137.5, 54], [136.8, 55], [140, 57.5], [143, 59.3], [148, 59.4], [152, 59.1], [155, 59.4], [156.7, 61.4], [160, 61.8], [163.3, 62.4], [160, 60], [156.8, 57.9], [155.9, 56.6], [156.4, 51.7], [158.4, 52.9], [162, 56], [163.3, 58], [170.3, 60], [177.5, 62.6], [179.5, 63.5], [180, 65], [180, 68.8], [175, 69.7], [170, 70], [160, 69.6], [150, 71.5], [140, 72.4], [130, 71], [128.5, 72.9], [120, 73], [113, 73.6], [108, 76.6], [100, 76], [95, 76], [87, 75], [80, 73.5], [80.5, 72.1], [74, 72.9], [73, 71.5], [72, 69], [68, 68.3], [69, 72.8], [65, 70], [60, 69.8], [56, 68.5], [53.4, 68.2], [44, 68.5], [43.5, 66.3], [40.5, 64.5], [37.8, 64.4], [34.9, 65.4], [33, 66.7], [38, 66.1], [41, 66.9], [40.2, 67.8], [36, 69.1], [30, 70], [25, 71.1], [19, 70], [14, 68], [12.5, 65.5], [10.5, 63.5], [5.2, 62], [5, 60], [5.6, 58.6], [7, 58], [8.2, 58.1], [10.4, 59.2], [11.5, 58.9], [12, 57.8], [12.7, 56.5], [13, 55.4], [14.3, 55.6], [16, 56.5], [16.6, 57.6], [16.6, 59.2], [18.8, 59.5], [17.4, 60.6], [17.3, 62.5], [19.5, 63.6], [21.5, 65], [24, 65.8], [25.4, 65], [25.3, 64], [22.4, 63], [21.4, 61], [22.9, 59.8], [25.5, 60.3], [28, 60.5], [29.5, 59.8], [28, 59.5], [23.5, 59.2], [23.4, 58.3], [24.4, 57.5], [24, 57], [21.5, 57.4], [21, 56.2], [21.2, 55.2], [19.9, 54.6], [18.6, 54.4], [16.5, 54.6], [14.3, 53.9], [12.5, 54.4], [11, 54], [10.9, 54.4], [9.9, 54.8], [10.6, 56.4], [10.5, 57.6], [8.5, 57.1], [8.1, 55.5], [8.9, 54.0], [8.5, 53.5], [7.1, 53.6], [6, 53.5], [4.8, 53.0], [4.2, 52], [3.2, 51.3], [1.6, 50.9], [1.6, 50.2], [0.3, 49.5], [-1.3, 49.6], [-1.6, 48.6], [-4.6, 48.5], [-4.4, 47.8], [-2.2, 47.2], [-1.2, 46], [-1.4, 44.5], [-1.6, 43.4], [-4, 43.4], [-8, 43.7]],
    [[-5.7, 50.1], [-3, 50.6], [1.4, 51.2], [1.7, 52.6], [0.3, 53.4], [-0.5, 54.5], [-1.6, 55.6], [-2.6, 56.2], [-1.8, 57.6], [-3.8, 57.6], [-3, 58.6], [-5, 58.6], [-6.2, 56.8], [-5.6, 55.3], [-4.8, 54.8], [-3.3, 54.9], [-3.4, 54], [-3, 53.3], [-4.6, 53.3], [-4.2, 52.4], [-5.3, 51.8], [-3.3, 51.4], [-4.2, 51.2]],
    [[-6, 52.2], [-6, 53.9], [-5.6, 54.6], [-6.9, 55.3], [-8.3, 55.2], [-8.5, 54.3], [-10.1, 54.2], [-9.6, 53.4], [-10.3, 52.1], [-9.8, 51.5], [-8, 51.6]],
    [[-22.5, 64], [-18, 63.4], [-14, 64.4], [-14.5, 66], [-18, 66.2], [-22.5, 66.4], [-24, 65.5]],
    [[-73, 78], [-60, 82], [-30, 83.5], [-20, 81], [-20, 76], [-22, 70], [-30, 68], [-40, 65], [-44, 60], [-48, 61], [-52, 65], [-54, 69], [-58, 75.5], [-66, 76]],
    [[49.3, -12], [50.5, -15.5], [49.5, -18], [48, -22.5], [47, -25], [45, -25.5], [43.6, -23], [44.2, -20], [44, -17], [46.5, -15.7], [48, -13.5]],
    [[79.9, 9.8], [81, 8.5], [81.8, 7.5], [81.4, 6.2], [80.2, 6], [79.8, 7.5]],
    [[95.3, 5.6], [97.5, 5.2], [100.4, 2.2], [103.8, -1], [106, -3.2], [105.8, -5.8], [104.5, -5.9], [102.3, -4], [100.3, -1], [98.5, 1.7]],
    [[105.2, -6.8], [106.5, -6], [108.3, -6.3], [111, -6.4], [112.6, -6.9], [114.5, -7.8], [112.5, -8.4], [110, -8.1], [106.5, -7.4]],
    [[109, 1.5], [109.6, -0.5], [110.2, -2.9], [111.8, -3.5], [114.5, -3.8], [116.5, -2.5], [116, 0], [117.9, 1], [117.6, 4.3], [119, 5.3], [117, 7], [115.5, 5], [114, 4], [111.5, 2.6]],
    [[119, -5.5], [120.5, -5.5], [120.4, -2.5], [121.5, -1.8], [123.3, -1], [122, 0.6], [124.5, 1.4], [121, 1.3], [119.8, 0.5], [119.5, -3.5]],
    [[131, -1.2], [134, -0.9], [137, -1.5], [141, -2.6], [145.8, -5], [147.5, -6.2], [150, -10.5], [147, -10.1], [145, -7.9], [142.5, -9.3], [141, -9.1], [138, -8.3], [137.8, -5.2], [133, -4], [132, -2.8]],
    [[114, -22], [113.5, -26], [115, -30], [115, -34], [118, -35], [121.9, -33.8], [124, -33], [129, -31.6], [131.2, -31.5], [134, -32.8], [135.6, -34.8], [137.8, -33], [138, -35.6], [140, -38], [144, -38.3], [146.3, -39.1], [149.9, -37.5], [150.8, -34.5], [153.1, -31], [153.6, -28.1], [153, -25.3], [150.8, -22.6], [149, -20.5], [146.3, -18.9], [145.3, -15], [143.5, -14], [142.5, -10.7], [141.6, -13.5], [141.5, -16.5], [140.6, -17.6], [139, -17], [135.5, -15], [136.8, -12], [132.5, -11.5], [131, -12.2], [129.5, -15], [127, -13.8], [125, -15.3], [123, -17], [122.2, -18.2], [120, -20], [117, -20.6]],
    [[130.9, 33.9], [132, 35], [135.5, 35.7], [137, 37], [139.8, 38.5], [140, 40.5], [141.5, 41.3], [141.9, 39.5], [141, 38], [140.8, 36], [139.9, 35], [138.8, 34.7], [137, 34.6], [135.2, 33.9], [132.5, 33.3]],
    [[129.7, 33.3], [131.9, 33], [131.2, 31.4], [130.2, 31.3], [129.8, 32.6]],
    [[140, 41.5], [141.4, 43.3], [141.8, 45.4], [145.3, 43.3], [143.3, 42], [141, 41.8]],
    [[-84.9, 21.9], [-82, 22.9], [-79.3, 22.5], [-77.1, 21.6], [-74.2, 20.2], [-77.7, 19.9], [-80, 21.8], [-83, 21.6]],
    [[-74.4, 19.9], [-71.7, 19.9], [-68.4, 18.6], [-71.3, 17.6], [-74.3, 18.3]],
    [[120.1, 23], [121, 25.2], [121.9, 24.9], [120.8, 21.9]],
    [[120.6, 18.5], [122.2, 18.5], [122, 16], [124, 13], [121.5, 13.8], [120.6, 14.5], [119.8, 16.3]],
    [[122, 7], [123.6, 8.5], [126.6, 7.3], [126, 6], [125.4, 5.7], [124, 6.8]],
    [[172.7, -34.4], [174.6, -36.5], [178.5, -37.7], [176.9, -39.6], [175, -41.4], [173, -40.5], [174.4, -36.9]],
    [[172.7, -40.5], [174.2, -41.7], [173, -43.8], [171, -45.9], [168.4, -46.6], [166.5, -45.7], [168.5, -44], [171.5, -41.8]],
  ],
  water: [
    [[27.5, 42.4], [28.6, 43.5], [28.7, 44.6], [29.7, 45.3], [30.8, 46.5], [31.8, 46.6], [33.5, 46], [32.6, 45.3], [33.6, 44.5], [35.4, 45.1], [36.6, 45.3], [37.5, 44.7], [38.8, 44.3], [40, 43.4], [41.6, 41.6], [40, 41], [37.5, 41.1], [35.2, 42], [33, 42], [31.3, 41.2], [29, 41.1], [28, 41.6]],
    [[47, 45.5], [49.5, 46.6], [51.5, 47], [53.3, 46.6], [51.2, 45], [52.8, 42.3], [53, 40.7], [54, 38], [53.9, 37], [51, 36.7], [49, 37.6], [49.3, 40.3], [48.6, 41.8], [47.5, 42.9]],
  ],
};

// Real coats of arms (assets/arms.js): a state with an image draws it instead of its drawn arms.
if (typeof ARMS_IMG !== 'undefined') STATES.forEach(s => { if (ARMS_IMG[s.id]) s.arms.img = s.id; });
