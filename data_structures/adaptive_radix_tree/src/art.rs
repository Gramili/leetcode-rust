//! Adaptivno stablo: čvor menja oblik prema broju dece, a deo puta u kom
//! nema izbora se preskače.

/// Veza ka čvoru ili listu: donja tri bita kažu oblik, a ostali mesto.
type Link = u32;
const LEAF: u32 = 0;
const FOUR: u32 = 1;
const SIXTEEN: u32 = 2;
const FORTY_EIGHT: u32 = 3;
const FULL: u32 = 4;
/// Nema ničega: oblik 7 ne postoji.
const NONE: Link = u32::MAX;

fn link(kind: u32, at: usize) -> Link {
    (at as u32) << 3 | kind
}

/// Bajt adrese na zadatoj dubini, od najvažnijeg.
fn byte(address: u32, depth: u8) -> u8 {
    address.to_be_bytes()[usize::from(depth)]
}

/// Koliko početnih bajtova je isto.
fn common(a: u32, b: u32) -> u8 {
    ((a ^ b).leading_zeros() / 8) as u8
}

#[derive(Clone, Copy)]
struct Head {
    /// Bilo koja adresa ispod čvora: prvih `depth` bajtova im je isto.
    sample: u32,
    /// Koji bajt adrese ovde bira dete.
    depth: u8,
    count: u8,
}

/// Oblici 4 i 16: uređeni bajtovi, i uz svaki veza na istom mestu.
struct Small<const N: usize> {
    head: Head,
    bytes: [u8; N],
    kids: [Link; N],
}

/// Oblik 48: za svaki bajt mesto u kraćem nizu veza.
struct Middle {
    head: Head,
    places: [u8; 256],
    kids: [Link; 48],
}
const EMPTY: u8 = u8::MAX;

/// Oblik 256: bajt je mesto.
struct Full {
    head: Head,
    kids: [Link; 256],
}

impl<const N: usize> Small<N> {
    fn new(sample: u32, depth: u8) -> Self {
        Small {
            head: Head {
                sample,
                depth,
                count: 0,
            },
            bytes: [0; N],
            kids: [NONE; N],
        }
    }

    /// Mesto bajta. Porede se svi, pa nema grananja usput.
    fn place(&self, byte: u8) -> Option<usize> {
        let mut same = 0u32;
        for (i, &b) in self.bytes.iter().enumerate() {
            same |= u32::from(b == byte) << i;
        }
        // Polja iza popunjenih ne važe, ma šta u njima pisalo.
        same &= (1 << self.head.count) - 1;
        (same != 0).then(|| same.trailing_zeros() as usize)
    }

    /// Vraća `false` kad nema mesta.
    fn add(&mut self, byte: u8, kid: Link) -> bool {
        let n = usize::from(self.head.count);
        if n == N {
            return false;
        }
        let at = self.bytes[..n].partition_point(|&b| b < byte);
        self.bytes.copy_within(at..n, at + 1);
        self.kids.copy_within(at..n, at + 1);
        self.bytes[at] = byte;
        self.kids[at] = kid;
        self.head.count += 1;
        true
    }

    fn pairs(&self) -> impl Iterator<Item = (u8, Link)> + '_ {
        let n = usize::from(self.head.count);
        let kids = self.kids[..n].iter().copied();
        self.bytes[..n].iter().copied().zip(kids)
    }
}

impl Middle {
    fn add(&mut self, byte: u8, kid: Link) -> bool {
        if self.head.count == 48 {
            return false;
        }
        self.places[usize::from(byte)] = self.head.count;
        self.kids[usize::from(self.head.count)] = kid;
        self.head.count += 1;
        true
    }

    fn pairs(&self) -> impl Iterator<Item = (u8, Link)> + '_ {
        // Redosled dolazi iz niza mesta, a ne iz niza veza.
        let used = |&b: &u8| self.places[usize::from(b)] != EMPTY;
        let kid = |b| self.kids[usize::from(self.places[usize::from(b)])];
        (0..=u8::MAX).filter(used).map(move |b| (b, kid(b)))
    }
}

/// Čvorovi jednog oblika. Mesto onog koji je prerastao čeka sledećeg.
struct Pool<T> {
    items: Vec<T>,
    free: Vec<usize>,
}

impl<T> Pool<T> {
    const NEW: Self = Pool {
        items: Vec::new(),
        free: Vec::new(),
    };

