//! Redom kroz listu: stablo se pravi redosledom levo, čvor, desno, a lista
//! za to vreme ide samo napred. Vreme O(n), dodatna memorija O(log n).

use leetcode_types::{ListNode, TreeNode};
use std::cell::RefCell;
use std::rc::Rc;

pub fn sorted_list_to_bst(
    // Uređena lista; prazna je None.
    head: Option<Box<ListNode>>,
) -> Option<Rc<RefCell<TreeNode>>> {
    type List = Option<Box<ListNode>>;

    // Pravi stablo od sledećih count čvorova liste. Promenljiva rest je
    // zajednička za sve pozive: u njoj je uvek ono što još nije potrošeno.
    fn build(count: usize, rest: &mut List) -> Option<Rc<RefCell<TreeNode>>> {
        if count == 0 {
            return None;
        }
        // Levo podstablo se pravi prvo, i potroši tačno count / 2 čvorova.
        let left = build(count / 2, rest);
        // Zato je sada na početku baš srednji. Skini ga sa liste.
        let node = rest.take()?;
        *rest = node.next;
        let val = node.val;
        // Ostatak, bez levih i bez srednjeg, pripada desnom podstablu.
        let right = build(count - count / 2 - 1, rest);
        Some(Rc::new(RefCell::new(TreeNode { val, left, right })))
    }

    // Jedino što mora da se zna unapred je dužina liste.
    let mut count = 0;
    let mut node = &head;
    while let Some(current) = node {
        count += 1;
        node = &current.next;
    }
    let mut rest = head;
    build(count, &mut rest)
}
