'use strict';
/* ---------- Version 5: every number and name you might want to change ---------- */
const STATS = ['fit', 'aim', 'field', 'disc', 'mind'];
const SN = { fit: ['Fitness', 'fit', 0xc65b45], aim: ['Shooting', 'aim', 0x5e8fb5], field: ['Field skill', 'field', 0x6e9a57], disc: ['Discipline', 'shield', 0xc99a3c], mind: ['Knowledge', 'brain', 0x8f7bb5] };
const SEC = 15, PLT = 60, COYN = 240; /* real sizes: section, platoon, company */

/* the day: [name, from hour]. The same rhythm every day, like the real thing */
const PHASE = [['sleep', 0], ['up', 5.5], ['pt5', 6], ['bf', 6.75], ['fp', 7.75], ['a1', 8.25], ['a2', 10.1], ['lu', 12], ['p1', 13.25], ['p2', 15.25], ['sh', 17.25], ['di', 18], ['ev', 19], ['rc', 21], ['bed', 21.6]];
const PHN = { sleep: ['Lights out', 'moon'], up: ['Wake up', 'sun'], pt5: ['Morning run', 'run'], bf: ['Breakfast', 'food'], fp: ['First parade', 'flag'], a1: ['Training', 'whistle'], a2: ['Training', 'whistle'], lu: ['Lunch', 'food'], p1: ['Training', 'whistle'], p2: ['Training', 'whistle'], sh: ['Showers', 'shower'], di: ['Dinner', 'food'], ev: ['Evening', 'cup'], rc: ['Roll call', 'people'], bed: ['Lights out', 'moon'] };
const SESS = ['a1', 'a2', 'p1', 'p2'];

/* years the story stops at. When a year's goals are done you may jump to the next one */
const CHAPTER = [
  { y: 1967, d: [7, 17], n: 'The first batch', g: [['plt', 2], ['hq', 2], ['grad', 60]], cash: 15000 },
  { y: 1968, n: 'A full company', g: [['full', 1], ['team', 1], ['grad', 240]], cash: 25000 },
  { y: 1971, n: 'On our own', g: [['coy', 2], ['aimp', 55], ['hq', 3]], cash: 40000 },
  { y: 1975, n: 'New names', g: [['grad', 900], ['avgB', 40], ['order', 2]], cash: 55000 },
  { y: 1983, n: 'Leaf print', g: [['coy', 3], ['hq', 4], ['fitp', 65]], cash: 75000 },
  { y: 1987, n: 'The island school', g: [['grad', 1800], ['avgA', 20], ['rare', 3]], cash: 95000 },
  { y: 1995, n: 'Bigger blocks', g: [['coy', 4], ['hq', 5], ['fieldp', 65]], cash: 120000 },
  { y: 2001, n: 'New century', g: [['order', 5], ['avgA', 30], ['fitp', 75]], cash: 150000 },
  { y: 2009, n: 'Pixel print', g: [['coy', 5], ['hq', 6], ['star', 3]], cash: 190000 },
  { y: 2015, n: 'The new fitness test', g: [['fitp', 82], ['avgA', 40], ['back', 4]], cash: 240000 },
  { y: 2020, n: 'Masks on', g: [['coy', 6], ['hq', 7], ['well', 6]], cash: 300000 },
  { y: 2027, n: 'Today and tomorrow', g: [['full', 6], ['hq', 8], ['avgS', 12]], cash: 400000 },
  { y: 2035, n: 'The best school in the world', g: [['avgS', 25], ['legend', 1], ['avgA', 70]], cash: 800000 }
];
const eraOf = y => y < 1983 ? 0 : y < 2008 ? 1 : 2;

/* ---- headquarters: what each level needs and opens. team: how many desks in the office must be filled ---- */
const HQ = [
  { coy: 1, cost: 0, open: ['parade', 'office', 'bunk', 'wash', 'cook', 'fit', 'd_tree', 'd_bush', 'd_flower', 'd_bench', 'd_lamp'], roles: ['sec'] },
  { coy: 1, cost: 12000, need: { in: 60 }, open: ['class', 'range', 'barber', 'store', 'd_palm', 'd_board'], roles: ['fin'], lv: 2, land: 2 },
  { coy: 2, cost: 34000, need: { in: 240, team: 2 }, open: ['field', 'med', 'canteen', 'power', 'water', 'guard', 'd_garden', 'd_pink'], roles: ['trn', 'mo'], lv: 2, land: 3 },
  { coy: 3, cost: 76000, need: { grad: 300, team: 4 }, open: ['soc', 'arm', 'rec', 'track', 'd_frangi', 'd_rock', 'd_flag'], roles: ['adv', 'log'], lv: 3, land: 4 },
  { coy: 4, cost: 150000, need: { grad: 900, team: 6 }, open: ['grenade', 'db', 'gym', 'quiet', 'd_pond', 'd_gun'], roles: ['safe', 'care'], lv: 3, land: 5 },
  { coy: 5, cost: 280000, need: { grad: 1800, team: 8 }, open: ['pool', 'tower', 'visit', 'sim'], roles: ['secu', 'eng'], lv: 4, land: 6 },
  { coy: 6, cost: 480000, need: { grad: 3000, team: 10 }, open: ['battle', 'lab', 'd_statue'], roles: ['scout'], lv: 5, land: 7 },
  { coy: 7, cost: 820000, need: { grad: 4600, team: 11 }, open: ['urban'], roles: ['pr'], lv: 5, land: 7 }
];
/* the team of a company: they work in the company office and in front of the men */
const TEAM = {
  oc: { n: 'Company commander', s: 'Commander', ic: 'star', off: 1, say: 'Leads the company. All training is better.', k: 'lead' },
  csm: { n: 'Company sergeant major', s: 'Sergeant major', ic: 'whistle', off: 1, say: 'Keeps order. More discipline.', k: 'drill' },
  p1: { n: 'Platoon sergeant, platoon 1', s: 'Platoon 1', ic: 'sgt', say: 'Leads 60 recruits all day.', k: 'lead' }, p2: { n: 'Platoon sergeant, platoon 2', s: 'Platoon 2', ic: 'sgt', say: 'Leads 60 recruits all day.', k: 'lead' }, p3: { n: 'Platoon sergeant, platoon 3', s: 'Platoon 3', ic: 'sgt', say: 'Leads 60 recruits all day.', k: 'lead' }, p4: { n: 'Platoon sergeant, platoon 4', s: 'Platoon 4', ic: 'sgt', say: 'Leads 60 recruits all day.', k: 'lead' }
};
/* people you can hire into the office */
const ROLE = {
  sec: { n: 'Secretary', ic: 'phone', say: 'Reminds you what to do next. Goals pay more.', k: 'admin' },
  fin: { n: 'Finance officer', ic: 'coin', say: 'Lower monthly costs and bigger grants.', k: 'admin' },
  trn: { n: 'Training officer', ic: 'whistle', say: 'All training works better.', k: 'drill' },
  mo: { n: 'Medical officer', ic: 'med', say: 'Fewer sick days. Faster healing.', k: 'med' },
  adv: { n: 'Fitness advisor', ic: 'fit', say: 'Better fitness training. Fewer injuries.', k: 'fit' },
  log: { n: 'Quartermaster', ic: 'box', say: 'Cheaper food, kit and ammunition.', k: 'log' },
  safe: { n: 'Safety officer', ic: 'warn', say: 'Fewer accidents.', k: 'guard' },
  care: { n: 'Welfare officer', ic: 'heart', say: 'Higher morale. Fewer troubles.', k: 'care' },
  secu: { n: 'Security officer', ic: 'shield', say: 'Fewer escapes and thefts.', k: 'guard' },
  eng: { n: 'Chief engineer', ic: 'build', say: 'Cheaper and faster building.', k: 'eng' },
  scout: { n: 'Talent scout', ic: 'star', say: 'More rare sergeants and star recruits.', k: 'admin' },
  pr: { n: 'Press officer', ic: 'camera', say: 'More visitors. Units pay more.', k: 'admin' }
};

