//! Partial moves: iz strukture ode jedno polje, a ostala ostanu.
//!
//! Struktura kojoj nedostaje polje ne može da se koristi cela:
//! ```compile_fail,E0382
//! struct Message { from: String, body: String }
//! let msg = Message { from: "a".into(), body: "b".into() };
//! drop(msg.body);
//! let whole = &msg;
//! println!("{}", whole.from);
//! ```
//! Ako struktura ima `Drop`, polje ne može ni da ode:
//! ```compile_fail,E0509
//! struct Message { body: String }
//! impl Drop for Message { fn drop(&mut self) {} }
//! let msg = Message { body: "b".into() };
//! let body = msg.body;
//! ```
//! Ne može ni kroz pozajmicu, jer vlasnik ne bi znao za rupu:
//! ```compile_fail,E0507
//! struct Message { body: String }
//! fn body_of(msg: &Message) -> String { msg.body }
//! ```

pub mod by_ref;
pub mod one_field;
pub mod the_rest;
pub mod unpacked;

#[cfg(test)]
mod tests {
    use super::*;
    use std::cell::RefCell;

    #[test]
    fn page_example() {
        assert_eq!(one_field::run("hvala"), "Iva: hvala (7)");
        assert_eq!(unpacked::run("hvala"), "Iva: hvala (7)");
        assert_eq!(by_ref::run("hvala"), "Iva: hvala (3+5)");
        assert_eq!(the_rest::run("hvala"), "hvala Iva PS");
    }

    struct Message {
        from: String,
        body: String,
    }

    fn message() -> Message {
        Message {
            from: "Iva".into(),
            body: "hvala".into(),
        }
    }

    /// Ode samo zapis sa stack-a: slova polja ostaju na istoj adresi.
    #[test]
    fn a_partial_move_keeps_the_address() {
        let msg = message();
        let before = msg.body.as_ptr();
        let body = msg.body;
        assert_eq!(body.as_ptr(), before);
        assert_eq!(msg.from, "Iva");
    }

    /// Donja crta ne uzima ništa, a `ref` samo gleda.
    #[test]
    fn a_wildcard_takes_nothing() {
        let msg = message();
        let Message { body: _, .. } = msg;
        let whole = msg;
        let Message { from, ref body } = whole;
        assert_eq!(from + body, "Ivahvala");
        assert_eq!(whole.body, "hvala");
    }

    /// Kad se polje dopuni, cela struktura opet važi.
    #[test]
    fn refilled_is_whole_again() {
        let mut msg = message();
        drop(msg.body);
        msg.body = String::from("zdravo");
        let whole = msg;
        assert_eq!(format!("{}: {}", whole.from, whole.body), "Iva: zdravo");
    }

    /// `..msg` uzima samo polja koja nisu navedena, ovde `from`.
    #[test]
    fn struct_update_takes_the_missing_fields() {
        let msg = message();
        let next = Message {
            body: String::from("zdravo"),
            ..msg
        };
        assert_eq!(
            (next.from + &next.body, msg.body.as_str()),
            ("Ivazdravo".into(), "hvala")
        );
    }

    /// `Box` je izuzetak: iz njega polje sme da ode kao iz promenljive.
    #[test]
    fn a_box_can_be_emptied_field_by_field() {
        let msg = Box::new(message());
        let body = msg.body;
        assert_eq!(body + &msg.from, "hvalaIva");
    }

    struct Loud<'a>(&'static str, &'a RefCell<Vec<&'static str>>);
    impl Drop for Loud<'_> {
        fn drop(&mut self) {
            self.1.borrow_mut().push(self.0);
        }
    }

    /// Promenljive iz obrasca nestaju unazad, polja strukture unapred.
    #[test]
    fn unpacked_fields_drop_backwards() {
        struct Three<'a> {
            a: Loud<'a>,
            b: Loud<'a>,
            c: Loud<'a>,
        }
        let log = RefCell::new(Vec::new());
        let three = || Three {
            a: Loud("a", &log),
            b: Loud("b", &log),
            c: Loud("c", &log),
        };
        drop(three());
        assert_eq!(log.take(), ["a", "b", "c"]);
        {
            let Three {
                a: _a,
                b: _b,
                c: _c,
            } = three();
        }
        assert_eq!(log.take(), ["c", "b", "a"]);
        {
            // Dve tačke ne puštaju ostatak odmah: on čeka kraj bloka.
            let whole = three();
            let Three { b: _b, .. } = whole;
            assert!(log.borrow().is_empty());
        }
        assert_eq!(log.take(), ["b", "a", "c"]);
    }

    /// Uz `Drop` se na mesto polja ostavi prazna vrednost.
    #[test]
    fn take_works_with_drop() {
        struct Guarded(String, u32);
        impl Drop for Guarded {
            fn drop(&mut self) {
                assert_eq!(self.0, "");
            }
        }
        let mut msg = Guarded("hvala".into(), 7);
        // Broj je Copy, pa se čita i uz Drop.
        let id = msg.1;
        assert_eq!(id, 7);
        assert_eq!(std::mem::take(&mut msg.0), "hvala");
    }
}
