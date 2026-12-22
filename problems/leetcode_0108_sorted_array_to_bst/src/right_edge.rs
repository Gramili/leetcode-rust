//! Dodavanje jednog po jednog: svaki broj ide na kraj desne ivice, a kad se
//! stablo nagne, rotacija ga ispravi. Vreme O(n), dodatna memorija O(log n).

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn sorted_array_to_bst(
    // Strogo rastući niz.
    nums: Vec<i32>,
) -> Option<Rc<RefCell<TreeNode>>> {
    // Čvor na desnoj ivici, sa visinom levog dela i celog podstabla.
    struct Spot {
        node: Rc<RefCell<TreeNode>>,
        left: usize,
        height: usize,
    }

    // Desna ivica od korena naniže. Sve levo od nje je završeno i više se
    // ne gleda.
    let mut edge: Vec<Spot> = Vec::new();

    for val in nums {
        // Novi broj je najveći do sada, pa mu je mesto skroz desno.
        let node = Rc::new(RefCell::new(TreeNode::new(val)));
        if let Some(last) = edge.last() {
            last.node.borrow_mut().right = Some(node.clone());
        }
        edge.push(Spot {
            node,
            left: 0,
            height: 1,
        });

        // Od novog čvora naviše: svako iznad je porastao za jedan, sve dok
        // se neko ne nagne previše.
        for at in (1..edge.len()).rev() {
            let (left, height) = (edge[at - 1].left, edge[at].height);
            if height <= left + 1 {
                edge[at - 1].height = height + 1;
                continue;
            }
            // Desno je dva nivoa dublje. Rotacija: desno dete ide gore, a
            // nagnuti čvor postaje njegovo levo dete.
            let low = edge.remove(at - 1).node;
            let high = &mut edge[at - 1];
            low.borrow_mut().right = high.node.borrow_mut().left.take();
            high.node.borrow_mut().left = Some(low);
            high.left = left + 1;
            // Onaj ko je držao nagnuti čvor sada drži novi vrh.
            let high = high.node.clone();
            if at >= 2 {
                edge[at - 2].node.borrow_mut().right = Some(high);
            }
            // Visina ovog dela je opet kao pre dodavanja, pa iznad nema
            // nikakve promene.
            break;
        }
    }
    edge.into_iter().next().map(|top| top.node)
}
