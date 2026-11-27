/**
 * Sort It! — baked-in question bank.
 *
 * Every set has exactly 6 items with DISTINCT rank values, listed here in
 * correct order (largest / most first, index 0 = rank 1). Values were
 * verified against the cited source on 2026-11-27. The game never fetches
 * anything at runtime — this file is the single source of truth, shared by
 * the client (display + offline preview) and the server (authoritative
 * scoring).
 *
 * Target: ±48 sets. Currently: 12 verified sets.
 */

export type OrderingItem = {
  /** Display name shown to the player. Must be unique within the set. */
  name: string;
  /** Numeric rank value (only used for ordering + the post-game reveal). */
  value: number;
  /** Human-readable value shown in the reveal, e.g. "828 m". */
  display: string;
};

export type OrderingSet = {
  id: string;
  /** Short title, e.g. "Tallest Buildings". */
  title: string;
  /** The question shown to the player, e.g. "Order these buildings tallest → shortest". */
  prompt: string;
  /** Unit the values are measured in. */
  unit: string;
  /** Where the facts come from (publisher / list name). */
  source: string;
  /** Direct link to the source list. */
  sourceUrl: string;
  /** Items in CORRECT order, largest first. Exactly 6, all values distinct. */
  items: OrderingItem[];
};

export const ORDERING_SETS: OrderingSet[] = [
  {
    id: 'tallest-buildings',
    title: 'Tallest Buildings',
    prompt: 'Order these buildings tallest → shortest',
    unit: 'height in metres',
    source: 'Wikipedia, "List of tallest buildings" (CTBUH figures)',
    sourceUrl: 'https://en.wikipedia.org/wiki/List_of_tallest_buildings',
    items: [
      { name: 'Burj Khalifa', value: 828, display: '828 m' },
      { name: 'Merdeka 118', value: 678.9, display: '678.9 m' },
      { name: 'Shanghai Tower', value: 632, display: '632 m' },
      { name: 'Makkah Royal Clock Tower', value: 601, display: '601 m' },
      { name: 'Ping An Finance Centre', value: 599.1, display: '599.1 m' },
      { name: 'Lotte World Tower', value: 554.5, display: '554.5 m' },
    ],
  },
  {
    id: 'fastest-land-animals',
    title: 'Fastest Land Animals',
    prompt: 'Order these land animals fastest → slowest (top speed)',
    unit: 'top speed in km/h',
    source: 'Worldostats, "Fastest Land Animals" (single consistent table)',
    sourceUrl: 'https://worldostats.com/global-stats/fastest-land-animals/',
    items: [
      { name: 'Cheetah', value: 120, display: '120 km/h' },
      { name: 'Pronghorn', value: 98, display: '98 km/h' },
      { name: 'Springbok', value: 88, display: '88 km/h' },
      { name: 'Lion', value: 80, display: '80 km/h' },
      { name: 'Greyhound', value: 72, display: '72 km/h' },
      { name: 'Ostrich', value: 70, display: '70 km/h' },
    ],
  },
  {
    id: 'highest-mountains',
    title: 'Highest Mountains',
    prompt: 'Order these mountains highest → lowest (above sea level)',
    unit: 'elevation in metres',
    source: 'Wikipedia, "List of highest mountains on Earth"',
    sourceUrl: 'https://en.wikipedia.org/wiki/List_of_highest_mountains_on_Earth',
    items: [
      { name: 'Mount Everest', value: 8849, display: '8,849 m' },
      { name: 'K2', value: 8611, display: '8,611 m' },
      { name: 'Kangchenjunga', value: 8586, display: '8,586 m' },
      { name: 'Lhotse', value: 8516, display: '8,516 m' },
      { name: 'Makalu', value: 8485, display: '8,485 m' },
      { name: 'Cho Oyu', value: 8188, display: '8,188 m' },
    ],
  },
  {
    id: 'planets-by-size',
    title: 'Planets by Size',
    prompt: 'Order these planets largest → smallest (diameter)',
    unit: 'equatorial diameter in km',
    source: 'NASA Science, "Planet Sizes and Locations in Our Solar System"',
    sourceUrl:
      'https://science.nasa.gov/solar-system/planet-sizes-and-locations-in-our-solar-system/',
    items: [
      { name: 'Jupiter', value: 142984, display: '142,984 km' },
      { name: 'Saturn', value: 120536, display: '120,536 km' },
      { name: 'Uranus', value: 51118, display: '51,118 km' },
      { name: 'Neptune', value: 49528, display: '49,528 km' },
      { name: 'Earth', value: 12756, display: '12,756 km' },
      { name: 'Venus', value: 12104, display: '12,104 km' },
    ],
  },
  {
    id: 'longest-rivers',
    title: 'Longest Rivers',
    prompt: 'Order these river systems longest → shortest',
    unit: 'length in km',
    source: 'Wikipedia, "List of river systems by length"',
    sourceUrl: 'https://en.wikipedia.org/wiki/List_of_river_systems_by_length',
    items: [
      { name: 'Nile', value: 6650, display: '6,650 km' },
      { name: 'Amazon', value: 6400, display: '6,400 km' },
      { name: 'Yangtze', value: 6300, display: '6,300 km' },
      { name: 'Mississippi–Missouri', value: 6275, display: '6,275 km' },
      { name: 'Yenisei', value: 5539, display: '5,539 km' },
      { name: 'Yellow River', value: 5464, display: '5,464 km' },
    ],
  },
  {
    id: 'largest-countries',
    title: 'Largest Countries',
    prompt: 'Order these countries largest → smallest (total area)',
    unit: 'total area in km²',
    source: 'Worldometer, "Largest Countries in the World"',
    sourceUrl: 'https://www.worldometers.info/geography/largest-countries-in-the-world/',
    items: [
      { name: 'Russia', value: 17098242, display: '17,098,242 km²' },
      { name: 'Canada', value: 9984670, display: '9,984,670 km²' },
      { name: 'China', value: 9596960, display: '9,596,960 km²' },
      { name: 'United States', value: 9372610, display: '9,372,610 km²' },
      { name: 'Brazil', value: 8515770, display: '8,515,770 km²' },
      { name: 'Australia', value: 7741220, display: '7,741,220 km²' },
    ],
  },
  {
    id: 'most-populous-countries',
    title: 'Most Populous Countries',
    prompt: 'Order these countries most → least populous (2026)',
    unit: 'population, 2026 estimate',
    source: 'Worldometers, "Most Populous Countries in the World (2026)" (UN WPP 2024)',
    sourceUrl: 'https://www.worldometers.info/population/most-populous-countries/',
    items: [
      { name: 'India', value: 1476625576, display: '1,476,625,576' },
      { name: 'China', value: 1412914089, display: '1,412,914,089' },
      { name: 'United States', value: 349035494, display: '349,035,494' },
      { name: 'Indonesia', value: 287886782, display: '287,886,782' },
      { name: 'Pakistan', value: 259299792, display: '259,299,792' },
      { name: 'Nigeria', value: 242431832, display: '242,431,832' },
    ],
  },
  {
    id: 'highest-grossing-films',
    title: 'Highest-Grossing Films',
    prompt: 'Order these films by worldwide box office, highest → lowest',
    unit: 'worldwide lifetime gross in USD',
    source: 'Box Office Mojo, "Top Lifetime Grosses" (worldwide), as of Nov 2026',
    sourceUrl:
      'https://www.boxofficemojo.com/chart/ww_top_lifetime_gross/?area=XWW&ref_=bo_cso_ac&output=1',
    items: [
      { name: 'Avengers: Endgame', value: 2942661253, display: '$2,942,661,253' },
      { name: 'Avatar', value: 2923710708, display: '$2,923,710,708' },
      { name: 'Spider-Man: Brand New Day', value: 2523200480, display: '$2,523,200,480' },
      { name: 'Avatar: The Way of Water', value: 2334484620, display: '$2,334,484,620' },
      { name: 'Ne Zha 2', value: 2270700370, display: '$2,270,700,370' },
      { name: 'Titanic', value: 2264812968, display: '$2,264,812,968' },
    ],
  },
  {
    id: 'largest-lakes',
    title: 'Largest Lakes',
    prompt: 'Order these lakes largest → smallest (surface area)',
    unit: 'surface area in km²',
    source: 'WorldAtlas, "The Largest Lakes in the World by Surface Area"',
    sourceUrl: 'https://www.worldatlas.com/lakes/the-largest-lakes-in-the-world-by-surface-area.html',
    items: [
      { name: 'Caspian Sea', value: 386400, display: '386,400 km²' },
      { name: 'Lake Superior', value: 82100, display: '82,100 km²' },
      { name: 'Lake Victoria', value: 69484, display: '69,484 km²' },
      { name: 'Lake Huron', value: 59570, display: '59,570 km²' },
      { name: 'Lake Michigan', value: 57757, display: '57,757 km²' },
      { name: 'Lake Tanganyika', value: 32900, display: '32,900 km²' },
    ],
  },
  {
    id: 'coffee-consumption',
    title: 'Coffee Consumption',
    prompt: 'Order these countries by coffee drunk per person, most → least',
    unit: 'kg of coffee per person per year',
    source: 'World Population Review figures via StoneX (ICO data)',
    sourceUrl: 'https://feelespresso.com/blogs/actualites/which-country-drinks-the-most-coffee',
    items: [
      { name: 'Finland', value: 12.0, display: '12.0 kg/yr' },
      { name: 'Norway', value: 9.9, display: '9.9 kg/yr' },
      { name: 'Iceland', value: 9.0, display: '9.0 kg/yr' },
      { name: 'Denmark', value: 8.7, display: '8.7 kg/yr' },
      { name: 'Netherlands', value: 8.4, display: '8.4 kg/yr' },
      { name: 'Sweden', value: 8.2, display: '8.2 kg/yr' },
    ],
  },
  {
    id: 'tallest-waterfalls',
    title: 'Tallest Waterfalls',
    prompt: 'Order these waterfalls tallest → shortest (overall height)',
    unit: 'overall height in metres',
    source: 'Wikipedia, "List of waterfalls by height"',
    sourceUrl: 'https://en.wikipedia.org/wiki/List_of_waterfalls_by_height',
    items: [
      { name: 'Angel Falls', value: 979, display: '979 m' },
      { name: 'Tugela Falls', value: 947, display: '947 m' },
      { name: 'Tres Hermanas Falls', value: 914, display: '914 m' },
      { name: 'Olo’upena Falls', value: 900, display: '900 m' },
      { name: 'Yumbilla Falls', value: 896, display: '896 m' },
      { name: 'Skorga', value: 875, display: '875 m' },
    ],
  },
  {
    id: 'fastest-birds',
    title: 'Fastest Birds',
    prompt: 'Order these birds fastest → slowest (maximum airspeed)',
    unit: 'maximum airspeed in km/h',
    source: 'WorldAtlas, "The Fastest Birds in the World" (maximum airspeed table)',
    sourceUrl: 'http://www.worldatlas.com/articles/the-fastest-flying-birds-in-the-world.html',
    items: [
      { name: 'Peregrine Falcon', value: 389, display: '389 km/h' },
      { name: 'Golden Eagle', value: 322, display: '322 km/h' },
      { name: 'Saker Falcon', value: 320, display: '320 km/h' },
      { name: 'Gyrfalcon', value: 209, display: '209 km/h' },
      { name: 'White-throated Needletail', value: 170, display: '170 km/h' },
      { name: 'Common Swift', value: 111.6, display: '111.6 km/h' },
    ],
  },
];
