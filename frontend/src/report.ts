// Render through the browser's text shaper so Hindi and mixed-script reports work offline.
export function report(dev,res,price:string[]){
 const canvas=document.createElement('canvas');canvas.width=1240;canvas.height=1754
 const ctx=canvas.getContext('2d')!,pages:string[]=[]
 let y=0
 function finish(){
 ctx.font='22px Arial';ctx.fillStyle='#526280';ctx.fillText('SmartFix AI     /     Device support                                             '+res.created+' UTC      •      '+(pages.length+1),82,1690)
 pages.push(atob(canvas.toDataURL('image/jpeg',0.94).split(',')[1]))
 }
 function start(){
 ctx.fillStyle='white';ctx.fillRect(0,0,1240,1754)
 ctx.fillStyle='#172e69';ctx.fillRect(0,0,1240,145)
 ctx.fillStyle='white';ctx.font='bold 42px Arial';ctx.fillText('SmartFix AI    /    Service report',80,90);y=212
 }
 function para(text:string,head=false){
 const font=head?'bold 32px Arial':'29px Arial'
 const line=s=>{if(y>1600){finish();start()}ctx.font=font;ctx.fillStyle=head?'#244ed5':'#152641';ctx.fillText(s,82,y);y+=46}
 ctx.font=font;let buf=''
 for(const word of text.split(/\s+/)){
 if(buf&&ctx.measureText(buf+' '+word).width>1060){line(buf);buf=''}
 if(buf)buf+=' '
 for(const c of word){if(ctx.measureText(buf+c).width>1060){line(buf);buf=''}buf+=c}
 }
 if(buf)line(buf);y+=18
 }
 start();para(dev.brand+' · '+dev.model,true);para(res.q)
 para(res.ans.mode,true);res.ans.steps.forEach((s,i)=>para((i+1)+'. '+s+(res.done.includes(i)?'   (completed)':'')))
 if(res.ans.refs.length){para('Sources',true);res.ans.refs.forEach((r,i)=>para('['+(i+1)+'] '+r.title+(r.page?' · p. '+r.page:'')+' '+(r.url||'')))}
 if(price.length){para('Repair estimate',true);price.forEach(x=>para(x))}
 para('Check model-specific instructions with the manufacturer. This report is not a diagnosis or a repair quote.')
 finish()
 const objects=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Count '+pages.length+' /Kids ['+pages.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] >>']
 pages.forEach((img,i)=>{
 const id=3+i*3,cmd='q 595 0 0 842 0 0 cm /Pic Do Q'
 objects.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Pic '+(id+1)+' 0 R >> >> /Contents '+(id+2)+' 0 R >>',
 '<< /Type /XObject /Subtype /Image /Width 1240 /Height 1754 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+img.length+' >>\nstream\n'+img+'\nendstream',
 '<< /Length '+cmd.length+' >>\nstream\n'+cmd+'\nendstream')
 })
 let pdf='%PDF-1.4\n',table='0000000000 65535 f \n'
 objects.forEach((obj,i)=>{table+=String(pdf.length).padStart(10,'0')+' 00000 n \n';pdf+=(i+1)+' 0 obj\n'+obj+'\nendobj\n'})
 const n=objects.length+1
 pdf+='xref\n0 '+n+'\n'+table+'trailer\n<< /Size '+n+' /Root 1 0 R >>\nstartxref\n'+pdf.length+'\n%%EOF'
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([Uint8Array.from(pdf,c=>c.charCodeAt(0))],{type:'application/pdf'}));a.download='SmartFix-'+res.id+'.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
