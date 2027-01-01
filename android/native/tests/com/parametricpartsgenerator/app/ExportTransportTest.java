package com.parametricpartsgenerator.app;
import java.io.File;
import java.nio.file.Files;
import java.util.Arrays;
import java.util.Base64;
import java.util.Random;
public final class ExportTransportTest {
  static void check(boolean yes){if(!yes)throw new AssertionError();}
  public static void main(String[] args)throws Exception{
    File dir=Files.createTempDirectory("ppg-transfer-test").toFile();
    check(ExportTransport.start(dir,"../escape.stl",5)==null);
    check(ExportTransport.start(dir,"bad.exe",8)==null);
    check(ExportTransport.start(dir,"mesh.stl",ExportTransport.LIMIT+1)==null);
    check(ExportTransport.start(dir,"empty.stl",0)==null);
    byte[] original=new byte[300000];new Random(67).nextBytes(original);
    ExportTransport t=ExportTransport.start(dir,"jaw-coupling-19mm.stl",original.length);
    check(t.name.equals("jaw-coupling-19mm.stl")&&t.mime.equals("model/stl"));
    check(t.file.getParentFile().equals(dir));
    check(!t.write("wrong","YWJj"));
    check(!t.write(t.token,"invalid$$"));
    check(!t.finish(t.token));
    for(int i=0;i<original.length;i+=98304){
      byte[] chunk=Arrays.copyOfRange(original,i,Math.min(i+98304,original.length));
      check(t.write(t.token,Base64.getEncoder().encodeToString(chunk)));
    }
    check(!t.write(t.token,"YQ=="));
    check(!t.finish("wrong"));
    check(t.finish(t.token));
    check(t.ready&&Arrays.equals(original,Files.readAllBytes(t.file.toPath())));
    check(!t.write(t.token,"YQ==")&&!t.finish(t.token));
    t.remove();check(!t.file.exists());
    for(String extension:new String[]{"obj","scad","json"}){
      ExportTransport x=ExportTransport.start(dir,"model."+extension,3);
      check(x!=null&&x.write(x.token,"YWJj")&&x.finish(x.token));
      x.remove();
    }
    check(dir.delete());
    System.out.println("PASS: real chunked export staging, exact round-trip, 4 formats, filename/path/extension/limit/token/base64/overrun/early finish guards, complete cleanup.");
  }
}
