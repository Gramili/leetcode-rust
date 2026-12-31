//! Aliasing rules: šta prevodilac sme da pretpostavi o `&mut`, i kako ga `unsafe` prevari.
//!
//! `tricked::run` ima nedefinisano ponašanje. Zato se nigde ne poziva, ni ovde ni na stranici:
//! test ga samo prevede i pročita naredbe.
//!
//! Dva pogleda za izmenu iste vrednosti:
//! ```compile_fail,E0499
//! let mut price = 20;
//! mem_aliasing_rules::one_read::sum(&mut price, &mut price);
//! ```
//! Pogled za izmenu i pogled za čitanje iste vrednosti:
//! ```compile_fail,E0502
//! let mut price = 20;
//! mem_aliasing_rules::lost_write::fill(&mut price, &price);
//! ```
//! Upis kroz adresu napravljenu od `&` odbija ugrađena provera, bez broja greške:
//! ```compile_fail
//! pub fn bump(price: &u32) {
//!     unsafe { *(price as *const u32 as *mut u32) += 1 };
//! }
//! ```
//! Ista vrednost dvaput je u redu kad se prva pozajmica završi pre druge:
//! ```
//! let mut price = 20;
//! let mut stock = 5;
//! let first = mem_aliasing_rules::one_read::sum(&mut price, &mut stock);
//! let second = mem_aliasing_rules::one_read::sum(&mut stock, &mut price);
//! assert_eq!((first, second, price), (40, 12, 21));
//! ```

pub mod cells;
pub mod lost_write;
pub mod one_read;
pub mod raw;
pub mod tricked;

#[cfg(test)]
mod tests {
    use super::*;

    /// `tricked::run` ovde namerno nema.
    #[test]
    fn page_example() {
        for n in 1..=99 {
            assert_eq!(one_read::run(n), 2 * n);
            assert_eq!(lost_write::run(n), n);
            assert_eq!(raw::run(n), 2 * n + 1);
            assert_eq!(cells::run(n), 2 * n + 1);
        }
    }

    /// Sirove adrese smeju da budu i različite: tada je zbir kao u prvom programu.
    #[test]
    fn raw_works_for_both_cases() {
        let (mut price, mut stock) = (20, 5);
        let total = unsafe { raw::sum(&raw mut price, &raw mut stock) };
        assert_eq!((total, price, stock), (40, 20, 6));
    }

    /// Ono što stranica tvrdi o prevedenom programu. Jezik ne obećava koje će naredbe nastati: ako
    /// posle novog izdanja test padne, tekst treba uporediti sa novim asemblerom.
    #[cfg(all(target_arch = "x86_64", target_os = "linux"))]
    mod assembly {
        use std::process::Command;

        /// Samo prevede izvor i vrati asembler. Ništa se ne pokreće.
        fn compile(name: &str, code: &str, flags: &[&str]) -> String {
            let dir = std::env::temp_dir().join(format!("al_{}_{name}", std::process::id()));
            std::fs::create_dir_all(&dir).unwrap();
            let (rs, asm) = (dir.join(format!("{name}.rs")), dir.join("out.s"));
            std::fs::write(&rs, code).unwrap();
            let done = Command::new("rustc")
                .args(["--edition", "2021", "--crate-type", "lib"])
                .args(flags)
                .args(["--emit", "asm", "-o"])
                .args([&asm, &rs])
                .status()
                .unwrap();
            assert!(done.success());
            let text = std::fs::read_to_string(&asm).unwrap();
            std::fs::remove_dir_all(&dir).unwrap();
            text
        }

        /// Naredbe jedne funkcije, bez oznaka za alate.
        fn body(asm: &str, name: &str) -> Vec<String> {
            let label = format!("{}{name}", name.len());
            let is_label = |l: &&str| l.ends_with(':') && !l.starts_with('.') && l.contains(&label);
            let line = asm.lines().find(is_label).unwrap();
            let from = &asm[asm.find(line).unwrap() + line.len()..];
            let lines = from[..from.find(".size").unwrap()].lines().map(str::trim);
            lines
                .filter(|l| !l.is_empty() && !l.starts_with('.'))
                .map(|l| l.replace('\t', " "))
                .collect()
        }

        /// Upis u b, pa jedno čitanje a, pa udvajanje.
        const ONE_READ: [&str; 4] = [
            "incl (%rsi)",
            "movl (%rdi), %eax",
            "addl %eax, %eax",
            "retq",
        ];
        /// Čitanje a, upis u b, pa opet čitanje a.
        const TWO_READS: [&str; 4] = [
            "movl (%rdi), %eax",
            "incl (%rsi)",
            "addl (%rdi), %eax",
            "retq",
        ];

