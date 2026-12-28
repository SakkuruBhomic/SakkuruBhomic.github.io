// Original pixel scenes for the project gallery. Render once at native resolution.
(() => {
  'use strict';
  const tile = document.createElement('canvas');
  const W = tile.width = 240, H = tile.height = 92;
  const ctx = tile.getContext('2d');
  let seed = 403;
  const rnd = n => Math.floor((seed = seed * 16807 % 2147483647) / 2147483647 * n);
  const dark = '#19152f', ivory = '#fff5ce';
  function box(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  const dot = (x,y,c) => box(x,y,1,1,c);
  function band(colors) {
    for (let y = 0; y < H; y++) {
      const i = (colors.length - 1) * y / H, b = Math.floor(i);
      box(0, y, W, 1, colors[b]);
      if (i - b > 0.48) {
        for (let x = y % 2; x < W; x += 2) dot(x, y, colors[b+1]);
      }
    }
  }
  function disk(x, y, rx, ry, c) {
    for (let j = -ry; j <= ry; j++) {
      const w = Math.round(rx * Math.sqrt(1 - (j / ry) ** 2));
      box(x-w, y+j, 2*w+1, 1, c);
    }
  }
  function badge(x, y, w, h, c, r=2) {
    box(x+r,y,w-2*r,h,c);
    box(x,y+r,w,h-2*r,c);
    if (r>1) box(x+1,y+1,w-2,h-2,c);
  }
  function spark(x,y,r,c) {
    box(x-r,y,2*r+1,1,c); box(x,y-r,1,2*r+1,c);
    if (r>2) box(x-1,y-1,3,3,c);
    dot(x,y,'white');
  }
  function stars(n, h) {
    const colors = ['#ffdca2','#77f1fc','#d196ec','#fff7d7'];
    for(let i=0; i<n; i++) {
      const x=rnd(W), y=rnd(h), c=colors[rnd(4)];
      if(i%19===0) spark(x,y,rnd(3)+1,c);
      else dot(x,y,c);
    }
  }
  function space() {
    band(['#100f30','#201448','#362061','#5b328a','#9855ac','#f98298','#ffc582']);
    stars(200,68);
    // A crescent over the regolith.
    disk(51,36,27,27,'#fdecbc');
    disk(51,36,26,26,'#f9ac9d');
    disk(55,37,24,25,'#cd638b');
    disk(60,40,23,25,'#863e80');
    disk(65,42,20,23,'#532666');
    for (let i=0;i<45;i++) {
      let y=rnd(44)-22, x=51-Math.sqrt(25*25-y*y);
      box(x+rnd(14),y+36,rnd(6)+1,1,i%2?'#ec8d89':'#f8be99');
    }
    for(let k=0;k<2;k++) for(let x=0;x<W;x++) {
      let y=(k?81:71)+Math.sin(x/12)*4+Math.cos(x/6)*2+rnd(3)-Math.abs(x-110)*0.07;
      box(x,y,1,40,k?'#231936':'#68355d');
      box(x,y,1,1,k?'#c56277':'#ffac7c');
      if(rnd(4)===1) box(x,y+3,2,1,k?'#814265':'#ad5872');
    }
    for(let i=0;i<55;i++)box(rnd(W),82+rnd(10),rnd(6)+1,1,i%4?'#42234a':'#8b4763');
    // Solar panels rotate around a central golden module.
    function part(x,y,w,h,c) {
      for(let j=x;j<x+w;j++)box(149+j,39+y-j*.21,1,h,c);
    }
    part(-55,-2,110,5,dark);
    part(-55,-1,110,2,'#ebac7a');
    for(let side of [-1,1]) {
      let x=side===1?17:-54;
      part(x-2,-13,41,26,dark); part(x,-11,37,22,'#f8cca0');
      for(let a=0;a<4;a++)for(let b=0;b<3;b++) {
        part(x+a*9+1,-10+b*7,8,6,'#302964');
        part(x+a*9+1,-10+b*7,8,4,'#3856ac');
        part(x+a*9+1,-10+b*7,8,1,'#75c3ff');
        part(x+a*9+2,-9+b*7,1,2,'#b7e7ff');
      }
    }
    part(-13,-12,26,27,dark); part(-11,-10,22,23,'#be6143');
    part(-11,-10,17,18,'#ffc556'); part(-11,-10,5,18,ivory);
    part(0,-9,2,19,'#f99030'); part(6,-10,4,21,'#ff8c40');
    part(-8,10,18,2,'#7c3450');part(-6,12,12,6,dark);part(-4,13,8,3,'#f79659');
    disk(145,26,13,8,dark);disk(145,25,12,7,'#a08ab0');
    disk(144,23,12,5,ivory);disk(144,23,9,3,'#d39698');
    box(143,13,2,10,ivory);disk(144,13,2,2,'#ff7568');
    for(let i=0;i<4;i++)box(140-i*3,8-2*i,9+i*6,1,'#7af6f1');
    spark(207,51,4,'#a7d7ff');spark(103,13,3,ivory);
  }
  function terminal() {
    band(['#171439','#302462','#594499','#9167c6','#fd8cb2','#ffc182','#ffe486']);
    stars(100,44);
    disk(198,45,19,19,'#ffb56a');disk(198,43,17,17,'#ffe89b');
    for(let i=0;i<12;i++)box(173+rnd(38),42+rnd(18),rnd(26)+3,1,'#ff938a');
    for(let layer=0;layer<2;layer++) {
      for(let x=0;x<W;) {
        const y=(layer?57:35)+rnd(29), w=6+rnd(15);
        const c=layer?'#21183f':'#543678';
        box(x,y,w,92-y,c);box(x+2,y-3,w/2,3,c);
        box(x+w-1,y,1,92-y,'#c75999');
        if(rnd(2)) {box(x+3,y-10,1,10,c);dot(x+3,y-11,'#ff946a');}
        for(let k=2;k<w-2;k+=4)for(let j=y+3;j<91;j+=4)
          if(rnd(3))box(x+k,j,2,2,['#ffb866','#f67097','#75e1ec','#8464ac'][rnd(4)]);
        x+=w+1;
      }
    }
    box(0,84,W,8,'#190f32');box(0,84,W,2,'#816ac0');
    for(let i=0;i<55;i++)box(rnd(W),86+rnd(6),rnd(10),1,'#462451');
    // Layered editor windows over the city.
    function pane(x,y,w,h,c){
      badge(x+3,y+4,w,h,dark,4);badge(x,y,w,h,dark,4);
      badge(x+2,y+2,w-4,h-4,c,3);box(x+3,y+3,w-6,1,ivory);
      badge(x+5,y+13,w-10,h-18,dark);
      for(let i=0;i<3;i++)box(x+6+i*6,y+6,3,3,dark);
      box(x+w-17,y+6,10,2,dark);
    }
    pane(50,11,93,61,'#a594ff');
    for(let i=0;i<8;i++){
      let x=60+(i%4)*3;
      box(x,29+i*4,6+rnd(12),2,['#b998ff','#ff829e','#76e0ed','#ffd875'][i%4]);
      box(x+19,29+i*4,8+rnd(12),2,'#645e99');
    }
    pane(93,18,90,60,'#5de5c6');
    for(let i=0;i<10;i++){
      let k=2*i;
      box(118-k/2,39+i,6,4,'#78f8e9');box(109+k/2,51+i,6,4,'#78f8e9');
      box(150+k/2,39+i,6,4,'#ff9daa');box(159-k/2,51+i,6,4,'#ff9daa');
    }
    for(let i=0;i<29;i++)box(140-Math.floor(i*.42),37+i,5,1,'#ffe179');
    spark(39,27,4,ivory);spark(199,18,3,'#89ffdf');spark(74,77,3,'#ffbb88');
  }
  function tape() {
    band(['#63195e','#a22b76','#e55883','#ff8868','#ffc274','#ffdc91']);
    for(let i=0;i<65;i++)box(rnd(W),rnd(55),rnd(21)+2,1,'#ffd09948');
    for(let x=0;x<W;x+=5) {
      let h=6+rnd(27)+10*Math.sin(x/8);
      for(let j=0;j<h;j+=4)box(x,66-j,4,3,j>24?'#ffe994':'#ffc57d');
    }
    box(0,68,W,24,'#381a47');box(0,69,W,3,'#ffc379');
    for(let i=0;i<90;i++)box(rnd(W),73+rnd(19),rnd(12),1,i%4?'#70305c':'#dc5877');
    for(let x of [12,192]){
      badge(x+3,35,37,47,dark);badge(x,32,37,47,dark);
      badge(x+2,34,33,42,'#864473');badge(x+4,36,29,38,'#3b2347');
      for(let j of [10,26]){
        const r=j===10?5:11;
        disk(x+18,32+j,r+1,r+1,dark);disk(x+18,32+j,r,r,'#ff9566');
        disk(x+18,33+j,r-1,r-1,'#51295a');disk(x+18,32+j,Math.ceil(r*.45),Math.ceil(r*.45),dark);
        disk(x+17,31+j,Math.ceil(r*.24),Math.ceil(r*.24),'#c082ad');
      }
    }
    badge(70,17,108,65,dark,5);badge(66,13,108,65,dark,5);
    badge(69,16,102,59,'#fd6497',4);box(72,16,96,2,'#ffd0a6');
    badge(74,21,92,39,dark,4);badge(76,23,88,35,ivory,3);
    for(let j=0;j<4;j++)box(76,35+j*5,88,5,['#ffb044','#ff746e','#e34581','#753c86'][j]);
    box(89,27,62,2,'#bd7192');box(89,31,38,1,'#bd7192');
    badge(85,34,70,23,dark,4);badge(88,37,64,17,'#52406e',4);
    box(110,40,20,11,dark);box(113,42,14,7,'#83ede4');
    for(let x of [98,142]){
      disk(x,45,9,9,dark);disk(x,45,7,7,ivory);disk(x,45,4,4,dark);
      for(let i=0;i<6;i++)box(x+Math.sin(i*Math.PI/3)*5-1,44+Math.cos(i*Math.PI/3)*5,2,2,dark);
    }
    for(let x of [72,167])for(let y of [20,70])box(x,y,2,2,dark);
    for(let y=0;y<12;y++)box(92-y*.4,64+y,56+y*.8,1,'#862d5f');
    for(let x of [96,106,131,141])disk(x,70,2,2,dark);
    for(const [x,y] of [[31,11],[187,7]]) {
      box(x,y,3,13,ivory);box(x,y,11,3,ivory);box(x+9,y,3,11,ivory);
      disk(x-2,y+13,4,3,ivory);disk(x+7,y+11,4,3,ivory);
    }
    spark(58,24,4,'#fff1a7');spark(182,48,4,'#9affed');spark(217,13,3,'#ffe689');
  }
  for (const [key, paint] of Object.entries({space,terminal,tape})) {
    const cover = document.querySelector('[data-project="'+key+'"] img');
    if (!cover) continue;
    paint();
    cover.src = tile.toDataURL('image/png');
  }
})();
