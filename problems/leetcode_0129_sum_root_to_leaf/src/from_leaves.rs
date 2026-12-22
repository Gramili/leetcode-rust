//! Od dece ka roditelju: čvor vrati zbir brojeva ispod sebe i to koliko
//! mesta su ti brojevi dugi, pa roditelj svoju cifru doda ispred.
//! Vreme O(n), dodatna memorija O(h), gde je h visina stabla.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn sum_numbers(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {
    /// Za brojeve koje čitaju putevi od `node` do svakog lista ispod:
    /// (zbir tih brojeva, zbir 10^k, gde je k broj cifara ispod `node`).
    /// Drugi broj kaže koliko vredi cifra dodata ispred svih njih.
    fn below(node: &Rc<RefCell<TreeNode>>) -> (i64, i64) {
        let node = node.borrow();
        let mut sum = 0;
        let mut weight = 0;
        for child in [&node.left, &node.right].into_iter().flatten() {
            let (child_sum, child_weight) = below(child);
            sum += child_sum;
            // Ispod ovog čvora je jedna cifra više nego ispod deteta.
            weight += child_weight * 10;
        }
        if weight == 0 {
            // List: njegov broj je samo njegova cifra, na mestu jedinica.
            weight = 1;
        }
        // Cifra čvora stoji ispred svakog broja ispod, na mestu weight.
        (sum + i64::from(node.val) * weight, weight)
    }

    // Zadatak tvrdi da odgovor staje u i32; težine ne moraju, pa idu u i64.
    root.as_ref().map_or(0, |root| below(root).0 as i32)
}
