//! Cheap clone handle: tri dela programa šalju poruke preko jednog naloga.
//! `Arc<Client>` u svakom potpisu, ručka u kojoj je sve zajedničko, i ručka
//! koja uz zajednički nalog ima i svoj deo.
//!
//! Ko traži `Arc<Client>`, ne može da primi običnog klijenta:
//!
//! ```compile_fail,E0308
//! use pat_cheap_clone_handle::arc_everywhere::{Client, Part};
//! let client = Client::new(4);
//! let part = Part::new(client, "Kasa");
//! ```
//!
//! Funkcija koja samo šalje ne mora da zna za `Arc`:
//!
//! ```
//! use pat_cheap_clone_handle::arc_everywhere::Client;
//! use std::sync::Arc;
//! fn greet(client: &Client) -> bool { client.send("Kasa") }
//! let shared = Arc::new(Client::new(4));
//! assert!(greet(&shared));
//! assert!(greet(&Client::new(1)));
//! ```
//!
//! Šta je unutra, vidi se i spolja kad klijent treba u drugu nit:
//!
//! ```compile_fail,E0277
//! use std::rc::Rc;
//! #[derive(Clone)]
//! struct Client { inner: Rc<u32> }
//! let client = Client { inner: Rc::new(4) };
//! std::thread::spawn(move || { let _mine = client; });
//! ```

pub mod all_inside;
pub mod arc_everywhere;
pub mod handle;

#[cfg(test)]
mod tests {
    use super::{all_inside, arc_everywhere, handle};
    use std::alloc::{GlobalAlloc, Layout, System};
    use std::cell::Cell;
    use std::fs::File;
    use std::io::{Read, Seek, SeekFrom, Write};
    use std::sync::atomic::{AtomicBool, Ordering};
    use std::sync::{Arc, Mutex};

    thread_local! { static ASKED: Cell<usize> = const { Cell::new(0) }; }

    /// Broji zahteve za memoriju, za svaku nit posebno.
    struct Counting;

    // SAFETY: sve radi System; ovde se samo broji.
    unsafe impl GlobalAlloc for Counting {
        unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
            let _ = ASKED.try_with(|a| a.set(a.get() + 1));
            // SAFETY: isti uslovi kao za ovu funkciju.
            unsafe { System.alloc(layout) }
        }
        unsafe fn dealloc(&self, ptr: *mut u8, layout: Layout) {
            // SAFETY: isti uslovi kao za ovu funkciju.
            unsafe { System.dealloc(ptr, layout) }
        }
    }

    #[global_allocator]
    static COUNTING: Counting = Counting;

    /// Kvota 4, šalju Kasa, Magacin, Dostava, Kasa, Magacin.
    #[test]
    fn page_example() {
        let order = [0, 1, 2, 0, 1];
        let good = ["Kasa", "Magacin", "Dostava", "Kasa"];
        assert_eq!(arc_everywhere::run(4, &order), good);
        assert_eq!(all_inside::run(4, &order), ["Dostava"; 4]);
        assert_eq!(handle::run(4, &order), good);
    }

    #[test]
    fn every_short_order() {
        let names = ["Kasa", "Magacin", "Dostava"];
        for quota in 0..5 {
            for code in 0..3usize.pow(4) {
                let order: Vec<usize> = (0..4).map(|k| code / 3usize.pow(k) % 3).collect();
                let good: Vec<&str> = order.iter().take(quota).map(|&i| names[i]).collect();
                assert_eq!(arc_everywhere::run(quota, &order), good);
                assert_eq!(handle::run(quota, &order), good);
                let last = all_inside::run(quota, &order);
                assert_eq!(last, vec!["Dostava"; good.len()]);
            }
        }
    }

    /// Kopija ručke ne traži memoriju, i troši istu kvotu.
    #[test]
    fn a_clone_is_the_same_account() {
        let first = handle::Client::new(2);
        let before = ASKED.get();
        let second = first.clone();
        assert_eq!(ASKED.get(), before);
        assert!(second.send() && first.send());
        assert!(!first.send() && !second.send());
        assert_eq!(first.sent(), ["Prodavnica"; 2]);
    }

    /// Sa `String` umesto `Arc<str>` kopija ručke traži memoriju.
    #[test]
    fn an_owned_string_makes_the_clone_ask_for_memory() {
        #[derive(Clone)]
        struct Client {
            inner: Arc<Mutex<u32>>,
            from: String,
        }
        let client = Client {
            inner: Arc::new(Mutex::new(4)),
            from: "Kasa".into(),
        };
        let before = ASKED.get();
        let second = client.clone();
        assert_eq!(ASKED.get(), before + 1);
        assert_eq!(
            (second.from.as_str(), *second.inner.lock().unwrap()),
            ("Kasa", 4)
        );
    }

    /// Veza koja javi kad je zatvorena.
    struct Wire(Arc<AtomicBool>);

    impl Drop for Wire {
        fn drop(&mut self) {
            self.0.store(false, Ordering::Relaxed);
        }
    }

    /// Figura „Kad se veza zatvori“: tek sa poslednjom ručkom.
    #[test]
    fn the_last_handle_closes_the_wire() {
        #[derive(Clone)]
        struct Client {
            wire: Arc<Wire>,
        }
        let open = Arc::new(AtomicBool::new(true));
        let client = Client {
            wire: Arc::new(Wire(Arc::clone(&open))),
        };
        let forgotten = client.clone();
        let (store, delivery) = (client.clone(), client);
        assert_eq!(Arc::strong_count(&store.wire), 3);
        drop(store);
        drop(delivery);
        assert!(open.load(Ordering::Relaxed));
        drop(forgotten);
        assert!(!open.load(Ordering::Relaxed));
    }

    /// `close` na jednoj ručki zatvara svima.
    #[test]
    fn close_reaches_every_handle() {
        #[derive(Clone)]
        struct Client {
            wire: Arc<Mutex<Option<u32>>>,
        }
        impl Client {
            fn close(&self) {
                self.wire.lock().unwrap().take();
            }
            fn send(&self) -> Result<u32, &'static str> {
                (*self.wire.lock().unwrap()).ok_or("zatvoreno")
            }
        }
        let first = Client {
            wire: Arc::new(Mutex::new(Some(1))),
        };
        let second = first.clone();
        assert_eq!(second.send(), Ok(1));
        first.close();
        assert_eq!(second.send(), Err("zatvoreno"));
    }

    /// Isto iznenađenje u std: `try_clone` deli mesto čitanja.
    #[test]
    fn a_cloned_file_shares_its_position() {
        let name = format!("handle_{}.txt", std::process::id());
        let path = std::env::temp_dir().join(name);
        File::create(&path).unwrap().write_all(b"abcdef").unwrap();
        let mut file = File::open(&path).unwrap();
        let mut copy = file.try_clone().unwrap();
        copy.seek(SeekFrom::Start(4)).unwrap();
        let mut rest = String::new();
        file.read_to_string(&mut rest).unwrap();
        std::fs::remove_file(&path).unwrap();
        assert_eq!(rest, "ef");
    }
}