        fn sum_of(name: &str, code: &str) -> Vec<String> {
            body(&compile(name, code, &["-O"]), "sum")
        }

        #[test]
        fn exclusive_borrows_are_read_once() {
            assert_eq!(sum_of("one_read", include_str!("one_read.rs")), ONE_READ);
        }

        #[test]
        fn raw_and_cell_are_read_twice() {
            assert_eq!(sum_of("raw", include_str!("raw.rs")), TWO_READS);
            assert_eq!(sum_of("cells", include_str!("cells.rs")), TWO_READS);
        }

        /// Funkcija ne zna ko je zove, pa je prevedena isto kao u prvom programu.
        #[test]
        fn the_tricked_function_is_the_same() {
            assert_eq!(sum_of("tricked", include_str!("tricked.rs")), ONE_READ);
        }

        /// Nula se ne upisuje. Sa sirovim adresama mora.
        #[test]
        fn the_first_write_is_gone() {
            let source = include_str!("lost_write.rs");
            let fill = body(&compile("lost_write", source, &["-O"]), "fill");
            assert_eq!(fill, ["movl (%rsi), %eax", "movl %eax, (%rdi)", "retq"]);
            let raw = "
                #[inline(never)] pub unsafe fn fill(sum: *mut u32, item: *const u32) {
                    unsafe { *sum = 0; *sum += *item; }
                }
            ";
            let first = |code: &str| body(&compile("mixed", code, &["-O"]), "fill")[0].clone();
            assert_eq!(first(raw), "movl $0, (%rdi)");
            // Dovoljno je i jedno od dva obećanja.
            assert_eq!(
                first(&raw.replace("*mut u32", "&mut u32")),
                "movl (%rsi), %eax"
            );
            assert_eq!(
                first(&raw.replace("*const u32", "&u32")),
                "movl (%rsi), %eax"
            );
        }

        /// Bez `-O` su oba čitanja tu, i to istim redom kao u izvoru.
        #[test]
        fn without_optimization_nothing_is_merged() {
            let sum = body(&compile("debug", include_str!("one_read.rs"), &[]), "sum");
            let place = |l: &str| sum.iter().position(|x| x == l).unwrap();
            let (first, write) = (place("movl (%rdi), %eax"), place("movl %esi, (%rax)"));
            let second = place("addl (%rdx), %eax");
            assert!(first < write && write < second);
        }

        const KINDS: &str = "
            use std::cell::Cell;
            #[inline(never)] pub fn t_shared(a: &u32, b: &mut u32) -> u32 { let f = *a; *b += 1; f + *a }
            #[inline(never)] pub fn t_box(a: Box<u32>, mut b: Box<u32>) -> u32 {
                let f = *a; *b += 1; let s = f + *a;
                std::mem::forget((a, b)); s
            }
            #[inline(never)] pub fn t_in_box(a: &mut Box<u32>, b: &mut Box<u32>) -> u32 {
                let f = **a; **b += 1; f + **a
            }
            #[inline(never)] pub unsafe fn t_types(a: *mut u32, b: *mut f32) -> u32 {
                unsafe { let f = *a; *b += 1.0; f + *a }
            }
            unsafe extern \"Rust\" { safe fn unknown(); }
            #[inline(never)] pub fn t_call(a: &u32) -> u32 { let f = *a; unknown(); f + *a }
            #[inline(never)] pub fn t_call_cell(a: &Cell<u32>) -> u32 { let f = a.get(); unknown(); f + a.get() }
        ";

        /// Tabela na kraju stranice: koliko se puta čita `a`.
        #[test]
        fn the_table_of_kinds() {
            let asm = compile("kinds", KINDS, &["-O"]);
            let reads = |name: &str, from: &str| {
                let all = body(&asm, name);
                all.iter()
                    .filter(|l| l.contains(from) && !l.starts_with("inc"))
                    .count()
            };
            assert_eq!(reads("t_shared", "(%rdi)"), 1);
            assert_eq!(reads("t_box", "(%rdi)"), 1);
            assert_eq!(reads("t_in_box", "(%rcx)"), 2);
            assert_eq!(reads("t_types", "(%rdi)"), 2);
            // Između dva čitanja je poziv funkcije koju prevodilac ne vidi.
            assert_eq!(reads("t_call", "(%rdi)"), 1);
            assert_eq!(reads("t_call", "(%rbx)"), 0);
            assert_eq!(reads("t_call_cell", "(%rdi)"), 1);
            assert_eq!(reads("t_call_cell", "(%rbx)"), 1);
        }
    }
}
