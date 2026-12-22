//! Rekurzija po opsegu: svaki broj redom u koren, pa svi levi sa svim desnim.
//! Vreme O(Cₙ), memorija O(Cₙ), gde je Cₙ broj stabala.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn generate_trees(n: i32) -> Vec<Option<Rc<RefCell<TreeNode>>>> {
    // Kraće ime, da se dugačak tip ne ponavlja u svakom redu.
    type Tree = Option<Rc<RefCell<TreeNode>>>;

    /// Sva stabla pretrage sa brojevima od low do high.
    fn build(low: i32, high: i32) -> Vec<Tree> {
        // Od praznog opsega se pravi tačno jedno stablo: prazno. Kad bi
        // ovde stajao prazan spisak, donje petlje ne bi imale šta da spoje
        // i nijedno stablo ne bi nastalo.
        if low > high {
            return vec![None];
        }

        let mut trees = Vec::new();
        for root in low..=high {
            // Koren deli opseg: manji brojevi moraju levo, a veći desno.
            let lefts = build(low, root - 1);
            let rights = build(root + 1, high);

            // Strane ne zavise jedna od druge, pa se uzimaju svi parovi.
            for left in &lefts {
                for right in &rights {
                    // clone ovde ne kopira podstablo, nego samo vezu ka
                    // njemu. Isto podstablo zato visi u više stabala.
                    let (left, right) = (left.clone(), right.clone());
                    let node = TreeNode {
                        val: root,
                        left,
                        right,
                    };
                    trees.push(Some(Rc::new(RefCell::new(node))));
                }
            }
        }
        trees
    }

    build(1, n)
}
