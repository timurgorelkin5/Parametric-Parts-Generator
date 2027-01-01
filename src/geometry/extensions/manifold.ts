import Module from 'manifold-3d';
import type {Manifold as ManifoldType} from 'manifold-3d';
import type {Mesh} from '../model.ts';
const node=Boolean((globalThis as any).process?.versions?.node);
const config=node?undefined:{locateFile:()=>wasmUrl};
let wasmUrl='';
if(!node) wasmUrl=(await import('manifold-3d/manifold.wasm?url')).default;
export const M=await Module(config);M.setup();
export const Manifold=M.Manifold;
export function toManifold(mesh:Mesh):ManifoldType {return new Manifold(new M.Mesh({numProp:3,vertProperties:new Float32Array(mesh.vertices.flat()),triVerts:new Uint32Array(mesh.faces.flat())}));}
export function meshFromManifold(shape:ManifoldType):Mesh {const g=shape.getMesh();const vertices:number[][]=[],faces:number[][]=[];const map:number[]=[],weld=new Map<string,number>();for(let i=0;i<g.vertProperties.length;i+=g.numProp){const p=[g.vertProperties[i],g.vertProperties[i+1],g.vertProperties[i+2]];const key=p.join(',');let k=weld.get(key);if(k===undefined){k=vertices.length;weld.set(key,k);vertices.push(p);}map.push(k)}for(let i=0;i<g.triVerts.length;i+=3){const f=[map[g.triVerts[i]],map[g.triVerts[i+1]],map[g.triVerts[i+2]]];if(new Set(f).size===3)faces.push(f)}const volume=shape.volume();if(!Number.isFinite(volume)||volume<=0||!faces.length)throw Error('Булева операция не создала замкнутую модель.');return {vertices,faces,volume};}
