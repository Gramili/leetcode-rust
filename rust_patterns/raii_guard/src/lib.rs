//! RAII guard instead of manual cleanup: veze iz ograničenog skupa.
//! Ručno vraćanje, čuvar sa `Drop`, i posao predat kao zatvorenje.
//!
//! Čuvar u uslovu `if let` živi i kroz `else` do izdanja 2021:
//!
//! ```edition2021
//! use std::sync::RwLock;
//! let cell: RwLock<Option<i32>> = RwLock::new(None);
//! if let Some(_) = *cell.read().unwrap() {
//!     unreachable!();
//! } else {
//!     // Čitanje još traje, pa bi write() ovde čekao sam sebe.
//!     assert!(cell.try_write().is_err());
//! };
//! ```
//!
//! Od izdanja 2024 nestaje pre `else`:
//!
//! ```edition2024
//! use std::sync::RwLock;
//! let cell: RwLock<Option<i32>> = RwLock::new(None);
//! if let Some(_) = *cell.read().unwrap() {
//!     unreachable!();
//! } else {
//!     assert!(cell.try_write().is_ok());
//! }
//! ```
//!
//! Čuvar bez imena je upozorenje, koje projekat može da proglasi greškom:
//!
//! ```compile_fail
//! #![deny(unused_must_use)]
//! use pat_raii_guard::guard::{Error, Pool};
//! fn work(pool: &Pool) -> Result<(), Error> {
//!     pool.take()?;
//!     Ok(())
//! }
//! ```
//!
//! Isto to, sa imenom, prolazi:
//!
//! ```
//! #![deny(unused_must_use)]
//! use pat_raii_guard::guard::{Error, Pool};
//! fn work(pool: &Pool) -> Result<(), Error> {
//!     let _conn = pool.take()?;
//!     Ok(())
//! }
//! ```
//!
//! Za bravu je `let _` greška i bez posebnog podešavanja:
//!
//! ```compile_fail
//! let lock = std::sync::Mutex::new(0);
//! let _ = lock.lock().unwrap();
//! ```
//!
//! Metoda `drop` se ne zove rukom, nego funkcija `drop(conn)`:
//!
//! ```compile_fail,E0040
//! use pat_raii_guard::guard::Pool;
//! let pool = Pool::new(1);
//! let mut conn = pool.take().unwrap();
//! conn.drop();
//! ```
//!
//! Potvrđena transakcija više ne postoji, pa se ne može potvrditi dvaput:
//!
//! ```compile_fail,E0382
//! struct Tx;
//! impl Tx {
//!     fn commit(self) {}
//! }
//! let tx = Tx;
//! tx.commit();
//! tx.commit();
//! ```
//!
//! Pozajmljena veza ne može da se iznese iz zatvorenja:
//!
//! ```compile_fail
//! use pat_raii_guard::closure::Pool;
//! let pool = Pool::new(1);
//! let kept = pool.with_connection(|conn| Ok(conn));
//! ```
//!
//! `process::exit` ne pušta nijedan `drop`; inače bi ovaj primer pao:
//!
//! ```standalone_crate
//! struct Guard;
//! impl Drop for Guard {
//!     fn drop(&mut self) {
//!         std::process::exit(1);
//!     }
//! }
//! let _guard = Guard;
//! std::process::exit(0);
//! ```

pub mod closure;
pub mod guard;
pub mod manual;

#[cfg(test)]
mod tests {
    use super::{closure, guard, manual};
    use std::cell::{Cell, RefCell};
    use std::io::{BufWriter, Write};
    use std::panic::{AssertUnwindSafe, catch_unwind};
    use std::rc::Rc;
    use std::sync::Mutex;

    const STOCK: [(&str, u32); 2] = [("cigla", 100), ("crep", 50)];
    const ORDERS: [(&str, u32); 5] = [
        ("cigla", 30),
        ("vrata", 2),
        ("crep", 90),
        ("cigla", 20),
        ("crep", 10),
    ];

