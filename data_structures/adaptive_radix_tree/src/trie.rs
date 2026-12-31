//! Trie sa 256 polja: jedan nivo za svaki bajt adrese, bez izuzetka.
/// Nula znači da grane nema: na koren niko ne pokazuje.
type Node = [u32; 256];

pub struct Hosts {
    /// Čvor 0 je koren. U poslednjem nivou je mesto u `values`, plus 1.
    nodes: Vec<Node>,
    values: Vec<u32>,
}

impl Hosts {
    pub fn new() -> Self {
        Hosts {
            nodes: vec![[0; 256]],
            values: Vec::new(),
        }
    }

    pub fn get(&self, address: u32) -> Option<u32> {
        let mut at = 0;
        for byte in address.to_be_bytes() {
            // Nema nikakvog poređenja: bajt je redni broj polja.
            at = self.nodes[at][usize::from(byte)] as usize;
            if at == 0 {
                return None;
            }
        }
        Some(self.values[at - 1])
    }

    /// Vraća staru vrednost, ako je adresa već bila upisana.
    pub fn insert(&mut self, address: u32, value: u32) -> Option<u32> {
        let [a, b, c, last] = address.to_be_bytes();
        let mut at = 0;
        for byte in [a, b, c] {
            let mut next = self.nodes[at][usize::from(byte)];
            if next == 0 {
                // Nov čvor odmah ima svih 256 polja, i kad treba jedno.
                next = self.nodes.len() as u32;
                self.nodes.push([0; 256]);
                self.nodes[at][usize::from(byte)] = next;
            }
            at = next as usize;
        }
        let field = &mut self.nodes[at][usize::from(last)];
        if *field != 0 {
            let old = &mut self.values[*field as usize - 1];
            return Some(std::mem::replace(old, value));
        }
        self.values.push(value);
        *field = self.values.len() as u32;
        None
    }

    /// Sve adrese koje se sa `net` slažu u prvih `len` bajtova, redom.
    pub fn under(&self, net: u32, len: u32, mut see: impl FnMut(u32, u32)) {
        let mut at = 0;
        let start = net.to_be_bytes();
        for &byte in &start[..len as usize] {
            at = self.nodes[at][usize::from(byte)] as usize;
            if at == 0 {
                return;
            }
        }
        // Od adrese se zadrži početak, a ostatak dopiše obilazak.
        let known = net.checked_shr(32 - 8 * len).unwrap_or(0);
        self.walk(at, known, 4 - len, &mut see);
    }

    fn walk(
        &self,
        at: usize,
        known: u32,
        // Koliko bajtova još nije poznato.
        left: u32,
        see: &mut impl FnMut(u32, u32),
    ) {
        if left == 0 {
            see(known, self.values[at - 1]);
            return;
        }
        // Prolazi se kroz svih 256 polja, i prazna.
        for (byte, &next) in (0..).zip(&self.nodes[at]) {
            if next != 0 {
                self.walk(next as usize, known << 8 | byte, left - 1, see);
            }
        }
    }

    pub fn nodes(&self) -> usize {
        self.nodes.len()
    }
}

impl Default for Hosts {
    fn default() -> Self {
        Self::new()
    }
}