/* ---- buildings ----
   cap: people at once (or beds) for each level, per floor or plot size. mon: running cost a month at level 1. sk: which sergeant fits.
   fl: most floors at each level. ex: the plot can grow instead. el: power needed from level 2 up. */
const LVK = [1, 1.25, 1.55, 1.9, 2.3], UPK = [0, .9, 1.7, 2.9, 4.6];
const pace = ['pace', 'Pace', 1, [['Easy', { gain: .85, tire: .72, risk: .5 }], ['Normal', {}], ['Hard', { gain: 1.18, tire: 1.32, risk: 1.7, mood: -2 }]]];
const waterB = ['wb', 'Water breaks', 1, [['Few', { gain: 1.06, heat: 1.9 }], ['Normal', {}], ['Many', { gain: .95, heat: .45 }]]];
const BLD = {
  hq: { n: 'Headquarters', cat: 'core', ic: 'hq', cost: 0, mon: 360, one: 1, sk: 'admin', say: 'The heart of the school. Upgrade it to open more.' },
  jetty: { n: 'Ferry pier', cat: 'core', ic: 'boat', cost: 0, mon: 240, one: 1, sk: 'eng', cap: [60, 120, 180, 240, 360], say: 'A bigger boat brings more recruits each trip.' },
  parade: { n: 'Parade square', cat: 'coy', ic: 'heart', cost: 5000, mon: 60, ex: 1, cap: [240, 300, 360], sk: 'drill', say: 'The heart of a company. Drill teaches discipline.', set: [['style', 'Drill', 0, [['Foot drill', {}], ['With rifles', { g2: ['aim', .45], gain: .92 }], ['Parade show', { mood: 2, tire: 1.2, gain: 1.06 }]]], pace] },
  bunk: { n: 'Bunk', cat: 'coy', ic: 'bed', cost: 6500, mon: 90, fl: [1, 2, 3, 4, 5], cap: [30], el: 2, sk: 'care', say: '30 beds on each floor. 60 beds sleep one platoon.', set: [['light', 'Lights out', 1, [['9 pm', { rest: 1.12, mood: -3 }], ['10 pm', {}], ['11 pm', { rest: .85, mood: 4 }]]], ['insp', 'Bed inspection', 1, [['Easy', { mood: 2, disc: .8 }], ['Daily', {}], ['Strict', { mood: -4, disc: 1.35 }]]], ['fan', 'Fans', 0, [['Off', {}], ['Evening', { rest: 1.05, mood: 2, run: 60 }], ['All night', { rest: 1.12, mood: 4, run: 130 }]], 2]] },
  wash: { n: 'Showers', cat: 'coy', ic: 'shower', cost: 4500, mon: 70, fl: [1, 1, 2, 2, 3], cap: [30], sk: 'log', say: '30 at a time on each floor.', set: [['time', 'Shower time', 1, [['3 min', { cap: 1.35, mood: -4, hyg: 1.12 }], ['5 min', {}], ['10 min', { cap: .6, mood: 4, hyg: .92 }]]], ['soap', 'Cleaning', 1, [['Weekly', { hyg: 1.3, run: -40 }], ['Daily', {}], ['Twice a day', { hyg: .78, run: 90 }]]]] },
  office: { n: 'Company office', cat: 'coy', ic: 'flag', cost: 6000, mon: 90, fl: [1, 1, 2, 2, 2], sk: 'drill', say: 'With a parade square it makes a company. Commander and sergeant major work here.', set: [['lead', 'Leadership', 1, [['Kind', { mood: 4, disc: .85 }], ['Fair', {}], ['Tough', { mood: -5, disc: 1.3, gain: 1.05 }]]]] },
  cook: { n: 'Cookhouse', cat: 'live', ic: 'food', cost: 12000, mon: 240, fl: [1, 2, 2, 3, 3], cap: [120], el: 4, sk: 'cook', say: '120 seats on each floor. You choose the plate.' },
  canteen: { n: 'Canteen', cat: 'live', ic: 'cup', cost: 9000, mon: 80, ex: 1, cap: [60, 120], el: 2, sk: 'cook', say: 'Snacks lift morale and earn money.', set: [['price', 'Prices', 1, [['Cheap', { mood: 4, inc: .55 }], ['Fair', {}], ['High', { mood: -3, inc: 1.45 }]]], ['shelf', 'On the shelf', 1, [['Fruit, water', { mood: -1, wt: -.35, inc: .75 }], ['Mixed', {}], ['Fried snacks', { mood: 3, wt: .7, inc: 1.3 }]]]] },
  med: { n: 'Medical centre', cat: 'live', ic: 'med', cost: 18000, mon: 300, fl: [1, 2, 2, 3, 3], cap: [12], el: 4, sk: 'med', say: 'Treats sick and injured recruits.', set: [['mc', 'Rest days', 1, [['Few', { heal: .8, mood: -3, relapse: 1 }], ['As needed', {}], ['Many', { heal: 1.25, mood: 2 }]]], ['chk', 'Check-ups', 0, [['None', {}], ['Monthly', { sick: .86, run: 180 }], ['Weekly', { sick: .72, run: 460 }]]]] },
  barber: { n: 'Barber', cat: 'live', ic: 'cut', cost: 3500, mon: 50, cap: [15], sk: 'log', say: 'Neat hair. Better discipline.', set: [['cut', 'Haircut', 1, [['Very short', { disc: 1.12, mood: -2 }], ['Short', {}], ['Neat', { disc: .92, mood: 3 }]]], ['ev', 'How often', 1, [['3 weeks', { disc: .94 }], ['2 weeks', {}], ['Weekly', { disc: 1.08, mood: -2, run: 70 }]]]] },
  rec: { n: 'Recreation room', cat: 'live', ic: 'play', cost: 16000, mon: 140, fl: [1, 2, 2, 3, 3], cap: [30], el: 3, sk: 'care', say: 'Fun after training.', set: [['what', 'Main thing', 0, [['TV and books', { ev: ['mind', .5] }], ['Table tennis', { ev: ['fit', .4] }], ['Games', { mood: 3 }]]], ['open', 'Open for', 1, [['1 hour', { fun: .65 }], ['2 hours', {}], ['3 hours', { fun: 1.3, rest: .95 }]]]] },
  quiet: { n: 'Quiet room', cat: 'live', ic: 'moon', cost: 11000, mon: 70, cap: [30], sk: 'care', say: 'A calm room for prayer or a talk.', set: [['talk', 'Counsellor', 0, [['On call', {}], ['Every evening', { mood: 3, calm: 1.3, run: 240 }]]]] },
  visit: { n: 'Visitor centre', cat: 'live', ic: 'home', cost: 42000, mon: 240, fl: [1, 1, 2, 2, 2], cap: [30], el: 3, sk: 'care', say: 'Families come on Sundays. Morale jumps.', set: [['often', 'Visits', 1, [['Monthly', { fun: .6, run: -120 }], ['Twice a month', {}], ['Weekly', { fun: 1.35, run: 260, disc: .95 }]]]] },
  store: { n: 'Quartermaster store', cat: 'work', ic: 'box', cost: 12000, mon: 110, fl: [1, 2, 2, 2, 3], cap: [60], sk: 'log', say: 'Uniforms, boots and packs.', set: [['boot', 'Boots', 0, [['Basic', { inj: 1.15 }], ['Good', { inj: .9, kit: 14 }], ['Best', { inj: .72, kit: 34 }]]], ['uni', 'Uniforms', 0, [['One set', { hyg: 1.12 }], ['Two sets', { kit: 12, mood: 1 }], ['Three sets', { hyg: .88, kit: 26, mood: 2 }]]], ['pack', 'Field packs', 0, [['Old canvas', { tireF: 1.1 }], ['New nylon', { kit: 16 }], ['Light frame', { tireF: .86, kit: 40 }]]]] },
  arm: { n: 'Armoury', cat: 'work', ic: 'gun', cost: 26000, mon: 200, cap: [30], el: 1, sk: 'log', say: 'Choose the rifles and look after them.', set: [['clean', 'Cleaning', 1, [['Weekly', { jam: 1.7, run: -60 }], ['After use', {}], ['Daily check', { jam: .5, disc: 1.05, run: 160 }]]]] },
  power: { n: 'Power station', cat: 'work', ic: 'bolt', cost: 22000, mon: 420, cap: [40, 90, 170, 300, 520], sk: 'eng', noise: 1, say: 'Level 3 buildings and up need power.', set: [['run', 'Output', 1, [['Save fuel', { pow: .75, run: -220 }], ['Normal', {}], ['Full', { pow: 1.3, run: 380 }]]]] },
  water: { n: 'Water tower', cat: 'work', ic: 'drop', cost: 14000, mon: 140, cap: [240, 420, 700, 1200, 2000], sk: 'eng', say: 'More recruits need more water.', set: [['treat', 'Water', 1, [['Save', { pow: 1.15, hyg: 1.12 }], ['Clean', {}], ['Filtered', { hyg: .9, run: 170 }]]]] },
  guard: { n: 'Guardhouse', cat: 'work', ic: 'shield', cost: 10000, mon: 120, cap: [1, 1.5, 2.1, 2.8, 3.6], sk: 'guard', say: 'Night guards stop trouble.', set: [['men', 'Guards each night', 1, [['4', { sec: .7, gd: 4 }], ['8', { gd: 8 }], ['16', { sec: 1.5, gd: 16 }]]], ['route', 'Patrol', 0, [['Gate', { gd: 1 }], ['Fence', { sec: 1.25, tireG: 1.2 }], ['Whole camp', { sec: 1.5, tireG: 1.5 }]]]] },
  db: { n: 'Detention room', cat: 'work', ic: 'lock', cost: 20000, mon: 150, cap: [4], sk: 'guard', say: 'For serious offences only.', set: [['prog', 'Programme', 0, [['Think about it', {}], ['Hard work', { fix: 1.2, mood: -1 }], ['Counselling', { fix: 1.45, run: 180 }]]]] },
  fit: { n: 'Fitness corner', cat: 'train', ic: 'fit', cost: 5500, mon: 60, ex: 1, cap: [60, 90, 120], sk: 'fit', say: 'Push-ups, pull-ups, sit-ups.', set: [['prog', 'Programme', 2, [['Muscle', { gain: 1.05, wt: -.2 }], ['Stamina', { tire: 1.1, wt: -.7 }], ['Mixed', {}]]], pace, waterB] },
  track: { n: 'Running track', cat: 'train', ic: 'run', cost: 18000, mon: 90, ex: 1, cap: [120, 180], sk: 'fit', say: 'The 2.4 km run.', set: [['run', 'Session', 1, [['Jog', { gain: .85, tire: .75, wt: -.5 }], ['Intervals', {}], ['Fartlek', { gain: 1.15, tire: 1.2, wt: -.8 }]]], pace, waterB] },
  gym: { n: 'Gym', cat: 'train', ic: 'bolt', cost: 42000, mon: 260, fl: [1, 1, 2, 2, 3], cap: [30], el: 4, sk: 'fit', say: 'Works in any weather.', set: [pace] },
  soc: { n: 'Obstacle course', cat: 'train', ic: 'soc', cost: 30000, mon: 140, ex: 1, cap: [60, 90], sk: 'fit', say: 'Walls, ropes and tunnels.', set: [pace, waterB] },
  climb: { n: 'Climbing wall', cat: 'train', ic: 'climb', cost: 34000, mon: 130, ex: 1, cap: [45, 75], sk: 'fit', say: 'Fear is higher than the wall. Best at a hill.', set: [['rope', 'Ropes', 1, [['One rope', { gain: 1.12, risk: 2.2 }], ['Two ropes', {}], ['Ropes and mats', { gain: .94, risk: .3 }]]]] },
  seas: { n: 'Sea station', cat: 'train', ic: 'seas', cost: 46000, mon: 210, ex: 1, cap: [45, 90], sk: 'fit', say: 'Swimming in the open sea. Only beside the coast.', set: [['how', 'They swim', 0, [['In trunks', { risk: .6 }], ['In uniform', { gain: 1.14, tire: 1.15 }], ['With rifle', { gain: 1.25, tire: 1.3, risk: 1.7 }]]]] },
  pool: { n: 'Swimming pool', cat: 'train', ic: 'swim', cost: 90000, mon: 520, ex: 1, cap: [45, 60], el: 5, sk: 'fit', say: 'Fitness without heat.', set: [pace] },
  class: { n: 'Lecture room', cat: 'train', ic: 'brain', cost: 12000, mon: 120, fl: [1, 2, 3, 3, 4], cap: [60], el: 3, sk: 'teach', say: 'Lessons and maps.', set: [['topic', 'Lesson', 0, [['Soldier skills', { g2: ['field', .35] }], ['First aid', { g2: ['mind', .2], calm: 1.1 }], ['Our country', { g2: ['disc', .4] }], ['Map reading', { g2: ['field', .55], gain: .9 }]]], ['size', 'Class size', 1, [['Small', { cap: .5, gain: 1.3 }], ['Normal', {}]]]] },
  range: { n: 'Rifle range', cat: 'train', ic: 'aim', cost: 20000, mon: 210, ex: 1, cap: [60, 90, 120], sk: 'aim', noise: 2, say: 'Live firing. Keep it away from bunks.', set: [['rnd', 'Rounds each', 1, [['10', { gain: .74, ammo: .5 }], ['20', {}], ['40', { gain: 1.32, ammo: 2 }]]], ['dist', 'Distance', 1, [['100 m', { gain: .9, risk: .7 }], ['200 m', {}], ['300 m', { gain: 1.12, tire: 1.1 }]]], ['safe', 'Safety talk', 1, [['Short', { gain: 1.08, risk: 2.4 }], ['Full', {}], ['Twice', { gain: .93, risk: .4 }]]]] },
  grenade: { n: 'Grenade range', cat: 'train', ic: 'bomb', cost: 48000, mon: 300, ex: 1, cap: [30, 60], sk: 'aim', noise: 3, say: 'Dummy first, then the real one.', set: [['live', 'Throws', 1, [['Dummy only', { gain: .7, risk: .2, ammo: .3 }], ['1 live', {}], ['2 live', { gain: 1.25, risk: 1.7, ammo: 2 }]]]] },
  field: { n: 'Field camp', cat: 'train', ic: 'field', cost: 20000, mon: 150, ex: 1, cap: [120, 180, 240], sk: 'field', say: 'Tents, shell scrapes and the jungle.', set: [['night', 'Nights outside', 1, [['2', { gain: .82, tire: .8 }], ['4', {}], ['5', { gain: 1.14, tire: 1.25 }]]], ['meal', 'Food outside', 1, [['Biscuits', { mood: -5, run: -60 }], ['Ration packs', {}], ['Hot meal', { mood: 6, run: 200 }]]]], kit: 1 },
  tower: { n: 'Confidence tower', cat: 'train', ic: 'star', cost: 80000, mon: 220, cap: [30], sk: 'drill', say: 'Climb, jump, trust the rope.', set: [['safe', 'Safety', 1, [['One line', { gain: 1.1, risk: 2.6 }], ['Two lines', {}], ['Net as well', { gain: .95, risk: .3 }]]]] },
  sim: { n: 'Shooting simulator', cat: 'train', ic: 'screen', cost: 110000, mon: 520, fl: [1, 1, 2, 2, 2], cap: [30], el: 6, sk: 'aim', say: 'No noise. No ammunition.', set: [pace] },
  lab: { n: 'Drone lab', cat: 'train', ic: 'chip', cost: 160000, mon: 700, fl: [1, 1, 2, 2, 3], cap: [30], el: 8, sk: 'teach', y: 2015, say: 'Drones, networks and codes.', set: [['what', 'Course', 0, [['Drones', { g2: ['field', .5] }], ['Cyber', { gain: 1.1 }]]]] },
  battle: { n: 'Battle course', cat: 'train', ic: 'flame', cost: 170000, mon: 520, cap: [90], sk: 'field', noise: 2, say: 'Crawl under fire.', set: [pace, ['safe', 'Safety', 1, [['Normal', { gain: 1.08, risk: 1.8 }], ['High', {}]]]] },
  urban: { n: 'Urban training', cat: 'train', ic: 'city', cost: 320000, mon: 1000, ex: 1, cap: [90, 120], el: 8, sk: 'field', say: 'A small town to train in.', set: [pace] },
  d_tree: { n: 'Shade tree', cat: 'green', ic: 'tree', cost: 250, gr: 3 }, d_bush: { n: 'Bush', cat: 'green', ic: 'tree', cost: 90, gr: 1.2 }, d_flower: { n: 'Flower bed', cat: 'green', ic: 'heart', cost: 180, gr: 2 }, d_palm: { n: 'Palm', cat: 'green', ic: 'tree', cost: 280, gr: 2.6 }, d_pink: { n: 'Angsana', cat: 'green', ic: 'tree', cost: 600, gr: 5 }, d_frangi: { n: 'Frangipani', cat: 'green', ic: 'tree', cost: 450, gr: 4 }, d_garden: { n: 'Garden', cat: 'green', ic: 'heart', cost: 2400, gr: 12 }, d_pond: { n: 'Koi pond', cat: 'green', ic: 'drop', cost: 5200, gr: 16 }, d_bench: { n: 'Bench', cat: 'green', ic: 'home', cost: 220, gr: 1.6 }, d_lamp: { n: 'Lamp', cat: 'green', ic: 'bulb', cost: 260, gr: .8 }, d_rock: { n: 'Rocks', cat: 'green', ic: 'land', cost: 120, gr: 1 }, d_board: { n: 'Notice board', cat: 'green', ic: 'plan', cost: 420, gr: 1 }, d_flag: { n: 'Flag', cat: 'green', ic: 'flag', cost: 900, gr: 3 }, d_gun: { n: 'Old gun', cat: 'green', ic: 'gun', cost: 6000, gr: 6 }, d_statue: { n: 'Statue', cat: 'green', ic: 'cap', cost: 26000, gr: 18 }
};
for (const k in BLD) BLD[k].id = k;
const CATS = [['coy', 'Company', 'flag'], ['live', 'Daily life', 'food'], ['train', 'Training', 'fit'], ['work', 'Support', 'gear'], ['green', 'Green', 'tree']];
/* one-tap camps: [type, dx, dz, turn]; the road runs along z = 0 */
const PLANS = {
  plt: { n: 'Small company', say: 'Square, office, 2 bunks, showers', b: [['parade', 0, -11, 0], ['office', 15, -6, 0], ['bunk', 23, -6, 0], ['wash', 0, 1, 2], ['bunk', 10, 1, 2]], road: [0, 30] },
  coy: { n: 'Full company', say: 'Square, office, 8 bunks, 2 showers', hq: 3, b: [['bunk', 0, -6, 0], ['bunk', 9, -6, 0], ['parade', 18, -11, 0], ['office', 33, -6, 0], ['bunk', 41, -6, 0], ['bunk', 50, -6, 0], ['wash', 0, 1, 2], ['bunk', 10, 1, 2], ['bunk', 19, 1, 2], ['bunk', 28, 1, 2], ['bunk', 37, 1, 2], ['wash', 46, 1, 2]], road: [0, 58] }
};
const ROAD = { 1: { n: 'Concrete road', c: 60 }, 2: { n: 'Asphalt road', c: 160 }, 3: { n: 'Covered walk', c: 380 } };

