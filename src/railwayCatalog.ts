export type RailwayLine={id:string;name:string;stations:{id:string;name:string}[]};
export function normalizeRailwayCatalog(value:unknown):RailwayLine[]{
 if(!Array.isArray(value))return [];
 const names=new Set<string>(),ids=new Set<string>();
 return value.flatMap(x=>{if(!x||typeof x.id!=='string'||!x.id||typeof x.name!=='string'||!x.name.trim()||names.has(x.name.trim())||ids.has(x.id))return [];names.add(x.name.trim());ids.add(x.id);const stations=new Set<string>(),stationIds=new Set<string>();return [{id:x.id,name:x.name.trim(),stations:Array.isArray(x.stations)?x.stations.flatMap((s:any)=>{if(!s||typeof s.id!=='string'||!s.id||typeof s.name!=='string'||!s.name.trim()||stations.has(s.name.trim())||stationIds.has(s.id))return [];stations.add(s.name.trim());stationIds.add(s.id);return [{id:s.id,name:s.name.trim()}];}):[]}];});
}
export function rememberRailway(catalog:RailwayLine[],lineName:string,stationName:string,id:()=>string):RailwayLine[]{
 const result=structuredClone(catalog),name=lineName.trim(),station=stationName.trim();if(!name)return result;
 let line=result.find(x=>x.name===name);if(!line){line={id:id(),name,stations:[]};result.push(line);}
 if(station&&!line.stations.some(x=>x.name===station))line.stations.push({id:id(),name:station});return result;
}
