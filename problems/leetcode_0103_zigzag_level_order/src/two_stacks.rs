//! Dva steka: i samo kretanje kroz stablo ide čas udesno, čas ulevo.
//! Vreme O(n), dodatna memorija O(n) za najširi nivo.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::mem;
use std::rc::Rc;

pub fn zigzag_level_order(
    // Prazno stablo je None.
    root: Option<Rc<RefCell<TreeNode>>>,
) -> Vec<Vec<i32>> {
    let mut out = Vec::new();
    // Nivo koji se čita. Na vrhu steka je onaj ko je sledeći.
    let mut current: Vec<Rc<RefCell<TreeNode>>> = root.into_iter().collect();
    let mut next = Vec::new();

    while !current.is_empty() {
        let mut level = Vec::with_capacity(current.len());
        let leftwards = out.len() % 2 == 1;
        // Stek vraća obrnuto od ulaska, pa će sledeći nivo sam od sebe
        // krenuti sa one strane na kojoj se ovaj završio.
        while let Some(node) = current.pop() {
            let node = node.borrow();
            level.push(node.val);
            // I deca moraju da menjaju redosled, inače bi braća na svakom
            // drugom nivou ostala okrenuta.
            let (first, second) = if leftwards {
                (&node.right, &node.left)
            } else {
                (&node.left, &node.right)
            };
            next.extend(first.clone());
            next.extend(second.clone());
        }
        out.push(level);
        // Ispražnjen stek se puni iznova, pa se memorija ne zauzima opet.
        mem::swap(&mut current, &mut next);
    }
    out
}
