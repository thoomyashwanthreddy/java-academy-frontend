import com.sun.net.httpserver.HttpServer;
import com.sun.net.httpserver.HttpExchange;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.*;
import java.time.Instant;

/** Learning capstone: local, single process. No external calls or credentials. */
public class Gate {
    static final class Budget {
        final int capacity;
        long window=-1, allowed=0, rejected=0;
        int used=0;
        Budget(int capacity){this.capacity=capacity;}
        synchronized boolean allow(long seconds){
            long now=seconds/60;
            if(now!=window){window=now;used=0;}
            if(used>=capacity){rejected++;return false;}
            used++;allowed++;return true;
        }
        synchronized String metrics(){return "{\"accepted\":"+allowed+",\"rejected\":"+rejected+",\"used\":"+used+",\"limit\":"+capacity+"}";}
    }
    static long now(){return Instant.now().getEpochSecond();}
    static void send(HttpExchange e,int status,String mime,String body) throws java.io.IOException {
        byte[] bytes=body.getBytes(StandardCharsets.UTF_8);
        e.getResponseHeaders().set("Content-Type",mime+"; charset=utf-8");
        e.getResponseHeaders().set("X-Content-Type-Options","nosniff");
        e.getResponseHeaders().set("Cache-Control","no-store");
        e.sendResponseHeaders(status,bytes.length);
        try(var out=e.getResponseBody()){out.write(bytes);}
    }
    public static void main(String[] args) throws Exception {
        int port=args.length>0?Integer.parseInt(args[0]):9093;
        int limit=args.length>1?Integer.parseInt(args[1]):5;
        if(limit<1||limit>1000)throw new IllegalArgumentException("Limit must be 1–1000");
        var budget=new Budget(limit);
        // Monotonic elapsed window: no wall-clock/minute boundary surprises during a test.
        long started=System.nanoTime();
        var server=HttpServer.create(new InetSocketAddress("127.0.0.1",port),16);
        var executor=new ThreadPoolExecutor(4,4,0,TimeUnit.SECONDS,new ArrayBlockingQueue<>(16),new ThreadPoolExecutor.AbortPolicy());
        server.setExecutor(executor);
        server.createContext("/",e->{try{
            String path=e.getRequestURI().getPath(),method=e.getRequestMethod();
            if(path.equals("/")&&method.equals("GET")){
                send(e,200,"text/html","<!doctype html><meta charset=utf-8><title>Traffic gate</title><h1>Traffic gate lab</h1><p>Press repeatedly to exhaust the shared minute budget.</p><button id=go>Send request</button><button id=metrics>Inspect metrics</button><pre id=out></pre><script>go.onclick=async()=>{const r=await fetch('/work',{method:'POST',body:'demo'});out.textContent=r.status+' '+await r.text()};metrics.onclick=async()=>out.textContent=await (await fetch('/metrics')).text()</script>");
            }else if(path.equals("/health")&&method.equals("GET"))send(e,200,"application/json","{\"status\":\"UP\"}");
            else if(path.equals("/metrics")&&method.equals("GET"))send(e,200,"application/json",budget.metrics());
            else if(path.equals("/work")&&method.equals("POST")){
                byte[] body=e.getRequestBody().readNBytes(257);
                if(body.length==0||body.length>256){send(e,400,"application/json","{\"error\":\"Expected 1–256 bytes\"}");return;}
                long elapsed=TimeUnit.NANOSECONDS.toSeconds(System.nanoTime()-started);
                if(!budget.allow(elapsed)){e.getResponseHeaders().set("Retry-After",Long.toString(60-elapsed%60));send(e,429,"application/json","{\"status\":\"limited\"}");}
                else send(e,200,"application/json","{\"status\":\"accepted\"}");
            }else send(e,404,"application/json","{\"error\":\"Unknown route\"}");
        }finally{e.close();}});
        Runtime.getRuntime().addShutdownHook(new Thread(()->{server.stop(1);executor.shutdownNow();}));
        server.start();System.out.println("Traffic gate: http://127.0.0.1:"+port);
    }
}