/* what stands close by matters. r: tiles. e: effect on the first building */
const NEAR = [
  { a: ['bunk', 'med'], b: ['range', 'grenade', 'battle'], r: 17, e: { rest: -.20, mood: -3 }, t: 'Gunfire at night', bad: 1 },
  { a: ['bunk', 'med'], b: ['power'], r: 9, e: { rest: -.12 }, t: 'Engine noise', bad: 1 },
  { a: ['class', 'quiet', 'lab', 'visit'], b: ['range', 'grenade', 'battle', 'power', 'parade'], r: 9, e: { eff: -.15 }, t: 'Too noisy', bad: 1 },
  { a: ['range', 'grenade', 'battle'], b: ['bunk', 'class', 'cook', 'med', 'rec', 'canteen', 'hq', 'visit'], r: 13, e: { risk: .7 }, t: 'People too close', bad: 1 },
  { a: ['bunk'], b: ['wash'], r: 9, e: { rest: .05, mood: 1 }, t: 'Showers close by' },
  { a: ['bunk'], b: ['cook'], r: 13, e: { mood: 2 }, t: 'Cookhouse close by' },
  { a: ['bunk'], b: ['canteen', 'rec'], r: 14, e: { mood: 2 }, t: 'Fun close by' },
  { a: ['fit', 'track', 'soc', 'parade', 'battle', 'tower'], b: ['med'], r: 15, e: { risk: -.2 }, t: 'Medics close by' },
  { a: ['fit', 'track', 'soc', 'parade', 'field'], b: ['water', 'canteen'], r: 14, e: { heat: -.3, eff: .04 }, t: 'Drinks close by' },
  { a: ['arm', 'store'], b: ['guard'], r: 13, e: { sec: .3 }, t: 'Guards close by' },
  { a: ['visit'], b: ['jetty'], r: 24, e: { eff: .15 }, t: 'Near the ferry' },
  { a: ['cook'], b: ['wash', 'db'], r: 4, e: { eff: -.08 }, t: 'Smell nearby', bad: 1 },
  { a: ['range'], b: ['arm'], r: 16, e: { eff: .08 }, t: 'Armoury close by' }
];
const GREEN_R = 6;

