//! Safe wrapper around unsafe: dva dela istog niza, oba za menjanje.
//! `unsafe` bez uslova, omotač sa proverom, tip sa privatnim poljem i
//! gotova funkcija iz biblioteke.
//!
//! Bez `unsafe` kompajler odbija, jer mesta u nizu ne razlikuje:
//!
//! ```compile_fail,E0499
//! fn split(data: &mut [u32], mid: usize) -> (&mut [u32], &mut [u32]) {
//!     (&mut data[..mid], &mut data[mid..])
//! }
//! ```
//!
//! Funkcija sa uslovom ne može da se pozove slučajno:
//!
//! ```compile_fail,E0133
//! use pat_safe_unsafe::checked::split_unchecked;
//! split_unchecked(&mut [1, 2, 3], 1);
//! ```
//!
//! Spolja se uslov ne može pokvariti, jer su polja privatna:
//!
//! ```compile_fail,E0616
//! use pat_safe_unsafe::guarded::Halves;
//! let mut data = [1, 2, 3];
//! let mut halves = Halves::new(&mut data, 1).unwrap();
//! halves.mid = 9;
//! ```
//!
//! ...ni zaobići `new`:
//!
//! ```compile_fail,E0451
//! use pat_safe_unsafe::guarded::Halves;
//! let halves = Halves { data: &mut [1, 2, 3], mid: 9 };
//! ```
//!
//! U istom modulu može, i to bez reči `unsafe`. Ovo se prevodi:
//!
//! ```
//! #![forbid(unsafe_code)]
//! struct Halves<'a> { data: &'a mut [u32], mid: usize }
//! impl Halves<'_> {
//!     fn skip(&mut self, n: usize) { self.mid += n; }
//! }
//! let mut halves = Halves { data: &mut [1, 2, 3], mid: 1 };
//! halves.skip(8);
//! assert!(halves.mid > halves.data.len()); // uslov više ne važi
//! ```

pub mod checked;
pub mod guarded;
pub mod ready_made;
pub mod unchecked;

#[cfg(test)]
mod tests {
    use super::{checked, guarded, ready_made, unchecked};

    #[test]
    fn page_example() {
        // Ispravna podela: sva četiri rade isto.
        let start = [3, 1, 4, 1, 5];
        let want = [7, 2, 0, 0, 5];
        let mut a = start;
        unchecked::pour_halves(&mut a, 2);
        let mut b = start;
        checked::pour_halves(&mut b, 2);
        let (mut c, mut d) = (start, start);
        assert!(guarded::pour_halves(&mut c, 2));
        assert!(ready_made::pour_halves(&mut d, 2));
        assert_eq!([a, b, c, d], [want; 4]);

        // Podela van niza. `unchecked` se ovde namerno ne poziva.
        assert!(!guarded::pour_halves(&mut c, 7));
        assert!(!ready_made::pour_halves(&mut d, 7));
        assert_eq!([c, d], [want; 2]);
    }

    #[test]
    #[should_panic(expected = "mid je preveliko")]
    fn checked_panics_before_touching_memory() {
        checked::pour_halves(&mut [3, 1, 4, 1, 5], 7);
    }

    /// Obe ivice su dozvoljene: jedan deo je tada prazan.
    #[test]
    fn edges() {
        for mid in [0, 3] {
            let mut data = [1, 2, 3];
            let (left, right) = checked::split(&mut data, mid);
            assert_eq!((left.len(), right.len()), (mid, 3 - mid));
            assert!(guarded::pour_halves(&mut data, mid));
            assert_eq!(data, [1, 2, 3]);
        }
        assert!(ready_made::pour_halves(&mut [], 0));
        assert!(!ready_made::pour_halves(&mut [], 1));
    }

    #[test]
    fn advance_keeps_the_condition() {
        let mut data = [1, 2, 3];
        let mut halves = guarded::Halves::new(&mut data, 1).unwrap();
        assert!(halves.advance() && halves.advance());
        assert!(!halves.advance());
        let (left, right) = halves.parts();
        assert_eq!((left.len(), right.len()), (3, 0));
    }

    /// Omotač i biblioteka daju iste delove, na svakom mestu podele.
    #[test]
    fn same_as_std() {
        for len in 0..12_u32 {
            for mid in 0..=len as usize {
                let mut a: Vec<u32> = (0..len).collect();
                let mut b = a.clone();
                assert_eq!(checked::split(&mut a, mid), b.split_at_mut(mid));
                checked::pour_halves(&mut a, mid);
                ready_made::pour_halves(&mut b, mid);
                assert_eq!(a, b);
            }
        }
    }
}
