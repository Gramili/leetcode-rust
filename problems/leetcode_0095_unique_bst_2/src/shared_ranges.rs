//! Tabela po opsezima: svaki opseg se reši jednom, a podstabla se dele.
//! Vreme O(Cₙ), memorija O(Cₙ), gde je Cₙ broj stabala. Izabrano rešenje.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn generate_trees(n: i32) -> Vec<Option<Rc<RefCell<TreeNode>>>> {
    // Kraće ime, da se dugačak tip ne ponavlja u svakom redu.
    type Tree = Option<Rc<RefCell<TreeNode>>>;
    let n = n as usize;

    // known[len][low] su sva stabla od len uzastopnih brojeva, počev od
    // low. Za len = 0 je to uvek jedno stablo, i to prazno. Mesto 0 se ne
    // koristi, da bi low bio baš prvi broj, a ne broj umanjen za jedan.
    let mut known: Vec<Vec<Vec<Tree>>> = vec![vec![vec![None]; n + 2]];

    // Opsezi idu od kratkih ka dugačkim, pa su oba dela uvek već u tabeli.
    for len in 1..=n {
        let mut row = vec![Vec::new()];
        for low in 1..=n + 1 - len {
            let mut trees = Vec::new();
            for smaller in 0..len {
                // Levo od korena je smaller brojeva, a desno svi ostali.
                let root = low + smaller;
                let lefts = &known[smaller][low];
                let rights = &known[len - 1 - smaller][root + 1];
                for left in lefts {
                    for right in rights {
                        // Nov je samo koren. clone samo doda vlasnika
                        // postojećem podstablu, čvorovi se ne kopiraju.
                        let node = TreeNode {
                            val: root as i32,
                            left: left.clone(),
                            right: right.clone(),
                        };
                        trees.push(Some(Rc::new(RefCell::new(node))));
                    }
                }
            }
            row.push(trees);
        }
        known.push(row);
    }

    // Poslednji red ima samo jedan opseg, od 1 do n. pop ga iznosi iz
    // tabele, pa rezultat ne mora da se prepisuje.
    known
        .pop()
        .and_then(|mut row| row.pop())
        .unwrap_or_default()
}
