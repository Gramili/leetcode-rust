//! Tipovi koje LeetCode sam dodaje uz zadatak, u istom obliku kao na sajtu,
//! plus pomoćne funkcije za testove i merenja.

pub mod bench;

/// Čvor jednostruko povezane liste.
#[derive(PartialEq, Eq, Clone, Debug)]
pub struct ListNode {
    pub val: i32,
    pub next: Option<Box<ListNode>>,
}

impl ListNode {
    #[inline]
    pub fn new(val: i32) -> Self {
        ListNode { next: None, val }
    }
}

/// Pravi listu od niza: `[2, 4, 3]` postaje `2 -> 4 -> 3`.
pub fn list_from(values: &[i32]) -> Option<Box<ListNode>> {
    values
        .iter()
        .rev()
        .fold(None, |next, &val| Some(Box::new(ListNode { val, next })))
}

/// Čita vrednosti liste redom, bez menjanja liste.
pub fn list_to_vec(list: &Option<Box<ListNode>>) -> Vec<i32> {
    std::iter::successors(list.as_deref(), |node| node.next.as_deref())
        .map(|node| node.val)
        .collect()
}

/// Veza ka čvoru stabla, u obliku koji LeetCode koristi: `Rc` jer čvor može
/// da ima više vlasnika, a `RefCell` jer se sadržaj menja i kroz deljenu vezu.
/// Pune putanje stoje zato što se ovaj fajl na stranici prevodi zajedno sa
/// rešenjem, koje `Rc` i `RefCell` uvozi samo.
pub type Tree = Option<std::rc::Rc<std::cell::RefCell<TreeNode>>>;

/// Čvor binarnog stabla.
#[derive(Debug, PartialEq, Eq)]
pub struct TreeNode {
    pub val: i32,
    pub left: Option<std::rc::Rc<std::cell::RefCell<TreeNode>>>,
    pub right: Option<std::rc::Rc<std::cell::RefCell<TreeNode>>>,
}

impl TreeNode {
    #[inline]
    pub fn new(val: i32) -> Self {
        TreeNode {
            val,
            left: None,
            right: None,
        }
    }
}

/// Pravi stablo od LeetCode zapisa po nivoima; `None` je prazno mesto.
/// Deca praznog mesta se ne pišu: `[1, null, 2, 3]` je 1, desno 2, levo od 2 je 3.
pub fn tree_from(values: &[Option<i32>]) -> Tree {
    let node = |val| std::rc::Rc::new(std::cell::RefCell::new(TreeNode::new(val)));
    let mut rest = values.iter().copied();
    let root = node(rest.next()??);
    let mut waiting = std::collections::VecDeque::from([root.clone()]);
    while let Some(parent) = waiting.pop_front() {
        for is_left in [true, false] {
            let Some(val) = rest.next() else {
                return Some(root);
            };
            let child = val.map(node);
            waiting.extend(child.clone());
            let mut parent = parent.borrow_mut();
            if is_left {
                parent.left = child;
            } else {
                parent.right = child;
            }
        }
    }
    Some(root)
}

/// Obrnuto od `tree_from`: zapis po nivoima, bez praznih mesta na kraju.
pub fn tree_to_vec(root: &Tree) -> Vec<Option<i32>> {
    let mut out = Vec::new();
    let mut waiting = std::collections::VecDeque::from([root.clone()]);
    while let Some(spot) = waiting.pop_front() {
        out.push(spot.as_ref().map(|node| node.borrow().val));
        if let Some(node) = spot {
            let node = node.borrow();
            waiting.extend([node.left.clone(), node.right.clone()]);
        }
    }
    while out.last() == Some(&None) {
        out.pop();
    }
    out
}

/// Veza ka čvoru sa `next`, u istom obliku kao `Tree`.
pub type Linked = Option<std::rc::Rc<std::cell::RefCell<Node>>>;

