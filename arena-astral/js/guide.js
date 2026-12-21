function briefing(){
 const lessons=[
 ['swords',L('Ikuti jalur batu','Ikut lorong batu'),L('Geser joystick kiri ke kanan atas atau tekan W + D. Ikuti minion biru agar mereka menerima tembakan menara lebih dulu.','Gerakkan kayu ria kiri ke kanan atas atau tekan W + D. Ikut minion biru supaya mereka menerima tembakan menara dahulu.')],
 ['target',L('Bidik dan serang','Bidik dan serang'),L('Tahan pedang untuk menyerang sambil bergerak. Ketuk Q untuk membidik otomatis atau geser tombol Q lalu lepas untuk memilih arah. E memicu skill kedua.','Tahan pedang untuk menyerang sambil bergerak. Ketik Q untuk sasaran automatik atau seret butang Q dan lepaskan untuk memilih arah. E mengaktifkan kemahiran kedua.')],
 ['zap',L('Pecahkan soal, hancurkan inti','Jawab soalan, musnahkan teras'),L('Dekati menara musuh dan tekan SOAL (G). Jawaban benar menghantam menara. Di level 4, gunakan R untuk ultimate. Buka jalur sampai ke inti merah.','Dekati menara musuh dan tekan SOALAN (G). Jawapan betul merosakkan menara. Pada tahap 4, gunakan R untuk ultimate. Buka laluan ke teras merah.')]
 ]
 let i=0
 G.state='brief';stopInput()
 function show(){
 const [icon,title,body]=lessons[i]
 paperEl.innerHTML='<div class="guide"><div>'+ic(icon,42)+'</div><small>ARENA ASTRAL　◆　'+(i+1)+' / 3</small><h2>'+title+'</h2><p>'+body+'</p><div class="row"><button id="skip">'+L('Langsung main','Terus bermain')+'</button><button class="primary" id="next">'+(i===2?L('Bertarung','Berlawan'):L('Lanjut','Seterusnya'))+' ›</button></div></div>'
 sheet.hidden=false
 document.getElementById('skip').onclick=finish
 document.getElementById('next').onclick=()=>{sfx('tap');++i===3?finish():show()}
 }
 function finish(){sheet.hidden=true;G.state='main';sfx('lvl');try{localStorage.setItem('astral-tutorial','1')}catch{}}
 show()
}
function astralFx(h){
 if(h.dead)return
 ctx.save()
 ctx.globalCompositeOperation='lighter'
 let aim=G.aim
 if(aim&&aim.dir){
 ctx.save();ctx.translate(h.x,h.y);ctx.rotate(Math.atan2(aim.dir.y,aim.dir.x))
 ctx.fillStyle='#40ddff44';ctx.strokeStyle='#8affff';ctx.lineWidth=3
 ctx.beginPath();ctx.moveTo(0,-18);ctx.lineTo(215,-18);ctx.lineTo(215,-35);ctx.lineTo(263,0);ctx.lineTo(215,35);ctx.lineTo(215,18);ctx.lineTo(0,18);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()
 }
 if(h.dash||h.atkAnim>0||h.leap){
 ctx.translate(h.x,h.y-28-(h.z||0));ctx.scale(h.face,.72)
 let t=h.atkAnim*6
 ctx.shadowBlur=14;ctx.shadowColor='#28bbff'
 for(let i=0;i<3;i++){
 ctx.lineWidth=7-2*i;ctx.strokeStyle=['#abffffcc','#42ccffbb','#258affaa'][i]
 ctx.beginPath();ctx.arc(0,0,65+i*11,-2.2+t-i*.25,.3+t-i*.25);ctx.stroke()
 }
 for(let i=0;i<18;i++){let a=i*2.4+t,r=90*Math.sin(i*13+t);ctx.fillStyle='#ffe88a';ctx.fillRect(r*Math.sin(a),r*Math.cos(a),3,6)}
 }
 ctx.restore()
}
