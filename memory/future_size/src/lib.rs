//! Future size: šta sve uđe u vrednost koju vrati `async fn`, i šta je
//! stvarno smanji.
//!
//! Funkcija koja čeka samu sebe nema konačnu veličinu:
//! ```compile_fail,E0733
//! async fn down(n: u8) -> u8 {
//!     if n == 0 {
//!         return 0;
//!     }
//!     1 + down(n - 1).await
//! }
//! ```
//! `drop` pre čekanja ne vraća ni `Send`, ako je vrednost pre toga
//! pozajmljena (`*word` zove `deref`); ova greška nema broj:
//! ```compile_fail
//! fn needs_send<T: Send>(_: T) {}
//! async fn work() -> u8 {
//!     let word = std::rc::Rc::new(1_u8);
//!     let n = *word;
//!     drop(word);
//!     std::future::ready(()).await;
//!     n
//! }
//! needs_send(work());
//! ```
//! Sa zatvorenim blokom prolazi:
//! ```
//! fn needs_send<T: Send>(_: T) {}
//! async fn work() -> u8 {
//!     let n = {
//!         let word = std::rc::Rc::new(1_u8);
//!         *word
//!     };
//!     std::future::ready(()).await;
//!     n
//! }
//! needs_send(work());
//! ```

pub mod dropped;
pub mod forwarded;
pub mod in_turn;
pub mod rare_path;

/// Veličine nisu deo jezika. Ako neki test ovde padne posle nadogradnje
/// prevodioca, treba ispraviti sliku i tekst, a ne kod.
#[cfg(all(test, target_pointer_width = "64"))]
mod tests {
    use std::cell::RefCell;
    use std::future::{Future, ready};
    use std::pin::pin;
    use std::task::{Context, Poll, Waker};

    use super::*;

    fn ask<F: Future>(fut: F) -> F::Output {
        match pin!(fut).poll(&mut Context::from_waker(Waker::noop())) {
            Poll::Ready(out) => out,
            Poll::Pending => panic!("ovde ništa ne čeka"),
        }
    }

    #[test]
    fn page_example() {
        assert_eq!(dropped::run(6), "6: 40 16");
        assert_eq!(in_turn::run(6), "26 26: [11, 19]");
        assert_eq!(forwarded::run(6), "12 12: [20, 10]");
        assert_eq!(rare_path::run(6), "12: 69 16");
    }

    #[test]
    fn sizes_do_not_depend_on_the_input() {
        for n in 1..=8_u8 {
            let four = 4 * n + 2;
            let out = if n > 4 { 2 * n } else { n };
            assert_eq!(dropped::run(n), format!("{n}: 40 16"));
            assert_eq!(in_turn::run(n), format!("{four} {four}: [11, 19]"));
            let two = 2 * n;
            assert_eq!(forwarded::run(n), format!("{two} {two}: [20, 10]"));
            assert_eq!(rare_path::run(n), format!("{out}: 69 16"));
        }
    }

    /// Šta sve ne vrati mesto za `Vec`, i šta vrati.
    #[test]
    fn what_gives_the_room_back() {
        fn count(n: u8) -> usize {
            let data = vec![n; usize::from(n)];
            data.len()
        }
        async fn helper(n: u8) -> usize {
            let len = count(n);
            ready(()).await;
            len
        }
        async fn kept(n: u8) -> usize {
            let data = vec![n; usize::from(n)];
            let len = data.len();
            ready(()).await;
            len
        }
        async fn moved_away(n: u8) -> usize {
            let data = vec![n; usize::from(n)];
            let len = data.len();
            std::thread::spawn(move || drop(data)).join().unwrap();
            ready(()).await;
            len
        }
        async fn never_borrowed(n: u8) -> usize {
            let data = vec![n; usize::from(n)];
            drop(data);
            ready(()).await;
            3
        }
        assert_eq!(size_of_val(&helper(3)), 16);
        assert_eq!(size_of_val(&kept(3)), 40);
        assert_eq!(size_of_val(&moved_away(3)), 40);
        assert_eq!(size_of_val(&never_borrowed(3)), 3);
        let all = (ask(helper(3)), ask(kept(3)), ask(moved_away(3)));
        assert_eq!((all, ask(never_borrowed(3))), ((3, 3, 3), 3));
    }

    /// Mesta sa trake bajtova: gde je u vrednosti `buf`, odnosno `msg`.
    /// Tela su ista kao na stranici, uz jedan red koji pamti adresu.
    #[test]
    fn places_inside_the_value() {
        thread_local! {
            static SEEN: RefCell<Vec<usize>> =
                const { RefCell::new(Vec::new()) };
        }
        fn see<T>(place: *const T) {
            SEEN.with_borrow_mut(|s| s.push(place.addr()));
        }
        async fn step(n: u8) -> u8 {
            let buf = [n; 4];
            see(&raw const buf);
            ready(()).await;
            buf[0] + buf[3]
        }
        async fn in_turn(n: u8) -> u8 {
            let first = step(n).await;
            let second = step(n + 1).await;
            first + second
        }
        async fn up_front(n: u8) -> u8 {
            let one = step(n);
            let two = step(n + 1);
            let first = one.await;
            let second = two.await;
            first + second
        }
        async fn send(msg: [u8; 4]) -> u8 {
            see(&raw const msg);
            ready(()).await;
            msg[0] + msg[3]
        }
        async fn check(msg: [u8; 4]) -> u8 {
            send(msg).await
        }
        async fn handle(msg: [u8; 4]) -> u8 {
            check(msg).await
        }
        fn places<F: Future>(fut: F) -> (usize, Vec<usize>) {
            let size = size_of_val(&fut);
            let mut fut = Box::pin(fut);
            let start = (&raw const *fut).addr();
            let mut cx = Context::from_waker(Waker::noop());
            assert!(fut.as_mut().poll(&mut cx).is_ready());
            let seen = SEEN.take().iter().map(|a| a - start).collect();
            (size, seen)
        }
        assert_eq!(places(step(1)), (7, vec![2]));
        // Oba step-a počinju na 4, pa im je buf na 6.
        assert_eq!(places(in_turn(1)), (11, vec![6, 6]));
        // one počinje na 12, two na 5.
        assert_eq!(places(up_front(1)), (19, vec![14, 7]));
        assert_eq!(places(send([1; 4])), (10, vec![5]));
        assert_eq!(places(check([1; 4])), (15, vec![10]));
        assert_eq!(places(handle([1; 4])), (20, vec![15]));
    }

