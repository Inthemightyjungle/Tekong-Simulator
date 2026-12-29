'use strict';
/* ---------- Version 9: every picture fits its year ----------
   Three periods, told by uniform, rifle and house: plain green until 1982, leaf print until 2007, pixel print from 2008.
   A picture whose name stands alone belongs to the first period, _2 and _3 are the later ones. Pictures of one certain time
   (masks, drones, the big float) have a stand-in for the years before. Nothing from the future is ever shown in the past. */
const PER9 = y => y < 1983 ? '' : y < 2008 ? '_2' : '_3';
const yNow9 = () => typeof S !== 'undefined' && S && S.day !== undefined ? yr() : 1967;
const HAS9 = new Set('o_cash_no o_cash_ok o_disc_no o_disc_ok o_find_no o_find_ok o_food_no o_food_ok o_home_no o_home_ok o_med_no o_med_ok o_past_no o_past_ok o_pet_no o_pet_ok o_press_no o_press_ok o_sec_no o_sec_ok o_storm_no o_storm_ok o_train_no o_train_ok s6_aid s6_hug s6_minister s6_sar s6_soc s_bic s_bridge s_camp s_coast s_dig s_duel s_fam s_ferry s_flood s_grad75 s_gren s_haze s_heat s_home s_letter s_live s_march s_night s_ns67 s_rifle s_run s_slim s_stA s_stB s_storm s_units s_weap z_ghost z_gun z_pots z_radio z_rubber z_school z_smug z_spring z_temple z_town z_tunnel z_wreck'.split(' '));
/* what stands in when a picture does not belong to the year. The names: a cell of the small scenes, or a file */
const RULE9 = {
  leave: y => y < 1973 ? 'leave' : 'ferry', brit: y => y < 1976 ? 'brit' : 'handshake', jets: y => y < 1986 ? 's_ndp' : 'grad75', village: y => y < 1988 ? 'village' : 's_rainbow', laju: y => y < 1996 ? 'laju' : 'ferry',
  float: y => y < 2007 ? 's_ndp' : y < 2040 ? 'float' : 'sg100', sg50: y => y < 2012 ? 'grad75' : 'sg50', sg100: y => y < 2040 ? 'sg50' : 'sg100', polder: y => y < 2010 ? 's_rainbow' : 'polder',
  cyber: y => y < 2008 ? 's_school' : y < 2023 ? 'cyber' : 's_dis', screen: y => y < 2008 ? 's_live' : 'cyber', drone: y => y < 2010 ? 's_letter' : y < 2032 ? 'drone' : 'swarm', swarm: y => y < 2030 ? 'night' : 'swarm', robot: y => y < 2025 ? 'o_food_ok' : 'robot', city: y => y < 2015 ? 'o_train_ok' : 'city',
  summit: y => y < 2008 ? 'vip' : 'summit', crash: () => 'o_cash_no', relief: () => 's6_aid', fever: y => y < 2000 ? 'o_med_no' : 'fever', masks: y => y < 2003 ? 'haze' : 'masks', covid: y => y < 2020 || y > 2024 ? 'mc' : 'covid', sars: y => y < 2001 || y > 2008 ? 'mc' : 'sars',
  sand: y => y < 1983 ? 'sand' : 'flood', gun: y => y < 2008 ? 's_live' : 'gun', eleph: y => y < 1983 || y > 2007 ? 'coast' : 'eleph', cable: y => y < 1980 || y > 1990 ? 'storm' : 'cable', rubble: y => y < 1983 || y > 1996 ? 'o_past_no' : 'rubble', refugee: y => y < 1970 || y > 1985 ? 'coast' : 'refugee',
  g_cook: y => y < 1983 ? 'o_food_no' : 'g_cook',
  /* one story, two pictures */
  diploma: y => y < 1996 ? 's_school' : 'ns67', lorries: y => y < 1990 ? 's_strike' : 'ferry', radio: y => y < 1983 ? 'phone' : 'football', lady: () => 's_fog'
};
const artK9 = (k, y = yNow9()) => { for (let i = 0; i < 4 && k; i++) { const b = k.replace(/^s_/, ''), r = RULE9[b]; if (!r) return k; const n = r(y); if (n === b || n === k) return k; k = n; } return k; };
/* the file for a name of a file, in a year */
const suf9 = (f, y = yNow9()) => f === 's_flood' && y >= 2035 ? 's_flood_4' : f === 's6_sar' && y >= 1999 && y < 2008 ? 's6_sar_2b' : HAS9.has(f) ? f + PER9(y) : f;
/* a portrait in uniform: k_guard, k_guard2, k_guard3 */
const KU9 = new Set(['k_arm', 'k_range', 'k_guard', 'k_db', 'k_drill', 'k_blast']);
const kP9 = (k, y = yNow9()) => KU9.has(k) && y >= 1983 ? k + (y < 2008 ? '2' : '3') : k;