/// Čvor binarnog stabla koji zna i svog desnog suseda na istom nivou
/// (zadaci 116 i 117). Nema `PartialEq` ni `Debug`: do istog čvora se stiže
/// i preko roditelja i preko suseda, pa bi se isti delovi prolazili iznova.
pub struct Node {
    pub val: i32,
    pub left: Option<std::rc::Rc<std::cell::RefCell<Node>>>,
    pub right: Option<std::rc::Rc<std::cell::RefCell<Node>>>,
    pub next: Option<std::rc::Rc<std::cell::RefCell<Node>>>,
}

impl Node {
    #[inline]
    pub fn new(val: i32) -> Self {
        Node {
            val,
            left: None,
            right: None,
            next: None,
        }
    }
}

/// Isto stablo, sa čvorovima koji imaju i `next`; sve veze `next` su prazne.
pub fn linked_from(values: &[Option<i32>]) -> Linked {
    fn copy(spot: &Tree) -> Linked {
        let node = spot.as_ref()?.borrow();
        let mut out = Node::new(node.val);
        out.left = copy(&node.left);
        out.right = copy(&node.right);
        Some(std::rc::Rc::new(std::cell::RefCell::new(out)))
    }
    copy(&tree_from(values))
}

/// Nivoi pročitani samo preko veza `next`, od najlevljeg čvora svakog nivoa.
/// Početak sledećeg nivoa je prvo dete na koje se naiđe. Ako neka veza
/// nedostaje, nivo ispadne kraći, pa test to vidi.
pub fn linked_levels(root: &Linked) -> Vec<Vec<i32>> {
    let mut out = Vec::new();
    let mut start = root.clone();
    while let Some(first) = start.take() {
        let mut level = Vec::new();
        let mut current = Some(first);
        while let Some(node) = current {
            let node = node.borrow();
            level.push(node.val);
            if start.is_none() {
                start = node.left.clone().or_else(|| node.right.clone());
            }
            current = node.next.clone();
        }
        out.push(level);
    }
    out
}

/// Veza ka čvoru grafa (zadatak 133).
pub type Graph = Option<std::rc::Rc<std::cell::RefCell<GraphNode>>>;

/// Čvor neusmerenog grafa sa spiskom suseda (zadatak 133). LeetCode ovaj
/// zadatak nema u Rustu; oblik je prevod njegovog `Node`. Susedi su jake
/// veze, pa graf sa krugom ne nestaje sam: posle upotrebe pozovi
/// `graph_free`, inače memorija ostaje zauzeta do kraja programa.
pub struct GraphNode {
    pub val: i32,
    pub neighbors: Vec<std::rc::Rc<std::cell::RefCell<GraphNode>>>,
}

impl GraphNode {
    #[inline]
    pub fn new(val: i32) -> Self {
        GraphNode {
            val,
            neighbors: Vec::new(),
        }
    }
}

/// Graf iz LeetCode spiska suseda: red `i` su susedi čvora `i + 1`. Vraća
/// čvor 1, ili `None` za prazan spisak.
pub fn graph_from(adjacency: &[Vec<i32>]) -> Graph {
    use std::{cell::RefCell, rc::Rc};
    let nodes: Vec<_> = (1..=adjacency.len() as i32)
        .map(|val| Rc::new(RefCell::new(GraphNode::new(val))))
        .collect();
    for (node, row) in nodes.iter().zip(adjacency) {
        node.borrow_mut().neighbors = row
            .iter()
            .map(|&v| Rc::clone(&nodes[v as usize - 1]))
            .collect();
    }
    nodes.into_iter().next()
}

/// Svi čvorovi dostižni iz `root`, svaki jednom, uređeni po `val`.
fn graph_nodes(root: &Graph) -> Vec<std::rc::Rc<std::cell::RefCell<GraphNode>>> {
    use std::rc::Rc;
    let mut seen: Vec<Rc<_>> = root.iter().cloned().collect();
    let mut at = 0;
    while at < seen.len() {
        let next = seen[at].borrow().neighbors.clone();
        for node in next {
            if !seen.iter().any(|s| Rc::ptr_eq(s, &node)) {
                seen.push(node);
            }
        }
        at += 1;
    }
    seen.sort_by_key(|n| n.borrow().val);
    seen
}