/* ---- what recruits do ---- */
const ACT = {
  pt: { n: 'Fitness', ic: 'fit', at: ['gym', 'fit', 'track', 'pool'], g: { fit: 1 }, en: 14, risk: 1, wt: 1 }, run: { n: 'Running', ic: 'run', at: ['track', 'fit'], g: { fit: 1.1 }, en: 17, risk: 1.2, wt: 1.4 }, swim: { n: 'Swimming', ic: 'swim', at: ['pool'], g: { fit: 1.15 }, en: 12, risk: .5, wt: 1.2 },
  climb: { n: 'Climbing', ic: 'climb', at: ['climb'], g: { fit: .75, disc: .65, field: .3 }, en: 12, risk: 1.2, wt: 1 }, seas: { n: 'Sea swim', ic: 'seas', at: ['seas'], g: { fit: 1.05, field: .6 }, en: 15, risk: 1.1, wt: 1.3 },
  drill: { n: 'Drill', ic: 'whistle', at: ['parade'], g: { disc: 1 }, en: 8, risk: .3 }, class: { n: 'Lesson', ic: 'brain', at: ['lab', 'class'], g: { mind: 1 }, en: 4, risk: 0 }, rifle: { n: 'Rifle lesson', ic: 'gun', at: ['arm', 'class', 'parade'], g: { aim: .6, mind: .25 }, en: 5, risk: .1 },
  shoot: { n: 'Shooting', ic: 'aim', at: ['range', 'sim'], g: { aim: 1.25 }, en: 9, risk: .8, ammo: 1 }, field: { n: 'Field craft', ic: 'field', at: ['urban', 'field'], g: { field: 1.05, disc: .2 }, en: 16, risk: 1.2, wt: 1 }, soc: { n: 'Obstacles', ic: 'soc', at: ['soc'], g: { fit: .8, field: .5 }, en: 17, risk: 1.6, wt: 1.2 },
  gren: { n: 'Grenades', ic: 'bomb', at: ['grenade'], g: { aim: .6, field: .75 }, en: 8, risk: 1.1, ammo: 2 }, tower: { n: 'Tower', ic: 'star', at: ['tower'], g: { disc: 1.05, fit: .4 }, en: 10, risk: 1.1 }, battle: { n: 'Battle course', ic: 'flame', at: ['battle'], g: { field: .9, disc: .5, fit: .3 }, en: 18, risk: 1.7, wt: 1 },
  jog: { n: 'Run in step', ic: 'run', at: ['road'], g: { fit: .55 }, en: 12, risk: .7, wt: 1 }, march: { n: 'Route march', ic: 'path', at: ['road'], g: { fit: .7, field: .5, disc: .3 }, en: 21, risk: 1.3, wt: 1.6 }, admin: { n: 'Cleaning', ic: 'box', at: ['bunk'], g: { disc: .3 }, en: 3, risk: .1 }, rest: { n: 'Rest', ic: 'moon', at: ['bunk'], en: -15, risk: 0, mood: .6 }, free: { n: 'Free time', ic: 'smile', at: ['rec', 'canteen', 'quiet', 'bunk'], en: -6, risk: 0, mood: 1 }, home: { n: 'Home leave', ic: 'home', at: ['jetty'], en: -26, risk: 0, mood: 3.4 }, visit: { n: 'Family visit', ic: 'heart', at: ['visit'], en: -10, risk: 0, mood: 3 }
};
/* the recommended week in four stages of the course: four sessions a day, Monday to Saturday; Sunday rests */
const WEEK = [
  ['pt', 'class', 'drill', 'rifle', 'run', 'drill', 'class', 'admin', 'pt', 'rifle', 'class', 'drill', 'run', 'class', 'drill', 'pt', 'pt', 'rifle', 'class', 'drill', 'drill', 'admin', 'pt', 'admin'],
  ['soc', 'shoot', 'class', 'drill', 'run', 'shoot', 'rifle', 'pt', 'pt', 'shoot', 'climb', 'class', 'run', 'field', 'field', 'class', 'pt', 'shoot', 'drill', 'rifle', 'march', 'march', 'admin', 'admin'],
  ['soc', 'gren', 'field', 'field', 'run', 'shoot', 'battle', 'class', 'seas', 'field', 'field', 'drill', 'climb', 'gren', 'shoot', 'drill', 'run', 'battle', 'class', 'pt', 'march', 'march', 'admin', 'admin'],
  ['run', 'tower', 'drill', 'shoot', 'pt', 'soc', 'drill', 'class', 'run', 'field', 'gren', 'drill', 'pt', 'drill', 'tower', 'drill', 'run', 'shoot', 'drill', 'drill', 'march', 'march', 'admin', 'drill']
];
/* what a section does when no place is free: it still trains, but less well */
const SPARE = { pt: 'jog', run: 'jog', swim: 'jog', climb: 'jog', seas: 'jog', soc: 'jog', class: 'drill', rifle: 'drill', shoot: 'drill', gren: 'drill', field: 'jog', battle: 'jog', tower: 'drill', free: 'rest', visit: 'rest' };
/* what stands in when a place does not exist yet */
const INSTEAD = { run: 'pt', swim: 'pt', climb: 'soc', seas: 'swim', soc: 'pt', shoot: 'rifle', gren: 'field', field: 'march', battle: 'field', tower: 'drill', rifle: 'drill' };
const STYLE = { bal: ['Balanced', 'star', {}], fit: ['Fitness first', 'fit', { class: 'run', admin: 'pt', drill: 'pt' }], aim: ['Shooting first', 'aim', { class: 'rifle', admin: 'rifle', march: 'shoot', soc: 'shoot' }], field: ['Jungle first', 'field', { class: 'field', drill: 'field', admin: 'march' }], easy: ['Gentle', 'smile', { march: 'class', soc: 'pt', run: 'pt', battle: 'field' }], hard: ['Tough', 'bolt', { admin: 'soc', class: 'march' }] };
const TEST = { fit: { n: 'Fitness test', s: 'fit', ic: 'fit' }, aim: { n: 'Shooting test', s: 'aim', ic: 'aim' }, field: { n: 'Field camp', s: 'field', ic: 'field' }, march: { n: 'Final march', s: 'fit', ic: 'path' } };
const PASS = 42, SILVER = 56, GOLD = 70;
const GRADE = [['S', 78, 1100, 0xd8a640], ['A', 65, 700, 0x8dbb70], ['B', 51, 440, 0x87b3c9], ['C', 38, 260, 0xb4b6a2], ['D', 0, 70, 0xa07a64]];

