//! Široko stablo čije delove dele sve verzije. Prepisuje se samo put od
//! korena do lista, i to samo ako ga još neko drži.

use std::rc::Rc;

#[derive(Clone)]
enum Node<T> {
    Leaf(Vec<T>),
    Inner(Vec<Rc<Node<T>>>),
}

/// `B` je najveći broj dece i elemenata u listu; mora biti stepen dvojke.
pub struct Vector<T, const B: usize = 32> {
    root: Rc<Node<T>>,
    len: usize,
    /// Koliko bitova indeksa troše nivoi ispod korena.
    shift: u32,
}

impl<T, const B: usize> Clone for Vector<T, B> {
    /// Nova verzija: još jedan vlasnik istog korena, bez ijedne kopije.
    fn clone(&self) -> Self {
        let root = Rc::clone(&self.root);
        Self { root, ..*self }
    }
}

impl<T: Clone, const B: usize> Default for Vector<T, B> {
    fn default() -> Self {
        Self::new()
    }
}

impl<T: Clone, const B: usize> Vector<T, B> {
    /// Broj bitova za jedan nivo: 5 kad je `B` 32.
    const BITS: u32 = {
        assert!(B.is_power_of_two() && B > 1);
        B.trailing_zeros()
    };

    pub fn new() -> Self {
        Self {
            root: Rc::new(Node::Leaf(Vec::new())),
            len: 0,
            shift: 0,
        }
    }

    pub fn len(&self) -> usize {
        self.len
    }

    pub fn is_empty(&self) -> bool {
        self.len == 0
    }

    pub fn get(&self, at: usize) -> Option<&T> {
        if at >= self.len {
            return None;
        }
        let (mut node, mut shift) = (&*self.root, self.shift);
        loop {
            node = match node {
                // Bitovi ovog nivoa su redni broj deteta.
                Node::Inner(kids) => &kids[(at >> shift) & (B - 1)],
                Node::Leaf(items) => return items.get(at & (B - 1)),
            };
            shift -= Self::BITS;
        }
    }

    /// Menja element. `false` ako tog mesta nema.
    pub fn set(&mut self, at: usize, value: T) -> bool {
        if at >= self.len {
            return false;
        }
        let mut shift = self.shift;
        // Ako koren drži i neka verzija, ovde nastaje njegova kopija.
        let mut node = Rc::make_mut(&mut self.root);
        loop {
            match node {
                Node::Inner(kids) => {
                    let kid = &mut kids[(at >> shift) & (B - 1)];
                    // Isto pitanje na svakom nivou: ima li još vlasnika?
                    node = Rc::make_mut(kid);
                }
                Node::Leaf(items) => {
                    items[at & (B - 1)] = value;
                    return true;
                }
            }
            shift -= Self::BITS;
        }
    }

    pub fn push(&mut self, value: T) {
        let at = self.len;
        if at == B << self.shift {
            // Stablo je puno. Stari koren postaje prvo dete novog.
            let old = Rc::clone(&self.root);
            self.root = Rc::new(Node::Inner(vec![old]));
            self.shift += Self::BITS;
        }
        self.len += 1;
        let mut shift = self.shift;
        let root = &mut self.root;
        let mut node = Rc::make_mut(root);
        loop {
            match node {
                Node::Inner(kids) => {
                    let slot = (at >> shift) & (B - 1);
                    if slot == kids.len() {
                        // Ovde još nema grane, pa se otvara prazna.
                        kids.push(Rc::new(Self::empty(shift)));
                    }
                    node = Rc::make_mut(&mut kids[slot]);
                }
                Node::Leaf(items) => return items.push(value),
            }
            shift -= Self::BITS;
        }
    }

    /// Prazno dete čvora koji je na visini `shift`.
    fn empty(shift: u32) -> Node<T> {
        if shift == Self::BITS {
            Node::Leaf(Vec::new())
        } else {
            Node::Inner(Vec::new())
        }
    }

    /// Obilazi elemente redom, ceo list odjednom.
    pub fn walk(&self, mut visit: impl FnMut(&[T])) {
        fn go<T>(node: &Node<T>, visit: &mut impl FnMut(&[T])) {
            match node {
                Node::Inner(kids) => {
                    for kid in kids {
                        go(kid, visit);
                    }
                }
                Node::Leaf(items) => visit(items),
            }
        }
        go(&self.root, &mut visit);
    }
}
