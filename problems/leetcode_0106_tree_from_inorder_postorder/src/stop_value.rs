//! Oba niza od kraja: desno ide do korena, a levo do granice celog dela.
//! Vreme O(n), dodatna memorija O(h), gde je h visina. Izabrano rešenje.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::iter::Peekable;
use std::rc::Rc;

pub fn build_tree(
    // Redom: levo, pa čvor, pa desno.
    inorder: Vec<i32>,
    // Redom: levo, pa desno, pa čvor.
    postorder: Vec<i32>,
) -> Option<Rc<RefCell<TreeNode>>> {
    // Nizovi se čitaju otpozadi, pa je `stop` vrednost koja u inorderu
    // stoji tik ispred ovog podstabla. None znači da ispred nema ničega.
    fn build(
        roots: &mut impl Iterator<Item = i32>,
        order: &mut Peekable<impl Iterator<Item = i32>>,
        stop: Option<i32>,
    ) -> Option<Rc<RefCell<TreeNode>>> {
        // Na redu je granica, dakle u podstablu više nema nijednog čvora.
        // Kad se niz potroši, peek daje None: to je granica celog stabla.
        if order.peek().copied() == stop {
            return None;
        }

        // Podstablo nije prazno, pa je sledeći otpozadi njegov koren.
        let val = roots.next()?;

        // Otpozadi iza korena dolazi desno podstablo. Gradi se dok se u
        // inorderu ne pojavi sam koren.
        let right = build(roots, order, Some(val));
        // Poziv je stao tačno kod korena, i sada se koren preskače.
        order.next();
        // Levo ide do iste granice do koje ide i celo podstablo.
        let left = build(roots, order, stop);

        // Oba deteta su gotova, pa čvor nastaje odjednom, već povezan.
        Some(Rc::new(RefCell::new(TreeNode { val, left, right })))
    }

    build(
        &mut postorder.into_iter().rev(),
        &mut inorder.into_iter().rev().peekable(),
        None,
    )
}
