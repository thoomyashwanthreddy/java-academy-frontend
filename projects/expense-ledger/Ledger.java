import java.math.BigDecimal;
import java.nio.file.*;
import java.util.*;
import java.io.IOException;

/** Offline ledger: one process/writer at a time. Currency is USD. */
public class Ledger {
    record Entry(String id, String category, BigDecimal amount) {}
    final Path file;
    Ledger(Path file) { this.file = file.toAbsolutePath(); }
    List<Entry> entries() throws IOException {
        var rows = new ArrayList<Entry>();
        if (!Files.exists(file)) return rows;
        for (String line : Files.readAllLines(file)) {
            String[] p = line.split("\t", -1);
            if (p.length != 3) throw new IOException("Invalid ledger data");
            rows.add(new Entry(p[0], p[1], new BigDecimal(p[2])));
        }
        return rows;
    }
    synchronized void add(String id, String category, String amount) throws IOException {
        if (!id.matches("[A-Za-z0-9_-]{1,40}") || !category.matches("[A-Za-z0-9_-]{1,40}") ||
            !amount.matches("[0-9]{1,9}(\\.[0-9]{1,2})?")) throw new IllegalArgumentException("Invalid ID, category or amount");
        BigDecimal value = new BigDecimal(amount).setScale(2);
        if (value.signum() <= 0) throw new IllegalArgumentException("Amount must be positive");
        var rows = entries();
        if (rows.stream().anyMatch(r -> r.id().equals(id))) throw new IllegalArgumentException("Duplicate ID");
        rows.add(new Entry(id, category, value));
        Path tmp = Files.createTempFile(file.getParent(), ".ledger-", ".tmp");
        try {
            Files.write(tmp, rows.stream().map(r -> r.id()+"\t"+r.category()+"\t"+r.amount()).toList());
            Files.move(tmp, file, StandardCopyOption.ATOMIC_MOVE, StandardCopyOption.REPLACE_EXISTING);
        } finally { Files.deleteIfExists(tmp); }
    }
    Map<String,BigDecimal> totals() throws IOException {
        Map<String,BigDecimal> sums = new TreeMap<>();
        for (var row : entries()) sums.merge(row.category(), row.amount(), BigDecimal::add);
        return sums;
    }
    static void check(boolean good) { if (!good) throw new AssertionError(); }
    static void test() throws IOException {
        Path dir = Files.createTempDirectory("ledger-test"), file = dir.resolve("data.tsv");
        try {
            var l = new Ledger(file);
            check(l.totals().isEmpty());
            l.add("1","food","0.10"); l.add("2","food","0.20"); l.add("3","rent","12");
            check(new Ledger(file).totals().get("food").equals(new BigDecimal("0.30")));
            check(l.totals().get("rent").equals(new BigDecimal("12.00")));
            for (String a : List.of("-1","0","1.001","abc")) {
                try { l.add("4","food",a); throw new AssertionError(); } catch (IllegalArgumentException expected) {}
            }
            try { l.add("1","other","2"); throw new AssertionError(); } catch (IllegalArgumentException expected) {}
            check(l.entries().size()==3); System.out.println("PASS ledger persistence, exact arithmetic, validation, duplicate prevention");
        } finally { Files.deleteIfExists(file); Files.deleteIfExists(dir); }
    }
    public static void main(String[] a) throws Exception {
        if (a.length == 1 && a[0].equals("--test")) { test(); return; }
        if (a.length < 2) { System.out.println("Usage: java Ledger.java FILE add ID CATEGORY AMOUNT | FILE list | FILE totals"); return; }
        var l = new Ledger(Path.of(a[0]));
        try {
            switch(a[1]) {
                case "add" -> { if(a.length!=5) throw new IllegalArgumentException("Expected ID CATEGORY AMOUNT"); l.add(a[2],a[3],a[4]); System.out.println("Saved"); }
                case "list" -> l.entries().forEach(System.out::println);
                case "totals" -> l.totals().forEach((k,v)->System.out.println(k+" "+v));
                default -> throw new IllegalArgumentException("Unknown command");
            }
        } catch(IllegalArgumentException e){System.err.println(e.getMessage());System.exit(2);}
    }
}
