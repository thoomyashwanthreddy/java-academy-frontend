package brew.orders;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import java.util.*;
@Service
public class OrderService {
    private final JdbcTemplate db;
    public OrderService(JdbcTemplate db){this.db=db;}
    @Transactional
    public boolean reserve(String key,Integer quantity){
        if(key==null||!key.matches("[a-zA-Z0-9_-]{1,48}")||quantity==null||quantity<1||quantity>100)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Invalid key or quantity");
        int remaining=db.queryForObject("SELECT available FROM inventory WHERE id=1 FOR UPDATE",Integer.class);
        var prior=db.queryForList("SELECT quantity FROM orders WHERE request_key=?",Integer.class,key);
        if(!prior.isEmpty()){
            if(!prior.getFirst().equals(quantity))throw new ResponseStatusException(HttpStatus.CONFLICT,"Key already used for another quantity");
            return false;
        }
        if(remaining<quantity)throw new ResponseStatusException(HttpStatus.CONFLICT,"Insufficient stock");
        db.update("UPDATE inventory SET available=available-? WHERE id=1",quantity);
        db.update("INSERT INTO orders(request_key,quantity) VALUES(?,?)",key,quantity);
        return true;
    }
    public Map<String,Object> snapshot(){
        return db.queryForMap("SELECT available, (SELECT count(*) FROM orders) AS orders FROM inventory WHERE id=1");
    }
}
