//! What is in the executable: šta od programa stoji u fajlu, a šta postoji tek u memoriji.
//!
//! `const` nije mesto, nego vrednost, pa izmena kroz njega menja samo kopiju:
//! ```
//! use std::sync::atomic::{AtomicU32, Ordering::Relaxed};
//! static PLACE: AtomicU32 = AtomicU32::new(7);
//! #[allow(clippy::declare_interior_mutable_const)]
//! const VALUE: AtomicU32 = AtomicU32::new(7);
//! PLACE.fetch_add(1, Relaxed);
//! VALUE.fetch_add(1, Relaxed);
//! assert_eq!((PLACE.load(Relaxed), VALUE.load(Relaxed)), (8, 7));
//! ```
//!
//! Prazan `Vec` sme u `static`, jer ne traži memoriju. Pun ne sme:
//! ```
//! use std::sync::Mutex;
//! static LIST: Mutex<Vec<u32>> = Mutex::new(Vec::new());
//! LIST.lock().unwrap().push(5);
//! assert_eq!(LIST.lock().unwrap().len(), 1);
//! ```
//! ```compile_fail,E0010
//! static LIST: Vec<u32> = vec![5];
//! ```

pub mod initial;
pub mod literal;
pub mod read_only;
pub mod unused;
pub mod zeros;

/// Programi čitaju sopstveni izvršni fajl, a testovi su svi u istom. Zato se svaki prevede
/// za sebe, kao na stranici, i pogleda alatima `nm`, `size` i `readelf`.
#[cfg(all(test, target_arch = "x86_64", target_os = "linux"))]
mod tests {
    use std::path::PathBuf;
    use std::process::Command;

    struct Program {
        dir: PathBuf,
    }

    impl Drop for Program {
        fn drop(&mut self) {
            let _ = std::fs::remove_dir_all(&self.dir);
        }
    }

    impl Program {
        fn build(name: &str, source: &str, flags: &[&str]) -> Program {
            let dir = std::env::temp_dir().join(format!("sec_{}_{name}", std::process::id()));
            std::fs::create_dir_all(&dir).unwrap();
            let program = Program { dir };
            std::fs::write(program.path("page.rs"), source).unwrap();
            let done = Command::new("rustc")
                .args(["--edition", "2021", "--cap-lints", "allow"])
                .args(flags)
                .arg("-o")
                .args([program.path("page"), program.path("page.rs")])
                .status()
                .unwrap();
            assert!(done.success());
            program
        }

        /// Program sa stranice, sa malim `main`-om koji ispiše `run(n)`.
        fn page(name: &str, source: &str, n: usize, flags: &[&str]) -> Program {
            let main = format!("fn main() {{ println!(\"{{}}\", run({n})); }}");
            Program::build(name, &format!("{source}\n{main}"), flags)
        }

        fn path(&self, file: &str) -> PathBuf {
            self.dir.join(file)
        }

        fn size(&self) -> u64 {
            std::fs::metadata(self.path("page")).unwrap().len()
        }

        fn output(&self) -> String {
            text(&mut Command::new(self.path("page")))
        }

        fn tool(&self, name: &str, args: &[&str]) -> String {
            text(Command::new(name).args(args).arg(self.path("page")))
        }

        /// Slovo iz `nm`: r je samo za čitanje, d ima početnu vrednost, b je pun nula.
        fn kind(&self, symbol: &str) -> Option<char> {
            let names = self.tool("nm", &["-C"]);
            let line = names
                .lines()
                .find(|l| l.ends_with(&format!(" page::{symbol}")))?;
            line.split(' ').nth(1)?.chars().next()
        }

        /// Kolone alata `size`: text, data, bss.
        fn columns(&self) -> Vec<u64> {
            let table = self.tool("size", &[]);
            let row = table.lines().nth(1).unwrap().split_whitespace();
            row.take(3).map(|x| x.parse().unwrap()).collect()
        }
    }

    fn text(command: &mut Command) -> String {
        let out = command.env("LC_ALL", "C").output().unwrap();
        assert!(out.status.success(), "{command:?}");
        String::from_utf8_lossy(&out.stdout).trim_end().to_string()
    }

    const ROOM: u64 = 8 << 20;
    const BOTH: [&[&str]; 2] = [&[], &["-O"]];

    #[test]
    fn letters_are_in_the_file() {
        for flags in BOTH {
            let p = Program::page("literal", include_str!("literal.rs"), 3, flags);
            assert_eq!(p.output(), "cita sa: true");
            let read_only = p.tool("readelf", &["-p", ".rodata"]);
            assert!(read_only.contains("cita samog sebe"));
        }
    }

    #[test]
    fn a_first_value_is_stored_and_a_zero_is_not() {
        for flags in BOTH {
            let p = Program::page("initial", include_str!("initial.rs"), 3, flags);
            // Svako pokretanje počinje od istog fajla.
            assert_eq!((p.output(), p.output()), ("7".into(), "7".into()));
            assert_eq!((p.kind("START"), p.kind("COUNT")), (Some('d'), Some('b')));
        }
    }

