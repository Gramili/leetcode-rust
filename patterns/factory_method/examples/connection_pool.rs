//! Zaliha veza ka bazi: kako veza nastaje kaže zatvorenje, a kad
//! nastaje odlučuje zaliha.

/// Product: jedna otvorena veza.
struct Connection {
    id: u32,
    broken: bool,
}

/// Creator: `make` je factory method u obliku polja.
struct Pool<F> {
    make: F,
    free: Vec<Connection>,
}

impl<F: FnMut() -> Connection> Pool<F> {
    fn new(make: F) -> Pool<F> {
        Pool {
            make,
            free: Vec::new(),
        }
    }

    /// Slobodna veza ako je ima, inače nova.
    fn take(&mut self) -> Connection {
        match self.free.pop() {
            Some(connection) => connection,
            None => (self.make)(),
        }
    }

    /// Pokvarena veza se ne vraća u zalihu, nego ovde nestaje.
    fn give(&mut self, connection: Connection) {
        if connection.broken {
            println!("veza {} odbačena", connection.id);
        } else {
            self.free.push(connection);
        }
    }
}

fn main() {
    // Zatvorenje nosi svoj podatak, broj sledeće veze.
    let mut next = 1;
    let mut pool = Pool::new(|| {
        let id = next;
        next += 1;
        println!("otvaram vezu {id}");
        Connection { id, broken: false }
    });

    let first = pool.take(); // prazna zaliha
    println!("upit na vezi {}", first.id);
    pool.give(first);

    let mut again = pool.take(); // ima slobodna
    println!("upit na vezi {}", again.id);
    // Server je u međuvremenu prekinuo vezu.
    again.broken = true;
    pool.give(again);

    let fresh = pool.take(); // opet prazna
    println!("upit na vezi {}", fresh.id);
}
