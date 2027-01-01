package com.parametricpartsgenerator.app;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.util.Base64;
import java.util.UUID;

/** JVM-testable staging of user-generated model bytes. It never accepts a
 * user filesystem path; only a restricted filename and exact byte count. */
final class ExportTransport {
    static final long LIMIT = 128L*1024*1024;
    static final int CHUNK_LIMIT = 400000;
    static final String CACHE_PREFIX = "ppg-export-";
    final String token,name,mime;
    final File file;
    final long expected;
    private FileOutputStream stream;
    private long written;
    boolean ready,saving;
    private ExportTransport(String name,String mime,File file,long expected,FileOutputStream stream) {
        this.token=UUID.randomUUID().toString();this.name=name;this.mime=mime;this.file=file;
        this.expected=expected;this.stream=stream;
    }

    static String safeFilename(String original) {
        if (original==null || original.length()==0 || original.length()>180) return null;
        String n=original.replaceAll("[^A-Za-z0-9_.-]","_");
        if (n.startsWith(".") || n.contains("..") || mimeForName(n)==null) return null;
        return n;
    }

    static String mimeForName(String n) {
        if (n.endsWith(".stl")) return "model/stl";
        if (n.endsWith(".obj")) return "model/obj";
        if (n.endsWith(".scad")) return "application/octet-stream";
        if (n.endsWith(".json")) return "application/json";
        return null;
    }

    static ExportTransport start(File dir,String name,long size)throws IOException {
        String fixed=safeFilename(name);
        if(fixed==null || size<=0 || size>LIMIT) return null;
        File f=File.createTempFile(CACHE_PREFIX,".tmp",dir);
        try{return new ExportTransport(fixed,mimeForName(fixed),f,size,new FileOutputStream(f));}
        catch(IOException e){f.delete();throw e;}
    }

    boolean write(String token,String b64)throws IOException {
        if(!this.token.equals(token)||stream==null||ready||b64==null||b64.length()==0||b64.length()>CHUNK_LIMIT)return false;
        final byte[] b;
        try{b=Base64.getDecoder().decode(b64);}
        catch(IllegalArgumentException e){return false;}
        if(b.length==0 || written+b.length>expected)return false;
        stream.write(b);written+=b.length;
        return true;
    }

    boolean finish(String token)throws IOException {
        if(!this.token.equals(token)||stream==null||ready||written!=expected)return false;
        stream.flush();stream.close();stream=null;
        if(file.length()!=expected)return false;
        ready=true;
        return true;
    }

    void remove() {
        if(stream!=null){try{stream.close();}catch(IOException ignored){}stream=null;}
        file.delete();
    }
}
