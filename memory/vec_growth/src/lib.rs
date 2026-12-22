//! Vec growth and reallocation: kad niz mora da se preseli.

pub mod growing;
pub mod reserved;

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn page_example() {
        assert_eq!(growing::run(5), 1);
        assert_eq!(reserved::run(5), 0);
        assert_eq!(growing::run(9), 2);
    }

    /// Kapaciteti sa slike. Nisu obećani dokumentacijom, pa ih test čuva.
    #[test]
    fn capacities() {
        let mut v = Vec::new();
        let mut seen = vec![v.capacity()];
        for x in 1..=9i32 {
            v.push(x);
            if seen.last() != Some(&v.capacity()) {
                seen.push(v.capacity());
            }
        }
        assert_eq!(seen, [0, 4, 8, 16]);
    }

    /// Udvostručavanje: broj prepisanih ostaje manji od 2n.
    #[test]
    fn copied_less_than_twice() {
        let mut v = Vec::new();
        let mut copied = 0;
        for x in 0..100_000i32 {
            if v.len() == v.capacity() {
                copied += v.len();
            }
            v.push(x);
        }
        assert!(copied < 200_000);
    }

    #[test]
    fn exact_capacity() {
        for n in 1..=9 {
            assert_eq!(Vec::<i32>::with_capacity(n).capacity(), n);
        }
    }

    /// Opseg zna svoju dužinu, pa `collect` traži tačno toliko.
    #[test]
    fn collect_is_exact() {
        for n in 1..=9 {
            let mut v: Vec<i32> = (1..=n).collect();
            assert_eq!(v.capacity(), n as usize);
            v.push(0);
            assert_eq!(v.capacity(), (2 * n as usize).max(4));
        }
    }
}
