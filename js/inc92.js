'use strict';
/* ---------- Version 9.2: thirty-six more small paintings, so that every event shows what really happens ----------
   One tall sheet of 4 x 9 for each of the three periods of the uniform (plain green, leaf print, pixel print). */
const ST92 = ['cards', 'snake', 'hair', 'theft', 'bees', 'dog', 'pink', 'chessf', 'pingpong', 'tooth', 'idcard', 'tv', 'dark', 'gecko', 'leftover', 'durian', 'graves', 'crooked', 'scarecrow', 'caps', 'jukebox', 'bigweight', 'glasses', 'press', 'ball', 'back', 'fence', 'bedturn', 'child', 'otter', 'cannotswim', 'quarrel', 'cement', 'storekey', 'poolbottom', 'tree'];
HAS9.add('s_st9'); ST92.forEach((k, i) => { CELL['i_' + k] = ['s_st9', i % 4, i / 4 | 0, 4, 9]; if (k !== 'tv') ART7[k] = 'i_' + k; NIGHT7.delete(k); });
/* the screen in the recreation room belongs to its year too */
ART7.final = 'i_tv'; RULE9.football = y => y < 2008 ? 'football' : 'i_tv';
