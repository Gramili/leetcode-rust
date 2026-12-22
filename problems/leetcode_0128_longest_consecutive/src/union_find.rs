//! Disjunktni skupovi: svaki broj se spoji sa skupom broja za jedan većeg.
//! Vreme O(n · α(n)) u proseku, dodatna memorija O(n).

use std::collections::HashMap;

pub fn longest_consecutive(nums: Vec<i32>) -> i32 {
    // Predstavnik skupa: idi po roditeljima do korena, a usput svaki
    // čvor prevezi na dedu, da sledeća pretraga bude kraća.
    fn root(parent: &mut [usize], mut node: usize) -> usize {
        while parent[node] != node {
            parent[node] = parent[parent[node]];
            node = parent[node];
        }
        node
    }

    // Svaka različita vrednost dobija redni broj, svoj čvor.
    let mut index: HashMap<i32, usize> = HashMap::with_capacity(nums.len());
    let mut values = Vec::with_capacity(nums.len());
    for x in nums {
        index.entry(x).or_insert_with(|| {
            values.push(x);
            values.len() - 1
        });
    }
    // Na početku je svaki čvor sam svoj skup, veličine 1.
    let mut parent: Vec<usize> = (0..values.len()).collect();
    let mut size = vec![1; values.len()];
    for (node, &x) in values.iter().enumerate() {
        let Some(&next) = index.get(&(x + 1)) else {
            continue;
        };
        let (a, b) = (root(&mut parent, node), root(&mut parent, next));
        // Manji skup se kači ispod većeg, pa putevi ostaju kratki.
        let (big, small) = if size[a] >= size[b] { (a, b) } else { (b, a) };
        parent[small] = big;
        size[big] += size[small];
    }
    // Koren ima veličinu celog skupa, a ostali čvorovi manju.
    size.into_iter().max().unwrap_or(0)
}
