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

/// Veza ka čvoru stabla sa proizvoljnim brojem dece (zadaci 428, 429 i 431).
pub type Nary = Option<std::rc::Rc<std::cell::RefCell<NaryNode>>>;

/// Čvor stabla sa proizvoljnim brojem dece. LeetCode ove zadatke nema u
/// Rustu; oblik je prevod njegovog `Node`.
#[derive(Debug, PartialEq, Eq)]
pub struct NaryNode {
    pub val: i32,
    pub children: Vec<std::rc::Rc<std::cell::RefCell<NaryNode>>>,
}

impl NaryNode {
    #[inline]
    pub fn new(val: i32) -> Self {
        NaryNode {
            val,
            children: Vec::new(),
        }
    }
}

/// Stablo iz LeetCode zapisa po nivoima: koren, pa `null`, pa deca svakog
/// čvora redom, a svaka grupa dece se završava sa `null`. Na kraju `null`
/// sme da izostane: `[1,null,3,2,4,null,5,6]`.
pub fn nary_from(values: &[Option<i32>]) -> Nary {
    use std::{cell::RefCell, rc::Rc};
    let new = |val| Rc::new(RefCell::new(NaryNode::new(val)));
    let root = new((*values.first()?)?);
    if let Some(separator) = values.get(1) {
        assert!(separator.is_none(), "posle korena ide null");
    }
    let mut waiting = std::collections::VecDeque::from([Rc::clone(&root)]);
    let mut parent = waiting.pop_front();
    for value in values.iter().skip(2) {
        match value {
            Some(val) => {
                let child = new(*val);
                let above = parent.as_ref().expect("nema čvora za ovu decu");
                above.borrow_mut().children.push(Rc::clone(&child));
                waiting.push_back(child);
            }
            None => parent = waiting.pop_front(),
        }
    }
    Some(root)
}

/// Obrnuto od `nary_from`, bez `null` na kraju.
pub fn nary_to_vec(root: &Nary) -> Vec<Option<i32>> {
    let Some(root) = root else {
        return Vec::new();
    };
    let mut out = vec![Some(root.borrow().val), None];
    let mut waiting = std::collections::VecDeque::from([root.clone()]);
    while let Some(node) = waiting.pop_front() {
        for child in &node.borrow().children {
            out.push(Some(child.borrow().val));
            waiting.push_back(child.clone());
        }
        out.push(None);
    }
    while out.last() == Some(&None) {
        out.pop();
    }
    out
}

/// Raskida sve veze bez rekurzije, pa duboko stablo može da se oslobodi.
pub fn nary_free(root: Nary) {
    let mut waiting: Vec<_> = root.into_iter().collect();
    while let Some(node) = waiting.pop() {
        waiting.append(&mut node.borrow_mut().children);
    }
}

/// Čvor stabla čiji su listovi jednobojni kvadrati, a ostali čvorovi imaju
/// tačno četvoro dece (zadatak 427). LeetCode ga nema u Rustu.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct QuadNode {
    pub val: bool,
    pub is_leaf: bool,
    pub top_left: Option<Box<QuadNode>>,
    pub top_right: Option<Box<QuadNode>>,
    pub bottom_left: Option<Box<QuadNode>>,
    pub bottom_right: Option<Box<QuadNode>>,
}

impl QuadNode {
    #[inline]
    pub fn new(val: bool, is_leaf: bool) -> Self {
        QuadNode {
            val,
            is_leaf,
            top_left: None,
            top_right: None,
            bottom_left: None,
            bottom_right: None,
        }
    }
}

/// Zapis po nivoima kao na LeetCode-u: `(is_leaf, val)` za svaki čvor i
/// `None` za dete koje ne postoji, bez `None` na kraju.
pub fn quad_to_vec(root: &Option<Box<QuadNode>>) -> Vec<Option<(bool, bool)>> {
    let mut out = Vec::new();
    let mut waiting = std::collections::VecDeque::from([root]);
    while let Some(spot) = waiting.pop_front() {
        out.push(spot.as_ref().map(|node| (node.is_leaf, node.val)));
        if let Some(node) = spot {
            waiting.extend([
                &node.top_left,
                &node.top_right,
                &node.bottom_left,
                &node.bottom_right,
            ]);
        }
    }
    while out.last() == Some(&None) {
        out.pop();
    }
    out
}

