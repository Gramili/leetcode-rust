//! Compile-time assertions: cenovnik dostave radi samo ako granice rastu.
//! Pravilo u komentaru, provera u radu, i provera pri prevođenju.
//!
//! Red upisan na pogrešno mesto zaustavi prevođenje:
//!
//! ```compile_fail,E0080
//! const LIMITS: [u32; 4] = [2, 10, 5, 20];
//! const _: () = {
//!     let mut i = 1;
//!     while i < LIMITS.len() {
//!         assert!(LIMITS[i - 1] < LIMITS[i], "granice moraju da rastu");
//!         i += 1;
//!     }
//! };
//! # fn main() {}
//! ```
//!
//! Veličina strukture koja se šalje drugom programu:
//!
//! ```compile_fail,E0080
//! #[repr(C)]
//! struct Header { id: u64, kind: u32, len: u32, flag: u8 }
//! const _: () = assert!(size_of::<Header>() == 16);
//! # fn main() {}
//! ```
//!
//! Isto pravilo kao dužina niza, pa greška kaže i dobijeni broj:
//!
//! ```compile_fail,E0308
//! #[repr(C)]
//! struct Header { id: u64, kind: u32, len: u32, flag: u8 }
//! const _: [(); 16] = [(); size_of::<Header>()];
//! # fn main() {}
//! ```
//!
//! Vrednost iz `const` ne može u poruku:
//!
//! ```compile_fail,E0015
//! const ROWS: usize = 3;
//! const _: () = assert!(ROWS == 4, "redova je {}", ROWS);
//! # fn main() {}
//! ```
//!
//! Ni obična funkcija ne može u račun:
//!
//! ```compile_fail,E0015
//! const LIMITS: &[u32] = &[2, 10, 20];
//! const _: () = assert!(LIMITS.is_sorted());
//! # fn main() {}
//! ```
//!
//! `const _` unutar funkcije ne vidi njen parametar, a `const` blok vidi:
//!
//! ```compile_fail,E0401
//! fn slot<const N: usize>(hash: usize) -> usize {
//!     const _: () = assert!(N.is_power_of_two());
//!     hash & (N - 1)
//! }
//! ```
//!
//! ```
//! fn slot<const N: usize>(hash: usize) -> usize {
//!     const { assert!(N.is_power_of_two()) };
//!     hash & (N - 1)
//! }
//! assert_eq!(slot::<16>(77), 77 % 16);
//! ```
//!
//! ```compile_fail,E0080
//! fn slot<const N: usize>(hash: usize) -> usize {
//!     const { assert!(N.is_power_of_two()) };
//!     hash & (N - 1)
//! }
//! slot::<12>(77);
//! ```
//!
//! `as_chunks` nulu odbija u radu, a u konstanti ista panika je greška:
//!
//! ```should_panic
//! let _ = [1, 2, 3].as_chunks::<0>();
//! ```
//!
//! ```compile_fail,E0080
//! const _: () = {
//!     let _ = [1, 2, 3].as_chunks::<0>();
//! };
//! # fn main() {}
//! ```
//!
//! Vrednost koja se zna tek u radu ne može ni u `const` blok:
//!
//! ```compile_fail,E0435
//! fn slot(size: usize) {
//!     const { assert!(size > 0) };
//! }
//! ```

pub mod at_compile_time;
pub mod at_runtime;
pub mod comment;

#[cfg(test)]
mod tests {
    use super::{at_compile_time, at_runtime, comment};
    use std::fs;
    use std::path::{Path, PathBuf};
    use std::process::Command;

    /// Radni folder koji nestane na kraju testa.
    struct Dir(PathBuf);

    impl Dir {
        fn new(name: &str) -> Dir {
            let name = format!("pat_const_assert_{}_{name}", std::process::id());
            let path = std::env::temp_dir().join(name);
            fs::create_dir_all(&path).unwrap();
            Dir(path)
        }

        /// Prevede program; prazno kad prođe, inače poruke.
        fn rustc(&self, code: &str, args: &[&str]) -> String {
            fs::write(self.0.join("program.rs"), code).unwrap();
            let done = Command::new("rustc")
                .current_dir(&self.0)
                .args(["--edition", "2021", "-A", "warnings", "program.rs"])
                .args(args)
                .output()
                .unwrap();
            let text = String::from_utf8(done.stderr).unwrap();
            assert_eq!(done.status.success(), text.is_empty(), "{text}");
            text
        }

        /// Ispis programa, ili poruka sa kojom je pao.
        fn run(&self) -> Result<String, String> {
            let done = Command::new(self.0.join("program")).output().unwrap();
            let text = |bytes| String::from_utf8(bytes).unwrap().trim().to_string();
            if done.status.success() {
                Ok(text(done.stdout))
            } else {
                Err(text(done.stderr))
            }
        }
    }

    impl Drop for Dir {
        fn drop(&mut self) {
            let _ = fs::remove_dir_all(&self.0);
        }
    }

    const BASE: &str = "&[(2, 300), (10, 700), (20, 1100)]";
    const MIXED: &str = "&[(2, 300), (10, 700), (5, 450), (20, 1100)]";
    const FIXED: &str = "&[(2, 300), (5, 450), (10, 700), (20, 1100)]";

    /// Rešenje sa drugim cenovnikom, kao program koji ispiše cenu.
    fn program(file: &str, table: &str, kg: u32) -> String {
        let root = Path::new(env!("CARGO_MANIFEST_DIR"));
        let code = fs::read_to_string(root.join("src").join(file)).unwrap();
        assert!(code.contains(BASE));
        let code = code.replace(BASE, table);
        format!("{code}\nfn main() {{ println!(\"{{:?}}\", price({kg})); }}\n")
    }

