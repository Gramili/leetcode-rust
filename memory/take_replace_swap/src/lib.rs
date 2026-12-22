//! Take, replace and swap: kako vrednost izlazi iza `&mut`.
//!
//! Ni kad se mesto odmah popuni, iznošenje nije dozvoljeno:
//! ```compile_fail,E0507
//! struct Draft { text: String }
//! fn send(draft: &mut Draft) -> String {
//!     let text = draft.text;
//!     draft.text = String::new();
//!     text
//! }
//! ```
//! `take` traži tip koji zna svoju praznu vrednost:
//! ```compile_fail,E0277
//! enum State { Open, Closed }
//! fn close(state: &mut State) -> State {
//!     std::mem::take(state)
//! }
//! ```
//! Kroz `&` ne može ništa od ovoga:
//! ```compile_fail,E0308
//! fn send(text: &String) -> String {
//!     std::mem::take(text)
//! }
//! ```

// Na stranici rezultat ima ime da bi se video kao promenljiva.
#[allow(clippy::let_and_return)]
pub mod replace;
pub mod swap;
#[allow(clippy::let_and_return)]
pub mod take;

#[cfg(test)]
mod tests {
    use super::*;
    use std::mem;

    #[test]
    fn page_example() {
        assert_eq!(take::run("hvala"), "hvala|ok|1");
        assert_eq!(replace::run("hvala"), "hvala|Re:|1");
        assert_eq!(swap::run("hvala"), "hvala|ok");
    }

    /// Izlaze adresa, dužina i kapacitet; slova ostaju gde jesu.
    #[test]
    fn take_keeps_the_address() {
        let mut text = String::from("hvala");
        let before = text.as_ptr();
        let out = mem::take(&mut text);
        assert_eq!((out.as_ptr(), out.capacity()), (before, 5));
        assert_eq!((text.len(), text.capacity()), (0, 0));
        // Tek prvi upis traži mesto, i to za osam bajtova.
        text.push_str("ok");
        assert_eq!(text.capacity(), 8);
    }

    #[test]
    fn replace_leaves_the_given_value() {
        let mut text = String::from("hvala");
        let next = String::from("Re:");
        let (old_at, next_at) = (text.as_ptr(), next.as_ptr());
        let out = mem::replace(&mut text, next);
        assert_eq!((out.as_ptr(), text.as_ptr()), (old_at, next_at));
        assert_eq!((out.as_str(), text.as_str()), ("hvala", "Re:"));
    }

    /// Posle zamene i brisanja blok ostaje, sa istim mestom.
    #[test]
    fn swap_keeps_both_blocks() {
        let mut front = String::from("Iva");
        let mut back = String::from("hvala");
        let (iva, hvala) = (front.as_ptr(), back.as_ptr());
        mem::swap(&mut front, &mut back);
        assert_eq!((front.as_ptr(), back.as_ptr()), (hvala, iva));
        back.clear();
        assert_eq!((back.len(), back.capacity()), (0, 3));
        back.push_str("ok");
        assert_eq!((back.as_ptr(), back.capacity()), (iva, 3));
    }

    /// Popravka petog programa: jedna pozajmica celog niza.
    #[test]
    fn slice_swap_takes_two_indexes() {
        let mut pair = ["Iva".to_string(), "hvala".to_string()];
        let first = pair[0].as_ptr();
        pair.swap(0, 1);
        assert_eq!(pair, ["hvala", "Iva"]);
        assert_eq!(pair[1].as_ptr(), first);
        // Kad treba baš mem::swap, niz se prvo podeli.
        let (a, b) = pair.split_at_mut(1);
        mem::swap(&mut a[0], &mut b[0]);
        assert_eq!(pair, ["Iva", "hvala"]);
    }

    /// `Option::take` je isto što i `mem::take` nad `Option`.
    #[test]
    fn option_take_is_mem_take() {
        let mut a = Some(String::from("hvala"));
        let mut b = a.clone();
        assert_eq!(a.take(), mem::take(&mut b));
        assert_eq!((a, b), (None, None));
    }
}