    fn put(&mut self, item: T) -> usize {
        match self.free.pop() {
            Some(at) => {
                self.items[at] = item;
                at
            }
            None => {
                self.items.push(item);
                self.items.len() - 1
            }
        }
    }

    fn len(&self) -> usize {
        self.items.len() - self.free.len()
    }
}

pub struct Hosts {
    root: Link,
    /// Cela adresa i njena vrednost.
    leaves: Vec<(u32, u32)>,
    four: Pool<Small<4>>,
    sixteen: Pool<Small<16>>,
    middle: Pool<Middle>,
    full: Pool<Full>,
}

impl Hosts {
    pub fn new() -> Self {
        Hosts {
            root: NONE,
            leaves: Vec::new(),
            four: Pool::NEW,
            sixteen: Pool::NEW,
            middle: Pool::NEW,
            full: Pool::NEW,
        }
    }

    pub fn get(&self, address: u32) -> Option<u32> {
        let mut link = self.root;
        loop {
            if link & 7 == LEAF {
                // Preskočeni bajtovi nisu gledani: poredi se cela adresa.
                let (found, value) = self.leaves[(link >> 3) as usize];
                return (found == address).then_some(value);
            }
            link = self.kid(link, address)?;
        }
    }

    /// Dete u koje vodi bajt adrese na dubini čvora.
    fn kid(&self, link: Link, address: u32) -> Option<Link> {
        let at = (link >> 3) as usize;
        match link & 7 {
            FOUR => {
                let node = &self.four.items[at];
                let place = node.place(byte(address, node.head.depth))?;
                Some(node.kids[place])
            }
            SIXTEEN => {
                let node = &self.sixteen.items[at];
                let place = node.place(byte(address, node.head.depth))?;
                Some(node.kids[place])
            }
            FORTY_EIGHT => {
                let node = &self.middle.items[at];
                let b = byte(address, node.head.depth);
                // Dva čitanja, bez traženja: prvo mesto, pa veza.
                let place = node.places[usize::from(b)];
                node.kids.get(usize::from(place)).copied()
            }
            FULL => {
                let node = &self.full.items[at];
                let b = byte(address, node.head.depth);
                let kid = node.kids[usize::from(b)];
                (kid != NONE).then_some(kid)
            }
            _ => None,
        }
    }

    /// Jedna adresa ispod veze, i dubina na kojoj se dalje bira.
    fn head(&self, link: Link) -> (u32, u8) {
        let at = (link >> 3) as usize;
        let head = match link & 7 {
            LEAF => return (self.leaves[at].0, 4),
            FOUR => self.four.items[at].head,
            SIXTEEN => self.sixteen.items[at].head,
            FORTY_EIGHT => self.middle.items[at].head,
            _ => self.full.items[at].head,
        };
        (head.sample, head.depth)
    }

    /// Vraća staru vrednost, ako je adresa već bila upisana.
    pub fn insert(&mut self, address: u32, value: u32) -> Option<u32> {
        let leaf = link(LEAF, self.leaves.len());
        if self.root == NONE {
            self.leaves.push((address, value));
            self.root = leaf;
            return None;
        }
        // `up` je čvor iznad; veza ka trenutnom je njegovo dete.
        let (mut up, mut at) = (NONE, self.root);
        loop {
            let (sample, depth) = self.head(at);
            let same = common(sample, address);
            if same == 4 && at & 7 == LEAF {
                let old = &mut self.leaves[(at >> 3) as usize].1;
                return Some(std::mem::replace(old, value));
            }
            if same < depth {
                // Razilaze se pre ovog čvora: iznad njega dolazi nov.
                let mut node = Small::new(address, same);
                node.add(byte(self.head(at).0, same), at);
                node.add(byte(address, same), leaf);
                let new = link(FOUR, self.four.put(node));
                self.leaves.push((address, value));
                self.replace(up, address, new);
                return None;
            }
            let Some(next) = self.kid(at, address) else {
                self.leaves.push((address, value));
                let new = self.add(at, byte(address, depth), leaf);
                if new != at {
                    // Čvor je prerastao u veći, na drugom mestu.
                    self.replace(up, address, new);
                }
                return None;
            };
            (up, at) = (at, next);
        }
    }

