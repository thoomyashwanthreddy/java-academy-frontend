# Expense ledger — Java 21
Run in this directory:
```bash
java Ledger.java --test
java Ledger.java expenses.tsv add e1 food 0.10
java Ledger.java expenses.tsv add e2 food 0.20
java Ledger.java expenses.tsv totals
java Ledger.java expenses.tsv list
```
Expected food total: 0.30. Add the same ID again or a negative amount and verify rejection. Close the process and list again. Trace CLI → validation → decimal arithmetic → temporary file → atomic replacement → read back. Single-process writer on a local filesystem supporting atomic moves; not multi-user accounting, does not encrypt or fsync the file, USD only. Extend with monthly reports and test boundary dates; then move persistence to a transactional database. Use fictional data.
