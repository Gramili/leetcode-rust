//! Spori i brzi pokazivač: sredina svakog dela se traži hodanjem po listi.
//! Vreme O(n log n), dodatna memorija O(log n).

use leetcode_types::{ListNode, TreeNode};
use std::cell::RefCell;
use std::rc::Rc;

pub fn sorted_list_to_bst(
    // Uređena lista; prazna je None.
    head: Option<Box<ListNode>>,
) -> Option<Rc<RefCell<TreeNode>>> {
    type Link<'a> = Option<&'a ListNode>;

    // Da li su dva pokazivača na istom mestu? Vrednosti smeju da se
    // ponavljaju, pa se porede adrese. Kraj liste je None.
    fn same(a: Link, b: Link) -> bool {
        let address = |node| node as *const ListNode;
        a.map(address) == b.map(address)
    }

    // Pravi stablo od čvorova počev od start, a end više nije u delu.
    fn build(start: Link, end: Link) -> Option<Rc<RefCell<TreeNode>>> {
        if same(start, end) {
            return None;
        }
        // Brzi pravi dva koraka dok spori pravi jedan. Kad brzi stigne do
        // kraja dela, spori je na sredini.
        let (mut slow, mut fast) = (start?, start);
        while !same(fast, end) {
            fast = fast?.next.as_deref();
            if same(fast, end) {
                break;
            }
            fast = fast?.next.as_deref();
            slow = slow.next.as_deref()?;
        }

        Some(Rc::new(RefCell::new(TreeNode {
            val: slow.val,
            left: build(start, Some(slow)),
            right: build(slow.next.as_deref(), end),
        })))
    }

    build(head.as_deref(), None)
}
