// Capítulo 1: historia y escenas
'use strict';
CH.story = A => {
  const {sh, catBed, placeDani, placeCat, faceTo, wave, talk, phone, shock, hug, resetPose, catHead, bossBob, setTime, setMood, dani, roomba, boss, B, R0, TW, shake, burst, T, closeDoor} = A;
  return {
  1:() => [
    {cam:sh(10, .5, 6.5, .35, 19, 12), cut:1, who:'nar', k:'c1_1', do:() => { catBed(); dani.visible = false; setTime('gold'); }},
    {cam:sh(CAT_BED[0], .2, CAT_BED[1], 2.35, 2.2, 1), who:'nar', k:'c1_2'},
    {who:'nar', k:'c1_3'},
    {cam:[7.5, .7, 6.75, 9.9, 1.1, 4.6], who:'dani', k:'c1_4', do:() => { placeDani(10.1, 4.2, faceTo(10.1, 4.2, CAT_BED[0], CAT_BED[1])); }, tick:wave},
    {cam:sh(CAT_BED[0], .3, CAT_BED[1], 2.2, 1.25, .2), who:'michi', k:'c1_5', do:() => { resetPose(); dani.visible = false; }, tick:catHead},
    {who:'nar', k:'c1_6'},
    {cam:sh(3, .75, 3.4, 2.7, 3.4, 1.7), cut:1, who:'nar', k:'c1_7'},
    {cam:sh(CAT_BED[0], .3, CAT_BED[1], 2.5, 1.5, .35), cut:1, who:'michi', k:'c1_8', tick:catHead}
  ],
  2:() => [
    {cam:sh(CAT_BED[0], .2, CAT_BED[1], 2.6, 2.0, 1), cut:1, who:'nar', k:'c2_1', do:catBed},
    {cam:sh(CAT_BED[0] + .3, .5, CAT_BED[1] - .3, 2.9, 1.8, .4), who:'michi', k:'c2_2', do:() => { if (TW.fly) { TW.fly.p.set(CAT_BED[0] + .5, .7, CAT_BED[1] - .6); } }},
    {who:'nar', k:'c2_3'}
  ],
  3:() => [
    {cam:sh(11.2, .6, 3.2, .45, 4.4, 1.8), cut:1, who:'dani', k:'c3_1', do:() => { placeDani(12.3, 3.3, -Math.PI / 2); placeCat(9.5, 0, 3.7, Math.PI / 2); roomba.visible = true; roomba.position.set(11.4, 0, 3.4); roomba.rotation.y = -Math.PI / 2; }, tick:talk},
    {cam:sh(11.2, .2, 3.4, -.2, 1.6, .5), who:'roomba', k:'c3_2', sfx:'beep', do:resetPose, tick:(dt, t) => { roomba.rotation.y = -Math.PI / 2 + Math.sin(t * 6) * .3; }},
    {cam:sh(9.5, .3, 3.7, 1.2, 1.3, .2), who:'michi', k:'c3_3', tick:catHead},
    {cam:sh(10.5, .4, 3.5, .2, 5.5, 2.8), who:'nar', k:'c3_4', slow:1}
  ],
  4:() => [
    {cam:sh(10.5, 1.1, 8.4, .4, 3.4, .9), cut:1, who:'dani', k:'c4_1', do:() => { placeDani(10.5, 8.3, 0.3); catBed(); }, tick:phone},
    {cam:sh(10.5, 1, 6.5, .1, 9, 5), who:'nar', k:'c4_2', slow:1, do:resetPose},
    {cam:sh(CAT_BED[0], .3, CAT_BED[1], 2.6, 1.4, .3), who:'michi', k:'c4_3', tick:catHead}
  ],
  5:() => [
    {cam:sh(10, .5, 6.5, .35, 19, 12), cut:1, who:'nar', k:'c5_1', sfx:'thunder', do:() => { catBed(); dani.visible = false; R0.storm = .8; }},
    {cam:sh(CAT_BED[0], .3, CAT_BED[1], 2.4, 1.5, .3), who:'nar', k:'c5_2', tick:catHead},
    {who:'michi', k:'c5_3', sfx:'thunder', do:() => { R0.storm = .7; shake(.4); }},
    {cam:sh(5, .1, 3, 2.6, 2.2, 1.4), cut:1, who:'nar', k:'c5_4', do:() => { if (TW.dot) TW.dot.visible = true; }}
  ],
  6:() => [
    {cam:[9.6, 1.5, 6.2, 10.5, .8, .4], cut:1, who:'tv', k:'c6_1', do:() => { placeDani(11.9, 3.9, Math.PI); catBed(); if (TW.gran) TW.gran.g.visible = false; }, sfx:'beep'},
    {cam:sh(11.9, 1.4, 3.9, 2.6, 2.2, .3), who:'dani', k:'c6_2', tick:talk},
    {cam:sh(10.8, .7, 4.5, 2.9, 4, 1.6), cut:1, who:'dani', k:'c6_3', do:() => { if (TW.gran) TW.gran.g.visible = true; placeDani(12.4, 4.0, faceTo(12.4, 4.0, 11.6, .6)); }, tick:talk},
    {cam:sh(10.2, .55, 4.8, 2.7, 1.8, .8), who:'abuela', k:'c6_4', do:resetPose},
    {cam:sh(CAT_BED[0], .3, CAT_BED[1], 2.35, 1.4, .25), who:'michi', k:'c6_5', tick:catHead}
  ],
  7:() => [
    {cam:sh(10.3, .9, 2.2, .3, 4.8, 1.5), cut:1, who:'dani', k:'c7_1', do:() => { placeDani(11.7, 2.0, -1.7); placeCat(8.7, 0, 3.9, 1.2); boss.visible = true; boss.position.set(9.2, 0, 2.0); B.yaw = Math.PI / 2; boss.rotation.y = B.yaw; }, tick:talk},
    {cam:sh(9.2, .7, 2.0, 1.1, 2.4, .4), who:'boss', k:'c7_2', sfx:'beep', do:resetPose},
    {cam:sh(10.6, .8, 9, 0, 7, 4), who:'nar', k:'c7_3', sfx:'door', do:() => { dani.visible = false; closeDoor(); }},
    {cam:sh(9.2, .6, 2.0, 1.8, 1.9, .3), cut:1, who:'boss', k:'c7_4', sfx:'alert', do:() => { B.yaw = faceTo(9.2, 2.0, 8.7, 3.9); setMood('boss'); }, tick:bossBob},
    {cam:sh(8.7, .3, 3.9, 2.8, 1.3, .25), who:'michi', k:'c7_5', do:() => { boss.position.y = 0; }, tick:catHead}
  ],
  end:() => [
    {cam:sh(10.5, .5, 4, 2.75, 5.2, 2.4), cut:1, who:'nar', k:'e_1', do:() => { setMood('hub'); setTime('gold'); boss.visible = true; boss.position.set(10.5, 0, 3.9); boss.rotation.set(0, 2.9, .12); placeCat(10.52, .64, 3.82, 2.9); dani.visible = false; burst(new T.Vector3(10.5, .3, 3.9), [PAL.dark, PAL.coral, PAL.sun, PAL.steel], 40, 1.5, .06); }},
    {cam:sh(10.6, 1, 5, 2.85, 4.6, 1.2), who:'dani', k:'e_2', do:() => { placeDani(10.9, 6.1, Math.PI); }, tick:shock},
    {cam:sh(10.52, .85, 3.82, 2.8, 1.3, .25), cut:1, who:'michi', k:'e_3', sfx:'purr', tick:catHead},
    {cam:sh(10.9, 1, 3.8, -2.2, 3.4, .8), cut:1, who:'dani', k:'e_4', do:() => { resetPose(); placeDani(11.6, 3.5, faceTo(11.6, 3.5, 10.5, 3.9)); hug(); }},
    {cam:sh(10.5, .5, 4.5, 2.8, 8, 5), who:'nar', k:'e_5', slow:1, do:resetPose},
    {cam:sh(10.5, .45, 3.9, 2.75, 1.5, .1), cut:1, who:'boss', k:'e_6', sfx:'beep', do:() => { dani.visible = false; placeCat(CAT_BED[0], 0, CAT_BED[1], 0); }, tick:(dt, t) => { boss.visible = Math.sin(t * 9) > -.2; }},
    {who:'nar', k:'e_7', do:() => { boss.visible = true; }}
  ]
};
};
