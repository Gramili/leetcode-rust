//! Weak back references: dokument i njegovi paneli.
//! `Rc` u oba smera, `Weak` nazad, i bez pokazivača nazad.
//!
//! Kad se dokument prosleđuje kao argument, panel ne može da se koristi
//! posle zatvaranja; to se vidi već pri prevođenju:
//!
//! ```compile_fail,E0505
//! struct Panel { kind: String }
//! struct Document { panels: Vec<Panel> }
//! let doc = Document { panels: vec![Panel { kind: "pregled".into() }] };
//! let panel = &doc.panels[0];
//! drop(doc);
//! println!("{}", panel.kind);
//! ```
//!
//! `new_cyclic` daje samo `Weak`, pa jaka veza nazad tu ne može da se napravi:
//!
//! ```compile_fail,E0308
//! use std::rc::Rc;
//! struct Panel { doc: Rc<Document> }
//! struct Document { panels: Vec<Panel> }
//! let doc = Rc::new_cyclic(|me| Document {
//!     panels: vec![Panel { doc: me.clone() }],
//! });
//! ```

pub mod argument;
pub mod strong_refs;
pub mod weak_back;

#[cfg(test)]
mod tests {
    use super::{argument, strong_refs, weak_back};
    use std::cell::Cell;
    use std::rc::{Rc, Weak};

    const KINDS: [&str; 3] = ["naslov", "sadrzaj", "pregled"];

    fn file() -> Rc<Cell<bool>> {
        Rc::new(Cell::new(false))
    }

    /// Dokument sa tri panela, a prozor sa strane čuva treći.
    #[test]
    fn page_example() {
        let locked = file();
        let doc = strong_refs::Document::open("ugovor", &KINDS, locked.clone());
        assert_eq!(Rc::strong_count(&doc), 4);
        let kept = doc.panels.borrow()[2].clone();
        drop(doc);
        assert!(locked.get());
        assert_eq!(kept.draw(), "pregled: ugovor");
        // Ni kad ode poslednja veza spolja, fajl se ne otključava.
        drop(kept);
        assert!(locked.get());

        let locked = file();
        let doc = weak_back::Document::open("ugovor", &KINDS, locked.clone());
        assert_eq!((Rc::strong_count(&doc), Rc::weak_count(&doc)), (1, 3));
        let kept = doc.panels[2].clone();
        assert_eq!(kept.draw(), "pregled: ugovor");
        assert_eq!(Rc::strong_count(&doc), 1);
        assert_eq!(Rc::strong_count(&kept), 2);
        let title = Rc::downgrade(&doc.panels[0]);
        drop(doc);
        assert!(!locked.get());
        assert!(title.upgrade().is_none());
        assert_eq!(Rc::strong_count(&kept), 1);
        assert_eq!(kept.draw(), "pregled: zatvoreno");

        let locked = file();
        let doc = argument::Document::open("ugovor", &KINDS, locked.clone());
        assert_eq!(
            argument::draw_kept(Some(&doc), "pregled"),
            "pregled: ugovor"
        );
        drop(doc);
        assert!(!locked.get());
        assert_eq!(argument::draw_kept(None, "pregled"), "pregled: zatvoreno");
    }

    /// Bez panela nema ni kruga, pa se greška u probi ne vidi.
    #[test]
    fn no_panels_no_cycle() {
        let locked = file();
        drop(strong_refs::Document::open("ugovor", &[], locked.clone()));
        assert!(!locked.get());
    }

    /// Ručno raskidanje pomaže, ali samo ako se neko seti da ga pozove.
    #[test]
    fn clearing_the_list_breaks_the_cycle() {
        let locked = file();
        let doc = strong_refs::Document::open("ugovor", &KINDS, locked.clone());
        let panels = doc.panels.take();
        drop(doc);
        assert!(locked.get());
        drop(panels);
        assert!(!locked.get());
    }

    /// Zamka: ko sačuva rezultat `upgrade`, opet drži dokument.
    #[test]
    fn stored_upgrade_keeps_it_open() {
        let locked = file();
        let doc = weak_back::Document::open("ugovor", &KINDS, locked.clone());
        let back: Weak<weak_back::Document> = Rc::downgrade(&doc);
        let stored = back.upgrade();
        drop(doc);
        assert!(locked.get());
        drop(stored);
        assert!(!locked.get());
    }

    /// Dok zatvorenje traje, dokument još ne postoji.
    #[test]
    fn upgrade_inside_new_cyclic_is_none() {
        struct Node {
            me: Weak<Node>,
            early: bool,
        }
        let node = Rc::new_cyclic(|me: &Weak<Node>| Node {
            me: me.clone(),
            early: me.upgrade().is_some(),
        });
        assert!(!node.early);
        assert!(Rc::ptr_eq(&node, &node.me.upgrade().unwrap()));
        assert_eq!((Rc::strong_count(&node), Rc::weak_count(&node)), (1, 1));
    }

    /// Obrnuto vlasništvo: dokument živi dok ima ijedne kartice.
    #[test]
    fn panels_may_own_the_document() {
        struct Doc(Rc<Cell<bool>>);
        impl Drop for Doc {
            fn drop(&mut self) {
                self.0.set(false);
            }
        }
        let locked = file();
        locked.set(true);
        let first = Rc::new(Doc(locked.clone()));
        let second = first.clone();
        drop(first);
        assert!(locked.get());
        drop(second);
        assert!(!locked.get());
    }
}
