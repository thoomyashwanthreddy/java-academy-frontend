package brew.orders;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.*;
import java.util.Map;
@RestController @RequestMapping("/api")
public class OrderController {
    private final OrderService service;
    public OrderController(OrderService service){this.service=service;}
    record Request(Integer quantity){}
    @GetMapping("/inventory") public Map<String,Object> inventory(){return service.snapshot();}
    @PostMapping("/orders") public ResponseEntity<Map<String,Object>> create(@RequestHeader("Idempotency-Key")String key,@RequestBody Request input){
        boolean created=service.reserve(key,input.quantity());
        return ResponseEntity.status(created?201:200).body(service.snapshot());
    }
}
