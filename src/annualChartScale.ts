// A broken linear axis: preserve the lower (ordinary-year) range at 70% of
// chart height and reserve 25% for the sale peak, with a visible 5% break.
export function annualChartScale(values:readonly number[],ordinaryValues:readonly number[],compress:boolean){
 const all=values.filter(Number.isFinite),ordinary=ordinaryValues.filter(Number.isFinite);
 const min=Math.min(0,...all),max=Math.max(0,...all),span=max-min||1;
 const linear={broken:false,ticks:[0,.25,.5,.75,1].map(t=>max-span*t),y:(value:number)=>25+(max-value)/span*205,gap:null as null|{top:number;bottom:number;low:number;high:number}};
 if(!compress||!ordinary.length)return linear;
 const ordinaryTop=Math.max(0,...ordinary);
 // Purchase-year deficits must remain visible without disabling the sale-peak
 // compression. They belong to the lower segment even when not ordinary years.
 let bottom=Math.min(0,...all,...ordinary);
 let low=ordinaryTop;
 if(low===bottom)bottom=low-Math.max(10000,Math.abs(low)*.1);
 const normalSpan=low-bottom;
 const upper=all.filter(v=>v>low);
 if(!upper.length||all.some(v=>v<bottom))return linear;
 // Multiple properties may sell at different prices. A smaller sale peak near
 // the ordinary range must not prevent breaking the larger empty interval.
 const ordered=[low,...new Set(upper)].sort((a,b)=>a-b);
 let firstUpper=ordered[1],empty=firstUpper-low;
 for(let i=1;i<ordered.length;i++)if(ordered[i]-ordered[i-1]>empty){low=ordered[i-1];firstUpper=ordered[i];empty=firstUpper-low;}
 // Never omit a populated range, or break an axis for a minor outlier.
 if(empty<normalSpan*2||empty<span*.5)return linear;
 const lowerSpan=low-bottom;
 const high=firstUpper-Math.min(empty*.1,Math.max(lowerSpan*.1,(max-firstUpper)*.1));
 const normalTop=230-205*.7,upperBottom=25+205*.25;
 const y=(value:number)=>value<=low?230-(value-bottom)/lowerSpan*(205*.7):value>=high?upperBottom-(value-high)/(max-high||1)*(205*.25):normalTop-(value-low)/(high-low)*(normalTop-upperBottom);
 return {broken:true,ticks:[max,low,low-lowerSpan/3,low-lowerSpan*2/3,bottom],y,gap:{top:upperBottom,bottom:normalTop,low,high}};
}
