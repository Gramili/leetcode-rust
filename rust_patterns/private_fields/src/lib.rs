//! Private fields for invariants: smene u danu, i zahtevi da se pomere.
//! Javna polja uz `new` koji proverava, metoda za svako polje, i jedna
//! metoda koja menja celu smenu.
//!
//! Upis u privatno polje, pa i samo čitanje:
//!
//! ```compile_fail,E0616
//! use pat_private_fields::whole_value::shift::Shift;
//! let mut shift = Shift::new(14, 23).unwrap();
//! shift.end = 6;
//! ```
//!
//! ```compile_fail,E0616
//! use pat_private_fields::whole_value::shift::Shift;
//! let shift = Shift::new(14, 23).unwrap();
//! assert_eq!(shift.end, 23);
//! ```
//!
//! Pravljenje mimo `new`, prepisivanje sa `..`, i rastavljanje:
//!
//! ```compile_fail,E0451
//! use pat_private_fields::whole_value::shift::Shift;
//! let night = Shift { start: 22, end: 6 };
//! ```
//!
//! ```compile_fail,E0451
//! use pat_private_fields::whole_value::shift::Shift;
//! let day = Shift::new(8, 16).unwrap();
//! let night = Shift { end: 6, ..day };
//! ```
//!
//! ```compile_fail,E0451
//! use pat_private_fields::whole_value::shift::Shift;
//! let Shift { start, .. } = Shift::new(8, 16).unwrap();
//! ```
//!
//! Metode koje pozajmljuju polja za izmenu pozajme celu vrednost, pa dva
//! polja odjednom ne mogu; sa javnim poljima isto prolazi:
//!
//! ```compile_fail,E0499
//! mod point {
//!     #[derive(Default)]
//!     pub struct Point { x: i32, y: i32 }
//!     impl Point {
//!         pub fn x_mut(&mut self) -> &mut i32 { &mut self.x }
//!         pub fn y_mut(&mut self) -> &mut i32 { &mut self.y }
//!     }
//! }
//! let mut p = point::Point::default();
//! std::mem::swap(p.x_mut(), p.y_mut());
//! ```
//!
//! ```
//! struct Point { x: i32, y: i32 }
//! let mut p = Point { x: 3, y: 5 };
//! std::mem::swap(&mut p.x, &mut p.y);
//! assert_eq!((p.x, p.y), (5, 3));
//! ```
//!
//! Granica je modul: susedni modul ne vidi polje, a roditelj ne vidi
//! polje iz svog deteta.
//!
//! ```compile_fail,E0616
//! mod shift { pub struct Shift { end: i32 } }
//! mod payroll {
//!     pub fn end(shift: &crate::shift::Shift) -> i32 { shift.end }
//! }
//! fn main() {}
//! ```
//!
//! ```compile_fail,E0616
//! mod shift { pub struct Shift { end: i32 } }
//! fn end(shift: &shift::Shift) -> i32 { shift.end }
//! fn main() {}
//! ```

pub mod public_fields;
pub mod setters;
pub mod whole_value;

#[cfg(test)]
mod tests {
    use super::{public_fields, setters, whole_value};

    const SHIFTS: [(i32, i32); 3] = [(8, 16), (8, 14), (14, 23)];
    const REQUESTS: [(i32, i32); 3] = [(10, 18), (16, 23), (22, 6)];

    #[test]
    fn page_example() {
        // Javna polja: noćna smena uđe naopako i oduzme od zbira.
        let mut all = SHIFTS.map(|(s, e)| public_fields::Shift::new(s, e).unwrap());
        for (shift, (s, e)) in all.iter_mut().zip(REQUESTS) {
            public_fields::reschedule(shift, s, e);
        }
        assert_eq!(all.each_ref().map(|s| s.hours()), [8, 7, -16]);
        assert_eq!(public_fields::total(&all), -1);

        // Metoda po polju: ispravan zahtev odbijen, a loš napola upisan.
        let mut all = SHIFTS.map(|(s, e)| setters::shift::Shift::new(s, e).unwrap());
        let mut replies = Vec::new();
        for (shift, (s, e)) in all.iter_mut().zip(REQUESTS) {
            replies.push(setters::reschedule(shift, s, e).is_ok());
        }
        assert_eq!(replies, [true, false, false]);
        assert_eq!(all[1], setters::shift::Shift::new(8, 14).unwrap());
        assert_eq!(all[2], setters::shift::Shift::new(22, 23).unwrap());
        assert_eq!(setters::total(&all), 15);

        // Cela smena odjednom: odbijen je samo zahtev koji ne valja.
        let mut all = SHIFTS.map(|(s, e)| whole_value::shift::Shift::new(s, e).unwrap());
        let mut replies = Vec::new();
        for (shift, (s, e)) in all.iter_mut().zip(REQUESTS) {
            replies.push(whole_value::reschedule(shift, s, e).is_ok());
        }
        assert_eq!(replies, [true, true, false]);
        assert_eq!((all[2].start(), all[2].end()), (14, 23));
        assert_eq!(whole_value::total(&all), 24);
    }

