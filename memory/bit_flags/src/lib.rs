//! Flags in one byte: osam `bool` polja prema osam bitova.
//!
//! Pogled na jedan bit ne postoji; može se vratiti samo vrednost:
//! ```compile_fail,E0515
//! fn view(flags: &u8, n: u32) -> &bool {
//!     let on = flags & (1 << n) != 0;
//!     &on
//! }
//! ```
//!
//! Dva polja mogu da se menjaju iz dve niti, a dva bita istog broja ne:
//! ```compile_fail,E0499
//! let mut flags = 0_u8;
//! std::thread::scope(|scope| {
//!     scope.spawn(|| flags |= 1);
//!     scope.spawn(|| flags |= 2);
//! });
//! ```

pub mod eight_bools;
pub mod in_a_record;
pub mod lost_bit;
pub mod one_byte;

#[cfg(test)]
mod tests {
    use super::*;
    use eight_bools::Rights;
    use in_a_record::Row;
    use std::mem::{align_of, offset_of, size_of};
    use std::sync::atomic::{AtomicBool, AtomicU8, Ordering::Relaxed};

    #[test]
    fn page_example() {
        assert_eq!(eight_bools::run(3), "24");
        assert_eq!(one_byte::run(3), "00001001 00000001 true");
        assert_eq!(in_a_record::run(3), "48 48 36 24");
        assert_eq!(lost_bit::run(3), "00001000 00001001");
    }

    /// Isti odgovori stoje u `valid` stranice.
    #[test]
    fn answers_on_the_page() {
        let bits = [
            "0000001", "0000010", "0000100", "0001000", "0010000", "0100000", "1000000",
        ];
        for (i, high) in bits.into_iter().enumerate() {
            let n = i + 1;
            assert_eq!(eight_bools::run(n), (8 * n).to_string());
            assert_eq!(one_byte::run(n as u32), format!("{high}1 00000001 true"));
            let want = format!("{} {} {} {}", 16 * n, 16 * n, 12 * n, 8 * n);
            assert_eq!(in_a_record::run(n), want);
            assert_eq!(lost_bit::run(n as u32), format!("{high}0 {high}1"));
        }
    }

    #[test]
    fn sizes_on_the_page() {
        assert_eq!((size_of::<bool>(), align_of::<bool>()), (1, 1));
        assert_eq!((size_of::<Rights>(), align_of::<Rights>()), (8, 1));
        assert_eq!(size_of::<[bool; 8]>(), 8);
        assert_eq!((size_of::<AtomicU8>(), size_of::<AtomicBool>()), (1, 1));
        assert_eq!(size_of::<Row<u64, Rights>>(), 16);
        assert_eq!(size_of::<Row<u64, u8>>(), 16);
        assert_eq!(size_of::<Row<u32, Rights>>(), 12);
        assert_eq!(size_of::<Row<u32, u8>>(), 8);
        // bool ima neiskorišćene vrednosti, a u8 ih nema.
        assert_eq!(size_of::<Option<Rights>>(), 8);
        assert_eq!(size_of::<Option<u8>>(), 2);
    }

    /// Nije obećano, nego raspored ovog prevodioca. Ako padne posle
    /// nadogradnje, treba ispraviti sliku.
    #[test]
    fn offsets_chosen_by_this_compiler() {
        assert_eq!(offset_of!(Rights, read), 0);
        assert_eq!(offset_of!(Rights, write), 1);
        assert_eq!(offset_of!(Rights, share), 3);
        assert_eq!(offset_of!(Rights, admin), 7);
        assert_eq!(offset_of!(Row<u64, u8>, id), 0);
        assert_eq!(offset_of!(Row<u64, u8>, rights), 8);
        assert_eq!(offset_of!(Row<u64, [bool; 8]>, id), 8);
        assert_eq!(offset_of!(Row<u64, [bool; 8]>, rights), 0);
        assert_eq!(offset_of!(Row<u32, u8>, id), 0);
        assert_eq!(offset_of!(Row<u32, u8>, rights), 4);
        assert_eq!(offset_of!(Row<u32, [bool; 8]>, id), 8);
        assert_eq!(offset_of!(Row<u32, [bool; 8]>, rights), 0);
    }

    /// Tri česte greške, i sve tri se prevedu.
    #[test]
    fn wrong_operator() {
        let (old, mask) = (0b0000_0001_u8, 0b0000_1000_u8);
        // Obično = obriše ostala prava.
        let mut flags = old;
        assert_eq!(flags, 1);
        flags = mask;
        assert_eq!(flags, 0b0000_1000);
        // ^= obrće: drugi put isključi.
        flags = old;
        flags ^= mask;
        flags ^= mask;
        assert_eq!(flags, old);
        // Više prava odjednom: != 0 je "bar jedno", a ne "sva".
        let need = 0b0000_1001;
        assert!(old & need != 0);
        assert!(old & need != need);
    }

    /// Bit broj 8 ne postoji.
    #[test]
    fn shift_past_the_end() {
        assert_eq!(1_u8.checked_shl(7), Some(128));
        assert_eq!(1_u8.checked_shl(8), None);
        assert_eq!(1_u8.wrapping_shl(8), 1);
    }

    /// `&mut` na izraz je pogled na privremenu vrednost, a ne na bit.
    #[test]
    fn a_temporary_is_changed_instead() {
        fn turn_on(right: &mut bool) {
            *right = true;
        }
        let flags = 0b0000_0001_u8;
        turn_on(&mut (flags & 0b0000_1000 != 0));
        assert_eq!(flags, 0b0000_0001);
        let mut rights = Rights::default();
        turn_on(&mut rights.share);
        assert!(rights.share);
    }

    /// Za čitanje može da se vrati pogled na stalno `true` ili `false`.
    #[test]
    fn index_with_constants() {
        struct Flags(u8);
        impl std::ops::Index<u32> for Flags {
            type Output = bool;
            fn index(&self, n: u32) -> &bool {
                if self.0 & (1 << n) != 0 {
                    &true
                } else {
                    &false
                }
            }
        }
        let flags = Flags(0b0000_1001);
        assert!(flags[3] && !flags[2]);
    }

    #[test]
    fn fetch_or_keeps_every_bit() {
        for _ in 0..200 {
            let flags = AtomicU8::new(0);
            std::thread::scope(|scope| {
                for n in 0..8 {
                    let flags = &flags;
                    scope.spawn(move || flags.fetch_or(1 << n, Relaxed));
                }
            });
            assert_eq!(flags.into_inner(), 255);
        }
    }

    /// Različita polja iste strukture su odvojene pozajmice.
    #[test]
    fn two_threads_two_fields() {
        let mut one = Rights::default();
        let (read, share) = (&mut one.read, &mut one.share);
        std::thread::scope(|scope| {
            scope.spawn(|| *read = true);
            scope.spawn(|| *share = true);
        });
        assert!(one.read && one.share && !one.write);
    }
}
