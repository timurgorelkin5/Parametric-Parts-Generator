/** Android installs a narrow native bridge before loading this application.
 * The query switch is only a development preview; desktop behavior is
 * otherwise unchanged and no native APIs are emulated. */
export interface AndroidExportBridge {
  beginExport(name:string,mime:string,size:number):string;
  writeChunk(token:string,data:string):boolean;
  finishExport(token:string):boolean;
  cancelExport(token:string):void;
  openProject():boolean;
}
declare global {
  interface Window {
    AndroidBridge?:AndroidExportBridge;
    ppgNativeImport?:(text:string)=>void;
    ppgNativeNotice?:(text:string)=>void;
    ppgHandleBack?:()=>boolean;
  }
}
export const mobile=typeof window!=='undefined'&&(Boolean(window.AndroidBridge)||/Android|iPhone|iPad/i.test(navigator.userAgent)||new URLSearchParams(location.search).get('mobile')==='1');
export function getAndroidBridge(){return typeof window!=='undefined'?window.AndroidBridge:undefined}
const LIMIT=128*1024*1024, CHUNK=96*1024;
function b64(sub:Uint8Array){let bytes='';for(let i=0;i<sub.length;i+=8192)bytes+=String.fromCharCode(...sub.subarray(i,i+8192));return btoa(bytes);}
export async function nativeExport(name:string,mime:string,bytes:Uint8Array):Promise<boolean>{
  const bridge=getAndroidBridge();if(!bridge)return false;
  if(bytes.length>LIMIT)throw Error('Файл больше 128 МБ. Уменьшите качество сетки или количество копий.');
  const token=bridge.beginExport(name,mime,bytes.length);if(!token)throw Error('Не удалось подготовить файл. Возможно, уже выполняется экспорт.');
  try{
    for(let i=0;i<bytes.length;i+=CHUNK){
      if(!bridge.writeChunk(token,b64(bytes.subarray(i,i+CHUNK))))throw Error('Не удалось записать файл.');
      if((i/CHUNK)%4===3)await new Promise<void>(resolve=>setTimeout(resolve,0));
    }
    if(!bridge.finishExport(token))throw Error('Не удалось завершить экспорт.');
    return true;
  }catch(e){try{bridge.cancelExport(token);}catch{}throw e;}
}
