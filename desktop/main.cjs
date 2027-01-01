const {app,BrowserWindow,session,shell,dialog,protocol,net}=require('electron');
const path=require('node:path'); const {pathToFileURL}=require('node:url');
protocol.registerSchemesAsPrivileged([{scheme:'adapter',privileges:{standard:true,secure:true,supportFetchAPI:true,codeCache:true}}]);
const APP='Parametric Parts Generator';app.setName(APP);app.setPath('userData',path.join(app.getPath('appData'),'Parametric Adapter & Bushing Generator'));app.setAppUserModelId('Studio.ParametricPartsGenerator');
app.commandLine.appendSwitch('disable-features','Translate,MediaRouter');
app.whenReady().then(()=>{
  const base=path.join(__dirname,'dist');
  protocol.handle('adapter',req=>{try{const u=new URL(req.url);if(u.host!=='bundle')return new Response('Not found',{status:404});let p=decodeURIComponent(u.pathname);if(p==='/'||!p)p='/index.html';if(p.includes('\\'))return new Response('Invalid',{status:400});const file=path.resolve(base,'.'+p),rel=path.relative(base,file);if(rel.startsWith('..')||path.isAbsolute(rel))return new Response('Invalid',{status:403});return net.fetch(pathToFileURL(file).href);}catch{return new Response('Invalid',{status:400})}});

  const win=new BrowserWindow({title:APP,width:1440,height:900,minWidth:1000,minHeight:650,show:false,backgroundColor:'#262626',icon:path.join(__dirname,'icon.png'),autoHideMenuBar:true,webPreferences:{contextIsolation:true,nodeIntegration:false,sandbox:true,webSecurity:true,devTools:false}});
  win.setMenuBarVisibility(false);win.webContents.setWindowOpenHandler(({url})=>{try{const u=new URL(url);if(u.protocol==='https:')shell.openExternal(url)}catch{}return {action:'deny'}});
  win.webContents.on('will-navigate',(e,url)=>{if(!url.startsWith('adapter://bundle/')){e.preventDefault();try{if(new URL(url).protocol==='https:')shell.openExternal(url)}catch{}}});
  session.defaultSession.setPermissionRequestHandler((_w,_p,cb)=>cb(false));
  session.defaultSession.on('will-download',(_e,item)=>{const original=item.getFilename().replace(/[<>:"/\\|?*\x00-\x1f]/g,'_');const dest=dialog.showSaveDialogSync(win,{title:'Сохранить файл',defaultPath:path.join(app.getPath('documents'),original)});if(!dest){item.cancel();return;}item.setSavePath(dest);});
  win.once('ready-to-show',()=>win.show());win.loadURL('adapter://bundle/index.html');
});app.on('window-all-closed',()=>app.quit());
