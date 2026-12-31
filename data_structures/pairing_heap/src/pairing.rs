//! Pairing heap: gomila kao stablo sa proizvoljno mnogo dece. Spajanje je
//! jedno poređenje, a red se pravi tek pri vađenju, spajanjem po parovima.
//! append i push O(1), pop O(log n) amortizovano, pogled na vrh O(1).

type Tree<T> = Box<Node<T>>;
type Link<T> = Option<Tree<T>>;

struct Node<T> {
    item: T,
    /// Prvo dete. Nijedno dete nije manje od svog roditelja.
    child: Link<T>,
    /// Sledeći brat, u spisku dece istog roditelja.
    next: Link<T>,
}

pub struct PairingHeap<T> {
    root: Link<T>,
}

impl<T: Ord> PairingHeap<T> {
    pub fn new() -> Self {
        Self { root: None }
    }

    pub fn peek(&self) -> Option<&T> {
        self.root.as_ref().map(|node| &node.item)
    }

    pub fn push(&mut self, item: T) {
        let single = Box::new(Node {
            item,
            child: None,
            next: None,
        });
        self.root = Some(match self.root.take() {
            Some(root) => Self::link(root, single),
            None => single,
        });
    }

    /// Sve iz `other` prelazi ovamo, a `other` ostaje prazan.
    pub fn append(&mut self, other: &mut Self) {
        self.root = match (self.root.take(), other.root.take()) {
            (Some(a), Some(b)) => Some(Self::link(a, b)),
            // Bar jedan je prazan, pa nema šta da se poredi.
            (a, b) => a.or(b),
        };
    }

    /// Jedino mesto na kom se porede dva elementa. Veći koren postaje prvo
    /// dete manjeg, zajedno sa svime ispod sebe.
    fn link(a: Tree<T>, b: Tree<T>) -> Tree<T> {
        let (mut top, mut low) = (a, b);
        if low.item < top.item {
            std::mem::swap(&mut top, &mut low);
        }
        low.next = top.child.take();
        top.child = Some(low);
        top
    }

    /// Izvadi najmanji: deca ostanu bez roditelja i opet se spoje u jedno.
    pub fn pop(&mut self) -> Option<T> {
        let root = *self.root.take()?;
        let mut rest = root.child;
        // Prvi prolaz, sleva nadesno: spajaju se po dva susedna. Gotov par
        // ide na početak spiska, pa je na kraju prvi baš poslednji par.
        let mut pairs: Link<T> = None;
        while let Some(mut a) = rest {
            rest = a.next.take();
            if let Some(mut b) = rest.take() {
                rest = b.next.take();
                a = Self::link(a, b);
            }
            a.next = pairs;
            pairs = Some(a);
        }
        // Drugi prolaz, od poslednjeg para ka prvom: sve u jedno stablo.
        while let Some(mut pair) = pairs {
            pairs = pair.next.take();
            self.root = Some(match self.root.take() {
                Some(done) => Self::link(pair, done),
                None => pair,
            });
        }
        Some(root.item)
    }
}

impl<T: Ord> Default for PairingHeap<T> {
    fn default() -> Self {
        Self::new()
    }
}

impl<T> Drop for PairingHeap<T> {
    /// Stablo sme da bude duboko koliko ima elemenata, pa se čvorovi
    /// oslobađaju u petlji, a ne rekurzivno.
    fn drop(&mut self) {
        let mut next = self.root.take();
        while let Some(mut node) = next {
            next = match node.child.take() {
                // Dete se izvuče ispred roditelja, i oslobodi pre njega.
                Some(mut child) => {
                    node.child = child.next.take();
                    child.next = Some(node);
                    Some(child)
                }
                // Dece više nema: čvor se oslobađa, a ide se na brata.
                None => node.next.take(),
            };
        }
    }
}