/* ---- food: five things on the plate, 0 to 6 spoons. [name, colour, cost of a spoon a day, advised from, to] ---- */
const PLATE = { rice: ['Rice', 0xf0ead8, .24, 2, 3], meat: ['Meat', 0xb5603a, .62, 2, 3], veg: ['Vegetables', 0x6e9a57, .26, 2, 4], fruit: ['Fruit', 0xe39a3c, .34, 1, 2], sweet: ['Sweet things', 0xd0708a, .22, 0, 1] };
const TREAT = [['none', 'No treat', 0, 0], ['chicken', 'Chicken rice day', .22, 4], ['lemak', 'Nasi lemak day', .26, 5], ['briyani', 'Briyani day', .32, 5.5], ['laksa', 'Laksa day', .34, 6], ['bbq', 'Barbecue night', .55, 9]];

/* ---- rifles and heavier weapons: [name, from year, to year, price each, accuracy, weight on energy, jams, note] ---- */
const RIFLE = [
  { id: 'slr', n: 'SLR 7.62', y0: 1966, y1: 1978, c: 90, acc: 1.0, tire: 1.12, jam: .9, say: 'Heavy. Hits hard.' }, { id: 'm16', n: 'M16S1', y0: 1967, y1: 2004, c: 150, acc: 1.08, tire: .96, jam: 1.05, say: 'Light. Later made in Singapore.' }, { id: 'sar80', n: 'SAR 80', y0: 1984, y1: 2004, c: 170, acc: 1.12, tire: 1, jam: .85, say: 'A Singapore design.' },
  { id: 'sar21', n: 'SAR 21', y0: 1999, y1: 2099, c: 320, acc: 1.25, tire: .94, jam: .6, say: 'Short, with a built-in scope.' }, { id: 'next', n: 'Next rifle', y0: 2030, y1: 2099, c: 620, acc: 1.42, tire: .9, jam: .45, say: 'Imagined.' }
];
const HEAVY = [
  { id: 'gpmg', n: 'Machine gun', y0: 1967, c: 9000, g: ['aim', .04], say: 'Shooting +4%' }, { id: 'mortar', n: '81 mm mortar', y0: 1970, c: 16000, g: ['field', .04], say: 'Field skill +4%' }, { id: 'ult', n: 'Ultimax 100', y0: 1982, c: 22000, g: ['aim', .06], say: 'Shooting +6%' }, { id: 'mat', n: 'Matador launcher', y0: 2002, c: 46000, g: ['field', .06], say: 'Field skill +6%' }, { id: 'nvg', n: 'Night goggles', y0: 1995, c: 60000, g: ['field', .07], say: 'Field skill +7%' }, { id: 'drone', n: 'Training drones', y0: 2018, c: 90000, g: ['mind', .08], say: 'Knowledge +8%' }
];
/* field camp equipment, bought once for the school */
const FKIT = [['poncho', 'Ponchos and basha tents', 3000, .06, 'Dry nights'], ['etool', 'Folding spades', 3500, .06, 'Faster digging'], ['tin', 'Mess tins and stoves', 2600, .04, 'Warm food'], ['cream', 'Camouflage cream', 1800, .04, 'Harder to see'], ['spray', 'Insect spray', 2200, .03, 'Less fever'], ['radio', 'Radio sets', 14000, .08, 'Better teamwork'], ['net', 'Camouflage nets', 9000, .06, 'Hidden camps'], ['filter', 'Water filters', 16000, .05, 'Safe water']];

