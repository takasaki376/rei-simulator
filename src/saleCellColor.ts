// ROI is shared with the sale summary, independent of the proceeds display mode.
export function saleCellColor(roi:number|null){
 const percentage=roi!==null&&Number.isFinite(roi)?Math.round(roi*1e8)/1e8:null;
 if(roi!==null&&roi<0)return {backgroundColor:'#e2e5e8',color:'#39434c',percentage};
 if(percentage===null||percentage<=5)return {backgroundColor:'#ffffff',color:'#183d3c',percentage};
 const band=Math.ceil(percentage/5)-1;
 // Each 5-point band gets darker, approaching a dark blue at high returns.
 const lightness=18+78*Math.pow(.94,band-1);
 return {backgroundColor:`hsl(220 65% ${lightness}%)`,color:lightness<=55?'#ffffff':'#071b36',percentage};
}
