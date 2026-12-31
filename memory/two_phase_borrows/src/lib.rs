//! Two-phase borrows: zašto `v.push(v.len())` prolazi, a duži zapis ne.
//!
//! Pozajmica sa svojim imenom važi odmah, i nije u dva koraka:
//! ```compile_fail,E0502
//! let mut v = vec![4, 7];
//! let r = &mut v;
//! r.push(v.len());
//! ```
//! Ni napisano `&mut` u tuđoj funkciji:
//! ```compile_fail,E0502
//! let mut v = vec![4, 7];
//! let old = std::mem::replace(&mut v, vec![v.len()]);
//! println!("{old:?}");
//! ```
//! Kroz čuvara `RefMut` prvo mora da se pozove `deref_mut`:
//! ```compile_fail,E0502
//! use std::cell::RefCell;
//! let cell = RefCell::new(vec![4, 7]);
//! let mut v = cell.borrow_mut();
//! v.push(v.len());
//! ```
//! Isto i kroz čuvara brave:
//! ```compile_fail,E0502
//! use std::sync::Mutex;
//! let lock = Mutex::new(vec![4, 7]);
//! let mut v = lock.lock().unwrap();
//! v.push(v.len());
//! ```
//! Upis po indeksu kod `Vec`-a ide kroz `index_mut`:
//! ```compile_fail,E0502
//! let mut v = vec![4, 7];
//! v[v.len() - 1] = 5;
//! ```
//! `get_mut` je metoda isečka, kao i `swap`:
//! ```compile_fail,E0502
//! let mut v = vec![4, 7];
//! *v.get_mut(v.len() - 1).unwrap() = 5;
//! ```
//! Metoda koja vrati `&mut` drži ceo `self`:
//! ```compile_fail,E0502
//! struct Shop {
//!     items: Vec<usize>,
//! }
//! impl Shop {
//!     fn items(&mut self) -> &mut Vec<usize> {
//!         &mut self.items
//!     }
//!     fn next(&self) -> usize {
//!         self.items.len()
//!     }
//!     fn add(&mut self) {
//!         self.items().push(self.next());
//!     }
//! }
//! ```
//! Tekst dodat samom sebi:
//! ```compile_fail,E0502
//! let mut s = String::from("ha");
//! s.push_str(&s);
//! ```

pub mod number_first;
pub mod working;

#[cfg(test)]
mod tests {
    use super::*;
    use std::cell::RefCell;

    #[test]
    fn page_example() {
        assert_eq!(working::run(&[4, 7, 2]), "[4, 7, 2, 3]");
        assert_eq!(number_first::run(&[4, 7, 2]), "[2, 7, 4, 3]");
        assert_eq!(number_first::run(&[9]), "[9, 1]");
    }

    /// Kapaciteti sa slike: `push` i `extend` uz pun niz.
    #[test]
    fn a_full_vec_grows() {
        for n in 1..=5 {
            let mut v = vec![1_usize; n].as_slice().to_vec();
            assert_eq!(v.capacity(), n);
            v.push(v.len());
            assert_eq!(v.capacity(), (2 * n).max(4));

            let mut w = vec![1_usize; n].as_slice().to_vec();
            w.extend_from_within(..);
            assert_eq!(w.capacity(), (2 * n).max(4));
        }
    }

    /// Kroz `r: &mut Vec` prolazi, ako i argument ide kroz `r`.
    #[test]
    fn through_the_same_borrow() {
        fn add(v: &mut Vec<usize>) {
            v.push(v.len());
            // I bez tačke: v je već &mut, pa se ovde samo pozajmi kraće.
            Vec::push(v, v.len());
        }
        let mut v = vec![4, 7];
        let r = &mut v;
        r.push(r.len());
        add(r);
        assert_eq!(v, [4, 7, 2, 3, 4]);
    }

    /// Metode samog `Vec`-a primaju argument koji ga čita.
    #[test]
    fn own_methods_read_first() {
        let mut v = vec![4, 7, 2];
        v.insert(v.len(), 9);
        v.truncate(v.len() - 1);
        v.push(v[0]);
        v[0] = v.len();
        v[1] += v.len();
        assert_eq!(v, [4, 11, 2, 4]);
        v.extend(v.clone());
        assert_eq!(v.len(), 8);
    }

    /// Na isečku `swap` nema šta da pretvara, pa prolazi.
    #[test]
    fn swap_on_a_slice() {
        fn ends(v: &mut [usize]) {
            v.swap(0, v.len() - 1);
        }
        let mut v = vec![4, 7, 2];
        ends(&mut v);
        assert_eq!(v, [2, 7, 4]);
    }

    /// Običan `&mut` izvučen iz čuvara vraća kratak zapis.
    #[test]
    fn a_plain_borrow_out_of_the_guard() {
        let cell = RefCell::new(vec![4, 7]);
        let mut guard = cell.borrow_mut();
        let v = &mut *guard;
        v.push(v.len());
        assert_eq!(*v, [4, 7, 2]);
    }

    /// Dopisivanje samog sebe, bez pogleda koji bi ostao viseći.
    #[test]
    fn extend_from_within_reads_inside() {
        let mut v = vec![4, 7];
        v.extend_from_within(..);
        assert_eq!(v, [4, 7, 4, 7]);
        let mut s = String::from("ha");
        s.push_str(&s.clone());
        assert_eq!(s, "haha");
    }

    /// Dve izmene, jedna za drugom.
    #[test]
    fn pop_then_push() {
        let mut v = vec![4, 7];
        let last = v.pop().unwrap_or(0);
        v.push(last);
        assert_eq!(v, [4, 7]);
    }
}
