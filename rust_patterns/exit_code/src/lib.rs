//! ExitCode instead of process::exit: izvoz tabele koji stane na lošem
//! redu. `process::exit` iz petlje, `main` koji vraća `Result`, i
//! `main` koji grešku pretvori u `ExitCode`.
//!
//! Svako rešenje je ceo program. Test ih prevede i pokrene, jer se kod
//! kojim se proces završi vidi samo spolja.
//!
//! `ExitCode` se pravi od `u8`, pa 256 ne može ni da se napiše:
//!
//! ```compile_fail,E0277
//! use std::process::ExitCode;
//! let code: i32 = 256;
//! let _ = ExitCode::from(code);
//! ```
//!
//! `main` ne može da vrati običan broj:
//!
//! ```compile_fail,E0277
//! fn main() -> u8 {
//!     2
//! }
//! ```
//!
//! Greška koju `main` vraća mora da ima `Debug`:
//!
//! ```compile_fail,E0277
//! struct Failure;
//! fn main() -> Result<(), Failure> {
//!     Ok(())
//! }
//! ```

pub mod exit_code;
pub mod main_result;
pub mod with_exit;

#[cfg(test)]
mod tests {
    use std::fs;
    use std::path::{Path, PathBuf};
    use std::process::{Command, Output};

    /// Radni folder koji nestane na kraju testa.
    struct Dir(PathBuf);

    impl Dir {
        fn new(name: &str) -> Dir {
            let name = format!("pat_exit_code_{}_{name}", std::process::id());
            let path = std::env::temp_dir().join(name);
            fs::create_dir_all(&path).unwrap();
            Dir(path)
        }
        fn read(&self, name: &str) -> String {
            fs::read_to_string(self.0.join(name)).unwrap()
        }
        fn locked(&self) -> bool {
            self.0.join("izvoz.lock").exists()
        }
    }

    impl Drop for Dir {
        fn drop(&mut self) {
            let _ = fs::remove_dir_all(&self.0);
        }
    }

    /// Prevede fajl kao program, isto kao kad ga neko prekopira.
    fn compile(dir: &Dir, source: &Path) -> PathBuf {
        let program = dir.0.join("program");
        let done = Command::new("rustc")
            .args(["--edition", "2021", "-o"])
            .args([&program, source])
            .output()
            .unwrap();
        let text = String::from_utf8_lossy(&done.stderr);
        assert!(done.status.success(), "{text}");
        program
    }

    fn solution(dir: &Dir, name: &str) -> PathBuf {
        let root = Path::new(env!("CARGO_MANIFEST_DIR"));
        compile(dir, &root.join("src").join(name))
    }

    fn small(dir: &Dir, code: &str) -> PathBuf {
        let source = dir.0.join("mali.rs");
        fs::write(&source, code).unwrap();
        compile(dir, &source)
    }

    /// Kod i poruka.
    fn seen(out: &Output) -> (i32, String) {
        let text = String::from_utf8_lossy(&out.stderr);
        (out.status.code().unwrap(), text.trim_end().to_string())
    }

    fn run(program: &Path, dir: &Dir) -> (i32, String) {
        seen(&Command::new(program).arg(&dir.0).output().unwrap())
    }

    const BAD: &str = "cigla 30\nvrata 5\ncrep x\nprozor 8\n";
    const GOOD: &str = "cigla 30\nvrata 5\ncrep 12\nprozor 8\n";
    const PART: &str = "cigla: 30\nvrata: 5\n";
    const ALL: &str = "cigla: 30\nvrata: 5\ncrep: 12\nprozor: 8\n";

    /// Loš red, pa popravljen ulaz i isti program ponovo. Svaki put:
    /// kod, poruka, izveštaj, i da li je katanac ostao.
    fn check(file: &str, want: [(i32, &str, &str, bool); 2]) {
        let dir = Dir::new(file);
        let program = solution(&dir, file);
        for (input, want) in [BAD, GOOD].into_iter().zip(want) {
            fs::write(dir.0.join("ulaz.txt"), input).unwrap();
            let (code, text) = run(&program, &dir);
            let report = dir.read("izvestaj.txt");
            assert_eq!((code, &*text, &*report, dir.locked()), want);
        }
    }

    #[test]
    fn exit_loses_the_buffer_and_keeps_the_lock() {
        let first = (2, "izvoz: red 3 nije ispravan", "", true);
        // Ulaz je popravljen, ali katanac je ostao od prvog puta.
        let second = (3, "izvoz: drugi izvoz radi", "", true);
        check("with_exit.rs", [first, second]);
    }