    /// Svi zahtevi redom: ishodi kao tekst, slobodne veze i stanje.
    macro_rules! serve {
        ($unit:ident, $size:expr, $orders:expr) => {{
            let pool = $unit::Pool::new($size);
            let mut stock: $unit::Stock = STOCK.iter().map(|&(n, q)| (n.to_string(), q)).collect();
            let results: Vec<String> = $orders
                .iter()
                .map(|&(name, qty)| format!("{:?}", $unit::withdraw(&pool, &mut stock, name, qty)))
                .collect();
            (results, pool.free(), stock)
        }};
    }

    /// Primer sa stranice: dve greške potroše dve veze.
    #[test]
    fn page_example() {
        let (results, free, stock) = serve!(manual, 2, ORDERS);
        let empty = "Err(PoolEmpty)";
        assert_eq!(
            results,
            ["Ok(70)", "Err(Unknown)", "Err(TooFew)", empty, empty]
        );
        assert_eq!((free, stock["cigla"], stock["crep"]), (0, 70, 50));

        let (results, free, stock) = serve!(guard, 2, ORDERS);
        assert_eq!(
            results,
            ["Ok(70)", "Err(Unknown)", "Err(TooFew)", "Ok(50)", "Ok(40)"]
        );
        assert_eq!((free, stock["cigla"], stock["crep"]), (2, 50, 40));
        assert_eq!(serve!(closure, 2, ORDERS), (results, free, stock));
    }

    /// Svi spiskovi od četiri zahteva: čuvar i zatvorenje uvek vrate sve,
    /// a ručno fali tačno jedna veza po grešci, dok ih ima.
    #[test]
    fn leak_equals_errors() {
        let kinds = [("cigla", 30), ("vrata", 1), ("crep", 90), ("crep", 20)];
        for code in 0..256usize {
            let orders: Vec<_> = (0..4).map(|i| kinds[code >> (2 * i) & 3]).collect();
            for size in 1..=4 {
                let good = serve!(guard, size, orders);
                assert_eq!(good.1, size as usize);
                assert_eq!(good, serve!(closure, size, orders));
                let errors = good.0.iter().filter(|r| r.starts_with("Err")).count();
                let (_, free, _) = serve!(manual, size, orders);
                assert_eq!(free, (size as usize).saturating_sub(errors));
            }
        }
    }

    #[test]
    fn panic_returns_the_connection() {
        let pool = guard::Pool::new(1);
        let result = catch_unwind(AssertUnwindSafe(|| {
            let _conn = pool.take().unwrap();
            panic!("usred posla");
        }));
        assert!(result.is_err());
        assert_eq!(pool.free(), 1);

        let pool = closure::Pool::new(1);
        let result = catch_unwind(AssertUnwindSafe(|| {
            pool.with_connection(|_| -> Result<(), _> { panic!("usred posla") })
        }));
        assert!(result.is_err());
        assert_eq!(pool.free(), 1);
    }

    /// `let _` ne veže vrednost za ime, pa čuvar nestaje u istom redu.
    #[test]
    fn underscore_is_not_a_name() {
        let pool = guard::Pool::new(2);
        let _ = pool.take();
        assert_eq!(pool.free(), 2);
        let _conn = pool.take();
        assert_eq!(pool.free(), 1);
    }

    #[test]
    fn earlier_with_drop() {
        let pool = guard::Pool::new(1);
        let conn = pool.take().unwrap();
        assert_eq!(conn.id, 1);
        drop(conn);
        assert_eq!(pool.free(), 1);
    }

