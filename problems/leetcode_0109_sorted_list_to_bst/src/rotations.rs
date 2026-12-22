//! Lanac pa rotacije: lista se prepiše u stablo koje je lanac udesno, a
//! onda ga krugovi rotacija skrate na najmanju visinu.
//! Vreme O(n), dodatna memorija O(1).

use leetcode_types::{ListNode, TreeNode};
use std::cell::RefCell;
use std::rc::Rc;

pub fn sorted_list_to_bst(
    // Uređena lista; prazna je None.
    head: Option<Box<ListNode>>,
) -> Option<Rc<RefCell<TreeNode>>> {
    // Jedan krug: niz desnu ivicu rotira count puta, svaki drugi čvor.
    fn shorten(top: &Rc<RefCell<TreeNode>>, count: usize) -> Option<()> {
        let mut above = top.clone();
        for _ in 0..count {
            let low = above.borrow_mut().right.take()?;
            let high = low.borrow_mut().right.take()?;
            // high ide gore, low postaje njegovo levo dete, a ono što je
            // high imao levo prelazi desno od low.
            low.borrow_mut().right = high.borrow_mut().left.take();
            high.borrow_mut().left = Some(low);
            above.borrow_mut().right = Some(high.clone());
            above = high;
        }
        Some(())
    }

    // Pomoćni čvor iznad korena, da i koren bude nečije desno dete.
    let top = Rc::new(RefCell::new(TreeNode::new(0)));
    let mut last = top.clone();
    let mut count = 0_usize;
    let mut node = head;
    while let Some(current) = node {
        // Lista je uređena, pa je i lanac udesno ispravno stablo pretrage.
        let next = Rc::new(RefCell::new(TreeNode::new(current.val)));
        last.borrow_mut().right = Some(next.clone());
        last = next;
        count += 1;
        node = current.next;
    }

    // Koliko čvorova staje u pune nivoe: 1, 3, 7, 15... Višak se rotira
    // prvi, i on će činiti poslednji, nepotpun nivo.
    let mut full = (1 << (count + 1).ilog2()) - 1;
    shorten(&top, count - full);
    // Svaki sledeći krug radi samo sa čvorovima koje je prethodni digao, a
    // njih je upola manje.
    while full > 1 {
        full /= 2;
        shorten(&top, full);
    }
    let root = top.borrow_mut().right.take()?;
    Some(root)
}