/* ---- sergeants and officers ---- */
const RAR = [['Normal', 0x9aa392, 50, 80, 420, 700], ['Uncommon', 0x7db26a, 80, 120, 700, 2200], ['Rare', 0x5e9bc9, 120, 180, 1150, 6000], ['Ultra rare', 0xa97bd0, 180, 240, 1900, 16000], ['Legend', 0xe0a63a, 240, 300, 3200, 42000]]; /* name, colour, bonus at level 1, at level 10, wage a month, hiring fee */
const RARW = [[70, 26, 4, 0], [58, 31, 10, 1], [47, 34, 16, 3], [38, 35, 21, 6], [30, 34, 26, 10], [23, 32, 31, 14], [16, 29, 35, 20], [10, 25, 37, 28]]; /* chances by headquarters level */
const SKILL = { fit: ['Fitness', 'fit'], aim: ['Shooting', 'aim'], field: ['Field craft', 'field'], lead: ['Leadership', 'sgt'], drill: ['Drill', 'whistle'], teach: ['Teaching', 'brain'], cook: ['Cooking', 'food'], med: ['Medicine', 'med'], care: ['Welfare', 'heart'], guard: ['Security', 'shield'], log: ['Stores', 'box'], eng: ['Engineering', 'build'], admin: ['Office work', 'plan'] };
/* the ranks of the Singapore Armed Forces. A grade is a number from 0; its name depends on the year: specialists and warrant officers have corps of their own since 1992, senior warrant officers exist since 1983, third warrant officers since April 2010, chief warrant officers since 2012 */
const RANK = y => y < 1992 ? ['SGT', 'SGT', 'SSG', 'SSG', 'WO2', 'WO2', 'WO2', 'WO1', 'WO1', y < 1983 ? 'WO1' : 'SWO', y < 1983 ? 'WO1' : 'SWO'] : ['3SG', '2SG', '1SG', 'SSG', 'MSG', y < 2010 ? '2WO' : '3WO', '2WO', '1WO', 'MWO', 'SWO', y < 2012 ? 'SWO' : 'CWO'], ORANK = ['2LT', 'LTA', 'CPT', 'MAJ', 'LTC', 'COL'];
const RANKT = { REC: 'Recruit', PTE: 'Private', PFC: 'Private first class', LCP: 'Lance corporal', CPL: 'Corporal', CFC: 'Corporal first class', SGT: 'Sergeant', '3SG': 'Third sergeant', '2SG': 'Second sergeant', '1SG': 'First sergeant', SSG: 'Staff sergeant', MSG: 'Master sergeant', WO2: 'Warrant officer class 2', WO1: 'Warrant officer class 1', '3WO': 'Third warrant officer', '2WO': 'Second warrant officer', '1WO': 'First warrant officer', MWO: 'Master warrant officer', SWO: 'Senior warrant officer', CWO: 'Chief warrant officer', '2LT': 'Second lieutenant', LTA: 'Lieutenant', CPT: 'Captain', MAJ: 'Major', LTC: 'Lieutenant colonel', COL: 'Colonel', BG: 'Brigadier-General', MG: 'Major-General', LG: 'Lieutenant-General' };
const rankAt = (o, g, y) => { y = y || (S ? yr() : 2020); const L = o ? ORANK : RANK(y); return L[clamp(Math.floor(g || 0), 0, L.length - 1)]; };
const rankOf = s => s.rsm ? 'SWO' : s.nad ? 'LTA' : rankAt(s.k === 'o', s.rk), rankN = s => RANKT[rankOf(s)];
/* the next grade that has another name in this year; -1 at the top */
const nextG = s => { const o = s.k === 'o', L = o ? ORANK : RANK(yr()), n = rankOf(s); for (let g = (s.rk || 0) + 1; g < L.length; g++) if (L[g] !== n) return g; return -1; };
/* the group a rank belongs to, in words: officer, warrant officer, sergeant */
const rankG = s => s.k === 'o' ? 'Officer' : /WO/.test(rankOf(s)) ? 'Warrant officer' : 'Sergeant';
/* women: the first course for women ran at the end of 1973, so they join this school from 1974 on */
const FEMY = 1974, femOk = () => !S || yr() >= FEMY;
const TRAIT = { fast: ['Learns fast', 'Grows twice as quickly'], loyal: ['Loyal', 'Never asks for more pay'], cheap: ['Thrifty', 'Pay is 25% lower'], kind: ['Kind', 'Recruits are happier'], strict: ['Strict', 'More discipline, less fun'], careful: ['Careful', 'Half the accidents'], loud: ['Loud voice', 'Handles bigger groups'], lazy: ['Easy-going', 'Grows slowly'] };
const NICK = { fit: ['Iron Lung', 'The Engine', 'Hundred Push-ups'], aim: ['One Shot', 'Hawkeye', 'The Bullseye'], field: ['Jungle Ghost', 'The Tracker', 'Mud King'], lead: ['The Rock', 'First In', 'The Lighthouse'], drill: ['Thunder Voice', 'The Metronome', 'Left-Right'], teach: ['The Professor', 'Map Master', 'The Blackboard'], cook: ['Golden Wok', 'Chilli Master', 'The Ladle'], med: ['Steady Hands', 'The Healer', 'Doctor Calm'], care: ['Big Brother', 'The Listener', 'Uncle Smile'], guard: ['Night Owl', 'The Gatekeeper', 'Eagle Ear'], log: ['The Ledger', 'Mister Count', 'Boxes'], eng: ['The Fixer', 'Spanner', 'Mister Volt'], admin: ['The Clock', 'Paper Tiger', 'The Planner'] };
/* awards: [id, name, cost, what it does to a sergeant, days before the next one] */
const AWARD = [['coin', 'Commander\'s coin', 300, { xp: 40, bon: 2 }], ['cert', 'Certificate', 900, { xp: 90, bon: 4 }], ['medal', 'Medal', 3200, { xp: 200, bon: 8 }], ['sword', 'Sword of honour', 12000, { xp: 500, bon: 15 }]];

