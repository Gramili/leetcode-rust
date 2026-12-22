//! Memento (GoF, Behavioral): poništavanje u uređivaču teksta. Isti niz
//! radnji sa istorijom koja prepisuje polja, sa zatvorenim snimkom, i sa
//! opštim `Undo<T>` nad tipom koji je `Clone`.

pub mod loose;
pub mod memento;
pub mod whole;

#[cfg(test)]
mod tests {
    use super::{loose, memento, whole};

    /// Primer sa stranice: bez kursora u istoriji slovo ode na pogrešno mesto.
    #[test]
    fn page_example() {
        let actions = ["+pas", "početak", "+k", "zum", "vrati", "+s"];
        assert_eq!(memento::run(&actions), "s|pas 110%");
        assert_eq!(whole::run(&actions), "s|pas 110%");
        assert_eq!(loose::run(&actions), "ps|as 110%");
    }

    #[test]
    fn empty_history_changes_nothing() {
        for run in [loose::run, memento::run, whole::run] {
            assert_eq!(run(&["vrati", "vrati"]), "| 100%");
            assert_eq!(run(&["+ab", "vrati", "vrati", "+c"]), "c| 100%");
        }
    }

    #[test]
    fn view_survives_undo() {
        let actions = ["+ab", "zum", "zum", "vrati"];
        assert_eq!(memento::run(&actions), "| 120%");
        assert_eq!(whole::run(&actions), "| 120%");
    }

    #[test]
    fn several_steps_back() {
        let actions = ["+mir", "briši", "briši", "vrati", "vrati", "vrati"];
        for n in 3..=6 {
            let want = ["m| 100%", "mi| 100%", "mir| 100%", "| 100%"][n - 3];
            assert_eq!(memento::run(&actions[..n]), want);
        }
    }

    /// `Undo<T>` radi nad svakim tipom koji se kopira, ne samo nad tekstom.
    #[test]
    fn undo_of_something_else() {
        let mut board = whole::Undo::<Vec<u8>>::default();
        board.edit(|b| b.push(7));
        board.edit(|b| b.clear());
        board.undo();
        assert_eq!(board.now, [7]);
    }

    /// Zamka iz figure: kopija deljene vrednosti nije snimak.
    #[test]
    fn shared_value_is_not_a_snapshot() {
        use std::cell::RefCell;
        use std::rc::Rc;
        let mut doc = whole::Undo::<Rc<RefCell<String>>>::default();
        doc.edit(|d| d.borrow_mut().push_str("pas"));
        doc.undo();
        assert_eq!(*doc.now.borrow(), "pas");
        // Rc::make_mut kopira vrednost tek kad je deljena, pa snimak ostaje.
        let mut doc = whole::Undo::<Rc<String>>::default();
        doc.edit(|d| Rc::make_mut(d).push_str("pas"));
        doc.undo();
        assert_eq!(*doc.now, "");
    }

    /// Isti obrazac u standardnoj biblioteci: kopija iteratora je snimak mesta.
    #[test]
    fn iterator_clone_is_a_snapshot() {
        let mut chars = "12ab".chars();
        let saved = chars.clone();
        assert_eq!(chars.by_ref().nth(1), Some('2'));
        chars = saved;
        assert_eq!(chars.as_str(), "12ab");
    }

    /// Svi nizovi do šest radnji: snimak i `Undo<T>` se uvek slažu.
    #[test]
    fn snapshot_agrees_with_undo() {
        let kinds = ["+ab", "levo", "početak", "zum", "briši", "vrati"];
        for len in 0..=6u32 {
            for code in 0..6usize.pow(len) {
                let actions: Vec<_> = (0..len).map(|i| kinds[code / 6usize.pow(i) % 6]).collect();
                assert_eq!(memento::run(&actions), whole::run(&actions));
            }
        }
    }
}
