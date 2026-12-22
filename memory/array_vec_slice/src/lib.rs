//! Array, Vec and boxed slice: isti brojevi u tri oblika, i pogled koji radi sa svakim.
//!
//! Dužina niza je deo tipa, pa se tri broja ne mogu upisati u `[i32; 4]`:
//!
//! ```compile_fail,E0308
//! let a: [i32; 4] = [4, 7, 9];
//! ```
//!
//! Ni `Vec` nije niz, ma koliko elemenata imao:
//!
//! ```compile_fail,E0308
//! let a: [i32; 4] = vec![4, 7, 9, 2];
//! ```

pub mod array;
pub mod boxed;
pub mod spare;
pub mod views;

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn page_example() {
        let nums = [4, 7, 9, 2];
        assert_eq!(array::run(nums), "[4, 7, 9, 2] [0, 7, 9, 2]");
        assert_eq!(spare::run(nums), "5 6");
        assert_eq!(boxed::run(nums), "24 16");
        assert_eq!(views::run(nums), "22 16 22");
    }

    /// Tabela sa stranice: šta je na stack-u.
    #[test]
    #[cfg(target_pointer_width = "64")]
    fn sizes_on_the_stack() {
        assert_eq!(size_of::<[i32; 4]>(), 16);
        assert_eq!(size_of::<[i32; 1000]>(), 4000);
        assert_eq!(size_of::<Vec<i32>>(), 24);
        assert_eq!(size_of::<Box<[i32]>>(), 16);
        assert_eq!(size_of::<&[i32]>(), 16);
        // Dužina je u tipu, pa je ovakav pogled samo adresa.
        assert_eq!(size_of::<&[i32; 4]>(), 8);
        assert_eq!(size_of::<Box<[i32; 4]>>(), 8);
        assert_eq!(size_of::<Box<str>>(), 16);
    }

    /// Redosled delova sa trake bajtova. Nije obećan: ako test padne posle
    /// nadogradnje prevodioca, treba ispraviti sliku, a ne kod.
    #[test]
    #[cfg(target_pointer_width = "64")]
    fn parts_in_the_order_of_this_compiler() {
        let mut v: Vec<i32> = Vec::with_capacity(6);
        v.extend([4, 7, 9, 2]);
        // SAFETY: Vec je tri inicijalizovana broja od po 8 bajtova.
        let words: [usize; 3] = unsafe { std::mem::transmute_copy(&v) };
        assert_eq!(words, [6, v.as_ptr() as usize, 4]);
        let b = v.into_boxed_slice();
        // SAFETY: Box<[i32]> i &[i32] su adresa i dužina.
        let words: [usize; 2] = unsafe { std::mem::transmute_copy(&b) };
        assert_eq!(words, [b.as_ptr() as usize, 4]);
        let part = &b[1..3];
        let words: [usize; 2] = unsafe { std::mem::transmute_copy(&part) };
        assert_eq!(words, [b.as_ptr() as usize + 4, 2]);
    }

    #[test]
    fn capacities() {
        let mut v = Vec::with_capacity(6);
        v.extend([4, 7, 9, 2]);
        assert_eq!((v.len(), v.capacity()), (4, 6));
        let before = v.as_ptr();
        v.push(9);
        assert_eq!((v.as_ptr(), v.capacity()), (before, 6));
        assert_eq!(v.into_boxed_slice().into_vec().capacity(), 5);
    }

    /// Kad praznog mesta nema, u oba smera se menja samo ono na stack-u.
    #[test]
    fn a_full_vec_keeps_its_place() {
        let v = vec![4, 7, 9, 2];
        let before = v.as_ptr();
        let b = v.into_boxed_slice();
        assert_eq!(b.as_ptr(), before);
        let v = b.into_vec();
        assert_eq!((v.as_ptr(), v.capacity()), (before, 4));
    }

    /// Smanjivanje na mestu zavisi od dodeljivača memorije; ovde se
    /// proverava ono što je nacrtano.
    #[test]
    #[cfg(all(target_os = "linux", target_env = "gnu"))]
    fn shrinks_in_place_here() {
        let mut v = Vec::with_capacity(6);
        v.extend([4, 7, 9, 2]);
        let before = v.as_ptr();
        let b = v.into_boxed_slice();
        assert_eq!(b.as_ptr(), before);
    }

    /// Elementi boxed slice-a smeju da se menjaju, samo dužina ne.
    #[test]
    fn a_boxed_slice_can_be_changed_in_place() {
        let mut b: Box<[i32]> = Box::from([4, 7, 9, 2]);
        b[0] = 1;
        b.sort();
        assert_eq!(*b, [1, 2, 7, 9]);
        let direct: Box<[i32]> = (1..=3).collect();
        assert_eq!(*direct, [1, 2, 3]);
    }

    /// Iz isečka se niz dobija tek proverom dužine dok program radi.
    #[test]
    fn a_slice_becomes_an_array_if_the_length_fits() {
        let v = [4, 7, 9, 2];
        assert_eq!(<[i32; 4]>::try_from(&v[..]).unwrap(), [4, 7, 9, 2]);
        assert!(<[i32; 3]>::try_from(&v[..]).is_err());
    }
}
