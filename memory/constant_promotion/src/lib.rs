//! Constant promotion: kad vrednost bez imena dobije mesto u programu, pa pogled na nju traje
//! zauvek.
//!
//! Prenosi se ono što je sastavljeno od poznatih vrednosti:
//! ```
//! struct Limits {
//!     low: i32,
//!     high: i32,
//! }
//! const HIGH: i32 = 9;
//! let sum: &'static i32 = &(2 + 3 * 4);
//! let list: &'static [i32] = &[1, 2, 3];
//! let limits: &'static Limits = &Limits { low: 1, high: HIGH };
//! let none: &'static Option<String> = &None;
//! let size: &'static usize = &size_of::<u32>();
//! assert_eq!((*sum, list.len(), limits.low + limits.high), (14, 3, 10));
//! assert!(none.is_none() && *size == 4);
//! ```
//! Ne prenosi se račun sa promenljivom:
//! ```compile_fail,E0716
//! let n = 7;
//! let view: &'static i32 = &(n + 1);
//! ```
//! Ni poziv funkcije, i kad je `const fn` iz standardne biblioteke:
//! ```compile_fail,E0716
//! let view: &'static String = &String::new();
//! ```
//! ```compile_fail,E0716
//! let view: &'static usize = &"hvala".len();
//! ```
//! Ni konstanta čija vrednost ima šta da oslobodi:
//! ```compile_fail,E0716
//! const EMPTY: Vec<i32> = Vec::new();
//! let view: &'static Vec<i32> = &EMPTY;
//! ```
//! Ni ono što sme da se menja:
//! ```compile_fail,E0716
//! let view: &'static mut i32 = &mut 5;
//! ```
//! ```compile_fail,E0716
//! use std::cell::Cell;
//! let view: &'static Cell<i32> = &Cell::new(5);
//! ```
//!
//! Blok `const` pomaže kod poziva i kod vrednosti sa `Drop`, a kod `Cell` ne:
//! ```
//! let size: &'static usize = const { &"hvala".len() };
//! let text: &'static String = const { &String::new() };
//! let list: &'static Vec<i32> = const { &Vec::new() };
//! assert_eq!((*size, text.len(), list.len()), (5, 0, 0));
//! ```
//! ```compile_fail,E0492
//! use std::cell::Cell;
//! let view: &'static Cell<i32> = const { &Cell::new(5) };
//! ```
//!
//! Kad pogled ne mora da traje zauvek, ništa od ovoga nije potrebno:
//! ```
//! const fn double(x: i32) -> i32 {
//!     2 * x
//! }
//! let view = &double(5);
//! assert_eq!(*view, 10);
//! ```
//!
//! Vrednost poznata tek dok program radi može da dobije blok na heap-u koji se nikad ne pušta:
//! ```
//! let n = std::env::args().count() as i32;
//! let view: &'static i32 = Box::leak(Box::new(n));
//! assert_eq!(*view, n);
//! ```
//!
//! Treći program sa brojem umesto promenljive, i sa premeštenom vrednošću:
//! ```
//! let view = &5;
//! let other = std::thread::spawn(move || 7.min(*view));
//! assert_eq!(other.join().unwrap(), 5);
//! let limit = 5;
//! let other = std::thread::spawn(move || 7.min(limit));
//! assert_eq!(other.join().unwrap(), 5);
//! ```

pub mod inline_const;
pub mod promoted;

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn page_example() {
        for n in 1..=12 {
            assert_eq!(promoted::run(n), n.min(5));
            assert_eq!(inline_const::run(n), n.min(10));
        }
    }

    /// Jedno mesto za sve pozive, i iz druge niti.
    #[test]
    fn every_call_gives_the_same_place() {
        let first = promoted::limit();
        let other = std::thread::spawn(promoted::limit).join().unwrap();
        assert!(std::ptr::eq(first, promoted::limit()));
        assert!(std::ptr::eq(first, other));
    }

    /// Čitanje asemblera važi za ovaj računar. Ako posle novog izdanja padne, uporedi tekst.
    #[cfg(all(target_arch = "x86_64", target_os = "linux"))]
    mod assembly {
        use std::process::Command;

        fn compile(name: &str, code: &str) -> String {
            let dir = std::env::temp_dir().join(format!("cp_{}_{name}", std::process::id()));
            std::fs::create_dir_all(&dir).unwrap();
            let (rs, asm) = (dir.join("page.rs"), dir.join("out.s"));
            std::fs::write(&rs, code).unwrap();
            let done = Command::new("rustc")
                .args(["--edition", "2021", "--crate-type", "lib"])
                .args(["--emit", "asm", "-o"])
                .args([&asm, &rs])
                .status()
                .unwrap();
            assert!(done.success());
            let text = std::fs::read_to_string(&asm).unwrap();
            std::fs::remove_dir_all(&dir).unwrap();
            text
        }

        /// `limit` vraća adresu iz programa: nijedan upis na stack.
        #[test]
        fn the_five_is_in_the_program() {
            let asm = compile("promoted", include_str!("promoted.rs"));
            let from = asm.find("limit17h").unwrap();
            let body = &asm[asm[from..].find(":\n").unwrap() + from..];
            let body = &body[..body.find("retq").unwrap()];
            assert!(body.contains("(%rip), %rax") && !body.contains("%rsp"));
            assert!(asm.contains(".section\t.rodata"));
        }

        /// Blok `const` je izračunat unapred: `double` niko ne zove, ni bez `-O`.
        #[test]
        fn the_const_block_calls_nothing() {
            let page = include_str!("inline_const.rs");
            assert!(!compile("block", page).contains("double"));
            let plain = page.replace(
                "limit: &'static i32 = const { &double(5) }",
                "limit = &double(5)",
            );
            assert!(compile("plain", &plain).contains("double"));
        }
    }
}
