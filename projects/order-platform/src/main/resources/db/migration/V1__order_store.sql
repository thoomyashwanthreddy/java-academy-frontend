CREATE TABLE inventory(id integer PRIMARY KEY CHECK(id=1),available integer NOT NULL CHECK(available>=0));
INSERT INTO inventory VALUES (1,100);
CREATE TABLE orders(request_key varchar(48) PRIMARY KEY,quantity integer NOT NULL CHECK(quantity BETWEEN 1 AND 100),created_at timestamptz NOT NULL DEFAULT now());