/* ---- recruits ---- */
const PSON = { strong: ['Strong', { fit: 1.25 }], sharp: ['Sharp eyes', { aim: 1.3 }], scout: ['Loves camping', { field: 1.3 }], neat: ['Neat', { disc: 1.25 }], smart: ['Reads a lot', { mind: 1.3 }], keen: ['Never gives up', { all: 1.12 }], blur: ['Daydreamer', { all: .88 }], shy: ['Shy', { mood: -4 }], funny: ['Funny', { mood: 5 }], rebel: ['Rebel', { disc: .7, bad: 2.6 }], sweat: ['Sweats easily', { heat: 1.8 }], home: ['Homesick', { mood: -8 }], calm: ['Calm', { mood: 3 }], hungry: ['Always hungry', { wt: .4 }] };
const JOBS0 = ['hawker\'s son', 'student', 'mechanic', 'fisherman\'s son', 'clerk', 'footballer', 'bus conductor', 'farmer\'s son', 'cook', 'shop helper', 'painter', 'guitar player'], JOBS1 = ['student', 'gamer', 'part-time waiter', 'school prefect', 'band drummer', 'basketball player', 'coder', 'delivery rider', 'cook', 'swimmer', 'dancer', 'volunteer'];
/* star recruits with a target of their own: who, start, talent, what to reach by graduation, reward */
const STARS = [
  { id: 'runner', n: 'Ex-marathon runner', s: { fit: 58 }, t: { fit: 1.5 }, goal: ['fit', 90], pay: 9000, say: 'Wants the camp record.' }, { id: 'shot', n: 'Air-rifle champion', s: { aim: 55 }, t: { aim: 1.5 }, goal: ['aim', 90], pay: 9000, say: 'Hits everything. Almost everything.' }, { id: 'scoutk', n: 'King\'s Scout', s: { field: 52 }, t: { field: 1.5 }, goal: ['field', 88], pay: 9000, say: 'At home in the jungle.' }, { id: 'chess', n: 'Chess master', s: { mind: 60 }, t: { mind: 1.5 }, goal: ['mind', 90], pay: 9000, say: 'Thinks five moves ahead.' },
  { id: 'big', n: 'Heavy recruit', s: { fit: 9 }, bmi: 33, t: { fit: 1.25 }, goal: ['bmi', 25.5], pay: 14000, say: 'Wants to lose 20 kg.' }, { id: 'gang', n: 'Ex-gang boy', s: { disc: 5, fit: 38 }, t: { disc: 1.35 }, goal: ['disc', 75], pay: 14000, say: 'Deserves a second chance.' }, { id: 'twin', n: 'Student leader', s: { disc: 45, mind: 42 }, t: { all: 1.25 }, goal: ['avg', 78], pay: 12000, say: 'Could be an officer.' }, { id: 'swim', n: 'National swimmer', s: { fit: 55 }, t: { fit: 1.4 }, goal: ['avg', 74], pay: 12000, say: 'The divers are watching.' }, { id: 'singer', n: 'Pop singer', s: { mind: 30 }, t: { all: 1.05 }, goal: ['avg', 65], pay: 16000, say: 'The newspapers will write about this one.' }
];
/* ---- units that ask for graduates ---- */
const UNITS = [
  { id: 'inf', n: 'Infantry', ic: 'shield', c: 0x4f8a52, req: { fit: 40, aim: 36 }, pay: 260 }, { id: 'log', n: 'Supply', ic: 'box', c: 0x9a7a50, req: { disc: 34 }, pay: 180 }, { id: 'med', n: 'Medics', ic: 'med', c: 0x3f9a72, req: { mind: 44, disc: 42 }, pay: 330 }, { id: 'eng', n: 'Engineers', ic: 'build', c: 0xb0743a, req: { fit: 44, field: 44 }, pay: 340 }, { id: 'sig', n: 'Signals', ic: 'phone', c: 0x4f78b0, req: { mind: 50 }, pay: 340 }, { id: 'art', n: 'Artillery', ic: 'bomb', c: 0xa85030, req: { aim: 48, mind: 40 }, pay: 380 }, { id: 'mp', n: 'Military Police', ic: 'whistle', c: 0xb0473c, req: { disc: 58, fit: 46 }, pay: 420 }, { id: 'arm', n: 'Armour', ic: 'gear', c: 0x6a7a4c, from: 1968, req: { aim: 54, disc: 48 }, pay: 460 },
  { id: 'gds', n: 'Guards', ic: 'fit', c: 0x8a5aa8, from: 1976, req: { fit: 64, field: 54 }, pay: 620 }, { id: 'navy', n: 'Navy', ic: 'boat', c: 0x3a6aa8, from: 1967, req: { mind: 52, field: 42 }, pay: 460 }, { id: 'air', n: 'Air Force', ic: 'star', c: 0x4a92bc, from: 1968, req: { mind: 58, disc: 50 }, pay: 520 }, { id: 'scs', n: 'Specialist School', ic: 'medal', c: 0x3f80b8, req: { disc: 60, fit: 54, mind: 48 }, pay: 700, lead: 1 }, { id: 'cdo', n: 'Commandos', ic: 'star', c: 0xa03028, from: 1969, req: { fit: 78, aim: 66, disc: 64 }, pay: 1300, elite: 1 }, { id: 'ndu', n: 'Naval Divers', ic: 'swim', c: 0x2f5488, from: 1976, req: { fit: 80, disc: 66, field: 56 }, pay: 1300, elite: 1 }, { id: 'dis', n: 'Digital Service', ic: 'chip', c: 0x5f70c8, from: 2022, req: { mind: 74 }, pay: 900 }, { id: 'ocs', n: 'Officer School', ic: 'crown', c: 0xc08a24, req: { disc: 72, mind: 62, fit: 62 }, pay: 1500, lead: 1 }
];
const UNIT = Object.fromEntries(UNITS.map(u => [u.id, u]));
/* camp rules, set in headquarters: [id, name, normal, options] */
const RULE = [
  ['hard', 'Training', 1, [['Gentle', { gain: .88, tire: .8, risk: .6, mood: 3 }], ['Normal', {}], ['Tough', { gain: 1.12, tire: 1.2, risk: 1.4, mood: -4 }]]],
  ['leave', 'Home leave', 1, [['Never', { mood: -9, disc: 1.1, esc: 2.2 }], ['Every 2nd weekend', {}], ['Every weekend', { mood: 6, disc: .93, esc: .6 }]]],
  ['phone', 'Phones', 1, [['Never', { mood: -5, disc: 1.1 }], ['Evenings', {}], ['Always', { mood: 5, disc: .85, bad: 1.4 }]]]
];
const COYNAMES = ['Archer', 'Braves', 'Cougar', 'Dragon', 'Eagle', 'Falcon', 'Gryphon', 'Hawk', 'Jaguar', 'Kestrel', 'Lion', 'Mohawk', 'Orion', 'Phoenix', 'Raven', 'Scorpion', 'Tiger', 'Viper', 'Wolf'];
const COYCOL = [0xc0483a, 0x3f78a8, 0xd0a030, 0x3f8f5e, 0x8a5fb0, 0xc87038, 0x2f8f8a];
const NAMES = {
  cs: 'Tan Lim Lee Ng Wong Goh Chua Ong Koh Teo Ang Yeo Tay Low Toh Sim Chong Leong Foo Seah Quek Heng Phua Loh Chan Ho Kwek Soh Neo Chew Gan Poh'.split(' '), cg: 'Wei Jie,Jun Kai,Zhi Hao,Jia Wei,Kai Xiang,Yong Sheng,Wei Ming,Jun Hao,Zheng Yang,Boon Kiat,Cheng Han,Hao Ren,Kah Wai,Yi Xuan,Shao Xuan,Ming Yao,Chee Keong,Wen Bin,Jing Kai,Xuan Yu,Swee Leong,Kok Hui,Zi Yang,Guan Yu,Ah Seng,Kim Huat,Teck Soon,Boon Lay,Eng Hock,Wee Kiat,Choon Hong,Siew Meng'.split(','), cf: 'Hui Min,Jia Qi,Xin Yi,Shu Ting,Li Ying,Wan Ting,Mei Ling,Siew Lan'.split(','),
  m1: 'Irfan,Syafiq,Hakim,Faris,Amirul,Danish,Haziq,Rizwan,Iskandar,Aiman,Khairul,Zulhilmi,Farhan,Nabil,Azri,Osman,Kassim,Rahim,Jamal,Hamzah'.split(','), mf: 'Nurul,Aisyah,Siti,Farah,Halimah'.split(','), m2: 'Rahman,Ismail,Yusof,Hassan,Abdullah,Osman,Salleh,Karim,Ahmad,Sulaiman,Ibrahim,Daud'.split(','),
  i1: 'Arjun,Vikram,Karthik,Pravin,Ravi,Suresh,Harish,Dinesh,Ashwin,Naveen,Sanjay,Rohan,Mohan,Kumaran,Selvam'.split(','), if: 'Priya,Kavitha,Divya,Shalini'.split(','), i2: 'Raj,Kumar,Nair,Menon,Pillai,Krishnan,Singh,Subramaniam,Chandran,Iyer,Naidu'.split(','),
  e1: 'Ryan,Marcus,Ethan,Joshua,Daniel,Adrian,Nicholas,Brandon'.split(','), ef: 'Rachel,Nicole,Chloe'.split(','), e2: 'de Souza,Pereira,Oliveiro,Rodrigues,Clarke,Fernandez,Westwood'.split(',')
};
const TOWNS = [['Tampines', 1983], ['Bedok', 1973], ['Ang Mo Kio', 1976], ['Toa Payoh', 1967], ['Jurong', 1967], ['Yishun', 1981], ['Woodlands', 1980], ['Hougang', 1979], ['Bukit Ho Swee', 1961], ['Clementi', 1978], ['Queenstown', 1955], ['Pasir Ris', 1988], ['Geylang', 1900], ['Serangoon', 1900], ['Choa Chu Kang', 1989], ['Tiong Bahru', 1936], ['Marine Parade', 1976], ['Chinatown', 1900], ['Sengkang', 1998], ['Punggol', 2000], ['Kampong Glam', 1900], ['Katong', 1900]];
/* which painted face fits which family: the 24 painted faces, by number */
const FACES = { c: [3, 4, 6, 8, 11, 12, 14, 20], m: [1, 5, 13, 21], i: [2, 7, 16], e: [9], fat: { c: [0, 17], m: [10], i: [10], e: [0] }, cf: [19], mf: [18], if: [22], ef: [23], sikh: [15], nvar: 5 };
const SKINS = [0xd58d71, 0x9d5b3e, 0x894e32, 0xd29171, 0xd09377, 0xa36445, 0xce8e70, 0x985a3b, 0xcc8869, 0xc88569, 0xc2775f, 0xc27f5f, 0xcb896e, 0xac6a49, 0xc17f65, 0xbf7655, 0x8d5033, 0xc77b64, 0xc58061, 0xdf9c82, 0xc58569, 0x9e5c3f, 0xbf7d5f, 0xd59683];

