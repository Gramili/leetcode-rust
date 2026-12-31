//! Uninitialized memory: mesto bez vrednosti, i ko tvrdi da je vrednost stigla.
//!
//! Tvrdnja da je mesto upisano traži `unsafe`:
//! ```compile_fail,E0133
//! use std::mem::MaybeUninit;
//! let slot = MaybeUninit::<i32>::uninit();
//! let value = slot.assume_init();
//! ```
//! Niz praznih mesta za tekst ne može da nastane kopiranjem jednog, pa treba `const { .. }`:
//! ```compile_fail,E0277
//! use std::mem::MaybeUninit;
//! let slots = [MaybeUninit::<String>::uninit(); 3];
//! ```
//! Odložen upis je u redu kad svaka grana upiše:
//! ```
//! let n = 3;
//! let total: i32;
//! if n > 5 {
//!     total = n * 10;
//! } else {
//!     total = 0;
//! }
//! assert_eq!(total + 1, 1);
//! ```
//! Ceo niz odjednom, bez `unsafe`:
//! ```
//! let names: [String; 3] = std::array::from_fn(|i| "ab".repeat(i + 1));
//! assert_eq!(names, ["ab", "abab", "ababab"]);
//! ```

pub mod fill_array;
pub mod one_slot;
pub mod with_option;
pub mod written_twice;

#[cfg(test)]
mod tests {
    use super::*;
    use std::mem::MaybeUninit;
    use std::rc::Rc;

    #[test]
    fn page_example() {
        for n in 1..=9 {
            let lens = [0, 2, 6, 12][n.min(3)];
            let ten = if n > 5 { 10 * n as i32 } else { 0 };
            assert_eq!(one_slot::run(n as i32), ten + 1);
            assert_eq!(fill_array::run(n), lens);
            assert_eq!(written_twice::run(n), n);
            assert_eq!(with_option::run(n), lens);
        }
    }

    /// `MaybeUninit` ne dodaje ništa, a `Option` samo tamo gde tip nema slobodnu vrednost.
    #[test]
    fn sizes() {
        assert_eq!(size_of::<MaybeUninit<i32>>(), 4);
        assert_eq!(size_of::<Option<i32>>(), 8);
        assert_eq!(size_of::<[MaybeUninit<String>; 3]>(), 72);
        assert_eq!(size_of::<[Option<String>; 3]>(), 72);
        assert_eq!(size_of::<[MaybeUninit<i32>; 3]>(), 12);
        assert_eq!(size_of::<[Option<i32>; 3]>(), 24);
        // Za MaybeUninit je svaki bajt dozvoljen, pa ni slobodna vrednost više ne postoji.
        assert_eq!(size_of::<Option<bool>>(), 1);
        assert_eq!(size_of::<Option<MaybeUninit<bool>>>(), 2);
    }

    /// Ni drugi `write` ni nestanak mesta ne zovu drop.
    #[test]
    fn nothing_is_dropped_on_its_own() {
        let (first, second) = (Rc::new(1), Rc::new(2));
        let mut slot = MaybeUninit::uninit();
        slot.write(Rc::clone(&first));
        slot.write(Rc::clone(&second));
        // SAFETY: mesto je upisano.
        drop(unsafe { slot.assume_init() });
        assert_eq!(Rc::strong_count(&first), 2);
        assert_eq!(Rc::strong_count(&second), 1);
        {
            let mut kept = MaybeUninit::uninit();
            kept.write(Rc::clone(&second));
        }
        assert_eq!(Rc::strong_count(&second), 2);
        // SAFETY: po jedan primerak je izgubljen iznad, i vraća se ovde da test ne curi.
        unsafe {
            Rc::decrement_strong_count(Rc::as_ptr(&first));
            Rc::decrement_strong_count(Rc::as_ptr(&second));
        }
    }

    /// `assume_init_drop` pusti baš upisana mesta, a dodela u `Option` pusti i staru vrednost.
    #[test]
    fn who_drops() {
        let seen = Rc::new(());
        let mut slots = [const { MaybeUninit::<Rc<()>>::uninit() }; 3];
        for slot in &mut slots[..2] {
            slot.write(Rc::clone(&seen));
        }
        assert_eq!(Rc::strong_count(&seen), 3);
        for slot in &mut slots[..2] {
            // SAFETY: prva dva mesta su upisana.
            unsafe { slot.assume_init_drop() };
        }
        assert_eq!(Rc::strong_count(&seen), 1);

        let mut option = Some(Rc::clone(&seen));
        assert_eq!(Rc::strong_count(&seen), 2);
        option.replace(Rc::new(()));
        assert_eq!(Rc::strong_count(&seen), 1);
    }

    /// Kad pravljenje trećeg padne, `from_fn` pusti prva dva.
    #[test]
    fn from_fn_cleans_up_after_a_panic() {
        let seen = Rc::new(());
        let copy = Rc::clone(&seen);
        let made = std::panic::catch_unwind(std::panic::AssertUnwindSafe(|| {
            std::array::from_fn::<Rc<()>, 3, _>(|i| {
                assert!(i < 2, "treći ne uspeva");
                Rc::clone(&copy)
            })
        }));
        assert!(made.is_err());
        assert_eq!(Rc::strong_count(&seen), 2);
    }
}
