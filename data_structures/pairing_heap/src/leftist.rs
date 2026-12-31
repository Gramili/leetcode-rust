//! Leftist heap: gomila kao binarno stablo, nagnuto ulevo. Spajanje ide
//! samo niz desne ivice, a one su kratke.
//! append, push i pop: O(log n), pogled na vrh O(1).

type Link<T> = Option<Box<Node<T>>>;

struct Node<T> {
    item: T,
    /// Broj čvorova na desnoj ivici, zajedno sa ovim.
    rank: u32,
    left: Link<T>,
    right: Link<T>,
}

pub struct LeftistHeap<T> {
    root: Link<T>,
}

impl<T: Ord> LeftistHeap<T> {
    pub fn new() -> Self {
        Self { root: None }
    }

    pub fn peek(&self) -> Option<&T> {
        self.root.as_ref().map(|node| &node.item)
    }

    /// Nov element je gomila od jednog čvora, i spoji se kao i svaka druga.
    pub fn push(&mut self, item: T) {
        let single = Box::new(Node {
            item,
            rank: 1,
            left: None,
            right: None,
        });
        self.root = Self::merge(self.root.take(), Some(single));
    }

    /// Sve iz `other` prelazi ovamo, a `other` ostaje prazan.
    pub fn append(&mut self, other: &mut Self) {
        self.root = Self::merge(self.root.take(), other.root.take());
    }

    /// Izvadi najmanji: ostanu dva deteta, i ona se spoje.
    pub fn pop(&mut self) -> Option<T> {
        let node = *self.root.take()?;
        self.root = Self::merge(node.left, node.right);
        Some(node.item)
    }

    fn rank(link: &Link<T>) -> u32 {
        link.as_ref().map_or(0, |node| node.rank)
    }

    /// Rekurzija je duboka najviše koliko su obe desne ivice zajedno.
    fn merge(a: Link<T>, b: Link<T>) -> Link<T> {
        let (mut top, low) = match (a, b) {
            (Some(a), Some(b)) if b.item < a.item => (b, a),
            (Some(a), Some(b)) => (a, b),
            (a, b) => return a.or(b),
        };
        // Manji ostaje gore, a drugi se spaja sa njegovom desnom stranom.
        top.right = Self::merge(top.right.take(), Some(low));
        // Kraća ivica mora da bude desna, jer se samo njom silazi.
        if Self::rank(&top.left) < Self::rank(&top.right) {
            std::mem::swap(&mut top.left, &mut top.right);
        }
        top.rank = Self::rank(&top.right) + 1;
        Some(top)
    }
}

impl<T: Ord> Default for LeftistHeap<T> {
    fn default() -> Self {
        Self::new()
    }
}

impl<T> Drop for LeftistHeap<T> {
    /// Leva strana sme da bude duboka koliko ima elemenata, pa se čvorovi
    /// oslobađaju u petlji, a ne rekurzivno.
    fn drop(&mut self) {
        let mut next = self.root.take();
        while let Some(mut node) = next {
            next = match node.left.take() {
                // Levo dete dolazi gore, a čvor mu postaje desno.
                Some(mut left) => {
                    node.left = left.right.take();
                    left.right = Some(node);
                    Some(left)
                }
                // Levo nema nikog: čvor se oslobađa, ide se desno.
                None => node.right.take(),
            };
        }
    }
}