    /// Paket od 4 kg i red upisan iza pogrešnog reda.
    #[test]
    fn page_example() {
        let dir = Dir::new("page");
        assert_eq!(dir.rustc(&program("comment.rs", MIXED, 4), &[]), "");
        assert_eq!(dir.run().unwrap(), "Some(700)");

        assert_eq!(dir.rustc(&program("at_runtime.rs", MIXED, 4), &[]), "");
        let text = dir.run().unwrap_err();
        assert!(text.contains("granice moraju da rastu"), "{text}");

        // Dovoljna je i brza provera, bez pravljenja programa.
        let code = program("at_compile_time.rs", MIXED, 4);
        for args in [&[][..], &["--emit", "metadata"]] {
            let text = dir.rustc(&code, args);
            let want = "error[E0080]: evaluation panicked: granice moraju da rastu";
            assert!(text.starts_with(want), "{text}");
        }

        for file in ["comment.rs", "at_runtime.rs", "at_compile_time.rs"] {
            assert_eq!(dir.rustc(&program(file, FIXED, 4), &[]), "");
            assert_eq!(dir.run().unwrap(), "Some(450)", "{file}");
        }
    }

    /// Paket od 2 kg: tabela je pogrešna, a cena slučajno tačna.
    #[test]
    fn wrong_table_can_give_the_right_price() {
        let dir = Dir::new("lucky");
        for table in [MIXED, FIXED] {
            assert_eq!(dir.rustc(&program("comment.rs", table, 2), &[]), "");
            assert_eq!(dir.run().unwrap(), "Some(300)");
        }
    }

    #[test]
    fn all_agree_on_the_table_in_the_code() {
        for kg in 0..30 {
            let want = [(2, 300), (10, 700), (20, 1100)]
                .into_iter()
                .filter(|row| kg <= row.0)
                .min()
                .map(|row| row.1);
            assert_eq!(comment::price(kg), want);
            assert_eq!(at_runtime::price(kg), want);
            assert_eq!(at_compile_time::price(kg), want);
        }
    }

    /// `debug_assert!` u `const` važi samo u debug izdanju.
    #[test]
    fn debug_assert_is_skipped_in_release() {
        let dir = Dir::new("debug");
        let code = "const _: () = debug_assert!(1 > 2);\nfn main() {}";
        assert!(dir.rustc(code, &[]).contains("E0080"));
        assert_eq!(dir.rustc(code, &["-O"]), "");
    }

    const SLOT: &str = "
        pub fn slot<const N: usize>(hash: usize) -> usize {
            const { assert!(N.is_power_of_two(), \"N mora da bude stepen dvojke\") };
            hash & (N - 1)
        }";

    /// Slika „const blok“: greška tek kad funkcija dobije pravi N.
    #[test]
    fn const_block_waits_for_the_type() {
        let dir = Dir::new("block");
        // Niko je ne zove: i pravljenje programa prođe.
        assert_eq!(dir.rustc(&format!("{SLOT} fn main() {{}}"), &[]), "");
        let call = |n: u32| format!("{SLOT} fn main() {{ println!(\"{{}}\", slot::<{n}>(77)); }}");
        assert_eq!(dir.rustc(&call(16), &[]), "");
        assert_eq!(dir.run().unwrap(), "13");
        // Brza provera (`cargo check`) prođe, a pravljenje programa ne.
        assert_eq!(dir.rustc(&call(12), &["--emit", "metadata"]), "");
        let text = dir.rustc(&call(12), &[]);
        assert!(text.starts_with("error[E0080]: evaluation panicked: N mora da bude"));
        assert!(text.contains("while instantiating `fn slot::<12>`"));
        // Bez provere: 12 - 1 je 1011, pa mesto 4 niko ne dobije.
        let slots: Vec<usize> = (0..1000).map(|hash| hash & 11).collect();
        assert!(!slots.contains(&4));
        assert_eq!((slots[77], 77 % 12), (9, 5));
    }

    const HEADER: &str = "#[repr(C)] struct Header { id: u64, kind: u32, len: u32";

    /// Slika „Veličina zaglavlja“.
    #[test]
    fn header_size() {
        let dir = Dir::new("header");
        let yes = "const _: () = assert!(size_of::<Header>() == 16);";
        let both = "const _: [(); 16] = [(); size_of::<Header>()];";
        for check in [yes, both] {
            let code = format!("{HEADER} }}\n{check}\nfn main() {{}}");
            assert_eq!(dir.rustc(&code, &[]), "");
        }
        let code = |check| format!("{HEADER}, flag: u8 }}\n{check}\nfn main() {{}}");
        assert!(!dir.rustc(&code(yes), &[]).contains("24"));
        let text = dir.rustc(&code(both), &[]);
        assert!(text.contains("expected an array with a size of 16, found one with a size of 24"));
    }

    /// Dug račun kompajler sam zaustavi.
    #[test]
    fn long_evaluation_is_an_error() {
        let dir = Dir::new("long");
        let code = "const fn count(n: u64) -> u64 { let mut i = 0; while i < n { i += 1; } i }
            const _: () = assert!(count(100_000_000) > 0);
            fn main() {}";
        assert!(
            dir.rustc(code, &[])
                .contains("constant evaluation is taking a long time")
        );
    }
}