    /// Sve smene i svi zahtevi u danu. `move_to` prima tačno ispravne i
    /// nikad ne ostavlja polovinu; metode po polju greše na oba načina.
    #[test]
    fn every_shift_and_every_request() {
        let (mut refused_good, mut half_written) = (0, 0);
        for (s, e) in (0..24).flat_map(|s| (s + 1..=24).map(move |e| (s, e))) {
            for (ns, ne) in (-1..=25).flat_map(|a| (-1..=25).map(move |b| (a, b))) {
                let good = 0 <= ns && ns < ne && ne <= 24;
                let mut whole = whole_value::shift::Shift::new(s, e).unwrap();
                let before = whole.clone();
                assert_eq!(whole.move_to(ns, ne).is_ok(), good);
                if good {
                    assert_eq!((whole.start(), whole.end()), (ns, ne));
                } else {
                    assert_eq!(whole, before);
                }
                assert!(whole.hours() >= 1);

                let mut parts = setters::shift::Shift::new(s, e).unwrap();
                let before = parts.clone();
                let ok = setters::reschedule(&mut parts, ns, ne).is_ok();
                assert!(parts.hours() >= 1);
                refused_good += usize::from(good && !ok);
                half_written += usize::from(!ok && parts != before);
            }
        }
        assert!(refused_good > 0 && half_written > 0);
    }

    /// Obrnut red upisa samo premesti teškoću na pomeranje unazad.
    #[test]
    fn other_order_fails_the_other_way() {
        let mut shift = setters::shift::Shift::new(8, 14).unwrap();
        assert!(shift.set_end(23).is_ok() && shift.set_start(16).is_ok());
        let mut shift = setters::shift::Shift::new(16, 23).unwrap();
        assert!(shift.set_end(14).is_err());
        assert!(shift.set_start(8).is_ok() && shift.set_end(14).is_ok());
    }

    /// Slika iz „Dublje“: isti modul i njegovo dete smeju da pišu u polje.
    #[test]
    fn module_and_its_child_can_break_the_rule() {
        mod shift {
            pub struct Shift {
                start: i32,
                end: i32,
            }
            impl Shift {
                pub fn day() -> Shift {
                    Shift { start: 8, end: 16 }
                }
                pub fn hours(&self) -> i32 {
                    self.end - self.start
                }
            }
            // Obična funkcija, ne metoda, ali u istom modulu.
            pub fn same_module(shift: &mut Shift) {
                shift.end = 6;
            }
            pub mod night {
                pub fn child(shift: &mut super::Shift) {
                    shift.end = 7;
                }
            }
        }
        let mut shift = shift::Shift::day();
        assert_eq!(shift.hours(), 8);
        shift::same_module(&mut shift);
        assert_eq!(shift.hours(), -2);
        shift::night::child(&mut shift);
        assert_eq!(shift.hours(), -1);
    }

    /// `pub(crate)`: polje je opet otvoreno, ali samo u ovom paketu.
    #[test]
    fn crate_wide_field() {
        mod office {
            pub mod shift {
                pub struct Shift {
                    pub(crate) end: i32,
                }
            }
            pub mod payroll {
                pub fn cut(shift: &mut super::shift::Shift) {
                    shift.end = 6;
                }
            }
        }
        use office::{payroll, shift::Shift};
        let mut shift = Shift { end: 23 };
        payroll::cut(&mut shift);
        assert_eq!(shift.end, 6);
    }

    /// Rupe koje ostanu i uz privatna polja.
    #[test]
    fn ways_around_new() {
        mod shift {
            #[derive(Default)]
            pub struct Shift {
                start: i32,
                end: i32,
            }
            impl Shift {
                pub fn end_mut(&mut self) -> &mut i32 {
                    &mut self.end
                }
                pub fn hours(&self) -> i32 {
                    self.end - self.start
                }
            }
        }
        // Izveden Default je smena od 0 sati, a po pravilu bi bila bar 1.
        let mut shift = shift::Shift::default();
        assert_eq!(shift.hours(), 0);
        *shift.end_mut() = -5;
        assert_eq!(shift.hours(), -5);
    }

    /// Dva opsega iz std: javna polja jer je svaki par dozvoljen, i
    /// privatna uz metode za čitanje.
    #[test]
    fn standard_library() {
        // Namerno obrnut: polja su javna, i to je prazan opseg.
        let mut range = 5..9;
        range.end = 3;
        assert!(range.is_empty());
        assert_eq!(range.count(), 0);
        let both = 5..=9;
        assert_eq!((*both.start(), *both.end()), (5, 9));
        // Layout: veličina i poravnanje se proveravaju pri pravljenju.
        use std::alloc::Layout;
        assert!(Layout::from_size_align(24, 8).is_ok());
        assert!(Layout::from_size_align(24, 3).is_err());
    }
}
