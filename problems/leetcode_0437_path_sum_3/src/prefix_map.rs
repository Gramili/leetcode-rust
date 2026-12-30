//! Heš tabela zbirova na putu od korena, uz skidanje pri povratku.
//! Vreme O(n) u proseku, dodatna memorija najviše O(n).

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::collections::HashMap;
use std::hash::{BuildHasherDefault, Hasher};
use std::rc::Rc;

pub fn path_sum(root: Option<Rc<RefCell<TreeNode>>>, target_sum: i32) -> i32 {
    /// Heš jednog broja: množenje, pa gornja polovina siđe u donju.
    #[derive(Default)]
    struct Mix(u64);
    impl Hasher for Mix {
        fn write_i64(&mut self, sum: i64) {
            let product = (sum as u64).wrapping_mul(0x9E37_79B9_7F4A_7C15);
            self.0 = product ^ (product >> 32);
        }
        fn write(&mut self, _: &[u8]) {
            unreachable!("ključevi su samo i64")
        }
        fn finish(&self) -> u64 {
            self.0
        }
    }
    /// Zbir od korena, i koliko predaka ga trenutno ima.
    type Above = HashMap<i64, i32, BuildHasherDefault<Mix>>;

    fn visit(node: &Rc<RefCell<TreeNode>>, sum: i64, target: i64, above: &mut Above) -> i32 {
        let node = node.borrow();
        let sum = sum + i64::from(node.val);
        // Prvo pitanje, pa upis: za target 0 bi čvor inače našao sebe.
        let mut count = above.get(&(sum - target)).copied().unwrap_or(0);
        *above.entry(sum).or_insert(0) += 1;
        for child in [&node.left, &node.right].into_iter().flatten() {
            count += visit(child, sum, target, above);
        }
        // Skidanje: brat ne sme da vidi zbir iz ove grane.
        *above.get_mut(&sum).expect("upisan je gore") -= 1;
        count
    }

    // Mesta za prvih pedesetak zbirova odmah, da tabela ne raste od nule.
    let mut above = Above::with_capacity_and_hasher(50, Default::default());
    // Zbir pre korena: put sme da počne i u samom korenu.
    above.insert(0, 1);
    root.map_or(0, |root| visit(&root, 0, i64::from(target_sum), &mut above))
}
