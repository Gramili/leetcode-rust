//! Svaki nivo posebno: za svaku dubinu se ponovo kreće od korena.
//! Vreme O(n · h), dakle O(n²) za lanac, a dodatna memorija O(h).

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn level_order(root: Option<Rc<RefCell<TreeNode>>>) -> Vec<Vec<i32>> {
    type Tree = Option<Rc<RefCell<TreeNode>>>;

    /// Dopisuje vrednosti čvorova koji su tačno `below` koraka ispod.
    fn collect(spot: &Tree, below: usize, level: &mut Vec<i32>) {
        let Some(node) = spot else {
            return;
        };
        let node = node.borrow();
        if below == 0 {
            // Stiglo se do tražene dubine, pa se niže i ne gleda.
            level.push(node.val);
            return;
        }
        // Iz ugla deteta je traženi nivo za jedan korak bliži.
        collect(&node.left, below - 1, level);
        collect(&node.right, below - 1, level);
    }

    let mut out = Vec::new();
    loop {
        // Broj gotovih nivoa je ujedno i dubina sledećeg.
        let mut level = Vec::new();
        collect(&root, out.len(), &mut level);
        // Prazan nivo znači da ni dublje nema nikoga, jer bi čvor tamo
        // morao da ima roditelja ovde.
        if level.is_empty() {
            return out;
        }
        out.push(level);
    }
}
