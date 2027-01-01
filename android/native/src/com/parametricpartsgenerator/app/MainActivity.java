package com.parametricpartsgenerator.app;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.res.AssetManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** Locally bundled CAD renderer. File access is user-mediated with SAF;
 * the only JS bridge is installed on the offline, allowlisted app origin. */
public final class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final String HOME = "https://" + HOST + "/index.html";
    private static final String CSP = "default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; "
            + "style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; "
            + "connect-src 'self' blob:; worker-src 'self' blob:; "
            + "frame-src 'none'; object-src 'none'; base-uri 'none'; "
            + "form-action 'none'; frame-ancestors 'none'";
    private static final int EXPORT_CODE = 1001, IMPORT_CODE = 1002;
    private static final long IMPORT_LIMIT = 4L*1024*1024;
    private final ExecutorService io = Executors.newSingleThreadExecutor();
    private WebView web;
    private final Bridge bridge = new Bridge();
    private volatile boolean destroyed = false;

    @Override @SuppressLint("SetJavaScriptEnabled") public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(Color.rgb(38,38,38));
        getWindow().setNavigationBarColor(Color.rgb(38,38,38));
        cleanupExpired();
        try {
            web = new WebView(this);
            web.setBackgroundColor(Color.rgb(38,38,38));
            web.setOverScrollMode(WebView.OVER_SCROLL_NEVER);
            WebView.setWebContentsDebuggingEnabled(false);
            WebSettings settings = web.getSettings();
            settings.setJavaScriptEnabled(true);
            settings.setDomStorageEnabled(true);
            settings.setAllowFileAccess(false);
            settings.setAllowContentAccess(false);
            settings.setAllowFileAccessFromFileURLs(false);
            settings.setAllowUniversalAccessFromFileURLs(false);
            settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
            settings.setGeolocationEnabled(false);
            settings.setSupportMultipleWindows(false);
            settings.setJavaScriptCanOpenWindowsAutomatically(false);
            settings.setMediaPlaybackRequiresUserGesture(true);
            settings.setSupportZoom(false);
            settings.setBuiltInZoomControls(false);
            settings.setDisplayZoomControls(false);
            settings.setDefaultTextEncodingName("UTF-8");
            settings.setCacheMode(WebSettings.LOAD_DEFAULT);
            web.setWebChromeClient(new WebChromeClient());
            web.setWebViewClient(new LocalClient());
            web.addJavascriptInterface(bridge, "AndroidBridge");
            setContentView(web);
            web.loadUrl(HOME);
        } catch (RuntimeException error) {
            failView("Не удалось запустить 3D-редактор. Проверьте обновление Android System WebView.");
        }
    }

    private void cleanupExpired() {
        File[] files = getCacheDir().listFiles();
        if (files == null) return;
        long cutoff = System.currentTimeMillis() - 24L*60*60*1000;
        for (File f: files) {
            if (f.isFile() && f.getName().startsWith(ExportTransport.CACHE_PREFIX) && f.lastModified()<cutoff)
                f.delete();
        }
    }

    private void failView(String text) {
        if (destroyed || isFinishing()) return;
        new AlertDialog.Builder(this).setTitle("Parametric Parts Generator")
                .setMessage(text).setPositiveButton("Закрыть", (d,w)->finish()).show();
    }

    private static boolean sameOrigin(Uri uri) {
        return "https".equals(uri.getScheme()) && HOST.equals(uri.getHost())
                && (uri.getPort()==-1 || uri.getPort()==443) && uri.getUserInfo()==null;
    }

    private static String assetName(Uri uri) {
        if (!sameOrigin(uri)) return null;
        String p = uri.getPath();
        if (p==null || "/".equals(p)) return "index.html";
        if ("/index.html".equals(p)) return "index.html";
        return p.matches("/assets/[A-Za-z0-9._-]+") && !p.contains("..")
                ? p.substring(1) : null;
    }

    private static String mimeForAsset(String n) {
        if (n.endsWith(".html")) return "text/html";
        if (n.endsWith(".js")) return "application/javascript";
        if (n.endsWith(".css")) return "text/css";
        if (n.endsWith(".wasm")) return "application/wasm";
        if (n.endsWith(".png")) return "image/png";
        if (n.endsWith(".svg")) return "image/svg+xml";
        if (n.endsWith(".json")) return "application/json";
        return "application/octet-stream";
    }

    private static WebResourceResponse errorResponse(int code, String reason) {
        return new WebResourceResponse("text/plain","UTF-8",code,reason,
                new HashMap<String,String>(),new ByteArrayInputStream(new byte[0]));
    }

    private final class LocalClient extends WebViewClient {
        @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
            if (!"GET".equals(req.getMethod())) return errorResponse(405,"Not Allowed");
            String name=assetName(req.getUrl());
            if (name==null) return errorResponse(403,"Forbidden");
            try {
                InputStream stream=getAssets().open("www/"+name, AssetManager.ACCESS_STREAMING);
                Map<String,String> headers=new HashMap<>();
                headers.put("X-Content-Type-Options","nosniff");
                headers.put("Cache-Control","no-store");
                if ("index.html".equals(name)) headers.put("Content-Security-Policy",CSP);
                String mime=mimeForAsset(name);
                String enc=mime.contains("javascript")||mime.startsWith("text/")||mime.equals("application/json")?"UTF-8":null;
                return new WebResourceResponse(mime,enc,200,"OK",headers,stream);
            } catch (IOException error) { return errorResponse(404,"Not Found"); }
        }

        @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
            Uri u=req.getUrl();
            if (assetName(u)!=null && req.isForMainFrame()) return false;
            // The local help page links to manufacturer standards. Only a
            // deliberate tap may hand HTTPS off to the user's web browser.
            if (req.isForMainFrame() && req.hasGesture() && "https".equals(u.getScheme()) && !sameOrigin(u)) {
                try { startActivity(new Intent(Intent.ACTION_VIEW,u)); }
                catch (ActivityNotFoundException e) { notice("Браузер не найден."); }
            }
            return true;
        }

        @Override public void onReceivedError(WebView view, WebResourceRequest req, WebResourceError error) {
            if (req.isForMainFrame()) notice("Не удалось открыть встроенный редактор. Перезапустите приложение.");
        }

        @Override public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
            try { view.removeJavascriptInterface("AndroidBridge"); }
            catch (RuntimeException ignored) {}
            android.view.ViewParent parent=view.getParent();
            if (parent instanceof android.view.ViewGroup) ((android.view.ViewGroup)parent).removeView(view);
            view.destroy();
            web=null;
            failView("3D-процесс Android WebView завершён. Закройте приложение, затем откройте снова; при повторении обновите Android System WebView.");
            return true;
        }
    }

    /** This single bridge is scoped by LocalClient and an explicit CSP. No
     * arbitrary filesystem path, command, URL, or permissions are exposed. */
    public final class Bridge {
        private ExportTransport job;
        private boolean importing;
        @JavascriptInterface public synchronized String beginExport(String name,String mime,long size) {
            if (destroyed || job!=null || importing) return "";
            try {
                job=ExportTransport.start(getCacheDir(),name,size);
                return job==null?"":job.token;
            } catch(IOException e){return "";}
        }

        @JavascriptInterface public synchronized boolean writeChunk(String token,String b64) {
            if (destroyed || job==null) return false;
            try{return job.write(token,b64);}
            catch(IOException e){job.remove();job=null;return false;}
        }

        @JavascriptInterface public synchronized boolean finishExport(String token) {
            if (destroyed || job==null) return false;
            try{if(!job.finish(token))return false;}
            catch(IOException e){job.remove();job=null;return false;}
            final ExportTransport current=job;
            runOnUiThread(() -> {
                if (destroyed || isFinishing()) {done(current);return;}
                Intent pick=new Intent(Intent.ACTION_CREATE_DOCUMENT);
                pick.addCategory(Intent.CATEGORY_OPENABLE);
                pick.setType(current.mime);
                pick.putExtra(Intent.EXTRA_TITLE,current.name);
                pick.addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
                try {startActivityForResult(pick,EXPORT_CODE);}
                catch(ActivityNotFoundException e){done(current);notice("Не найден системный выбор файла.");}
            });
            return true;
        }

        @JavascriptInterface public synchronized void cancelExport(String token) {
            if(job!=null && job.token.equals(token) && !job.ready){job.remove();job=null;}
        }

        @JavascriptInterface public synchronized boolean openProject() {
            if(destroyed || job!=null || importing) return false;
            importing=true;
            runOnUiThread(()->{
                if(destroyed || isFinishing()){finishImport();return;}
                Intent pick=new Intent(Intent.ACTION_OPEN_DOCUMENT);
                pick.addCategory(Intent.CATEGORY_OPENABLE);
                // Some document providers label .json as text/plain or binary.
                pick.setType("*/*");
                pick.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                try {startActivityForResult(pick,IMPORT_CODE);}
                catch(ActivityNotFoundException e){finishImport();notice("Не найден системный выбор файла.");}
            });
            return true;
        }

        private synchronized ExportTransport current() {return job!=null && job.ready ? job : null;}
        private synchronized void done(ExportTransport current) {
            current.remove();
            if(job==current)job=null;
        }
        private synchronized void finishImport(){importing=false;}
        private synchronized void destroy() {
            if(job!=null && !job.saving){job.remove();job=null;}
            importing=false;
        }
    }

    @Override protected void onActivityResult(int requestCode,int resultCode,Intent data) {
        super.onActivityResult(requestCode,resultCode,data);
        Uri uri=data==null?null:data.getData();
        if(requestCode==EXPORT_CODE){
            final ExportTransport current=bridge.current();
            if(current==null)return;
            if(resultCode!=RESULT_OK || uri==null) {
                bridge.done(current);notice("Сохранение отменено.");return;
            }
            current.saving=true;
            io.execute(()->{
                boolean ok=false;
                try(InputStream in=new FileInputStream(current.file);
                    OutputStream out=getContentResolver().openOutputStream(uri,"w")){
                    if(out==null)throw new IOException("No output stream");
                    byte[] buf=new byte[65536];
                    int n;long written=0;
                    while((n=in.read(buf))!=-1){out.write(buf,0,n);written+=n;}
                    if(written!=current.expected)throw new IOException("Incomplete transfer");
                    out.flush();
                    ok=true;
                }catch(IOException|SecurityException ignored){}
                bridge.done(current);
                notice(ok?"Файл сохранён: "+current.name:"Не удалось сохранить файл. Повторите экспорт.");
            });
        } else if(requestCode==IMPORT_CODE){
            if(resultCode!=RESULT_OK || uri==null) {
                bridge.finishImport();notice("Открытие отменено.");return;
            }
            io.execute(()->{
                try(InputStream in=getContentResolver().openInputStream(uri);
                    ByteArrayOutputStream out=new ByteArrayOutputStream()){
                    if(in==null)throw new IOException("No input stream");
                    byte[] buf=new byte[65536];int n;long read=0;
                    while((n=in.read(buf))!=-1){
                        read+=n;if(read>IMPORT_LIMIT)throw new IOException("Project too large");
                        out.write(buf,0,n);
                    }
                    String json=new String(out.toByteArray(),StandardCharsets.UTF_8);
                    if(json.startsWith("\uFEFF")) json=json.substring(1);
                    String text=json;
                    runOnUiThread(()->{
                        if(!destroyed && web!=null)web.evaluateJavascript("window.ppgNativeImport && window.ppgNativeImport("+JSONObject.quote(text)+");",null);
                    });
                }catch(IOException|SecurityException e){notice("Не удалось открыть JSON (лимит 4 МБ).");}
                finally {bridge.finishImport();}
            });
        }
    }

    private void notice(String text) {
        runOnUiThread(()->{
            if(destroyed || isFinishing())return;
            if(web!=null)web.evaluateJavascript("window.ppgNativeNotice && window.ppgNativeNotice("+JSONObject.quote(text)+");",null);
            Toast.makeText(MainActivity.this,text,Toast.LENGTH_SHORT).show();
        });
    }

    @Override public void onBackPressed() {
        if(web==null){super.onBackPressed();return;}
        web.evaluateJavascript("!!(window.ppgHandleBack && window.ppgHandleBack())", value->{
            if(!"true".equals(value))finish();
        });
    }

    @Override protected void onPause() {
        if(web!=null)web.onPause();
        super.onPause();
    }
    @Override protected void onResume() {
        super.onResume();
        if(web!=null)web.onResume();
    }
    @Override protected void onDestroy() {
        destroyed=true;
        bridge.destroy();
        io.shutdown();
        if(web!=null){web.removeJavascriptInterface("AndroidBridge");
            android.view.ViewParent parent=web.getParent();
            if(parent instanceof android.view.ViewGroup)((android.view.ViewGroup)parent).removeView(web);
            web.destroy();web=null;}
        super.onDestroy();
    }
}
