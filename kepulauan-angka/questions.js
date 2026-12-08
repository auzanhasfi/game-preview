export function questionFor(world,gate,seed) {
  const number=(salt,min,range)=>min+(Math.imul(seed^salt,2654435761)>>>0)%range;
  const a=number(41,4,5), b=number(73,3,5);
  if(world===0&&gate===0)return {
    title:'Benih untuk jembatan', prompt:'Rumi punya '+a+' benih hijau dan menemukan '+b+' benih lagi. Berapa jumlah benihnya?',
    equation:a+' + '+b+' = ?', answer:a+b,
    hint:'Mulai dari '+a+'. Hitung maju '+b+' langkah.', groups:[a,b]
  };
  if(world===0)return {
    title:'Kristal yang tersisa', prompt:'Ada '+(a+b)+' kristal. Rumi memberikan '+b+' kepada penjaga. Berapa yang tersisa?',
    equation:(a+b)+' − '+b+' = ?', answer:a,
    hint:'Coret '+b+' titik dari '+(a+b)+' titik. Hitung yang masih berwarna hijau.', groups:[a,b],removed:1
  };
  if(world===1&&gate===0)return {
    title:'Barisan prisma', prompt:'Ada '+b+' baris prisma. Setiap baris berisi '+a+' prisma. Berapa semuanya?',
    equation:b+' × '+a+' = ?', answer:a*b,
    hint:'Ada '+b+' kelompok. Jumlahkan '+a+' dari setiap kelompok.', groups:Array(b).fill(a)
  };
  if(world===1)return {
    title:'Bagi cahaya', prompt:a*b+' prisma dibagi rata ke '+b+' kotak. Berapa prisma di setiap kotak?',
    equation:a*b+' ÷ '+b+' = ?', answer:a,
    hint:'Bayangkan menaruh satu prisma ke tiap kotak secara bergiliran sampai semua prisma habis.', groups:[],
    boxes:b
  };
  if(gate===0)return {
    title:'Perbekalan menara', prompt:'Rumi membawa '+b+' kantong. Tiap kantong berisi '+a+' kristal. Ia menemukan '+b+' kristal lepas. Berapa totalnya?',
    equation:'('+b+' × '+a+') + '+b+' = ?', answer:b*a+b,
    hint:'Hitung isi semua kantong dulu. Setelah itu, tambahkan kristal lepas.', groups:[...Array(b).fill(a),b]
  };
  return {
    title:'Nyalakan mercusuar', prompt:'Ada '+(a*b+b)+' kristal cahaya. '+b+' dipakai untuk jembatan. Sisanya dibagi rata ke '+b+' lentera. Berapa isi tiap lentera?',
    equation:'('+(a*b+b)+' − '+b+') ÷ '+b+' = ?', answer:a,
    hint:'Kurangi kristal untuk jembatan dulu. Lalu bagikan sisanya ke '+b+' lentera, satu per satu.', groups:[],boxes:b
  };
}