/// Nazad u spisak suseda, po `val` (vrednosti su 1..=n, kao na LeetCode-u).
pub fn graph_to_adjacency(root: &Graph) -> Vec<Vec<i32>> {
    graph_nodes(root)
        .iter()
        .map(|n| {
            n.borrow()
                .neighbors
                .iter()
                .map(|m| m.borrow().val)
                .collect()
        })
        .collect()
}

/// Da li dva grafa nemaju nijedan zajednički čvor (kopija mora da bude
/// nova, a ne da deli čvorove sa originalom).
pub fn graphs_disjoint(a: &Graph, b: &Graph) -> bool {
    let (a, b) = (graph_nodes(a), graph_nodes(b));
    a.iter()
        .all(|x| b.iter().all(|y| !std::rc::Rc::ptr_eq(x, y)))
}

/// Raskida sve veze između čvorova, pa graf može da se oslobodi. Bez
/// rekurzije, pa radi i za veliki graf.
pub fn graph_free(root: &Graph) {
    let mut stack: Vec<_> = root.iter().cloned().collect();
    while let Some(node) = stack.pop() {
        stack.append(&mut node.borrow_mut().neighbors);
    }
}

/// Veza ka čvoru liste sa `random` (zadatak 138).
pub type RandomList = Option<std::rc::Rc<std::cell::RefCell<RandomNode>>>;

/// Čvor liste koji uz `next` ima i `random`, vezu ka bilo kom čvoru iste
/// liste ili ni ka jednom (zadatak 138). LeetCode ovaj zadatak nema u Rustu.
/// Lista je vlasnik čvorova preko `next`; `random` je slaba veza (`Weak`),
/// pa krug preko `random` ne zadržava memoriju.
pub struct RandomNode {
    pub val: i32,
    pub next: Option<std::rc::Rc<std::cell::RefCell<RandomNode>>>,
    pub random: Option<std::rc::Weak<std::cell::RefCell<RandomNode>>>,
}

impl RandomNode {
    #[inline]
    pub fn new(val: i32) -> Self {
        RandomNode {
            val,
            next: None,
            random: None,
        }
    }
}

impl Drop for RandomNode {
    /// Oslobađanje bez rekurzije, da duga lista ne prepuni stack.
    fn drop(&mut self) {
        let mut next = self.next.take();
        while let Some(node) = next {
            next = match std::rc::Rc::try_unwrap(node) {
                Ok(cell) => cell.into_inner().next.take(),
                Err(_) => None,
            };
        }
    }
}

/// Lista iz LeetCode oblika `[[val, random_index], ...]`.
pub fn random_list_from(pairs: &[(i32, Option<usize>)]) -> RandomList {
    use std::{cell::RefCell, rc::Rc};
    let nodes: Vec<_> = pairs
        .iter()
        .map(|&(val, _)| Rc::new(RefCell::new(RandomNode::new(val))))
        .collect();
    for (at, &(_, random)) in pairs.iter().enumerate() {
        let mut node = nodes[at].borrow_mut();
        node.next = nodes.get(at + 1).cloned();
        node.random = random.map(|r| Rc::downgrade(&nodes[r]));
    }
    nodes.into_iter().next()
}

/// Nazad u `[(val, random_index)]`. Indeks se nalazi po adresi čvora, pa
/// `random` koji vodi u drugu listu (ne u kopiju) daje `usize::MAX`.
pub fn random_list_to_vec(head: &RandomList) -> Vec<(i32, Option<usize>)> {
    use std::rc::Rc;
    let mut nodes = Vec::new();
    let mut at = head.clone();
    while let Some(node) = at {
        at = node.borrow().next.clone();
        nodes.push(node);
    }
    nodes
        .iter()
        .map(|node| {
            let node = node.borrow();
            let random = node
                .random
                .as_ref()
                .and_then(|w| w.upgrade())
                .map(|target| {
                    nodes
                        .iter()
                        .position(|n| Rc::ptr_eq(n, &target))
                        .unwrap_or(usize::MAX)
                });
            (node.val, random)
        })
        .collect()
}

/// Veza ka čvoru liste koja sme da ima krug (zadaci 141 i 142).
pub type CycleList = Option<std::rc::Rc<std::cell::RefCell<CycleNode>>>;

