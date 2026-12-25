//! Closure scope instead of returned guard: knjiga blagajne u kojoj svaka
//! izmena mora da se završi. Čuvar u rukama pozivaoca, posao predat kao
//! zatvorenje, i spisak izmena koji se upiše odjednom.
//!
//! Otvorena izmena ne može da se iznese iz zatvorenja:
//!
//! ```compile_fail,E0521
//! use pat_scoped_access::closure::{Book, Error};
//! let book = Book::default();
//! let mut kept = None;
//! let _ = book.transaction(|tx| {
//!     kept = Some(tx);
//!     Ok::<_, Error>(())
//! });
//! drop(kept);
//! ```
//!
//! Iz čuvara može, i niko se ne buni:
//!
//! ```
//! use pat_scoped_access::guard::{Book, Error};
//! let book = Book::default();
//! let kept = Some(book.begin().unwrap());
//! assert_eq!(book.begin().err(), Some(Error::Busy));
//! drop(kept);
//! ```
//!
//! Kad `begin` traži `&mut`, zadržan čuvar zaustavi već prevodilac:
//!
//! ```compile_fail,E0499
//! struct Book;
//! struct Tx<'a>(&'a mut Book);
//! impl Book {
//!     fn begin(&mut self) -> Tx<'_> {
//!         Tx(self)
//!     }
//! }
//! let mut book = Book;
//! let vera = book.begin();
//! let goran = book.begin();
//! drop((vera, goran));
//! ```
//!
//! Petlja oko poziva ne može da se prekine iznutra:
//!
//! ```compile_fail,E0267
//! use pat_scoped_access::closure::{Book, Error};
//! let book = Book::default();
//! for amount in [50, 0, 30] {
//!     let _ = book.transaction(|tx| {
//!         if amount == 0 {
//!             break;
//!         }
//!         tx.add(amount)
//!     });
//! }
//! ```
//!
//! Upitnik u zatvorenju ne kaže kog je tipa greška, pa mora da se napiše:
//!
//! ```compile_fail,E0283
//! use pat_scoped_access::closure::Book;
//! let book = Book::default();
//! let _ = book.transaction(|tx| {
//!     tx.add(50)?;
//!     Ok(())
//! });
//! ```
//!
//! ```
//! use pat_scoped_access::closure::{Book, Error};
//! let book = Book::default();
//! let _ = book.transaction(|tx| {
//!     tx.add(50)?;
//!     Ok::<_, Error>(())
//! });
//! assert_eq!(book.total(), 50);
//! ```
//!
//! Nit pokrenuta u opsegu sme da gleda tuđe podatke, a nit bez opsega ne:
//!
//! ```
//! let rows = vec![50, 30];
//! let sum: i32 = std::thread::scope(|s| {
//!     s.spawn(|| rows.iter().sum()).join().unwrap()
//! });
//! assert_eq!((sum, rows.len()), (80, 2));
//! ```
//!
//! ```compile_fail,E0373
//! let rows = vec![50, 30];
//! let hand = std::thread::spawn(|| rows.len());
//! hand.join().unwrap();
//! ```

pub mod batch;
pub mod closure;
pub mod guard;

#[cfg(test)]
mod tests {
    use super::{batch, closure, guard};
    use std::ops::ControlFlow;
    use std::panic::{AssertUnwindSafe, catch_unwind};

    /// Ana uredno, Boban zaboravi potvrdu, Vera zadrži, Goran uredno.
    #[test]
    fn page_example() {
        let book = guard::Book::default();
        assert_eq!(guard::record(&book, &[50, -20]), Ok(()));
        {
            let mut boban = book.begin().unwrap();
            boban.add(30).unwrap();
        }
        // Nije upisano, a niko nije prijavio ništa.
        assert_eq!(book.total(), 30);
        let mut vera = book.begin().unwrap();
        vera.add(20).unwrap();
        assert_eq!(guard::record(&book, &[40]), Err(guard::Error::Busy));
        assert_eq!(book.total(), 30);

        let book = closure::Book::default();
        for amounts in [&[50, -20][..], &[30], &[20], &[40]] {
            assert_eq!(closure::record(&book, amounts), Ok(()));
        }
        assert_eq!(book.total(), 120);

        // Spisak: Boban ga nije predao, Vera ga još drži, Goran ne čeka.
        let book = batch::Book::default();
        assert_eq!(batch::record(&book, &[50, -20]), Ok(()));
        let (_boban, vera) = (vec![30], vec![20]);
        assert_eq!(batch::record(&book, &[40]), Ok(()));
        assert_eq!(book.total(), 70);
        assert_eq!(book.apply(&vera), Ok(()));
        assert_eq!(book.total(), 90);
    }

