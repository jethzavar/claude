// Capítulo 2: historia y escenas
'use strict';
CH.story = A => {
  const {sh, placeDani, placeCat, faceTo, wave, talk, phone, shock, hug, resetPose, catHead, setTime, setMood, dani, boss, B, R0, TW, shake, burst, sfx, T, closeDoor, dog, DOG, placeDog, dogPose} = A;
  const fence = () => placeCat(9.2, .875, 15.9, Math.PI);
  const dogHome = st => placeDog(20.6, 2.7, 0, st);
  const wag = (dt, t) => { dog.userData.tail.rotation.y = Math.sin(t * 22) * .5; dog.userData.head.rotation.x = Math.sin(t * 3) * .08; };
  const bark = (dt, t) => { const u = dog.userData; u.head.rotation.x = -Math.abs(Math.sin(t * 6)) * .35; u.tail.rotation.y = Math.sin(t * 14) * .5; };
  const rotors = dt => boss.userData.rotors.forEach((r, i) => r.rotation.y += dt * 40 * (i % 2 ? 1 : -1));
  const hover = (x, y, z) => (dt, t) => { rotors(dt); boss.position.set(x, y + Math.sin(t * 3) * .05, z); };
  const hideDrone = () => { boss.visible = false; };
  // la nave de la Gran Aspiradora Cósmica: una bolsa de polvo gigante
  let ship = null;
  const showShip = () => {
    if (!ship) {
      const m = new VOX.Model();
      m.ball(0, 0, 0, 14, 9, 9, (x, y, z) => Math.abs(x) === 6 || Math.abs(x) === 7 ? 0xff5a4e : (VOX.hash(x, y, z) > .85 ? 0x8d99a6 : 0xb8c0cc));
      m.box(14, -2, -2, 19, 2, 2, 0x4b5361); m.box(-17, -3, -3, -14, 3, 3, 0x4b5361);
      for (let z = -2; z <= 2; z++) for (let y = 1; y <= 3; y++) if (Math.hypot(z, y - 2) < 1.6) m.set(0, y, -9 - (Math.abs(z) < 2 ? 1 : 0), 0xff2d2d | VOX.GLOW);
      for (let i = 0; i < 40; i++) { const a = i * 2.4, r = 30 + (i * 7) % 25; m.set(Math.round(Math.cos(a) * r), Math.round(Math.sin(a * 1.7) * 20), 25 + (i % 5) * 3, 0xffffff | VOX.GLOW); }
      ship = VOX.obj(m, .35, [0, 0, 0]); dani.parent.add(ship);
    }
    ship.visible = true; ship.position.set(10, 40, -10);
  };
  return {
  1:() => [
    {cam:sh(10, .5, 8.5, .3, 21, 13), cut:1, who:'nar', k:'r1_1', do:() => { fence(); dani.visible = false; dogHome('sleep'); setTime('gold'); }},
    {cam:sh(9.2, 1.0, 15.2, .3, 1.6, .4), who:'michi', k:'r1_2', tick:catHead},
    {cam:sh(4.1, 1.25, 10.9, .35, 3.3, .45), cut:1, who:'dani', k:'r1_3', do:() => placeDani(4.1, 10.9, .2), tick:talk},
    {cam:sh(20.6, .25, 2.7, .6, 2.3, .75), cut:1, who:'toby', k:'r1_4', do:() => { resetPose(); dani.visible = false; }},
    {cam:sh(9.2, 1.05, 15.9, -.25, 1.7, .2), cut:1, who:'michi', k:'r1_5', do:() => placeCat(9.2, .875, 15.9, -.1), tick:catHead},
    {cam:sh(12, .5, 8, .2, 16, 10), cut:1, who:'nar', k:'r1_6'}
  ],
  2:() => [
    {cam:sh(6.6, .9, 11.4, .75, 3.6, .5), cut:1, who:'dani', k:'r2_1', do:() => { placeDani(6.4, 11.75, faceTo(6.4, 11.75, 7, 10.7)); fence(); dogHome('wander'); }, tick:talk},
    {cam:sh(9.2, 1.15, 14.8, .1, 2.6, .55), cut:1, who:'michi', k:'r2_2', do:() => { resetPose(); dani.visible = false; }, tick:catHead},
    {cam:sh(20.6, .35, 2.7, .3, 2.4, .5), cut:1, who:'toby', k:'r2_3', sfx:'bark', tick:bark},
    {cam:sh(15, .4, 7, .15, 12, 8), who:'nar', k:'r2_4', cut:1}
  ],
  3:() => [
    {cam:[11.2, 1.9, 3.4, 9.4, .9, 1.1], cut:1, who:'dani', k:'r3_1', do:() => { placeDani(9.6, 1.5, faceTo(9.6, 1.5, 10.6, 3.2)); placeCat(12.6, 0, 2.2, -Math.PI / 2); placeDog(15.4, 2.1, -Math.PI / 2, 'wander'); }, tick:talk},
    {cam:sh(15.4, .35, 2.1, -.9, 2.1, .5), cut:1, who:'toby', k:'r3_2', do:resetPose, tick:(dt, t) => { dog.userData.head.rotation.z = Math.sin(t * 2) * .15; }},
    {cam:sh(12.6, .3, 2.2, -2.2, 1.5, .35), cut:1, who:'michi', k:'r3_3', do:() => { dani.visible = false; }, tick:catHead},
    {cam:sh(11, .4, 7, .2, 13, 9), who:'nar', k:'r3_4', cut:1}
  ],
  4:() => [
    {cam:sh(13.1, .2, 14.4, 2.4, 2.3, .8), cut:1, who:'nar', k:'r4_1', do:() => { placeCat(12.6, 0, 14.4, Math.PI / 2); dani.visible = false; placeDog(17, 12.6, faceTo(17, 12.6, 13, 14.4), 'wander'); }},
    {cam:sh(12.6, .25, 14.4, 1.0, 1.4, .25), who:'michi', k:'r4_2', tick:catHead},
    {cam:sh(17, .35, 12.6, -1.75, 2.2, .45), cut:1, who:'toby', k:'r4_3', tick:wag},
    {cam:sh(14, .4, 12, .15, 9, 6), who:'nar', k:'r4_4', cut:1}
  ],
  5:() => [
    {cam:sh(4.1, 1.25, 10.9, .35, 3.3, .45), cut:1, who:'dani', k:'r5_1', do:() => { setTime('night'); placeDani(4.1, 10.9, .2); fence(); dogHome('wander'); R0.storm = .7; setTimeout(() => sfx.thunder(), 200); }, tick:talk},
    {cam:sh(9.2, 1.05, 15.9, -.25, 1.7, .2), cut:1, who:'michi', k:'r5_2', do:() => { resetPose(); dani.visible = false; placeCat(9.2, .875, 15.9, -.1); }, tick:catHead},
    {cam:sh(11, .4, 8, .2, 15, 10), who:'nar', k:'r5_3', cut:1}
  ],
  6:() => [
    {cam:[2.4, 1.6, 8.4, 4.4, 1.0, 6.6], cut:1, who:'dani', k:'r6_1', do:() => { placeDani(4.3, 6.6, faceTo(4.3, 6.6, 2.4, 8.4)); placeCat(6.4, .46, 8.3, Math.PI); dogHome('wander'); }, tick:wave},
    {cam:sh(20.6, .35, 2.7, .3, 2.2, .5), cut:1, who:'toby', k:'r6_2', do:resetPose, tick:wag},
    {cam:sh(6.4, .75, 8.3, Math.PI - .4, 1.5, .25), cut:1, who:'michi', k:'r6_3', do:() => { dani.visible = false; }, tick:catHead},
    {cam:sh(8, .5, 7, .2, 14, 9), who:'nar', k:'r6_4', cut:1}
  ],
  7:() => [
    {cam:sh(4.1, 1.2, 15.1, -.3, 3.4, .4), cut:1, who:'dani', k:'r7_1', do:() => { setTime('gold'); placeDani(4.1, 15.1, faceTo(4.1, 15.1, 5.5, 18)); placeCat(6.2, 0, 13.4, faceTo(6.2, 13.4, 4.1, 15.1)); hideDrone(); dogHome('wander'); }, tick:wave},
    {cam:sh(8, 1.6, 12.5, .25, 3.2, .3), cut:1, who:'boss', k:'r7_2', sfx:'beep', do:() => { resetPose(); dani.visible = false; boss.visible = true; boss.rotation.set(0, faceTo(8, 12.5, 6.2, 13.4), 0); }, tick:hover(8, 1.75, 12.5)},
    {cam:sh(6.2, .3, 13.4, 2.5, 1.5, .35), cut:1, who:'michi', k:'r7_3', do:() => placeCat(6.2, 0, 13.4, faceTo(6.2, 13.4, 8, 12.5)), tick:(dt, t) => { catHead(dt, t); rotors(dt); }},
    {cam:sh(8, 1.4, 12.5, .7, 2.4, .1), cut:1, who:'boss', k:'r7_4', sfx:'alert', tick:hover(8, 1.75, 12.5)},
    {cam:sh(9, .5, 11, .2, 11, 7), who:'nar', k:'r7_5', cut:1, tick:hover(8, 1.75, 12.5)}
  ],
  end:() => {
    const from = new T.Vector3(12.4, 1.9, 13.2), to = new T.Vector3(13.6, .55, 10.9);
    return [
      {cam:sh(13, .9, 11.8, .45, 4.5, 1.2), cut:1, who:'nar', k:'e2_1', do:() => { setTime('gold'); dani.visible = false; boss.visible = true; placeCat(10.8, 0, 13.2, faceTo(10.8, 13.2, 13.6, 10.9)); placeDog(11.6, 13.8, faceTo(11.6, 13.8, 13.6, 10.9), 'friend'); },
        tick:(dt, t) => { const k = Math.min(1, t / 1.4); boss.position.lerpVectors(from, to, k); boss.position.y = from.y + (to.y - from.y) * k * k; boss.rotation.set(k * .9, t * 9, k * .6); if (t < 1.4) rotors(dt); if (k >= 1 && !boss.userData.crashed) { boss.userData.crashed = 1; sfx.crash(true); shake(.6); burst(to.clone().add(new T.Vector3(0, .3, 0)), [0xff8fb0, 0x4f9a4f, 0x2b2d42, 0x5fb7f0, 0xff3d6e], 40, 2.5, .05); } }},
      {cam:sh(11.6, .35, 13.8, 2.2, 2.0, .45), cut:1, who:'toby', k:'e2_2', do:() => { boss.userData.crashed = 0; }, tick:wag},
      {cam:sh(4.1, 1.2, 15.1, -.3, 3.4, .4), cut:1, who:'dani', k:'e2_3', do:() => placeDani(4.1, 15.1, faceTo(4.1, 15.1, 11, 13.5)), tick:A.shock},
      {cam:sh(11.2, .3, 13.5, 2.6, 2.2, .5), cut:1, who:'michi', k:'e2_4', do:() => { resetPose(); placeDog(11.6, 13.8, faceTo(11.6, 13.8, 10.8, 13.2), 'friend'); }, tick:(dt, t) => { catHead(dt, t); wag(dt, t); }},
      {cam:[7, 42, -30, 10, 40, -10], cut:1, who:'nar', k:'e2_5', do:() => { dani.visible = false; setTime('night'); showShip(); }, tick:(dt, t) => { ship.rotation.y = Math.sin(t * .4) * .25; ship.position.y = 40 + Math.sin(t) * .3; }},
      {cam:[13, 41, -24, 10, 40, -10], slow:1, who:'cosmic', k:'e2_6', sfx:'alert', tick:(dt, t) => { ship.rotation.y = Math.sin(t * .4) * .25; }}
    ];
  }
  };
};
