//! Generics and monomorphization: jedan zapis, a po jedna prevedena verzija za svaki tip.

pub mod calls;
pub mod headers;
pub mod tagged;
pub mod versions;

#[cfg(test)]
mod tests {
    use super::*;
    use std::mem::{align_of, offset_of, size_of, transmute_copy};
    use tagged::Tagged;

    #[test]
    fn page_example() {
        assert_eq!(versions::run(3), 18);
        assert_eq!(tagged::run(3), 24);
        assert_eq!(headers::run(3), 18);
        assert_eq!(calls::run(3), 66);
    }

    #[test]
    fn every_allowed_input() {
        for n in 1..=8u64 {
            assert_eq!(versions::run(n), 18);
            assert_eq!(tagged::run(n), 2 * n + 18);
            assert_eq!(headers::run(n as usize) as u64, 9 * (n - 1));
            assert_eq!(calls::run(n), 22 * n);
        }
    }

    /// Ista struktura u zapisu, a dve veličine i dva mesta polja `value`.
    #[test]
    fn one_struct_two_layouts() {
        assert_eq!((size_of::<Tagged<u8>>(), align_of::<Tagged<u8>>()), (2, 1));
        assert_eq!(
            (size_of::<Tagged<u64>>(), align_of::<Tagged<u64>>()),
            (16, 8)
        );
        assert_eq!(offset_of!(Tagged<u8>, value), 1);
        assert_eq!(offset_of!(Tagged<u64>, value), 8);
        assert_eq!((size_of::<Option<u8>>(), size_of::<Option<u64>>()), (2, 16));
    }

    /// Zaglavlje je isto i za vrlo velik element.
    #[test]
    #[cfg(target_pointer_width = "64")]
    fn the_vec_header_does_not_depend_on_t() {
        assert_eq!(size_of::<Vec<u8>>(), 24);
        assert_eq!(size_of::<Vec<u64>>(), 24);
        assert_eq!(size_of::<Vec<[u64; 100]>>(), 24);
        assert_eq!(size_of::<&dyn calls::Cost>(), 16);
        assert_eq!((size_of::<&u8>(), size_of::<&u64>()), (8, 8));
        assert_eq!((size_of::<Box<u8>>(), size_of::<Box<[u64; 100]>>()), (8, 8));
        for n in 1..=8 {
            assert_eq!(vec![7u8; n].capacity(), n);
            assert_eq!(vec![7u64; n].capacity(), n);
        }
    }

    /// Redosled polja u zaglavlju nije obećan. Ako test padne posle
    /// nadogradnje, treba ispraviti sliku, a ne kod.
    #[test]
    #[cfg(target_pointer_width = "64")]
    fn header_order_chosen_by_this_compiler() {
        let mut small: Vec<u8> = Vec::with_capacity(5);
        small.extend([1, 2, 3]);
        let mut large: Vec<u64> = Vec::with_capacity(5);
        large.extend([1, 2, 3]);
        // SAFETY: Vec je 24 bajta, sva upisana, a kopija se samo čita.
        let (s, l): ([usize; 3], [usize; 3]) =
            unsafe { (transmute_copy(&small), transmute_copy(&large)) };
        assert_eq!(s, [5, small.as_ptr() as usize, 3]);
        assert_eq!(l, [5, large.as_ptr() as usize, 3]);
    }
}

/// Tvrdnje o verzijama, proverene na onome što `rustc` zaista napravi.
#[cfg(all(test, target_arch = "x86_64", target_os = "linux"))]
mod compiler_output {
    use std::{env, fs, process::Command};

    /// Prevede izvor i vrati njegove funkcije: ime i asemblerski redovi.
    /// U v0 imenima `h` je `u8`, `x` je `i64`, a `y` je `u64`.
    fn functions(tag: &str, source: &str, opt: u8) -> Vec<(String, String)> {
        let base = format!("generics_{tag}_{}", std::process::id());
        let (rs, out) = (
            env::temp_dir().join(format!("{base}.rs")),
            env::temp_dir().join(format!("{base}.s")),
        );
        fs::write(&rs, source).unwrap();
        let done = Command::new(env::var("RUSTC").unwrap_or("rustc".into()))
            .args(["--edition", "2021", "--crate-type", "lib", "--emit", "asm"])
            .args(["--crate-name", "page", "-C", "symbol-mangling-version=v0"])
            .args(["-C", &format!("opt-level={opt}"), "-o"])
            .args([&out, &rs])
            .status();
        let asm = fs::read_to_string(&out);
        let _ = fs::remove_file(&rs);
        let _ = fs::remove_file(&out);
        assert!(done.unwrap().success());
        let mut all: Vec<(String, String)> = Vec::new();
        for line in asm.unwrap().lines() {
            match line.strip_suffix(':') {
                Some(name) if name.starts_with("_R") => {
                    all.push((name.to_string(), String::new()));
                }
                _ => {
                    if let Some((_, body)) = all.last_mut() {
                        body.push_str(line);
                        body.push('\n');
                    }
                }
            }
        }
        all
    }

