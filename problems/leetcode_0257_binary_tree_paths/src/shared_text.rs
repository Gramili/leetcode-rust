//! Zajednički tekst: svi dopisuju u isti, a pri povratku ga skrate.
//! Vreme O(n + h · K), dodatna memorija O(h), gde je K broj listova.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn binary_tree_paths(root: Option<Rc<RefCell<TreeNode>>>) -> Vec<String> {
    /// `text` je na ulasku put do roditelja, i takav mora da ostane.
    fn visit(node: &TreeNode, text: &mut String, paths: &mut Vec<String>) {
        // Broj može da ima od jednog do četiri znaka. Zato se pamti
        // dokle je tekst bio dug, umesto da se broji koliko skinuti.
        let before = text.len();
        if before > 0 {
            text.push_str("->");
        }
        text.push_str(&node.val.to_string());

        if node.left.is_none() && node.right.is_none() {
            // Jedina kopija puta, i to baš ona koja ide u rezultat.
            paths.push(text.clone());
        }
        // List nema dece, pa kod njega petlja ne uradi ništa.
        for child in [&node.left, &node.right].into_iter().flatten() {
            visit(&child.borrow(), text, paths);
        }
        // Odjednom se skidaju i strelica i sve cifre.
        text.truncate(before);
    }

    let mut paths = Vec::new();
    if let Some(root) = &root {
        visit(&root.borrow(), &mut String::new(), &mut paths);
    }
    paths
}