/// Veza ka čvoru višeslojne liste (zadatak 430).
pub type Multi = Option<std::rc::Rc<std::cell::RefCell<MultiNode>>>;

/// Čvor dvostruko povezane liste koji sme da ima i svoju podlistu (zadatak
/// 430). LeetCode ga nema u Rustu. Veza unazad je `Weak`, da se susedi ne
/// drže uzajamno; `next` i `child` su vlasnici.
pub struct MultiNode {
    pub val: i32,
    pub prev: Option<std::rc::Weak<std::cell::RefCell<MultiNode>>>,
    pub next: Multi,
    pub child: Multi,
}

impl MultiNode {
    #[inline]
    pub fn new(val: i32) -> Self {
        MultiNode {
            val,
            prev: None,
            next: None,
            child: None,
        }
    }
}

/// Dugačka lista se oslobađa petljom: podrazumevano oslobađanje ide
/// rekurzijom kroz `next` i `child`, pa bi prepunilo stack.
impl Drop for MultiNode {
    fn drop(&mut self) {
        let mut waiting: Vec<_> = self.next.take().into_iter().collect();
        waiting.extend(self.child.take());
        while let Some(node) = waiting.pop() {
            if let Some(cell) = std::rc::Rc::into_inner(node) {
                let mut node = cell.into_inner();
                waiting.extend(node.next.take());
                waiting.extend(node.child.take());
            }
        }
    }
}

/// Višeslojna lista iz delova. Prvi deo je glavna lista (roditelj `None`),
/// a svaki sledeći je podlista čvora sa datim rednim brojem, gde se čvorovi
/// broje redom kojim su navedeni u svim delovima.
pub fn multi_from(parts: &[(Option<usize>, &[i32])]) -> Multi {
    use std::{cell::RefCell, rc::Rc};
    let mut nodes: Vec<Rc<RefCell<MultiNode>>> = Vec::new();
    for (parent, values) in parts {
        let start = nodes.len();
        for &val in *values {
            let node = Rc::new(RefCell::new(MultiNode::new(val)));
            if nodes.len() > start {
                let before = nodes.last().expect("nije prvi");
                node.borrow_mut().prev = Some(Rc::downgrade(before));
                before.borrow_mut().next = Some(Rc::clone(&node));
            }
            nodes.push(node);
        }
        if let (Some(parent), Some(first)) = (parent, nodes.get(start)) {
            assert!(*parent < start, "roditelj mora da bude naveden ranije");
            let old = nodes[*parent].borrow_mut().child.replace(Rc::clone(first));
            assert!(old.is_none(), "čvor već ima podlistu");
        }
    }
    nodes.into_iter().next()
}

/// Vrednosti ravne liste, uz proveru da nijedan čvor nema podlistu i da se
/// svaka veza `prev` slaže sa `next`.
pub fn multi_flat_to_vec(head: &Multi) -> Vec<i32> {
    use std::rc::Rc;
    let mut out = Vec::new();
    let mut before: Multi = None;
    let mut at = head.clone();
    while let Some(node) = at {
        {
            let inner = node.borrow();
            assert!(inner.child.is_none(), "{} još ima podlistu", inner.val);
            let back = inner.prev.as_ref().and_then(|p| p.upgrade());
            let agrees = match (&back, &before) {
                (None, None) => true,
                (Some(a), Some(b)) => Rc::ptr_eq(a, b),
                _ => false,
            };
            assert!(agrees, "prev čvora {} nije onaj pre njega", inner.val);
            out.push(inner.val);
            at = inner.next.clone();
        }
        before = Some(node);
    }
    out
}

/// Vrednosti kružne dvostruke liste napravljene od čvorova stabla, gde je
/// `left` prethodni a `right` sledeći (zadatak 426). Proverava da se obe
/// veze slažu i da se krug zatvara na početku.
pub fn ring_to_vec(head: &Tree) -> Vec<i32> {
    use std::rc::Rc;
    let Some(head) = head else {
        return Vec::new();
    };
    let mut out = Vec::new();
    let mut at = Rc::clone(head);
    loop {
        out.push(at.borrow().val);
        let next = at.borrow().right.clone().expect("krug nije zatvoren");
        let back = next.borrow().left.clone().expect("nedostaje veza unazad");
        assert!(Rc::ptr_eq(&back, &at), "veze napred i nazad se ne slažu");
        if Rc::ptr_eq(&next, head) {
            return out;
        }
        at = next;
    }
}

