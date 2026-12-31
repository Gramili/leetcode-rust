//! Arguments in registers: koji argumenti i rezultati uopšte ne stignu do stack-a.
//!
//! Kad je argumenata mnogo, struktura i pogled na nju daju jednu adresu umesto sedam vrednosti:
//! ```
//! struct Week {
//!     days: [u32; 7],
//! }
//! fn total(week: &Week) -> u32 {
//!     week.days.iter().sum()
//! }
//! let week = Week { days: [4, 5, 6, 7, 8, 9, 10] };
//! assert_eq!(total(&week), 49);
//! assert_eq!(size_of_val(&&week), size_of::<usize>());
//! ```

pub mod address;
pub mod fields;
pub mod numbers;
pub mod seventh;
pub mod survivor;

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn page_example() {
        for n in 1..=9 {
            assert_eq!(numbers::run(n), 2 * n + 7);
            assert_eq!(survivor::run(n), 9 * n + 5);
            assert_eq!(seventh::run(n), 9 * n + 32);
            assert_eq!(fields::run(n.into()), 3 * u64::from(n));
            assert_eq!(address::run(n), 5 * n + 5);
        }
    }

    #[test]
    #[cfg(target_pointer_width = "64")]
    fn sizes_on_the_page() {
        assert_eq!(size_of::<fields::Floor>(), 16);
        assert_eq!(size_of::<fields::Room>(), 24);
        assert_eq!(size_of::<&str>(), 16);
        assert_eq!(size_of::<Option<u32>>(), 8);
        assert_eq!(size_of::<[u32; 2]>(), 8);
        assert_eq!(size_of::<[u32; 4]>(), 16);
        assert_eq!(size_of::<Vec<u32>>(), 24);
    }

    /// Ono što stranica tvrdi o prevedenom programu. Jezik to ne obećava: ako posle novog
    /// izdanja test padne, slike i tekst treba uporediti sa novim asemblerom.
    #[cfg(all(target_arch = "x86_64", target_os = "linux"))]
    mod assembly {
        use std::process::Command;

        /// Prevede izvor i vrati asembler.
        fn compile(name: &str, code: &str, flags: &[&str]) -> String {
            let dir = std::env::temp_dir().join(format!("ra_{}_{name}", std::process::id()));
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

        fn has(code: &[String], line: &str) -> bool {
            code.iter().any(|l| l == line)
        }

        /// Prvi program: funkcija bez ijednog pristupa memoriji. Bez `-O` isti `half` ima mesto.
        #[test]
        fn two_numbers_never_touch_the_stack() {
            let source = include_str!("numbers.rs");
            let fast = compile("numbers", source, &["-O"]);
            let border = body(&fast, "border");
            let want = ["leal (%rdi,%rsi), %eax", "addl %eax, %eax", "retq"];
            assert_eq!(border, want);
            let run = body(&fast, "run");
            assert!(has(&run, "movl $3, %esi") && has(&run, "incl %eax"));

            let slow = compile("numbers_debug", source, &[]);
            let border = body(&slow, "border");
            assert!(has(&border, "movl %edi, 4(%rsp)"));
        }

        /// Drugi program: `n` prelazi u `ebx`, a tuđi `rbx` na stack.
        #[test]
        fn a_value_kept_across_a_call() {
            let asm = compile("survivor", include_str!("survivor.rs"), &["-O"]);
            let run = body(&asm, "run");
            assert_eq!(run[..2], ["pushq %rbx", "movl %edi, %ebx"]);
            assert_eq!(run[3..], ["subl %ebx, %eax", "popq %rbx", "retq"]);
        }

        /// Treći program: šest registara, a sedmi broj ide na stack.
        #[test]
        fn the_seventh_goes_through_memory() {
            let asm = compile("seventh", include_str!("seventh.rs"), &["-O"]);
            let run = body(&asm, "run");
            for (i, to) in ["%esi", "%edx", "%ecx", "%r8d", "%r9d"].iter().enumerate() {
                assert!(has(&run, &format!("leal {}(%rdi), {to}", i + 1)));
            }
            assert!(has(&run, "movl %eax, (%rsp)"));
            assert!(has(&body(&asm, "week"), "addl 8(%rsp), %r9d"));
        }

        /// Četvrti program: dva polja u dva registra, a tri preko adrese.
        #[test]
        fn two_fields_fit_and_three_do_not() {
            let asm = compile("fields", include_str!("fields.rs"), &["-O"]);
            let area = body(&asm, "area");
            assert_eq!(area, ["movq %rdi, %rax", "imulq %rsi, %rax", "retq"]);
            let space = body(&asm, "space");
            assert_eq!(space[0], "movq 8(%rdi), %rax");
            let run = body(&asm, "run");
            assert!(has(&run, "movq %rbx, (%rsp)") && has(&run, "movq %rsp, %rdi"));
            assert!(has(&run, "movq %rax, %r14") && has(&run, "subq $24, %rsp"));
        }

        /// Peti program: `price` je na stack-u samo zbog `&`, a `fee` je deo naredbe.
        #[test]
        fn an_address_needs_a_place() {
            let source = include_str!("address.rs");
            let run = body(&compile("address", source, &["-O"]), "run");
            assert!(has(&run, "movl %eax, 4(%rsp)") && has(&run, "leaq 4(%rsp), %rdi"));
            assert!(has(&run, "addl $5, %eax"));
            // Isti program bez & ne piše ništa u svoj okvir.
            let by_value = source
                .replace("look(&price)", "look(price)")
                .replace("price: &u32", "price: u32")
                .replace("*price / 2", "price / 2");
            let run = body(&compile("by_value", &by_value, &["-O"]), "run");
            assert!(!run.iter().any(|l| l.contains("(%rsp)")), "{run:?}");
        }

        const TWICE: &str = "
            #[derive(Clone, Copy)] pub struct Room { pub w: u64, pub h: u64, pub d: u64 }
            #[inline(never)] pub fn grow(r: &mut Room) { r.w *= r.h; r.h += r.w; }
            #[inline(never)] pub fn writes(mut r: Room) -> u64 { grow(&mut r); r.w * r.d }
            #[inline(never)] pub fn reads(r: Room) -> u64 { r.w * r.h * r.d }
            #[inline(never)] pub fn keep(r: &Room) -> u64 { r.w }
            pub fn over_reads(n: u64) -> u64 {
                let r = Room { w: n, h: 2, d: 3 };
                reads(r) + keep(&r)
            }
            pub fn over_writes(n: u64) -> u64 {
                let r = Room { w: n, h: 2, d: 3 };
                writes(r) + keep(&r)
            }
        ";

        /// Soba treba i posle poziva: druga nastane samo kad funkcija u svoju piše.
        #[test]
        fn a_copy_only_when_the_callee_writes() {
            let asm = compile("twice", TWICE, &["-O"]);
            assert!(has(&body(&asm, "over_reads"), "subq $24, %rsp"));
            assert!(has(&body(&asm, "over_writes"), "subq $64, %rsp"));
        }

        /// Osam vrednosti treba i posle poziva, a sačuvanih registara nema toliko.
        #[test]
        fn too_many_values_to_keep() {
            let code = "
                #[inline(never)] pub fn cost(n: u32) -> u32 { n * 3 }
                pub fn many(n: u32) -> u32 {
                    let (a, b) = (n * n, n * 7);
                    let c = a * b ^ a;
                    let d = c * 3 ^ b;
                    let e = d * d ^ c;
                    let f = e * 5 ^ d;
                    let g = f * f ^ e;
                    let h = g * 3 ^ f;
                    let x = cost(n);
                    let low = a * x ^ b * (x + 1) ^ c * (x + 2) ^ d * (x + 3);
                    low ^ e * (x + 4) ^ f * (x + 5) ^ g * (x + 6) ^ h * (x + 7)
                }
            ";
            let many = body(&compile("crowded", code, &["-O"]), "many");
            let call = many.iter().position(|l| l.starts_with("call")).unwrap();
            let kept = |l: &String| l.starts_with("movl") && l.ends_with("(%rsp)");
            assert!(many[..call].iter().any(kept), "{many:?}");
        }

        const KINDS: &str = "
            #[inline(never)] pub fn t_ref(x: &u64) -> u64 { *x }
            #[inline(never)] pub fn t_str(s: &str) -> usize { s.as_ptr() as usize + s.len() }
            #[inline(never)] pub fn t_opt(x: Option<u32>) -> u32 { x.unwrap_or(9) }
            #[inline(never)] pub fn t_two(x: [u32; 2]) -> u32 { x[0] + x[1] }
            #[inline(never)] pub fn t_four(x: [u32; 4]) -> u32 { x[0] + x[3] }
            #[inline(never)] pub fn t_own(x: Vec<u32>) -> usize { x.len() }
            #[inline(never)] pub fn t_mix(a: u32, b: f64, c: u32) -> f64 { b + (a + c) as f64 }
        ";

        /// Tabela na kraju stranice. `(%rdi` znači da je stigla adresa.
        #[test]
        fn the_table_of_kinds() {
            let asm = compile("kinds", KINDS, &["-O"]);
            let text = |name| body(&asm, name).join("\n");
            assert!(text("t_str").contains("(%rdi,%rsi)"));
            assert!(text("t_opt").contains("%dil") && text("t_opt").contains("%esi"));
            assert!(!text("t_two").contains("(%rdi)"));
            assert!(text("t_four").contains("(%rdi)"));
            assert!(text("t_own").contains("(%rdi)"));
            // Razlomljeni broj ne troši mesto celih: a i c su prvi i drugi.
            let mix = text("t_mix");
            assert!(mix.contains("addl %esi, %edi") && mix.contains("%xmm0"));
        }
    }
}