    /// Kad pozivalac uradi sve kako treba, sva tri rade isto.
    #[test]
    fn same_when_the_caller_is_careful() {
        let kinds = [&[50, -20][..], &[-60], &[30, -90, 70], &[5]];
        for code in 0..256usize {
            let (a, b, c) = (
                guard::Book::default(),
                closure::Book::default(),
                batch::Book::default(),
            );
            for i in 0..4 {
                let amounts = kinds[code >> (2 * i) & 3];
                let ok = guard::record(&a, amounts).is_ok();
                assert_eq!(closure::record(&b, amounts).is_ok(), ok);
                assert_eq!(batch::record(&c, amounts).is_ok(), ok);
                assert_eq!((b.total(), c.total()), (a.total(), a.total()));
                assert!(a.total() >= 0);
            }
        }
    }

    /// Greška usred posla: ništa od započetog ne ostaje, i knjiga je slobodna.
    #[test]
    fn error_discards_everything() {
        let book = closure::Book::default();
        assert_eq!(
            closure::record(&book, &[50, -90]),
            Err(closure::Error::Below)
        );
        assert_eq!(book.total(), 0);
        assert_eq!(closure::record(&book, &[5]), Ok(()));
    }

    #[test]
    fn forgotten_guard_blocks_forever() {
        let book = guard::Book::default();
        std::mem::forget(book.begin().unwrap());
        assert_eq!(guard::record(&book, &[40]), Err(guard::Error::Busy));
    }

    #[test]
    fn panic_closes_the_book() {
        let book = closure::Book::default();
        let run = AssertUnwindSafe(|| {
            book.transaction(|tx| {
                tx.add(50)?;
                if book.total() == 0 {
                    panic!("usred posla");
                }
                Ok::<_, closure::Error>(())
            })
        });
        assert!(catch_unwind(run).is_err());
        assert_eq!(book.total(), 0);
        assert_eq!(closure::record(&book, &[5]), Ok(()));
    }

    /// Izmena u izmeni se prevodi, i odbije se tek dok program radi.
    #[test]
    fn nested_is_busy() {
        let book = closure::Book::default();
        let got = book.transaction(|_| closure::record(&book, &[5]));
        assert_eq!(got, Err(closure::Error::Busy));
        assert_eq!(closure::record(&book, &[5]), Ok(()));
    }

    /// Pozivalac sa svojom greškom: `From` je pretvori kroz upitnik.
    #[test]
    fn callers_own_error() {
        #[derive(Debug, PartialEq)]
        enum ShopError {
            Book(closure::Error),
            NoName,
        }
        impl From<closure::Error> for ShopError {
            fn from(e: closure::Error) -> Self {
                ShopError::Book(e)
            }
        }
        let book = closure::Book::default();
        let sell = |name: &str, amount| {
            book.transaction(|tx| {
                tx.add(amount)?;
                if name.is_empty() {
                    return Err(ShopError::NoName);
                }
                Ok(name.len())
            })
        };
        assert_eq!(sell("", 50), Err(ShopError::NoName));
        assert_eq!(sell("ana", -1), Err(ShopError::Book(closure::Error::Below)));
        assert_eq!(book.total(), 0);
        assert_eq!(sell("ana", 50), Ok(3));
    }

    /// Prekid petlje: odluka se iznese kao vrednost, pa se prekida spolja.
    #[test]
    fn break_goes_out_as_a_value() {
        let book = closure::Book::default();
        for amount in [50, 0, 30] {
            let next = book.transaction(|tx| {
                if amount == 0 {
                    return Ok(ControlFlow::Break(()));
                }
                tx.add(amount)?;
                Ok::<_, closure::Error>(ControlFlow::Continue(()))
            });
            if next == Ok(ControlFlow::Break(())) {
                break;
            }
        }
        assert_eq!(book.total(), 50);
    }
}