/// Čvor jednostruko povezane liste čiji poslednji čvor sme da pokazuje
/// nazad u listu (zadaci 141 i 142). LeetCode ove zadatke nema u Rustu, jer
/// `Option<Box<ListNode>>` ne može da napravi krug. Veze su jake, pa lista
/// sa krugom ne nestaje sama: posle upotrebe pozovi `cycle_free`.
pub struct CycleNode {
    pub val: i32,
    pub next: CycleList,
}

impl CycleNode {
    #[inline]
    pub fn new(val: i32) -> Self {
        CycleNode { val, next: None }
    }
}

/// Lista iz LeetCode oblika: vrednosti i `pos`, indeks čvora na koji
/// pokazuje poslednji (-1 znači bez kruga).
pub fn cycle_list_from(values: &[i32], pos: i32) -> CycleList {
    use std::{cell::RefCell, rc::Rc};
    let nodes: Vec<_> = values
        .iter()
        .map(|&v| Rc::new(RefCell::new(CycleNode::new(v))))
        .collect();
    for pair in nodes.windows(2) {
        pair[0].borrow_mut().next = Some(Rc::clone(&pair[1]));
    }
    if let (Some(last), Ok(at)) = (nodes.last(), usize::try_from(pos)) {
        last.borrow_mut().next = Some(Rc::clone(&nodes[at]));
    }
    nodes.into_iter().next()
}

/// Redni broj čvora `node` u listi (po adresi), ili `None` kad je `node`
/// prazan ili nije u listi. Za proveru odgovora u zadatku 142.
pub fn cycle_index(head: &CycleList, node: &CycleList) -> Option<usize> {
    let target = node.as_ref()?;
    let mut at = head.clone();
    let mut seen = Vec::new();
    while let Some(current) = at {
        if seen.iter().any(|s| std::rc::Rc::ptr_eq(s, &current)) {
            return None;
        }
        if std::rc::Rc::ptr_eq(&current, target) {
            return Some(seen.len());
        }
        at = current.borrow().next.clone();
        seen.push(current);
    }
    None
}

/// Raskida sve veze, pa lista može da se oslobodi. Bez rekurzije, pa radi
/// i za dugu listu.
pub fn cycle_free(head: &CycleList) {
    let mut at = head.clone();
    while let Some(node) = at {
        at = node.borrow_mut().next.take();
    }
}

/// Broj ili spisak istih takvih stavki (zadaci 339, 341, 364 i 385).
#[derive(Clone, Debug, PartialEq, Eq)]
pub enum NestedInteger {
    Int(i32),
    List(Vec<NestedInteger>),
}

/// Stavke iz LeetCode zapisa, npr. `[[1,1],2,[1,1]]`. Spoljni spisak se podrazumeva,
/// kako ga dobijaju zadaci 339, 341 i 364. Bez rekurzije, pa radi za svaku dubinu.
pub fn nested_from(text: &str) -> Vec<NestedInteger> {
    let mut open: Vec<Vec<NestedInteger>> = vec![Vec::new()];
    let mut rest = text;
    while let Some(first) = rest.chars().next() {
        match first {
            '[' => open.push(Vec::new()),
            ']' => {
                let done = open.pop().expect("zagrada viška");
                let around = open.last_mut().expect("zagrada viška");
                around.push(NestedInteger::List(done));
            }
            '-' | '0'..='9' => {
                let end = rest[1..].find([',', ']']).map_or(rest.len(), |i| i + 1);
                let number = rest[..end].trim().parse().expect("broj");
                open.last_mut()
                    .expect("spoljni spisak")
                    .push(NestedInteger::Int(number));
                rest = &rest[end..];
                continue;
            }
            _ => {}
        }
        rest = &rest[first.len_utf8()..];
    }
    let mut whole = open.pop().expect("spoljni spisak");
    match whole.pop() {
        Some(NestedInteger::List(items)) if whole.is_empty() && open.is_empty() => items,
        _ => panic!("nije jedan spisak: {text}"),
    }
}