    #[test]
    fn writable_zeros_take_no_file() {
        for flags in BOTH {
            let p = Program::page("zeros", include_str!("zeros.rs"), 3, flags);
            assert_eq!(p.output(), "0, ROOM u fajlu: false");
            assert_eq!(p.kind("ROOM"), Some('b'));
            assert!(p.size() < ROOM && p.columns()[2] > ROOM);
            let sections = p.tool("readelf", &["-SW"]);
            let bss = sections.lines().find(|l| l.contains(" .bss ")).unwrap();
            assert!(bss.contains("NOBITS"));
        }
    }

    /// Adrese postoje od početka, a RAM stiže tek sa upisom.
    #[test]
    fn writable_zeros_take_no_ram_until_written() {
        let source = r#"
            use std::sync::atomic::{AtomicU8, Ordering::Relaxed};
            static ROOM: [AtomicU8; 8 << 20] = [const { AtomicU8::new(0) }; 8 << 20];
            fn resident() -> usize {
                let text = std::fs::read_to_string("/proc/self/statm").unwrap();
                text.split(' ').nth(1).unwrap().parse().unwrap()
            }
            fn main() {
                let before = resident();
                ROOM.iter().step_by(4096).for_each(|x| x.store(1, Relaxed));
                println!("{} {}", before, resident());
            }
        "#;
        let p = Program::build("resident", source, &[]);
        let pages = p.output();
        let (before, after) = pages.split_once(' ').unwrap();
        let (before, after): (u64, u64) = (before.parse().unwrap(), after.parse().unwrap());
        assert!(before < ROOM / 4096 && after - before > 2000, "{pages}");
    }

    #[test]
    fn read_only_zeros_take_all_of_it() {
        let source = include_str!("read_only.rs");
        for flags in BOTH {
            let p = Program::page("read_only", source, 3, flags);
            assert_eq!(p.output(), "0, ROOM u fajlu: true");
            assert_eq!(p.kind("ROOM"), Some('r'));
            assert!(p.size() > ROOM && p.columns()[0] > ROOM);
        }
        // Bez black_box, uz -O: čita se poznata nula, pa niz nestane.
        let plain = source.replace("black_box(&ROOM)[n]", "ROOM[n]");
        let p = Program::page("read_only_plain", &plain, 3, &["-O"]);
        assert_eq!((p.kind("ROOM"), p.size() < ROOM), (None, true));
    }

    /// Isti niz koji sme da se menja, ali prvi bajt nije nula: svih 8 MiB ide u fajl.
    #[test]
    fn one_byte_brings_the_whole_array() {
        let source = include_str!("zeros.rs").replace(
            "[const { AtomicU8::new(0) }; SIZE];",
            "{ let mut r = [const { AtomicU8::new(0) }; SIZE]; r[0] = AtomicU8::new(1); r };",
        );
        let p = Program::page("one_byte", &source, 3, &[]);
        assert_eq!(p.kind("ROOM"), Some('d'));
        assert!(p.size() > ROOM && p.columns()[1] > ROOM);
    }

    #[test]
    fn what_nobody_uses_is_left_out() {
        let extra = "fn never_called() -> u32 { 4242 }\n";
        let source = format!("{}{extra}", include_str!("unused.rs"));
        for flags in BOTH {
            let p = Program::page("unused", &source, 3, flags);
            assert_eq!(p.output(), "1");
            assert_eq!(p.kind("never_called"), None);
        }
        let p = Program::page("unused_run", &source, 3, &[]);
        assert_eq!(p.kind("run"), Some('t'));
    }

    /// Tabela na kraju stranice.
    #[test]
    fn where_each_kind_goes() {
        let source = r#"
            use std::hint::black_box;
            use std::sync::Mutex;
            static LIMIT: u32 = 1234567;
            static WORD: &str = "hvala";
            static LIST: Mutex<Vec<u32>> = Mutex::new(Vec::new());
            static ZEROS: [u32; 3] = [0; 3];
            static mut RAW_ZERO: u32 = 0;
            static mut RAW_FIVE: u32 = 5;
            fn main() {
                black_box((&LIMIT, &WORD, &LIST, &ZEROS));
                unsafe {
                    RAW_ZERO += 1;
                    RAW_FIVE += 1;
                }
            }
        "#;
        let p = Program::build("kinds", source, &[]);
        assert_eq!((p.kind("LIMIT"), p.kind("ZEROS")), (Some('r'), Some('r')));
        assert_eq!((p.kind("WORD"), p.kind("LIST")), (Some('d'), Some('d')));
        assert_eq!(
            (p.kind("RAW_ZERO"), p.kind("RAW_FIVE")),
            (Some('b'), Some('d'))
        );
        assert_eq!(p.kind("main"), Some('t'));
    }

    /// Najveći deo fajla malog programa su podaci za traženje grešaka.
    #[test]
    fn most_of_the_file_is_not_the_program() {
        let hello = "fn main() { println!(\"hvala\"); }";
        let full = Program::build("hello", hello, &[]);
        let small = Program::build("hello_small", hello, &["-C", "strip=symbols"]);
        assert_eq!(full.output(), small.output());
        assert!(small.size() * 8 < full.size());
        assert!(full.tool("readelf", &["-SW"]).contains(".debug_info"));
    }
}
