import com.sun.net.httpserver.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.io.*;
import java.util.*;
import java.util.concurrent.Executors;

public class Inventory {
    record Order(String key,int quantity) {}
    final Path file; final Map<String,Order> orders = new LinkedHashMap<>();
    static final int INITIAL=10;
    Inventory(Path p) throws IOException {
        file=p.toAbsolutePath();
        if(Files.exists(file)) for(String line:Files.readAllLines(file)) {
            var t=line.split(" ",-1); if(t.length!=2)throw new IOException("Invalid store");
            int n=Integer.parseInt(t[1]);
            if(!t[0].matches("[a-zA-Z0-9_-]{1,48}")||n<1||n>stock()||orders.putIfAbsent(t[0],new Order(t[0],n))!=null)throw new IOException("Invalid store");
        }
    }
    synchronized int stock(){return INITIAL-orders.values().stream().mapToInt(Order::quantity).sum();}
    synchronized String snapshot(){return "{\"available\":"+stock()+",\"orders\":"+orders.size()+"}";}
    synchronized int create(String key,int qty) throws IOException {
        if(!key.matches("[a-zA-Z0-9_-]{1,48}")||qty<1||qty>INITIAL)return 400;
        var prior=orders.get(key); if(prior!=null)return prior.quantity()==qty?200:409;
        if(qty>stock())return 409;
        var lines=new ArrayList<>(orders.values().stream().map(o->o.key()+" "+o.quantity()).toList());lines.add(key+" "+qty);
        Path tmp=Files.createTempFile(file.getParent(),".inventory-",".tmp");
        try{Files.write(tmp,lines);Files.move(tmp,file,StandardCopyOption.ATOMIC_MOVE,StandardCopyOption.REPLACE_EXISTING);}
        finally{Files.deleteIfExists(tmp);}
        orders.put(key,new Order(key,qty));return 201;
    }
    static void send(HttpExchange e,int code,String type,String body)throws IOException{
        byte[] b=body.getBytes(StandardCharsets.UTF_8);e.getResponseHeaders().set("Content-Type",type+"; charset=utf-8");e.getResponseHeaders().set("Cache-Control","no-store");e.getResponseHeaders().set("X-Content-Type-Options","nosniff");e.sendResponseHeaders(code,b.length);try(var out=e.getResponseBody()){out.write(b);}
    }
    void request(HttpExchange e)throws IOException{
        try {
            String path=e.getRequestURI().getPath(),method=e.getRequestMethod();
            if(method.equals("GET")&&path.equals("/")){send(e,200,"text/html",HTML);return;}
            if(method.equals("GET")&&path.equals("/api/inventory")){send(e,200,"application/json",snapshot());return;}
            if(!path.equals("/api/orders")){send(e,404,"application/json","{}");return;}
            if(!method.equals("POST")){send(e,405,"application/json","{}");return;}
            byte[] bytes=e.getRequestBody().readNBytes(257);
            if(bytes.length>256){send(e,413,"application/json","{}");return;}
            String key=e.getRequestHeaders().getFirst("Idempotency-Key");
            if(key==null||!"text/plain".equals(e.getRequestHeaders().getFirst("Content-Type"))){send(e,400,"application/json","{\"error\":\"Expected key and plain integer\"}");return;}
            int code;
            try{code=create(key,Integer.parseInt(new String(bytes,StandardCharsets.UTF_8).strip()));}
            catch(NumberFormatException ex){code=400;}
            send(e,code,"application/json",snapshot());
        }catch(IOException ex){try{send(e,500,"application/json","{\"error\":\"Persistence failure\"}");}catch(IOException ignored){}}
        finally{e.close();}
    }
    static final String HTML="""
      <!doctype html><html lang="en"><meta charset="UTF-8"><meta name="viewport" content="width=device-width"><title>Inventory workstation</title>
      <style>body{font:17px system-ui;background:#121a24;color:#eef4ff;max-width:48rem;margin:3rem auto;padding:1rem}input,button{font:inherit;padding:.7rem;margin:.4rem 0}label{display:block}button{background:#f4b36b;border:0;border-radius:8px}pre{background:#202b3a;padding:1rem}</style>
      <h1>Inventory workstation</h1><p>Reserve a quantity using a unique request key. Replay the key to simulate a retry.</p>
      <form id="order"><label>Order key <input id="key" required pattern="[a-zA-Z0-9_-]{1,48}" value="order-1"></label><label>Quantity <input id="qty" type="number" required min="1" max="10" value="1"></label><button>Submit order</button></form><button id="refresh">Refresh inventory</button><pre id="result" role="status"></pre>
      <script>const out=document.querySelector('#result');async function request(path,options){try{let r=await fetch(path,options);out.textContent=r.status+' '+JSON.stringify(await r.json(),null,2)}catch(e){out.textContent='Server unavailable'}}document.querySelector('#order').onsubmit=e=>{e.preventDefault();request('/api/orders',{method:'POST',headers:{'Content-Type':'text/plain','Idempotency-Key':document.querySelector('#key').value},body:document.querySelector('#qty').value})};document.querySelector('#refresh').onclick=()=>request('/api/inventory');request('/api/inventory')</script></html>
      """;
    public static void main(String[] args)throws IOException{
        var app=new Inventory(Path.of(args.length>0?args[0]:"inventory.txt"));
        int port=args.length>1?Integer.parseInt(args[1]):9091;
        var server=HttpServer.create(new InetSocketAddress("127.0.0.1",port),32);
        server.createContext("/",app::request);server.setExecutor(Executors.newFixedThreadPool(4));server.start();
        System.out.println("Inventory: http://127.0.0.1:"+server.getAddress().getPort());
    }
}
