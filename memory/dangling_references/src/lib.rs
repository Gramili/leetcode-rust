//! Dangling references: pogled koji bi nadživeo ono u šta gleda, i šta napisati umesto njega.
//!
//! Savet prevodioca uz E0106 je `&'static str`. Ako je tekst napravljen u funkciji, to samo
//! promeni grešku:
//! ```compile_fail,E0515
//! fn greeting() -> &'static str {
//!     let s = String::from("zdravo");
//!     &s
//! }
//! ```
//!
//! Funkcija bez ulaza čiji je rezultat stalan tekst traži samo oznaku:
//! ```compile_fail,E0106
//! fn greeting() -> &str {
//!     "zdravo"
//! }
//! ```
//! ```
//! fn greeting() -> &'static str {
//!     "zdravo"
//! }
//! assert_eq!(greeting(), "zdravo");
//! ```
//!
//! Pogledi u petlji smeju da se skupljaju kad vlasnici već postoje pre nje:
//! ```
//! let words: Vec<String> = "hvala lepo".split(' ').map(str::to_uppercase).collect();
//! let mut all: Vec<&str> = Vec::new();
//! for s in &words {
//!     all.push(s);
//! }
//! assert_eq!(all.join("-"), "HVALA-LEPO");
//! ```
//!
//! Dok pogled u `buf` još treba, `buf` ne sme da se upotrebi za sledeći poziv:
//! ```compile_fail,E0499
//! let mut buf = String::new();
//! let first = mem_dangling_references::buffer::code_of("hvala", &mut buf);
//! let second = mem_dangling_references::buffer::code_of("lepo", &mut buf);
//! println!("{first} {second}");
//! ```

pub mod buffer;
pub mod literal;
pub mod owned;

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn page_example() {
        assert_eq!(owned::run("hvala lepo"), "HVA!");
        assert_eq!(buffer::run("hvala lepo"), "HVA!");
        assert_eq!(literal::run("hvala lepo"), "dugo: hvala lepo");
        assert_eq!(literal::run("ne"), "kratko: ne");
        assert_eq!(owned::run("a"), "A!");
    }

    /// Brojke sa slike: `to_uppercase` traži tačno koliko treba, a `truncate` ne vraća mesto.
    #[test]
    fn capacities_on_the_page() {
        for n in 1..=12 {
            let mut s = "a".repeat(n).to_uppercase();
            assert_eq!((s.len(), s.capacity()), (n, n));
            let at = s.as_ptr();
            s.truncate(3);
            assert_eq!((s.len(), s.capacity()), (n.min(3), n));
            assert_eq!(s.as_ptr(), at);
        }
        assert_eq!(String::with_capacity(12).capacity(), 12);
    }

    /// Slova ostaju na istom mestu kad vlasnik izađe iz funkcije.
    #[test]
    fn the_letters_stay_when_the_owner_leaves() {
        fn make() -> (String, *const u8) {
            let s = String::from("HVALA");
            let at = s.as_ptr();
            (s, at)
        }
        let (s, inside) = make();
        assert_eq!(s.as_ptr(), inside);
    }

    /// Drugi poziv sa istim `buf` ne traži memoriju, ako tekst staje.
    #[test]
    fn the_buffer_is_used_again() {
        let mut buf = String::with_capacity(12);
        let at = buf.as_ptr();
        assert_eq!(buffer::code_of("hvala", &mut buf), "HVA");
        assert_eq!(buffer::code_of("lepo", &mut buf), "LEP");
        assert_eq!((buf.as_ptr(), buf.capacity()), (at, 12));
    }
}
