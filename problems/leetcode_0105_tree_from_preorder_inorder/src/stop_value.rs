//! Granica umesto mesta: podstablo traje dok inorder ne stigne do pretka.
//! Vreme O(n), dodatna memorija O(h), gde je h visina. Izabrano rešenje.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::iter::Peekable;
use std::rc::Rc;

pub fn build_tree(
    // Redom: čvor, pa levo, pa desno.
    preorder: Vec<i32>,
    // Redom: levo, pa čvor, pa desno.
    inorder: Vec<i32>,
) -> Option<Rc<RefCell<TreeNode>>> {
    // `stop` je vrednost koja u inorderu stoji odmah iza ovog podstabla.
    // None znači da iza njega nema ničega, nego se ide do kraja niza.
    fn build(
        roots: &mut impl Iterator<Item = i32>,
        order: &mut Peekable<impl Iterator<Item = i32>>,
        stop: Option<i32>,
    ) -> Option<Rc<RefCell<TreeNode>>> {
        // Na redu je granica, dakle u podstablu više nema nijednog čvora.
        // Na kraju niza peek daje None, a to je baš granica celog stabla.
        if order.peek().copied() == stop {
            return None;
        }

        // Podstablo nije prazno, pa je sledeći iz preordera njegov koren.
        let val = roots.next()?;

        // Levo se gradi dok se u inorderu ne pojavi sam koren.
        let left = build(roots, order, Some(val));
        // Poziv je stao tačno pred korenom, i sada se koren preskače.
        order.next();
        // Desno ide do iste granice do koje ide i celo podstablo.
        let right = build(roots, order, stop);

        // Oba deteta su gotova, pa čvor nastaje odjednom, već povezan.
        Some(Rc::new(RefCell::new(TreeNode { val, left, right })))
    }

    build(
        &mut preorder.into_iter(),
        &mut inorder.into_iter().peekable(),
        None,
    )
}
