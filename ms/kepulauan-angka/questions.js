export function questionFor(world,gate,seed) {
  const number=(salt,min,range)=>min+(Math.imul(seed^salt,2654435761)>>>0)%range;
  const a=number(41,4,5), b=number(73,3,5);
  if(world===0&&gate===0)return {
    title:'Benih untuk jambatan', prompt:'Rumi ada '+a+' biji benih hijau dan menjumpai '+b+' biji benih lagi. Berapakah jumlah biji benih?',
    equation:a+' + '+b+' = ?', answer:a+b,
    hint:'Mula dari '+a+'. Kira ke depan '+b+' langkah.', groups:[a,b]
  };
  if(world===0)return {
    title:'Baki kristal', prompt:'Ada '+(a+b)+' kristal. Rumi memberikan '+b+' kepada penjaga. Berapakah bakinya?',
    equation:(a+b)+' − '+b+' = ?', answer:a,
    hint:'Potong '+b+' titik daripada '+(a+b)+' titik. Kira yang masih berwarna hijau.', groups:[a,b],removed:1
  };
  if(world===1&&gate===0)return {
    title:'Barisan prisma', prompt:'Ada '+b+' baris prisma. Setiap baris berisi '+a+' prisma. Berapakah jumlah semuanya?',
    equation:b+' × '+a+' = ?', answer:a*b,
    hint:'Ada '+b+' kumpulan. Tambahkan '+a+' daripada setiap kumpulan.', groups:Array(b).fill(a)
  };
  if(world===1)return {
    title:'Bahagikan cahaya', prompt:a*b+' prisma dibahagi sama rata ke dalam '+b+' kotak. Berapakah prisma dalam setiap kotak?',
    equation:a*b+' ÷ '+b+' = ?', answer:a,
    hint:'Bayangkan awak meletakkan satu prisma ke dalam setiap kotak secara bergilir-gilir sehingga semua prisma habis.', groups:[],
    boxes:b
  };
  if(gate===0)return {
    title:'Bekalan menara', prompt:'Rumi membawa '+b+' uncang. Setiap uncang berisi '+a+' kristal. Dia menjumpai '+b+' kristal lagi di atas tanah. Berapakah jumlahnya?',
    equation:'('+b+' × '+a+') + '+b+' = ?', answer:b*a+b,
    hint:'Kira isi semua uncang dahulu. Selepas itu, tambah kristal yang dijumpai.', groups:[...Array(b).fill(a),b]
  };
  return {
    title:'Nyalakan rumah api', prompt:'Ada '+(a*b+b)+' kristal cahaya. '+b+' digunakan untuk jambatan. Bakinya dibahagi sama rata kepada '+b+' tanglung. Berapakah isi setiap tanglung?',
    equation:'('+(a*b+b)+' − '+b+') ÷ '+b+' = ?', answer:a,
    hint:'Tolak kristal untuk jambatan dahulu. Kemudian bahagikan bakinya kepada '+b+' tanglung, satu demi satu.', groups:[],boxes:b
  };
}