/// Raskida krug iz zadatka 426, pa čvorovi mogu da se oslobode.
pub fn ring_free(head: &Tree) {
    let mut at = head.clone();
    while let Some(node) = at {
        let mut inner = node.borrow_mut();
        inner.left = None;
        at = inner.right.take();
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

    #[test]
    fn nary_round_trip() {
        let deep = [
            Some(1),
            None,
            Some(2),
            Some(3),
            Some(4),
            Some(5),
            None,
            None,
            Some(6),
            Some(7),
            None,
            Some(8),
            None,
            Some(9),
            Some(10),
            None,
            None,
            Some(11),
            None,
            Some(12),
            None,
            Some(13),
            None,
            None,
            Some(14),
        ];
        let cases: [&[Option<i32>]; 4] = [
            &[],
            &[Some(1)],
            &[
                Some(1),
                None,
                Some(3),
                Some(2),
                Some(4),
                None,
                Some(5),
                Some(6),
            ],
            &deep,
        ];
        for values in cases {
            assert_eq!(nary_to_vec(&nary_from(values)), values);
        }
        // Lanac: svaki čvor ima jedno dete.
        let chain: Vec<_> = (0..200_000).flat_map(|i| [Some(i), None]).collect();
        nary_free(nary_from(&chain));
    }

    #[test]
    fn quad_levels() {
        let mut root = QuadNode::new(true, false);
        let leaf = |val| Some(Box::new(QuadNode::new(val, true)));
        root.top_left = leaf(false);
        root.top_right = leaf(true);
        root.bottom_left = leaf(true);
        root.bottom_right = leaf(false);
        let seen = quad_to_vec(&Some(Box::new(root)));
        let expected = [
            (false, true),
            (true, false),
            (true, true),
            (true, true),
            (true, false),
        ];
        assert_eq!(seen, expected.map(Some));
        assert!(quad_to_vec(&None).is_empty());
    }

    #[test]
    fn multi_list_from_parts() {
        let head = multi_from(&[(None, &[1, 2, 3]), (Some(1), &[7, 8]), (Some(3), &[11])]);
        let second = head.clone().unwrap().borrow().next.clone().unwrap();
        let child = second.borrow().child.clone().unwrap();
        assert_eq!(child.borrow().val, 7);
        assert!(child.borrow().prev.is_none());
        assert_eq!(child.borrow().child.as_ref().unwrap().borrow().val, 11);
        assert_eq!(
            multi_flat_to_vec(&multi_from(&[(None, &[4, 5, 6])])),
            [4, 5, 6]
        );
        assert!(multi_flat_to_vec(&multi_from(&[])).is_empty());
        let long: Vec<i32> = (0..200_000).collect();
        drop(multi_from(&[(None, &long)]));
    }

    #[test]
    #[should_panic(expected = "još ima podlistu")]
    fn flat_check_sees_a_child() {
        multi_flat_to_vec(&multi_from(&[(None, &[1, 2]), (Some(0), &[3])]));
    }

    #[test]
    fn ring_of_tree_nodes() {
        use std::{cell::RefCell, rc::Rc};
        let nodes: Vec<_> = (1..=3)
            .map(|v| Rc::new(RefCell::new(TreeNode::new(v))))
            .collect();
        for i in 0..3 {
            let next = &nodes[(i + 1) % 3];
            nodes[i].borrow_mut().right = Some(Rc::clone(next));
            next.borrow_mut().left = Some(Rc::clone(&nodes[i]));
        }
        let head = Some(Rc::clone(&nodes[0]));
        assert_eq!(ring_to_vec(&head), [1, 2, 3]);
        ring_free(&head);
        drop(head);
        assert!(nodes.iter().all(|n| Rc::strong_count(n) == 1));
        assert!(ring_to_vec(&None).is_empty());
    }
}
