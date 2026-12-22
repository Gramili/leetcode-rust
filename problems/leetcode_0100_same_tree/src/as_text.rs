//! Zapis u tekst: svako stablo se zapiše, pa se uporede dva teksta.
//! Vreme O(n), dodatna memorija O(n).

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::fmt::Write;
use std::rc::Rc;

pub fn is_same_tree(
    // Prazno stablo je None.
    p: Option<Rc<RefCell<TreeNode>>>,
    q: Option<Rc<RefCell<TreeNode>>>,
) -> bool {
    type Tree = Option<Rc<RefCell<TreeNode>>>;

    /// Zapis: prvo čvor, pa levi deo, pa desni.
    fn describe(tree: &Tree, out: &mut String) {
        let Some(node) = tree else {
            // Bez znaka za prazno mesto bi dete levo i dete desno dali
            // isti tekst.
            out.push('#');
            return;
        };
        let node = node.borrow();
        // Zarez odvaja brojeve: bez njega su 1 pa 12 isto što i 11 pa 2.
        write!(out, "{},", node.val).unwrap();
        describe(&node.left, out);
        describe(&node.right, out);
    }

    // Oba zapisa se prave do kraja, čak i kad se stabla razlikuju u korenu.
    let (mut first, mut second) = (String::new(), String::new());
    describe(&p, &mut first);
    describe(&q, &mut second);
    first == second
}
