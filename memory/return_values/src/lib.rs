//! Returning large values: gde nastane velika vrednost koju funkcija vraća, i kad se ipak kopira.
//!
//! Red polja čija se dužina zna tek dok program radi ne može da se vrati kao vrednost, ali može
//! njegov vlasnik:
//! ```compile_fail,E0277
//! fn make(n: u32) -> [u32] {
//!     let cells = vec![n; n as usize].into_boxed_slice();
//!     *cells
//! }
//! ```
//! ```
//! fn make(n: u32) -> Vec<u32> {
//!     vec![n; n as usize]
//! }
//! assert_eq!(make(3), [3, 3, 3]);
//! ```

pub mod boxed;
pub mod choose;
pub mod direct;
pub mod touched;

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn page_example() {
        for n in 1..=9 {
            assert_eq!(direct::run(n), 3 * n);
            assert_eq!(touched::run(n), n + 5);
            let best = (3 * n % 10).max(7 * n % 10);
            assert_eq!(choose::run(n), best);
            assert_eq!(boxed::run(n), best);
        }
    }

    #[test]
    #[cfg(target_pointer_width = "64")]
    fn sizes_on_the_page() {
        assert_eq!(size_of::<direct::Board>(), 256);
        assert_eq!(size_of::<Box<boxed::Board>>(), 8);
        assert_eq!(size_of::<(u64, u64)>(), 16);
        assert_eq!(size_of::<[u32; 4]>(), 16);
        assert_eq!(size_of::<Vec<u32>>(), 24);
    }

    /// Ono što stranica tvrdi o prevedenom programu. Jezik to ne obećava: ako posle novog
    /// izdanja test padne, slike i tekst treba uporediti sa novim asemblerom.
    #[cfg(all(target_arch = "x86_64", target_os = "linux"))]
    mod assembly {
        use std::process::Command;

        /// Prevede izvor sa `-O` i vrati asembler.
        fn compile(name: &str, code: &str) -> String {
            let dir = std::env::temp_dir().join(format!("rv_{}_{name}", std::process::id()));
            std::fs::create_dir_all(&dir).unwrap();
            let (rs, asm) = (dir.join(format!("{name}.rs")), dir.join("out.s"));
            std::fs::write(&rs, code).unwrap();
            let args = ["--edition", "2021", "--crate-type", "lib", "-O"];
            let done = Command::new("rustc")
                .args(args)
                .args(["--emit", "asm", "-o"])
                .args([&asm, &rs])
                .status()
                .unwrap();
            assert!(done.success());
            let text = std::fs::read_to_string(&asm).unwrap();
            std::fs::remove_dir_all(&dir).unwrap();
            text
        }

        /// Telo jedne funkcije, od njenog imena do kraja.
        fn body<'a>(asm: &'a str, name: &str) -> &'a str {
            let label = format!("{}{name}", name.len());
            let is_label = |l: &&str| l.ends_with(':') && !l.starts_with('.') && l.contains(&label);
            let line = asm.lines().find(is_label).unwrap();
            let from = &asm[asm.find(line).unwrap()..];
            &from[..from.find(".size").unwrap()]
        }

        fn copies(asm: &str, name: &str) -> usize {
            body(asm, name).matches("memcpy").count()
        }

        #[test]
        fn who_copies_the_board() {
            let direct = compile("direct", include_str!("direct.rs"));
            assert_eq!((copies(&direct, "run"), copies(&direct, "make")), (0, 0));

            let touched = compile("touched", include_str!("touched.rs"));
            assert_eq!(copies(&touched, "run"), 0);
            assert_eq!(copies(&touched, "make"), 1);
            assert_eq!(copies(&touched, "start"), 0);

            let choose = compile("choose", include_str!("choose.rs"));
            assert_eq!(copies(&choose, "better"), 1);
            assert_eq!(copies(&choose, "make"), 0);

            let boxed = compile("boxed", include_str!("boxed.rs"));
            for name in ["run", "better", "make"] {
                assert_eq!(copies(&boxed, name), 0);
            }
        }

        const OTHERS: &str = "
            pub struct Board { pub cells: [u32; 64] }
            #[inline(never)]
            pub fn start(n: u32) -> Board {
                let mut cells = [0; 64];
                cells[0] = n;
                Board { cells }
            }
            #[inline(never)]
            pub fn passed(n: u32) -> Board { start(n) }
            #[inline(never)]
            pub fn late_box(n: u32) -> Box<Board> { Box::new(start(n)) }
            #[inline(never)]
            pub fn fill(out: &mut Board, n: u32) { out.cells[0] = n; }
            #[inline(never)]
            pub fn into_mine(n: u32) -> u32 {
                let mut board = Board { cells: [0; 64] };
                fill(&mut board, n);
                board.cells[0]
            }
            #[inline(never)]
            pub fn pair(n: u64) -> (u64, u64) { (n, n + 1) }
            #[inline(never)]
            pub fn four(n: u32) -> [u32; 4] { [n, n + 1, n + 2, n + 3] }
        ";

        /// Rezultat se samo prosledi: isti skriveni argument ide dalje, bez kopije. `Box::new` oko
        /// tuđeg rezultata kopira ga sa stack-a na heap.
        #[test]
        fn other_shapes() {
            let asm = compile("others", OTHERS);
            assert_eq!(copies(&asm, "passed"), 0);
            assert_eq!(copies(&asm, "late_box"), 1);
            assert_eq!(copies(&asm, "into_mine"), 0);
            // Pisanje kroz prvi argument znači da rezultat ide preko adrese.
            assert!(!body(&asm, "pair").contains("(%rdi)\n"));
            assert!(body(&asm, "four").contains("(%rdi)\n"));
        }
    }
}