    /// Isto prosleđivanje sa drugačijim argumentom ili potpisom.
    #[test]
    fn passing_through_three_levels() {
        async fn s1(msg: Vec<u8>) -> u8 {
            ready(()).await;
            msg[0]
        }
        async fn s2(msg: Vec<u8>) -> u8 {
            s1(msg).await
        }
        async fn s3(msg: Vec<u8>) -> u8 {
            s2(msg).await
        }
        async fn r1(msg: &[u8; 4096]) -> u8 {
            ready(()).await;
            msg[0]
        }
        async fn r2(msg: &[u8; 4096]) -> u8 {
            r1(msg).await
        }
        async fn r3(msg: &[u8; 4096]) -> u8 {
            r2(msg).await
        }
        async fn b1(msg: [u8; 4096]) -> u8 {
            ready(()).await;
            msg[0]
        }
        async fn b2(msg: [u8; 4096]) -> u8 {
            b1(msg).await
        }
        async fn b3(msg: [u8; 4096]) -> u8 {
            b2(msg).await
        }
        #[allow(clippy::manual_async_fn)]
        fn by_hand(msg: [u8; 4]) -> impl Future<Output = u8> {
            async move {
                ready(()).await;
                msg[0]
            }
        }
        let big = [7; 4096];
        assert_eq!(size_of_val(&s3(vec![7])), 120);
        assert_eq!(size_of_val(&r3(&big)), 56);
        assert_eq!(size_of_val(&b3(big)), 4 * 4096 + 4);
        assert_eq!(size_of_val(&by_hand([7; 4])), 6);
        let small = (ask(s3(vec![7])), ask(by_hand([7; 4])));
        assert_eq!((small, ask(r3(&big)), ask(b3(big))), ((7, 7), 7, 7));
    }

    /// `Box::pin` se isplati tek kad je ono unutra veće od adrese.
    #[test]
    fn a_box_can_also_cost_more() {
        async fn step(n: u8) -> u8 {
            let buf = [n; 4];
            ready(()).await;
            buf[0] + buf[3]
        }
        async fn plain(n: u8) -> u8 {
            step(n).await
        }
        async fn boxed(n: u8) -> u8 {
            Box::pin(step(n)).await
        }
        assert_eq!(size_of_val(&plain(1)), 9);
        assert_eq!(size_of_val(&boxed(1)), 16);
        assert_eq!((ask(plain(1)), ask(boxed(1))), (2, 2));
    }

    /// Petlja ima jedno mesto za ono što čeka, ma koliko krugova bilo. A
    /// dva čekanja u istom izrazu: u izdanju 2021 je izmereno 17.
    #[test]
    fn a_loop_and_a_tail_expression() {
        async fn step(n: u8) -> u8 {
            let buf = [n; 4];
            ready(()).await;
            buf[0] + buf[3]
        }
        async fn rounds(n: u8) -> u8 {
            let mut sum = 0;
            for i in 0..n {
                sum += step(i).await;
            }
            sum
        }
        async fn tail(n: u8) -> u8 {
            let one = step(n);
            let two = step(n + 1);
            one.await + two.await
        }
        assert_eq!(size_of_val(&rounds(8)), 12);
        assert_eq!(size_of_val(&tail(1)), 19);
        assert_eq!((ask(rounds(4)), ask(tail(1))), (12, 6));
    }

    /// Građa rekurzivne funkcije, ali sa posebnim imenom za svaki nivo.
    #[test]
    fn every_level_adds_two_bytes() {
        async fn d0(n: u8) -> u8 {
            ready(()).await;
            n
        }
        async fn d1(n: u8) -> u8 {
            1 + d0(n - 1).await
        }
        async fn d2(n: u8) -> u8 {
            1 + d1(n - 1).await
        }
        async fn d3(n: u8) -> u8 {
            1 + d2(n - 1).await
        }
        async fn down(n: u8) -> u8 {
            if n == 0 {
                return 0;
            }
            1 + Box::pin(down(n - 1)).await
        }
        assert_eq!(size_of_val(&d0(0)), 4);
        assert_eq!(size_of_val(&d1(1)), 6);
        assert_eq!(size_of_val(&d2(2)), 8);
        assert_eq!(size_of_val(&d3(3)), 10);
        assert_eq!(size_of_val(&down(200)), 16);
        assert_eq!((ask(d3(3)), ask(down(6))), (3, 6));
    }
}
