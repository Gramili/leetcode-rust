//! Vec of Strings: heap u dva nivoa.

pub mod building;
pub mod cloning;
pub mod taking;

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn page_example() {
        assert_eq!(building::run(&["ana", "ivo"]), 6);
        assert_eq!(taking::run(&["ana", "ivo"]), "ana 2");
        assert_eq!(cloning::run(&["ana", "ivo"]), "ana+ivo");
    }

    /// `collect` zna broj elemenata, pa niz nema praznih mesta.
    #[test]
    fn collect_is_exact() {
        for n in 1..=3 {
            let v: Vec<String> = ["a", "bb", "ccc"][..n]
                .iter()
                .map(|w| w.to_string())
                .collect();
            assert_eq!(v.capacity(), n);
            assert!(v.iter().all(|s| s.capacity() == s.len()));
        }
    }

    /// Iznošenje ne dira slova, a ostatak ne drži memoriju.
    #[test]
    fn take_leaves_an_empty_string() {
        let mut v = [String::from("ana")];
        let before = v[0].as_ptr();
        let first = std::mem::take(&mut v[0]);
        assert_eq!(first.as_ptr(), before);
        assert_eq!((v[0].len(), v[0].capacity()), (0, 0));
    }

    /// Kopija niza ima i svoja slova.
    #[test]
    fn clone_is_deep() {
        let v = vec![String::from("ana")];
        let copy = v.clone();
        assert_ne!(v[0].as_ptr(), copy[0].as_ptr());
    }
}