    /// Tela svih verzija funkcije `name` iz ovog paketa.
    fn versions<'a>(all: &'a [(String, String)], name: &str) -> Vec<(&'a str, &'a str)> {
        let part = format!("4page{}{name}", name.len());
        all.iter()
            .filter_map(|(n, body)| {
                let start = n.find(&part)? + part.len();
                Some((&n[start..], body.split(".Lfunc_end").next()?))
            })
            .collect()
    }

    /// Jedan zapis, dve funkcije, i dva okvira različite veličine.
    #[test]
    fn one_function_two_versions_two_frames() {
        let all = functions("versions", include_str!("versions.rs"), 0);
        let found = versions(&all, "pair_size");
        assert_eq!(found.len(), 2);
        assert!(found[0].0.starts_with('h') && found[1].0.starts_with('y'));
        // Verzija za u8 zauzme 8 bajtova, a ona za u64 zauzme 24.
        assert!(found[0].1.contains("pushq\t%rax"));
        assert!(!found[0].1.contains("subq"));
        assert!(found[1].1.contains("subq\t$24, %rsp"));
    }

    /// `t.value` je u jednoj verziji bajt na mestu 1, a u drugoj osam
    /// bajtova od mesta 8.
    #[test]
    fn the_same_field_is_read_from_two_places() {
        let all = functions("tagged", include_str!("tagged.rs"), 0);
        let found = versions(&all, "value_of");
        assert_eq!(found.len(), 2);
        assert!(found[0].1.contains("movb\t1(%rdi)"));
        assert!(found[1].1.contains("movq\t8(%rdi)"));
    }

    /// Generička verzija zove funkciju po imenu, a `dyn` po adresi koju
    /// pročita iz tabele.
    #[test]
    fn a_direct_call_and_a_call_through_the_table() {
        let all = functions("calls", include_str!("calls.rs"), 0);
        let direct = versions(&all, "direct");
        assert_eq!(direct.len(), 2);
        for (_, body) in direct {
            assert!(body.contains("4cost"));
        }
        let through = versions(&all, "through");
        assert_eq!(through.len(), 1);
        assert!(through[0].1.contains("callq\t*24(%rsi)"));
        assert!(!through[0].1.contains("4cost"));
    }

    /// Deo za Vec koji ne zavisi od T std drži u jednoj funkciji.
    #[test]
    fn vec_shares_the_part_without_t() {
        let all = functions("headers", include_str!("headers.rs"), 0);
        assert_eq!(versions(&all, "last_at").len(), 2);
        let has = |part: &str| all.iter().filter(|(n, _)| n.contains(part)).count();
        assert_eq!(has("11RawVecInner16with_capacity_in"), 1);
        assert_eq!(has("3vec9from_elem"), 2);
    }

    /// Verzija nastaje po tipu, a ne po pozivu; bez poziva je nema.
    /// Sa optimizacijom se dve iste spoje u jednu.
    #[test]
    fn versions_follow_types_and_equal_ones_can_merge() {
        let source = "
            #[inline(never)]
            fn middle<T: Copy>(v: &[T]) -> T { v[v.len() / 2] }
            pub fn unused<T: Copy>(x: T) -> T { x }
            pub fn run(a: &[u64], b: &[i64], c: &[u8]) -> (u64, u64, i64, u8) {
                (middle(a), middle(&a[1..]), middle(b), middle(c))
            }";
        let plain = functions("plain", source, 0);
        assert_eq!(versions(&plain, "middle").len(), 3);
        assert_eq!(versions(&plain, "unused").len(), 0);
        let fast = functions("fast", source, 3);
        assert_eq!(versions(&fast, "middle").len(), 2);
    }

    /// Male verzije se sa optimizacijom ugrade u `run` i nestanu.
    #[test]
    fn small_versions_are_inlined() {
        let all = functions("inlined", include_str!("calls.rs"), 3);
        assert_eq!(versions(&all, "direct").len(), 0);
    }
}