    #[test]
    fn main_result_cleans_up() {
        let first = (1, "Error: BadRow(3)", PART, false);
        check("main_result.rs", [first, (0, "", ALL, false)]);
    }

    #[test]
    fn exit_code_cleans_up_and_says_why() {
        let first = (2, "izvoz: red 3 nije ispravan", PART, false);
        check("exit_code.rs", [first, (0, "", ALL, false)]);
    }

    /// Zauzeto i nepostojeći ulaz: `Result` ih po kodu ne razlikuje.
    #[test]
    fn other_failures() {
        for (file, busy, missing) in [("main_result.rs", 1, 1), ("exit_code.rs", 3, 4)] {
            let dir = Dir::new(&format!("other_{file}"));
            let program = solution(&dir, file);
            assert_eq!(run(&program, &dir).0, missing);
            assert!(!dir.locked());
            // Tuđ katanac se ne briše.
            fs::write(dir.0.join("izvoz.lock"), "").unwrap();
            assert_eq!(run(&program, &dir).0, busy);
            assert!(dir.locked());
        }
    }

    /// Bez greške nema ni razlike.
    #[test]
    fn good_input_works_everywhere() {
        for file in ["with_exit.rs", "main_result.rs", "exit_code.rs"] {
            let dir = Dir::new(&format!("good_{file}"));
            let program = solution(&dir, file);
            fs::write(dir.0.join("ulaz.txt"), GOOD).unwrap();
            assert_eq!(run(&program, &dir), (0, String::new()));
            assert_eq!(dir.read("izvestaj.txt"), ALL);
            assert!(!dir.locked());
        }
    }

    /// `print!` ipak stigne: `exit` isprazni bafer standardnog izlaza,
    /// ali ne i `BufWriter` oko njega. Zato proba sa ispisom vara.
    #[test]
    fn exit_flushes_only_stdout_itself() {
        let dir = Dir::new("stdout");
        let program = small(
            &dir,
            r#"
            use std::io::{BufWriter, Write, stdout};
            fn main() {
                let mut out = BufWriter::new(stdout());
                write!(out, "drugi").unwrap();
                print!("prvi");
                std::process::exit(0);
            }"#,
        );
        let out = Command::new(program).output().unwrap();
        assert_eq!(out.stdout, b"prvi");
    }

    /// Pet završetaka: šta je pušteno, i sa kojim kodom.
    #[test]
    fn what_each_ending_runs() {
        let head = r#"struct D;
            impl Drop for D {
                fn drop(&mut self) { println!("drop"); }
            }"#;
        let cases = [
            ("() { let _d = D; std::process::exit(7) }", "", 7),
            // Blok se završi pre poziva, pa je čuvar već pušten.
            ("() { { let _d = D; } std::process::exit(7) }", "drop\n", 7),
            (
                "() -> std::process::ExitCode { let _d = D; 7.into() }",
                "drop\n",
                7,
            ),
            ("() -> Result<(), u8> { let _d = D; Err(7) }", "drop\n", 1),
            ("() { let _d = D; panic!() }", "drop\n", 101),
        ];
        let dir = Dir::new("endings");
        for (body, text, code) in cases {
            let program = small(&dir, &format!("{head}\nfn main{body}"));
            let out = Command::new(program).output().unwrap();
            assert_eq!(String::from_utf8_lossy(&out.stdout), text);
            assert_eq!(out.status.code(), Some(code), "{body}");
        }
    }

    /// Na Unix-u ostane samo donji bajt: 256 postane 0, dakle uspeh.
    #[cfg(unix)]
    #[test]
    fn exit_256_looks_like_success() {
        let dir = Dir::new("bajt");
        let program = small(&dir, "fn main() { std::process::exit(256) }");
        assert!(Command::new(program).status().unwrap().success());
    }

    /// Bafer veći od svega upisanog čeka do kraja; pun se prazni usput.
    #[test]
    fn big_reports_lose_only_the_tail() {
        let dir = Dir::new("velik");
        let program = solution(&dir, "with_exit.rs");
        let rows = "cigla 30\n".repeat(1000) + "crep x\n";
        fs::write(dir.0.join("ulaz.txt"), rows).unwrap();
        assert_eq!(run(&program, &dir).0, 2);
        let report = dir.read("izvestaj.txt");
        assert!(!report.is_empty() && report.len() < 1000 * "cigla: 30\n".len());
    }
}