/// Zapis jedne stavke kao na LeetCode-u, bez razmaka.
pub fn nested_to_string(item: &NestedInteger) -> String {
    match item {
        NestedInteger::Int(number) => number.to_string(),
        NestedInteger::List(items) => {
            let inside: Vec<String> = items.iter().map(nested_to_string).collect();
            format!("[{}]", inside.join(","))
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn nested_integers_round_trip() {
        for text in ["[]", "[[]]", "[[1,1],2,[1,1]]", "[1,[4,[-6]]]", "[-7]"] {
            let items = nested_from(text);
            assert_eq!(nested_to_string(&NestedInteger::List(items)), text);
        }
        let spaced = nested_from("[1, [2, 3]]");
        assert_eq!(spaced, nested_from("[1,[2,3]]"));
    }

    #[test]
    fn tree_round_trip() {
        let cases: [&[Option<i32>]; 5] = [
            &[],
            &[Some(1)],
            &[Some(1), None, Some(2), Some(3)],
            &[Some(5), Some(1), Some(4), None, None, Some(3), Some(6)],
            &[Some(1), Some(2), None, Some(3), None, Some(4)],
        ];
        for values in cases {
            assert_eq!(tree_to_vec(&tree_from(values)), values);
        }
        let tree = tree_from(cases[2]).unwrap();
        let right = tree.borrow().right.clone().unwrap();
        assert!(tree.borrow().left.is_none());
        assert_eq!(right.borrow().left.as_ref().unwrap().borrow().val, 3);
    }

    #[test]
    fn linked_levels_follow_next_only() {
        let root = linked_from(&[Some(1), Some(2), Some(3), None, Some(5)]);
        // Bez veza se na svakom nivou vidi samo prvi čvor.
        assert_eq!(linked_levels(&root), [vec![1], vec![2], vec![5]]);
        let top = root.clone().unwrap();
        let (left, right) = (top.borrow().left.clone(), top.borrow().right.clone());
        left.unwrap().borrow_mut().next = right;
        assert_eq!(linked_levels(&root), [vec![1], vec![2, 3], vec![5]]);
        assert!(linked_levels(&linked_from(&[])).is_empty());
    }

    #[test]
    fn graph_round_trip() {
        let adjacency = vec![vec![2, 4], vec![1, 3], vec![2, 4], vec![1, 3]];
        let graph = graph_from(&adjacency);
        assert_eq!(graph_to_adjacency(&graph), adjacency);
        assert!(!graphs_disjoint(&graph, &graph));
        let other = graph_from(&adjacency);
        assert!(graphs_disjoint(&graph, &other));
        graph_free(&graph);
        graph_free(&other);
        assert!(graph_to_adjacency(&graph_from(&[])).is_empty());
        assert_eq!(
            graph_to_adjacency(&graph_from(&[vec![]])),
            [Vec::<i32>::new()]
        );
    }

    #[test]
    fn random_list_round_trip() {
        let pairs = [
            (7, None),
            (13, Some(0)),
            (11, Some(4)),
            (10, Some(2)),
            (1, Some(0)),
        ];
        assert_eq!(random_list_to_vec(&random_list_from(&pairs)), pairs);
        assert!(random_list_to_vec(&random_list_from(&[])).is_empty());
        // Duga lista se oslobađa bez prepunjavanja stack-a.
        let long: Vec<_> = (0..200_000).map(|i| (i, Some(0))).collect();
        drop(random_list_from(&long));
    }

    #[test]
    fn cycle_list_round_trip() {
        let head = cycle_list_from(&[3, 2, 0, -4], 1);
        let second = head.as_ref().unwrap().borrow().next.clone();
        assert_eq!(cycle_index(&head, &second), Some(1));
        // Poslednji pokazuje na drugi.
        let mut last = second.clone();
        for _ in 0..2 {
            last = last.unwrap().borrow().next.clone();
        }
        let after = last.as_ref().unwrap().borrow().next.clone();
        assert_eq!(cycle_index(&head, &after), Some(1));
        cycle_free(&head);
        let plain = cycle_list_from(&[1, 2], -1);
        assert_eq!(cycle_index(&plain, &None), None);
        assert!(cycle_list_from(&[], -1).is_none());
        let long = cycle_list_from(&vec![7; 200_000], 0);
        cycle_free(&long);
    }
}
