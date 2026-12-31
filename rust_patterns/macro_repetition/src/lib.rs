//! macro_rules! only for repetition: poruke merne stanice. Makro umesto
//! funkcije uzme očitavanje dvaput, ručno pisani `impl`-ovi se raziđu, a
//! makro koji samo ponavlja `impl` ostavlja logiku u običnoj funkciji.
//!
//! Generička funkcija ne može: `to_be_bytes` nije metoda nekog trait-a.
//!
//! ```compile_fail,E0599
//! fn put<T>(value: T, out: &mut Vec<u8>) {
//!     out.extend(value.to_be_bytes());
//! }
//! ```
//!
//! Pogrešan tip u spisku se otkrije tek kad se makro pozove:
//!
//! ```compile_fail,E0599
//! trait Wire { fn put(self, out: &mut Vec<u8>); }
//! macro_rules! impl_wire {
//!     ($($number:ty),+) => {
//!         $(impl Wire for $number {
//!             fn put(self, out: &mut Vec<u8>) {
//!                 out.extend(self.to_be_bytes());
//!             }
//!         })+
//!     };
//! }
//! impl_wire!(u8, char);
//! ```
//!
//! Bez poziva sa `char` isto telo prolazi, iako je metoda izmišljena:
//!
//! ```
//! trait Wire { fn put(self); }
//! macro_rules! impl_wire {
//!     ($($number:ty),+) => {
//!         $(impl Wire for $number { fn put(self) { self.nema_je(); } })+
//!     };
//! }
//! ```
//!
//! Tip van spiska nema `impl`:
//!
//! ```compile_fail,E0277
//! use pat_macro_repetition::macro_for_impls::Wire;
//! fn send<T: Wire>(value: T) { value.put(&mut Vec::new()); }
//! send(7u64);
//! ```

pub mod impl_by_hand;
pub mod macro_for_all;
pub mod macro_for_impls;

#[cfg(test)]
mod tests {
    use super::{impl_by_hand, macro_for_all, macro_for_impls};
    use std::cell::Cell;

    type Rows = [(u8, u16, u32)];
    const PAGE: &Rows = &[
        (80, 412, 101325),
        (79, 0, 101290),
        (0, 408, 101301),
        (78, 405, 101288),
    ];

    /// Šta primalac pročita: viši bajt prvi, dužine 1, 2 i 4.
    fn decode(m: &[u8]) -> (u8, u16, u32) {
        assert_eq!(m.len(), 7);
        let pressure = u32::from_be_bytes([m[3], m[4], m[5], m[6]]);
        (m[0], u16::from_be_bytes([m[1], m[2]]), pressure)
    }

    macro_rules! run {
        ($module:ident, $rows:expr) => {{
            let rows: &Rows = $rows;
            let mut station = $module::Station {
                battery: rows.iter().map(|r| r.0).collect(),
                light: rows.iter().map(|r| r.1).collect(),
                pressure: rows.iter().map(|r| r.2).collect(),
            };
            let mut sent = Vec::new();
            while let Some(m) = $module::message(&mut station) {
                sent.push(decode(&m));
            }
            sent
        }};
    }

    #[test]
    fn page_example() {
        // Dve poruke umesto četiri, i u prvoj nula koju je trebalo podići.
        assert_eq!(
            run!(macro_for_all, PAGE),
            [(79, 0, 101290), (1, 405, 101288)]
        );
        let good = [
            (80, 412, 101325),
            (79, 1, 101290),
            (1, 408, 101301),
            (78, 405, 101288),
        ];
        assert_eq!(run!(macro_for_impls, PAGE), good);
        let turned = good.map(|(b, l, p)| (b, l, p.swap_bytes()));
        assert_eq!(run!(impl_by_hand, PAGE), turned);
        assert_eq!(turned[0].2, 3448439040);
    }

    /// Nule su jedini ulaz na kom se dvostruko uzimanje ne vidi.
    #[test]
    fn double_read_hides_behind_zeros() {
        assert_eq!(run!(macro_for_all, &[(0, 0, 0); 3]), [(1, 1, 1); 3]);
        assert_eq!(run!(macro_for_all, &[(5, 5, 5); 4]).len(), 2);
        assert_eq!(run!(macro_for_all, &[(5, 5, 5)]), []);
    }

    /// Broj čiji su bajtovi isti u oba smera ne otkrije stari `impl`.
    #[test]
    fn old_impl_hides_behind_symmetric_numbers() {
        let rows = [(7, 7, 65792), (7, 7, 131584)];
        assert_eq!(run!(impl_by_hand, &rows), rows);
    }

    #[test]
    fn all_small_inputs() {
        let one = [
            (0u8, 0u16, 0u32),
            (1, 1, 1),
            (255, 65535, u32::MAX),
            (2, 256, 65536),
        ];
        for a in one {
            for b in one {
                let rows = [a, b];
                let good = rows.map(|(b, l, p)| (b.max(1), l.max(1), p.max(1)));
                assert_eq!(run!(macro_for_impls, &rows), good);
                assert_eq!(
                    run!(impl_by_hand, &rows),
                    good.map(|(b, l, p)| (b, l, p.swap_bytes()))
                );
            }
        }
    }

    /// Popravljen makro: `match` izračuna svaki argument tačno jednom.
    #[test]
    fn match_evaluates_once() {
        macro_rules! at_least {
            ($value:expr, $min:expr) => {
                match ($value, $min) {
                    (value, min) => {
                        if value < min {
                            min
                        } else {
                            value
                        }
                    }
                }
            };
        }
        let reads = Cell::new(0);
        let read = || {
            reads.set(reads.get() + 1);
            80
        };
        assert_eq!(at_least!(read(), 1), 80);
        assert_eq!(reads.get(), 1);
    }

    /// `expr` ostaje celina, a lokalna promenljiva makroa se ne meša.
    #[test]
    fn grouping_and_hygiene() {
        macro_rules! twice {
            ($x:expr) => {
                $x * 2
            };
        }
        assert_eq!(twice!(1 + 2), 6);
        macro_rules! add_ten {
            ($x:expr) => {{
                let value = 10;
                $x + value
            }};
        }
        let value = 1;
        assert_eq!(add_ten!(value), 11);
    }

    /// Za cele brojeve bez znaka postoji i put bez makroa: preko `u64`.
    #[test]
    fn generic_through_u64() {
        fn put<T: Into<u64>>(value: T, out: &mut Vec<u8>) {
            let wide = value.into().to_be_bytes();
            out.extend(&wide[wide.len() - size_of::<T>()..]);
        }
        use macro_for_impls::Wire;
        let (mut a, mut b) = (Vec::new(), Vec::new());
        put(80u8, &mut a);
        put(412u16, &mut a);
        put(101325u32, &mut a);
        80u8.put(&mut b);
        412u16.put(&mut b);
        101325u32.put(&mut b);
        assert_eq!(a, b);
        assert_eq!(a, [0x50, 0x01, 0x9C, 0x00, 0x01, 0x8B, 0xCD]);
    }

    /// Funkcija je i vrednost, pa može dalje da se prosledi. Makro ne može.
    #[test]
    fn a_function_is_a_value() {
        fn at_least<T: PartialOrd>(value: T, min: T) -> T {
            if value < min { min } else { value }
        }
        let raised: Vec<u16> = [412, 0]
            .into_iter()
            .zip([1, 1])
            .map(|(v, m)| at_least(v, m))
            .collect();
        assert_eq!(raised, [412, 1]);
        assert_eq!([0.5, 2.5].into_iter().fold(1.0, at_least), 2.5);
    }
}
