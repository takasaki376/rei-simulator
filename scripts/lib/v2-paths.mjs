import fs from 'node:fs';
const moves=JSON.parse(fs.readFileSync(new URL('../../docs/v2-file-moves.json',import.meta.url),'utf8')).moves;
const paths=new Map(moves.map(m=>[m.from,m.to]));
export const resolveV2File=file=>paths.get(file)??file;
