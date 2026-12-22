//! Granice: stablo se sklapa u mislima, a broj ulazi samo gde sme da stoji.
//! Vreme O(n), dodatna memorija O(h), gde je h visina stabla.

pub fn verify_preorder(preorder: Vec<i32>) -> bool {
    /// Skida sa početka `rest` jedno podstablo sa vrednostima između
    /// `low` i `high`. Ako prvi broj tu ne sme, podstablo je prazno.
    fn take_tree(rest: &mut &[i32], low: i32, high: i32) {
        let Some((&root, after)) = rest.split_first() else {
            return;
        };
        if root <= low || root >= high {
            // Nije greška: možda mu je mesto kod nekog pretka.
            return;
        }
        *rest = after;
        take_tree(rest, low, root);
        take_tree(rest, root, high);
    }

    let mut rest = &preorder[..];
    take_tree(&mut rest, i32::MIN, i32::MAX);
    // Broj koji je preostao nije mogao ni na jedno slobodno mesto.
    rest.is_empty()
}