/* ---- daily orders: three small jobs a day that pay by themselves ----
   k: 'do' you act, 'run' the school does it, 'hold' true at roll call. on: may it appear? now: [done so far, needed]. x: money factor, sp: supplies factor */
const ORDERS = [
  { id: 'train', k: 'run', ic: 'whistle', t: n => `${num(n)} training sessions`, on: S => nIn() > 0, n: () => Math.round(nIn() * 3.4 / 10) * 10, x: 1.1 },
  { id: 'fitn', k: 'run', ic: 'fit', t: n => `${num(n)} recruits do fitness`, on: S => nIn() > 0, n: () => Math.max(30, Math.round(nIn() * .8 / 15) * 15), x: 1 },
  { id: 'shots', k: 'run', ic: 'aim', t: n => `Fire ${num(n)} rounds`, on: S => !!bld('range') && nIn() > 0, n: () => Math.max(300, Math.round(nIn() * 6 / 100) * 100), x: 1.2 },
  { id: 'fed', k: 'run', ic: 'food', t: n => `Serve ${num(n)} meals`, on: S => nIn() > 0, n: () => nIn() * 3, x: .9, sp: .6 },
  { id: 'clean', k: 'run', ic: 'shower', t: n => `${num(n)} recruits get a shower`, on: S => nIn() > 0, n: () => nIn(), x: .9, sp: .4 },
  { id: 'safe', k: 'hold', ic: 'med', t: () => 'No injuries today', on: S => nIn() >= 60, n: () => 1, x: 1.1 },
  { id: 'mood', k: 'hold', ic: 'smile', t: n => `Morale ${n} or more tonight`, on: S => nIn() >= 60, n: () => clamp(Math.round((moodNow() + 3) / 5) * 5, 45, 85), x: 1.2 },
  { id: 'place', k: 'hold', ic: 'check', t: () => 'A free place for everyone', on: S => nIn() >= 60, n: () => 1, x: 1.4 },
  { id: 'build', k: 'do', ic: 'build', t: () => 'Start a building', on: S => S.cash > 9000, n: () => 1, x: 1.1, sp: 1 },
  { id: 'up', k: 'do', ic: 'upgrade', t: () => 'Upgrade something', on: S => maxLv() > 1 && S.cash > 12000, n: () => 1, x: 1.3, sp: .6 },
  { id: 'green', k: 'do', ic: 'tree', t: n => `Plant ${n} green things`, on: S => 1, n: () => 3, x: .7 },
  { id: 'road', k: 'do', ic: 'road', t: () => 'Give every building a road', on: S => S.blds.some(b => b.acc < 0 && BLD[b.t].cat !== 'green' && b.b >= 1), n: () => 1, x: 1 },
  { id: 'praise', k: 'do', ic: 'medal', t: n => `Praise ${n} recruits`, on: S => nIn() >= 60 && praiseLeft() >= 2, n: () => 2, x: .9 },
  { id: 'post', k: 'do', ic: 'sgt', t: () => 'Fill an empty post', on: S => emptyPosts() > 0 && S.cash > 1500, n: () => 1, x: 1.1 },
  { id: 'game', k: 'do', ic: 'play', t: () => 'Win a training game', on: S => S.day - S.d0 > 5 && nIn() > 0, n: () => 1, x: 1.4 },
  { id: 'plate', k: 'do', ic: 'food', t: () => 'Serve a balanced plate', on: S => !plateOk(), n: () => 1, x: 1 }
];