    /// Upiše `new` tamo gde čvor `up` vodi za ovu adresu.
    fn replace(&mut self, up: Link, address: u32, new: Link) {
        if up == NONE {
            self.root = new;
            return;
        }
        let (at, b) = ((up >> 3) as usize, byte(address, self.head(up).1));
        let kid = match up & 7 {
            FOUR => {
                let node = &mut self.four.items[at];
                node.place(b).map(|place| &mut node.kids[place])
            }
            SIXTEEN => {
                let node = &mut self.sixteen.items[at];
                node.place(b).map(|place| &mut node.kids[place])
            }
            FORTY_EIGHT => {
                let node = &mut self.middle.items[at];
                node.kids.get_mut(usize::from(node.places[usize::from(b)]))
            }
            _ => Some(&mut self.full.items[at].kids[usize::from(b)]),
        };
        if let Some(kid) = kid {
            *kid = new;
        }
    }

    /// Doda dete. Pun čvor se prepiše u sledeći veći oblik, i vraća se
    /// veza ka njemu.
    fn add(&mut self, to: Link, byte: u8, kid: Link) -> Link {
        let at = (to >> 3) as usize;
        match to & 7 {
            FOUR => {
                let node = &mut self.four.items[at];
                if node.add(byte, kid) {
                    return to;
                }
                let Head { sample, depth, .. } = node.head;
                let mut bigger = Small::<16>::new(sample, depth);
                for (byte, kid) in node.pairs() {
                    bigger.add(byte, kid);
                }
                bigger.add(byte, kid);
                self.four.free.push(at);
                link(SIXTEEN, self.sixteen.put(bigger))
            }
            SIXTEEN => {
                let node = &mut self.sixteen.items[at];
                if node.add(byte, kid) {
                    return to;
                }
                let mut bigger = Middle {
                    head: Head {
                        count: 0,
                        ..node.head
                    },
                    places: [EMPTY; 256],
                    kids: [NONE; 48],
                };
                for (byte, kid) in node.pairs() {
                    bigger.add(byte, kid);
                }
                bigger.add(byte, kid);
                self.sixteen.free.push(at);
                link(FORTY_EIGHT, self.middle.put(bigger))
            }
            FORTY_EIGHT => {
                let node = &mut self.middle.items[at];
                if node.add(byte, kid) {
                    return to;
                }
                let (head, mut kids) = (node.head, [NONE; 256]);
                for (byte, kid) in node.pairs() {
                    kids[usize::from(byte)] = kid;
                }
                kids[usize::from(byte)] = kid;
                self.middle.free.push(at);
                link(FULL, self.full.put(Full { head, kids }))
            }
            _ => {
                self.full.items[at].kids[usize::from(byte)] = kid;
                to
            }
        }
    }

    /// Sve adrese koje se sa `net` slažu u prvih `len` bajtova, redom.
    pub fn under(&self, net: u32, len: u32, mut see: impl FnMut(u32, u32)) {
        let mut at = self.root;
        while at != NONE {
            let (sample, depth) = self.head(at);
            if u32::from(depth) >= len {
                // Ispod je isto sve do `depth`: dovoljna je jedna adresa.
                if u32::from(common(sample, net)) >= len {
                    self.walk(at, &mut see);
                }
                return;
            }
            at = self.kid(at, net).unwrap_or(NONE);
        }
    }

    fn walk(&self, from: Link, see: &mut impl FnMut(u32, u32)) {
        let at = (from >> 3) as usize;
        match from & 7 {
            LEAF => see(self.leaves[at].0, self.leaves[at].1),
            FOUR => {
                let pairs = self.four.items[at].pairs();
                pairs.for_each(|(_, kid)| self.walk(kid, see));
            }
            SIXTEEN => {
                let pairs = self.sixteen.items[at].pairs();
                pairs.for_each(|(_, kid)| self.walk(kid, see));
            }
            FORTY_EIGHT => {
                let pairs = self.middle.items[at].pairs();
                pairs.for_each(|(_, kid)| self.walk(kid, see));
            }
            _ => {
                let kids = self.full.items[at].kids.iter();
                let used = kids.filter(|&&kid| kid != NONE);
                used.for_each(|&kid| self.walk(kid, see));
            }
        }
    }

    /// Broj čvorova oblika 4, 16, 48 i 256.
    pub fn shapes(&self) -> [usize; 4] {
        let small = [self.four.len(), self.sixteen.len()];
        [small[0], small[1], self.middle.len(), self.full.len()]
    }
}

/// Veličine oblika 4, 16, 48 i 256 u bajtovima.
pub fn sizes() -> [usize; 4] {
    use std::mem::size_of;
    let small = [size_of::<Small<4>>(), size_of::<Small<16>>()];
    [small[0], small[1], size_of::<Middle>(), size_of::<Full>()]
}

impl Default for Hosts {
    fn default() -> Self {
        Self::new()
    }
}
