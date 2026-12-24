/* Conveyor Club · TEST 03 · C.LINK 1960s/70s control-room prototype.
 * Real game geometry, isolated in the existing test wing. Instrument readings
 * are clearly marked SAMPLE / READ ONLY. No command bridge or filesystem I/O.
 */
(function (scope) {
  'use strict';
  function install(api) {
    if (!api || !api.THREE || !api.room || !api.document) throw Error('COMMAND_ROOM_HOST_REQUIRED');
    const T = api.THREE, room = api.room, scene = room.scene, doc = api.document;
    const C = {
      cabinet: 0x444e52, frame: 0x83918c, pale: 0xc1c4af,
      cream: 0xd6d5c4, navy: 0x172b32, black: 0x081719,
      teal: 0x69c9a7, green: 0x90f3a0, amber: 0xffca6c,
      red: 0xe86b57, blue: 0x8ebdd0, steel: 0x627378, paper: 0xf5eaca
    };
    const makeMat = color => new T.MeshBasicMaterial({color, flatShading:true});
    const mats = new Map();
    function mat(c) { if(!mats.has(c))mats.set(c,makeMat(c)); return mats.get(c); }
    function box(x,y,z,w,h,d,color,edge=false) {
      const geo = new T.BoxGeometry(w,h,d);
      const m = new T.Mesh(geo,mat(color));
      m.position.set(x,y,z);scene.add(m);
      if(edge){const outline=new T.LineSegments(new T.EdgesGeometry(geo),new T.LineBasicMaterial({color:0x1b2a2c}));
        m.add(outline);}
      return m;
    }
    function cylinder(x,y,z,r,h,color,face=false,segments=12) {
      const m=new T.Mesh(new T.CylinderGeometry(r,r,h,segments),mat(color));
      if(face)m.rotation.x=Math.PI/2;
      m.position.set(x,y,z);scene.add(m);return m;
    }
    function plane(x,y,z,w,h,canvas,opts={}) {
      const tex=new T.CanvasTexture(canvas);
      tex.minFilter=T.LinearFilter;tex.magFilter=T.LinearFilter;
      tex.anisotropy=4;
      const m=new T.Mesh(new T.PlaneGeometry(w,h),
        new T.MeshBasicMaterial({map:tex,side:T.DoubleSide,transparent:!!opts.transparent}));
      m.position.set(x,y,z);scene.add(m);return m;
    }
    function paint(w,h,draw,bg='#0a181c') {
      const c=doc.createElement('canvas');c.width=w;c.height=h;
      const g=c.getContext('2d');
      g.fillStyle=bg;g.fillRect(0,0,w,h);
      draw(g,w,h);return c;
    }
    function words(g,t,x,y,size,color='#cbeccd',align='left',max) {
      g.font='bold '+size+'px "Courier New", monospace';
      g.fillStyle=color;g.textAlign=align;g.textBaseline='middle';
      g.fillText(t,x,y,max||9999);
    }
    function frame(x,y,z,w,h,metal=C.pale,base=C.navy) {
      box(x,y,z,w+.16,h+.16,.20,metal,true);
      box(x,y,z+.114,w,h,.027,base);
    }
    function label(x,y,z,w,h,t,color='#e5e5cf',bg='#3e5253',size=26) {
      box(x,y,z,w+.03,h+.03,.042,C.frame);
      plane(x,y,z+.04,w,h,paint(512,128,(g,W,H)=>{
        g.fillStyle=bg;g.fillRect(0,0,W,H);
        g.strokeStyle='#7f9187';g.lineWidth=5;g.strokeRect(2,2,W-4,H-4);
        words(g,t,W/2,H/2,size,color,'center',W-24);
      },bg));
    }
    function display(x,y,z,w,h,head,rows,accent='#9bf6a4') {
      frame(x,y,z,w,h);
      const canvas=paint(900,440,(g,W,H)=>{
        g.strokeStyle='#244047';g.lineWidth=3;
        for(let q=30;q<H;q+=24){g.globalAlpha=.25;g.beginPath();g.moveTo(20,q);g.lineTo(W-20,q);g.stroke();}
        g.globalAlpha=1;
        words(g,head,35,47,34,'#c1dbd2');
        g.fillStyle='#42665d';g.fillRect(27,71,W-54,3);
        rows.forEach((r,i)=>{
          words(g,r,35,112+i*50,i===0?36:29,(i===0?accent:'#b1daa9'), 'left', W-65);
        });
        g.fillStyle=accent;g.fillRect(25,H-16,W-50,4);
      });
      plane(x,y,z+.142,w-.13,h-.14,canvas);
      // Narrow metal controls below the actual glass.
      for(let i=0;i<4;i++)cylinder(x-w/2+.24+i*.18,y-h/2+.08,z+.183,.038,.07,C.steel,true,8);
    }
    function gauge(x,y,z,head,value,accent) {
      box(x,y,z,.98,1.15,.26,C.pale,true);
      const g=paint(300,345,(ctx,W,H)=>{
        ctx.fillStyle='#16282d';ctx.fillRect(12,12,W-24,H-24);
        ctx.strokeStyle='#738d88';ctx.lineWidth=6;
        ctx.beginPath();ctx.arc(150,150,100,Math.PI*.8,Math.PI*2.2);ctx.stroke();
        for(let n=0;n<=10;n++){
          const a=Math.PI*.8+n*(Math.PI*1.4/10);
          const r1=87,r2=n%2?99:106;
          ctx.strokeStyle=n>7?'#d57d58':'#c6d6ba';
          ctx.lineWidth=n%2?3:6;
          ctx.beginPath();ctx.moveTo(150+Math.cos(a)*r1,150+Math.sin(a)*r1);
          ctx.lineTo(150+Math.cos(a)*r2,150+Math.sin(a)*r2);ctx.stroke();
        }
        ctx.strokeStyle=accent;ctx.lineWidth=9;ctx.lineCap='round';
        ctx.beginPath();ctx.moveTo(150,150);ctx.lineTo(100,83);ctx.stroke();
        ctx.fillStyle='#9eaca5';ctx.beginPath();ctx.arc(150,150,12,0,Math.PI*2);ctx.fill();
        words(ctx,head,150,275,29,'#e7efdc','center',270);
        words(ctx,value,150,311,27,accent,'center',250);
      });
      plane(x,y,z+.148,.85,1.00,g);
    }
    function led(x,y,z,color,r=.065) {
      cylinder(x,y,z,r,.12,C.black,true,10);
      const a=new T.Mesh(new T.SphereGeometry(r*.78,8,6),mat(color));
      a.position.set(x,y,z+.09);scene.add(a);
    }
    function dial(x,y,z,color=C.navy,r=.12) {
      cylinder(x,y,z,r+.042,.055,C.steel,true,16);
      cylinder(x,y,z+.044,r,.065,color,true,16);
      box(x,y,z+.1,.018,r*1.4,.018,C.cream);
    }
    function key(x,y,z,w,h,color,txt,fg='#101a1d') {
      box(x,y,z,w,.12,h,color,true);
      label(x,y+.075,z-h*.05,w*.85,h*.42,txt,fg,'#c9d5c8',28);
    }
    function oscilloscope(x,y,z,w,h) {
      frame(x,y,z,w,h,C.pale,C.black);
      plane(x,y,z+.15,w-.15,h-.15,paint(900,460,(g,W,H)=>{
        g.strokeStyle='#2b544b';g.lineWidth=2;
        for(let i=1;i<10;i++){g.beginPath();g.moveTo(i*W/10,15);g.lineTo(i*W/10,H-15);g.stroke();}
        for(let i=1;i<5;i++){g.beginPath();g.moveTo(15,i*H/5);g.lineTo(W-15,i*H/5);g.stroke();}
        words(g,'SCOPE  /  LAST 60 SECONDS',24,29,28,'#c5e4bb');
        g.strokeStyle='#9dfb83';g.lineWidth=8;
        g.beginPath();
        for(let t=0;t<=850;t+=3) {
          const yy=255+70*Math.sin(t/80)+35*Math.sin(t/41+.7);
          if(!t)g.moveTo(t+25,yy);else g.lineTo(t+25,yy);
        }
        g.stroke();
        words(g,'0',20,H-33,24,'#8cbe9f');
        words(g,'60s',W-20,H-33,24,'#8cbe9f','right');
      }));
    }
    // A closed TEST 03 laboratory with no club geometry or equipment.
    // The factory already created its room envelope; surfaces below are accents.
    scene.background=new T.Color(0x243339);
    scene.fog=new T.Fog(0x243339,24,52);
    box(6,.011,5.0,11.5,.025,9.5,0x344b4c);
    for(let i=0;i<9;i++) {
      box(.35+i*1.4,.027,6.5,.025,.018,6.4,0x526668);
    }
    box(6,4.03,5,11.3,.10,9.4,0x687a79);
    for(const x of [1.4,4.5,7.5,10.6]) {
      box(x,3.98,5.2,1.05,.12,3.15,C.cream);
      box(x,3.9,5.2,.66,.015,2.74,0xc3c8ae);
    }
    for(let x=1.2;x<11.5;x+=1.25){box(x,.035,5.35,.08,.015,.7,0x657772);}
    for(const x of [0.48,11.52]){
      for(let z=1.1;z<7.9;z+=1.2){
        box(x,2.15,z,.055,2.0,.16,C.steel);
        box(x,1.0,z,.16,.15,.3,C.pale);
      }
    }
    box(6,3.85,2.35,10.7,.08,.56,C.frame);
    // Upper cabinet sections and a mechanical headline strip.
    box(6,2.33,1.62,10.9,2.83,.93,C.cabinet,true);
    box(6,3.62,2.11,10.5,.28,.14,C.cream);
    label(5.35,3.66,2.23,6.5,.27,'PHANTOMTRONIX   /   C.LINK COMMAND', '#152c35','#c1c9ba',30);
    label(9.76,3.66,2.23,2.34,.27,'COMMS CONNECTED','#9affab','#203b34',29);
    label(1.44,3.66,2.23,1.38,.27,'SOUND OFF','#ffce81','#28373a',27);
    for(let i=0;i<6;i++)box(1.25+i*2.0,3.39,2.13,1.7,.065,.03,C.steel);
    // The big left CRT is a real cased screen, not a wall-sized HTML dashboard.
    box(3.08,2.64,2.09,4.42,1.68,.22,0x9ea9a0,true);
    display(3.08,2.67,2.24,4.0,1.38,'DISPLAY MONITOR',[
      'STANDBY  /  READY',
      'DONE   313  /  395',
      'HELD TASK-370 · 18:03',
      'HELD TASK-373 · 18:40',
      'HELD TASK-376 · 19:05'
    ]);
    label(3.08,1.84,2.38,3.65,.22,'DISPLAY 01 · MAIN MONITOR','#ccebc1','#283b3a',27);
    // Genuine separate dial housings and rotary needles.
    gauge(5.79,2.90,2.28,'LOG SPEED','0 B/s','#ffbc80');
    gauge(6.89,2.90,2.28,'THINKING','0 s','#ffda87');
    // Mechanical odometer/counter.
    box(6.34,2.15,2.27,2.16,.41,.24,C.navy,true);
    label(5.68,2.16,2.43,.64,.23,'DONE','#d9e2cf','#233940',30);
    for(let i=0;i<3;i++){
      box(6.2+i*.33,2.15,2.43,.30,.34,.045,C.cream);
      plane(6.2+i*.33,2.16,2.49,.26,.30,paint(100,105,(g,W,H)=>{
        words(g,'313'[i],W/2,H/2,84,'#162d34','center');
      },'#e2dfca'));
    }
    label(7.22,2.15,2.44,.44,.24,'/395','#a8dbc0','#233940',25);
    // Dedicated operations CRT on the right.
    display(9.48,2.66,2.24,3.10,1.45,'OPERATIONS / READY',[
      'SEND TO BUILDER',
      'COPY FOR TERMINAL',
      'TASK OR COMMAND',
      'PRESS SEND TO RUN',
      'NO AUTO EXECUTION',
      'SAMPLE DATA / OFFLINE',
      'SEND CLEAR ACHTUNG'
    ],'#f2d68c');
    // Lower-level independent instrument instruments.
    box(1.81,1.39,2.10,1.95,.84,.25,C.pale,true);
    label(1.81,1.75,2.28,1.65,.20,'ACTIVITY LAMPS','#d2e2cd','#21383c',26);
    for(let r=0;r<3;r++)for(let col=0;col<8;col++){
      const color=r===0&&col<5?C.green:r===1&&col<4?C.red:
        (r===2&&col<2?C.amber:0x435b57);
      led(1.05+col*.213,1.54-r*.19,2.31,color,.063);
    }
    oscilloscope(4.19,1.38,2.22,2.65,.76);
    label(4.19,.88,2.36,2.38,.19,'SCOPE · LAST 60s','#aaddae','#233a38',26);
    // Real miniature conveyor/task lanes housed in individual slots.
    box(6.77,1.39,2.20,2.17,.85,.25,C.pale,true);
    label(6.77,1.74,2.38,1.92,.18,'LANE RACE / ARCADE','#cce9da','#263f41',25);
    for(let i=0;i<4;i++){
      const y=1.55-i*.17;
      box(6.77,y,2.36,1.94,.115,.06,i===0?0x52694b:C.navy);
      for(let j=0;j<8;j++)box(5.94+j*.23,y,2.407,.08,.04,.015,i===0?C.green:C.steel);
      led(7.65,y,2.456,i===0?C.green:C.amber,.035);
    }
    // Sent / queued status indicators: separate, physical screen.
    display(9.48,1.39,2.30,3.10,.84,'SENT TODAY   /   QUEUED 17',[
      '371 372 377 378',
      '384 386 389 391',
      '371 READY · LANE WAIT'
    ],'#f8d090');
    // Physical desk: the inclined instrument shelf is a 3D solid.
    const verts=[
      -5.38,0.10,2.46,  5.38,0.10,2.46,  5.38,1.19,2.46, -5.38,1.19,2.46,
      -5.38,0.10,4.55,  5.38,0.10,4.55,  5.38,.67,4.55, -5.38,.67,4.55
    ];
    const faces=[0,1,2,0,2,3, 4,6,5,4,7,6, 0,4,5,0,5,1, 3,2,6,3,6,7, 1,5,6,1,6,2, 0,3,7,0,7,4];
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(verts,3));
    geometry.setIndex(faces);geometry.computeVertexNormals();
    const wedge=new T.Mesh(geometry,mat(C.cabinet));
    wedge.position.x=6;scene.add(wedge);
    // Sloped physical control surface with THREE plane panels mapped to slope.
    const incline=-Math.atan2(1.19-.67,4.55-2.46);
    function sloped(x,z,w,h,canvas) {
      const y=1.19-(z-2.46)*(.52/2.09)+.07;
      const m=plane(x,y,z,w,h,canvas);m.rotation.x=-Math.PI/2-incline;return m;
    }
    // Tactile toggle bank and huge physical send button, no software actions.
    for(let i=0;i<12;i++) {
      const x=1.32+(i%6)*.34, z=3.08+Math.floor(i/6)*.55;
      const y=1.19-(z-2.46)*(.52/2.09)+.13;
      const active=i%4===0;
      cylinder(x,y,z,.095,.14,active?C.green:C.steel,true,10);
      const toggle=box(x,y+.11,z-.01,.035,.15,.035,active?C.amber:C.cream);
      toggle.rotation.x=(i%3===0?-.35:.23);
    }
    label(1.52,.60,4.61,1.98,.20,'ACTIVITY / ROUTING','#dae1ca','#25383d',23);
    // Front-panel teletype: a recessed, physically framed paper window.
    // Its bottom position leaves the green oscilloscope completely visible.
    const paper=paint(960,220,(g,W,H)=>{
      g.fillStyle='#f2e6c9';g.fillRect(0,0,W,H);
      words(g,'EVENT LOG / PRINTER',24,35,39,'#254742');
      words(g,'HELD 370 18:03  ·  373 18:40  ·  376 19:05',24,100,34,'#343d36');
      words(g,'MERGE HELD  /  READ-ONLY DEMONSTRATION',24,161,30,'#516057');
    },'#f2e6c9');
    box(4.20,.51,4.66,3.05,.52,.13,C.pale,true);
    box(4.20,.52,4.74,2.89,.46,.045,C.steel);
    plane(4.20,.52,4.78,2.79,.41,paper);
    for(let i=0;i<4;i++)cylinder(2.80+i*.94,.20,4.72,.045,.055,C.steel,true,8);
    // 3 dimensional task lane conveyor modules along slanted desk.
    for(let i=0;i<3;i++){
      const x=5.8+i*.54, z=3.44, y=.99;
      box(x,y,z,.43,.12,1.12,C.navy,true);
      for(let j=0;j<6;j++)box(x,y+.065,3.0+j*.18,.30,.08,.07,j%2?C.steel:C.frame);
      led(x,y+.16,3.09,i===0?C.green:C.amber,.058);
    }
    label(6.77,.59,4.60,1.72,.18,'TASK CONVEYORS','#bedccd','#293e3f',24);
    // Operations console switches, with intentional nonfunctional labels.
    for(let i=0;i<3;i++){
      const x=8.1+i*.84, z=3.32;
      const col=[C.green,C.cream,C.red][i], t=['SEND','CLEAR','ACHTUNG!'][i];
      box(x,.92,z,.72,.23,.65,C.navy,true);
      cylinder(x,1.08,z,.20,.14,col,false,12);
      label(x,.62,3.89,.73,.22,t,i===2?'#fff4d8':'#e4e7ce','#304546',i===2?25:28);
    }
    // Three-way motion switch and a safety-guarded emergency stop.
    box(9.62,.80,3.45,1.18,.23,.74,C.pale,true);
    for(let i=0;i<3;i++){
      led(9.25+i*.37,.995,3.35,i===1?C.green:0x54706d,.06);
    }
    label(9.62,.56,3.89,1.22,.21,'CALM NORMAL WILD','#e1e1c5','#273d40',23);
    box(10.72,1.1,3.31,.81,.2,.8,C.navy,true);
    cylinder(10.72,1.27,3.31,.30,.15,C.red,false,16);
    cylinder(10.72,1.38,3.31,.20,.08,0xffa293,false,12);
    label(10.72,.65,3.88,1.0,.23,'E-STOP','#ffe1b9','#7b3c35',27);
    box(6,.39,4.57,10.78,.15,.12,C.cream,true);
    label(9.14,.22,4.68,3.85,.18,'NO COMMAND RUNS WITHOUT YOUR SEND','#dbe3d0','#2a4245',24);
    // Room's physical floor lights, decorative tape-drive cabinet, vents and pipes.
    for(const x of [1.0,11.0]) {
      box(x,.30,5.00,.62,.58,.20,C.steel,true);
      for(let k=0;k<3;k++)box(x,.14+k*.16,5.13,.45,.04,.02,0x9bad9d);
    }
    for(const x of [.41,11.59]) {
      box(x,2.05,3.4,.19,2.5,.25,C.steel);
      box(x,2.84,3.4,.23,.17,.30,C.amber);
    }
    // Step-back zone remains open. Only console's actual footprint is solid.
    room.solids.push([.51,11.49,1.07,4.43]);
    room.interacts.push({
      x0:3.0,x1:9.0,z0:4.55,z1:6.2,
      aim:[[6,1.4,3.4]],once:true,
      text:'F · INSPECT C.LINK CONTROL ROOM (DEMO)',
      act:()=>{const el=doc.getElementById('toast');if(el){el.textContent='TEST 03 · INSTRUMENT DEMONSTRATION · READ ONLY · NO LIVE C.LINK COMMANDS';el.classList.add('on');setTimeout(()=>el.classList.remove('on'),5000);}}
    });
    room.atlasLabels=[{x:6,z:9.1,text:'EXIT'},{x:6,z:3.0,text:'C.LINK DECK'}];
    room.userData = room.userData || {};
    room.userData.commandDeck = {version:'0.2.0',room:'TEST 03',static:true,connected:false};
    return room;
  }
  scope.ConveyorCommandRoom = Object.freeze({install});
})(typeof window!=='undefined'?window:globalThis);