    #[test]
    fn forget_and_cycle_skip_drop() {
        let pool = guard::Pool::new(2);
        std::mem::forget(pool.take().unwrap());
        assert_eq!(pool.free(), 1);

        struct Node<'a> {
            _conn: guard::Guard<'a>,
            next: RefCell<Option<Rc<Node<'a>>>>,
        }
        let node = Rc::new(Node {
            _conn: pool.take().unwrap(),
            next: RefCell::new(None),
        });
        *node.next.borrow_mut() = Some(Rc::clone(&node));
        drop(node);
        assert_eq!(pool.free(), 0);
    }

    /// Upisuje svoje ime u dnevnik kad nestane.
    struct Noisy<'a>(&'static str, &'a RefCell<Vec<&'static str>>);

    impl Drop for Noisy<'_> {
        fn drop(&mut self) {
            self.1.borrow_mut().push(self.0);
        }
    }

    #[test]
    fn drop_order() {
        struct Both<'a> {
            _first: Noisy<'a>,
            _second: Noisy<'a>,
        }
        let log = RefCell::new(Vec::new());
        {
            let _first = Noisy("a", &log);
            let _second = Noisy("b", &log);
        }
        assert_eq!(log.take(), ["b", "a"]);
        // Kod polja odlučuje deklaracija, a ne redosled pravljenja.
        drop(Both {
            _second: Noisy("b", &log),
            _first: Noisy("a", &log),
        });
        assert_eq!(log.take(), ["a", "b"]);
    }

    /// Povratna vrednost se izračuna pre nego što lokalne nestanu.
    #[test]
    fn result_before_drop() {
        fn work(log: &RefCell<Vec<&'static str>>) -> usize {
            let _guard = Noisy("drop", log);
            log.borrow_mut().push("rezultat");
            log.borrow().len()
        }
        let log = RefCell::new(Vec::new());
        assert_eq!(work(&log), 1);
        assert_eq!(log.take(), ["rezultat", "drop"]);
    }

    #[test]
    fn lock_in_match_lives_through_the_arms() {
        let lock = Mutex::new(Some(7));
        match *lock.lock().unwrap() {
            Some(_) => assert!(lock.try_lock().is_err()),
            None => unreachable!(),
        }
        // Vrednost izneta u svoj red: brava je slobodna pre grananja.
        let value = *lock.lock().unwrap();
        match value {
            Some(_) => assert!(lock.try_lock().is_ok()),
            None => unreachable!(),
        }
    }

    /// Disk na kome više nema mesta.
    struct Full;

    impl Write for Full {
        fn write(&mut self, _: &[u8]) -> std::io::Result<usize> {
            Err(std::io::Error::other("nema mesta"))
        }
        fn flush(&mut self) -> std::io::Result<()> {
            Ok(())
        }
    }

    #[test]
    fn buf_writer_swallows_the_error() {
        let mut out = BufWriter::new(Full);
        assert!(out.write_all(b"racun").is_ok());
        drop(out); // ni panika ni poruka

        let mut out = BufWriter::new(Full);
        out.write_all(b"racun").unwrap();
        assert_eq!(out.flush().unwrap_err().to_string(), "nema mesta");
    }

    /// Transakcija sa stranice: bez `commit` se stanje vraća na staro.
    struct Tx<'a> {
        stock: &'a Cell<u32>,
        before: u32,
        done: bool,
    }

    impl<'a> Tx<'a> {
        fn begin(stock: &'a Cell<u32>) -> Tx<'a> {
            Tx {
                stock,
                before: stock.get(),
                done: false,
            }
        }
        fn commit(mut self) {
            self.done = true;
        }
    }

    impl Drop for Tx<'_> {
        fn drop(&mut self) {
            if !self.done {
                self.stock.set(self.before);
            }
        }
    }

    #[test]
    fn transaction_rolls_back_by_default() {
        fn step(stock: &Cell<u32>, qty: u32) -> Option<()> {
            let tx = Tx::begin(stock);
            stock.set(0); // privremeno neispravno stanje
            let left = tx.before.checked_sub(qty)?;
            stock.set(left);
            tx.commit();
            Some(())
        }
        let stock = Cell::new(50);
        assert_eq!(step(&stock, 90), None);
        assert_eq!(stock.get(), 50);
        assert_eq!(step(&stock, 10), Some(()));
        assert_eq!(stock.get(), 40);
    }
}
