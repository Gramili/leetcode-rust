//! Rope: komadi teksta su listovi uravnoteženog stabla.
//! Izmena, isecanje, premeštanje i čitanje znaka O(log n + MAX).

use std::mem::take;

/// Komad ima najviše `MAX` bajtova; `MAX` je bar 6.
pub struct Rope<const MAX: usize = 1024> {
    root: Tree<MAX>,
}

enum Tree<const MAX: usize> {
    Leaf(String),
    Node(Box<Node<MAX>>),
}

struct Node<const MAX: usize> {
    left: Tree<MAX>,
    right: Tree<MAX>,
    /// Bajtova u levom delu: po ovom broju se bira strana.
    weight: usize,
    /// Bajtova u oba dela zajedno.
    len: usize,
    height: u32,
}

impl<const MAX: usize> Default for Tree<MAX> {
    fn default() -> Self {
        Tree::Leaf(String::new())
    }
}

impl<const MAX: usize> Rope<MAX> {
    pub fn new(text: &str) -> Self {
        Self {
            root: Tree::build(text),
        }
    }

    pub fn char_at(&self, mut at: usize) -> Option<char> {
        let mut tree = &self.root;
        loop {
            match tree {
                Tree::Leaf(piece) => {
                    return piece.get(at..)?.chars().next();
                }
                Tree::Node(node) if at < node.weight => tree = &node.left,
                Tree::Node(node) => {
                    // Desno se mesta broje iznova, bez levog dela.
                    at -= node.weight;
                    tree = &node.right;
                }
            }
        }
    }

    pub fn insert(&mut self, at: usize, text: &str) {
        self.root.insert(at, text);
    }

    /// Vadi bajtove od `from` do `to`. Vraća ih kao nov rope.
    pub fn cut(&mut self, from: usize, to: usize) -> Self {
        // Kraj se seče prvi, da mesto `from` ostane isto.
        let (rest, after) = take(&mut self.root).split(to);
        let (before, middle) = rest.split(from);
        self.root = Tree::join(before, after);
        Self { root: middle }
    }

    pub fn paste(&mut self, at: usize, piece: Self) {
        let (before, after) = take(&mut self.root).split(at);
        self.root = Tree::join(Tree::join(before, piece.root), after);
    }

    /// Obilazi komade redom, bez pravljenja celog teksta.
    pub fn each_piece(&self, mut see: impl FnMut(&str)) {
        self.root.visit(&mut see);
    }

    pub fn text(&self) -> String {
        let mut all = String::with_capacity(self.root.len());
        self.each_piece(|piece| all.push_str(piece));
        all
    }

    /// Najduži put od korena do komada, u koracima.
    pub fn height(&self) -> u32 {
        self.root.height()
    }
}

impl<const MAX: usize> Tree<MAX> {
    fn len(&self) -> usize {
        match self {
            Tree::Leaf(piece) => piece.len(),
            Tree::Node(node) => node.len,
        }
    }

    fn height(&self) -> u32 {
        match self {
            Tree::Leaf(_) => 0,
            Tree::Node(node) => node.height,
        }
    }

    /// Polovi tekst dok svaki deo ne stane u jedan komad.
    fn build(text: &str) -> Self {
        if text.len() <= MAX {
            return Tree::Leaf(text.to_string());
        }
        let mut half = text.len() / 2;
        // Usred znaka se ne seče, nego tek iza njega.
        while !text.is_char_boundary(half) {
            half += 1;
        }
        let (left, right) = text.split_at(half);
        Self::join(Self::build(left), Self::build(right))
    }

    fn insert(&mut self, at: usize, text: &str) {
        match self {
            Tree::Leaf(piece) => {
                // Pomera se samo ostatak ovog komada.
                piece.insert_str(at, text);
                if piece.len() > MAX {
                    *self = Self::build(piece);
                }
            }
            Tree::Node(node) => {
                if at <= node.weight {
                    node.left.insert(at, text);
                    // Levi deo je duži, pa je i njegova težina veća.
                    node.weight += text.len();
                } else {
                    node.right.insert(at - node.weight, text);
                }
                node.len += text.len();
                let (a, b) = (node.left.height(), node.right.height());
                node.height = a.max(b) + 1;
                if a.abs_diff(b) > 1 {
                    // Jedna strana je previsoka, pa se spoje iznova.
                    let left = take(&mut node.left);
                    *self = Self::join(left, take(&mut node.right));
                }
            }
        }
    }

    /// Prvih `at` bajtova, i sve ostalo.
    fn split(self, at: usize) -> (Self, Self) {
        match self {
            Tree::Leaf(mut piece) => {
                // Jedino mesto gde se slova prepisuju.
                let rest = piece.split_off(at);
                (Tree::Leaf(piece), Tree::Leaf(rest))
            }
            Tree::Node(node) => {
                let Node {
                    left,
                    right,
                    weight,
                    ..
                } = *node;
                if at <= weight {
                    let (before, after) = left.split(at);
                    // Desni deo ostaje ceo, i samo se prikači.
                    (before, Self::join(after, right))
                } else {
                    let (before, after) = right.split(at - weight);
                    (Self::join(left, before), after)
                }
            }
        }
    }

    /// Spaja dva stabla bilo kojih visina u jedno uravnoteženo.
    fn join(left: Self, right: Self) -> Self {
        if left.len() == 0 {
            return right;
        }
        if right.len() == 0 {
            return left;
        }
        let (a, b) = (left.height(), right.height());
        match (left, right) {
            (Tree::Node(tall), right) if a > b + 1 => {
                // Niže stablo silazi niz desnu ivicu višeg.
                Self::balance(tall.left, Self::join(tall.right, right))
            }
            (left, Tree::Node(tall)) if b > a + 1 => {
                Self::balance(Self::join(left, tall.left), tall.right)
            }
            (left, right) => Self::node(left, right),
        }
    }

    /// Čvor nad dva dela čije se visine razlikuju najviše za dva.
    fn balance(left: Self, right: Self) -> Self {
        let (a, b) = (left.height(), right.height());
        match (left, right) {
            (Tree::Node(l), right) if a > b + 1 => match l.right {
                // Unutrašnji deo je viši, pa se on podeli na dve strane.
                Tree::Node(m) if m.height > l.left.height() => {
                    let left = Self::node(l.left, m.left);
                    Self::node(left, Self::node(m.right, right))
                }
                inner => Self::node(l.left, Self::node(inner, right)),
            },
            (left, Tree::Node(r)) if b > a + 1 => match r.left {
                Tree::Node(m) if m.height > r.right.height() => {
                    let left = Self::node(left, m.left);
                    Self::node(left, Self::node(m.right, r.right))
                }
                inner => Self::node(Self::node(left, inner), r.right),
            },
            (left, right) => Self::node(left, right),
        }
    }

    fn node(left: Self, right: Self) -> Self {
        let (weight, len) = (left.len(), left.len() + right.len());
        let height = left.height().max(right.height()) + 1;
        match (left, right) {
            // Dva kratka komada postaju jedan, da se tekst ne usitni.
            (Tree::Leaf(mut a), Tree::Leaf(b)) if len <= MAX => {
                a.push_str(&b);
                Tree::Leaf(a)
            }
            (left, right) => Tree::Node(Box::new(Node {
                left,
                right,
                weight,
                len,
                height,
            })),
        }
    }

    fn visit(&self, see: &mut impl FnMut(&str)) {
        match self {
            Tree::Leaf(piece) => see(piece),
            Tree::Node(node) => {
                node.left.visit(see);
                node.right.visit(see);
            }
        }
    }
}
