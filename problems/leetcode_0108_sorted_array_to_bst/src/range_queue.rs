//! Red isečaka: stablo raste nivo po nivo, bez rekurzije.
//! Vreme O(n), dodatna memorija O(n) za isečke najšireg nivoa.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::collections::VecDeque;
use std::rc::Rc;

pub fn sorted_array_to_bst(
    // Strogo rastući niz.
    nums: Vec<i32>,
) -> Option<Rc<RefCell<TreeNode>>> {
    // Nov čvor sa srednjom vrednošću isečka; za prazan isečak nema čvora.
    let middle_node = |values: &[i32]| {
        let &val = values.get(values.len() / 2)?;
        Some(Rc::new(RefCell::new(TreeNode::new(val))))
    };

    let root = middle_node(&nums)?;
    // Čvorovi koji već postoje, ali još nemaju decu, uz isečak koji im
    // pripada. Najstariji je prvi na redu.
    let mut waiting = VecDeque::from([(root.clone(), &nums[..])]);

    while let Some((parent, values)) = waiting.pop_front() {
        let middle = values.len() / 2;
        let (left, right) = (&values[..middle], &values[middle + 1..]);

        let mut parent = parent.borrow_mut();
        parent.left = middle_node(left);
        parent.right = middle_node(right);
        // Deca staju na kraj reda. Prazno mesto je None, pa ga extend
        // preskoči.
        waiting.extend(parent.left.clone().map(|child| (child, left)));
        waiting.extend(parent.right.clone().map(|child| (child, right)));
    }
    Some(root)
}
