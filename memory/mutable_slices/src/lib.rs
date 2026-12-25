//! Mutable sub-slices: dva prava pisanja u isti blok, bez preklapanja.
//!
//! Dva opsega istog niza, iako se ne preklapaju:
//! ```compile_fail,E0499
//! let mut v = vec![4, 7, 9, 2];
//! let left = &mut v[..2];
//! let right = &mut v[2..];
//! left[0] += right[0];
//! ```
//! Isto važi i za običan niz sa brojevima upisanim u kod:
//! ```compile_fail,E0499
//! let mut a = [4, 7, 9, 2];
//! let left = &mut a[..2];
//! let right = &mut a[2..];
//! left[0] += right[0];
//! ```
//! Dok delovi žive, ceo niz čeka:
//! ```compile_fail,E0499
//! let mut v = vec![4, 7, 9, 2];
//! let (left, _right) = v.split_at_mut(2);
//! v.push(5);
//! left[0] = 0;
//! ```

pub mod by_index;
pub mod halves;
pub mod pieces;
pub mod two_threads;

#[cfg(test)]
mod tests {
    use super::*;
    use std::mem::size_of;

    const NUMS: [i32; 5] = [4, 7, 9, 2, 5];

    #[test]
    fn page_example() {
        assert_eq!(halves::run(&NUMS), "[13, 7, 0, 2, 5]");
        assert_eq!(pieces::run(&NUMS), "[9, 2, 4, 7, 0]");
        assert_eq!(by_index::run(&NUMS), "[0, 7, 9, 2, 9]");
        assert_eq!(by_index::run(&[5, 1, 2, 3, 4]), "isto mesto");
        assert_eq!(two_threads::run(&NUMS), "[4, 7, 2, 5, 9]");
    }

    /// Adresa i dužina. Desni deo počinje tačno gde se levi završava.
    #[test]
    #[cfg(target_pointer_width = "64")]
    fn two_views_into_one_block() {
        assert_eq!(size_of::<&mut [i32]>(), 16);
        let mut v = NUMS.to_vec();
        assert_eq!(v.capacity(), 5);
        let start = v.as_ptr();
        let (left, right) = v.split_at_mut(2);
        assert_eq!((left.len(), right.len()), (2, 3));
        assert_eq!(left.as_ptr(), start);
        assert_eq!(left.as_ptr_range().end, right.as_ptr());
        assert_eq!(right.as_ptr() as usize - start as usize, 8);
        assert_eq!(v.as_ptr(), start);
    }

    /// Mesto podele sme da bude i 0 i dužina, a preko nje je panika.
    #[test]
    fn where_a_split_may_be() {
        let mut v = NUMS.to_vec();
        assert_eq!(v.split_at_mut(0).0, []);
        assert_eq!(v.split_at_mut(5).1, []);
        assert!(v.split_at_mut_checked(6).is_none());
    }

    #[test]
    #[should_panic(expected = "mid > len")]
    fn a_split_past_the_end_panics() {
        let _ = NUMS.to_vec().split_at_mut(6);
    }

    /// Komadi su po dva, osim poslednjeg; iterator zna koliko ih ima još.
    #[test]
    fn the_last_piece_may_be_shorter() {
        let mut v = NUMS.to_vec();
        let mut parts = v.chunks_mut(2);
        assert_eq!(parts.len(), 3);
        let a = parts.next().unwrap();
        assert_eq!(parts.len(), 2);
        let all: Vec<_> = parts.collect();
        assert_eq!((a, all[1].len()), (&mut [4, 7][..], 1));
        assert_eq!(v.chunks_exact_mut(2).into_remainder(), [5]);
    }

    /// Dva razloga za odbijanje: isto mesto i mesto van niza.
    #[test]
    fn why_places_are_refused() {
        use std::slice::GetDisjointMutError::*;
        let mut v = NUMS.to_vec();
        let same = v.get_disjoint_mut([1, 1]).unwrap_err();
        assert_eq!(same, OverlappingIndices);
        let out = v.get_disjoint_mut([0, 5]).unwrap_err();
        assert_eq!(out, IndexOutOfBounds);
        // Primaju se i opsezi.
        let [a, b] = v.get_disjoint_mut([0..2, 3..5]).unwrap();
        a[0] += b[1];
        assert_eq!(v[0], 9);
    }

    /// Kraća pozajmica: deo dela, a posle nje opet ceo deo.
    #[test]
    fn a_part_can_be_split_again() {
        let mut v = NUMS.to_vec();
        let (_, right) = v.split_at_mut(2);
        let (a, b) = right.split_at_mut(1);
        std::mem::swap(&mut a[0], &mut b[1]);
        right[1] = 0;
        assert_eq!(v, [4, 7, 5, 0, 9]);
    }

    /// Kad se delovi više ne koriste, ceo niz je opet slobodan.
    #[test]
    fn the_whole_comes_back() {
        let mut v = NUMS.to_vec();
        let (left, right) = v.split_at_mut(2);
        left[0] = right[0];
        v.push(1);
        assert_eq!(v, [9, 7, 9, 2, 5, 1]);
    }
}
