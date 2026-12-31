//! Mapa od IPv4 adrese do broja, sa pitanjem „sve iz ove mreže, redom“, na
//! tri načina: uređena mapa, trie sa 256 polja i adaptivno stablo.

pub mod art;
pub mod ordered;
pub mod trie;

/// Zajednički oblik, za testove i merenje.
pub trait Addresses: Default {
    fn put(&mut self, address: u32, value: u32) -> Option<u32>;
    fn find(&self, address: u32) -> Option<u32>;
    /// Adrese koje se sa `net` slažu u prvih `len` bajtova, redom.
    fn within(&self, net: u32, len: u32, see: impl FnMut(u32, u32));
}

macro_rules! addresses {
    ($($name:ty),*) => {$(
        impl Addresses for $name {
            fn put(&mut self, address: u32, value: u32) -> Option<u32> {
                self.insert(address, value)
            }
            fn find(&self, address: u32) -> Option<u32> {
                self.get(address)
            }
            fn within(&self, net: u32, len: u32, see: impl FnMut(u32, u32)) {
                self.under(net, len, see);
            }
        }
    )*};
}
addresses!(ordered::Hosts, trie::Hosts, art::Hosts);

/// Merilo: heš mapa ne zna ni za mrežu ni za red, pa pregleda sve i uredi.
impl Addresses for std::collections::HashMap<u32, u32> {
    fn put(&mut self, address: u32, value: u32) -> Option<u32> {
        self.insert(address, value)
    }
    fn find(&self, address: u32) -> Option<u32> {
        self.get(&address).copied()
    }
    fn within(&self, net: u32, len: u32, mut see: impl FnMut(u32, u32)) {
        let mask = !u32::MAX.checked_shr(8 * len).unwrap_or(0);
        let all = self.iter().map(|(&address, &value)| (address, value));
        let mut found: Vec<_> = all.filter(|(a, _)| (a ^ net) & mask == 0).collect();
        found.sort_unstable();
        found.into_iter().for_each(|(a, v)| see(a, v));
    }
}

#[cfg(test)]
mod tests {
    use super::{Addresses, art, ordered, trie};
    use std::collections::HashMap;

    struct Random(u64);

    impl Random {
        fn next(&mut self) -> u32 {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            (self.0 >> 20) as u32
        }
    }

    fn listed<T: Addresses>(map: &T, net: u32, len: u32) -> Vec<(u32, u32)> {
        let mut out = Vec::new();
        map.within(net, len, |address, value| out.push((address, value)));
        out
    }

    /// Merilo je `HashMap` sa pregledom svega. `mask` ostavlja malo različitih
    /// bajtova na nekim mestima, pa se putevi dele na svakoj dubini.
    fn against_scan<T: Addresses>() {
        let mut random = Random(0x9E37_79B9_7F4A_7C15);
        for mask in [0x0101_0101, 0x0300_00FF, 0x0000_FFFF, 0xFF03_0301, !0] {
            let (mut mine, mut plain) = (T::default(), HashMap::new());
            for step in 0..1_000 {
                let address = random.next() & mask;
                assert_eq!(mine.put(address, step), plain.put(address, step));
                let other = random.next() & mask;
                assert_eq!(mine.find(other), plain.find(other));
                // Adresa van maske: tu se vidi preskočen, neproveren deo.
                let stray = other ^ 1 << (random.next() % 32);
                assert_eq!(mine.find(stray), plain.find(stray));
                if step % 20 == 0 {
                    for net in [other, stray] {
                        for len in 0..=4 {
                            let expected = listed(&plain, net, len);
                            assert_eq!(listed(&mine, net, len), expected);
                        }
                    }
                }
            }
        }
    }

    #[test]
    fn same_as_scan() {
        against_scan::<ordered::Hosts>();
        against_scan::<trie::Hosts>();
        against_scan::<art::Hosts>();
    }

    fn edges<T: Addresses>() {
        let mut map = T::default();
        assert_eq!(map.find(0), None);
        for len in 0..=4 {
            assert_eq!(listed(&map, 0, len), []);
        }
        assert_eq!(map.put(u32::MAX, 1), None);
        assert_eq!(listed(&map, u32::MAX, 4), [(u32::MAX, 1)]);
        assert_eq!(map.put(0, 2), None);
        assert_eq!(map.put(0, 3), Some(2));
        assert_eq!(listed(&map, 7, 0), [(0, 3), (u32::MAX, 1)]);
    }

    #[test]
    fn edge_cases() {
        edges::<ordered::Hosts>();
        edges::<trie::Hosts>();
        edges::<art::Hosts>();
    }

    /// Jedan čvor raste kroz sva četiri oblika, tačno na granicama.
    #[test]
    fn grows_at_the_limits() {
        let mut tree = art::Hosts::new();
        for host in 0..256 {
            // Silazno, da nov bajt uvek dođe ispred ostalih.
            tree.insert(0x0A00_0000 | (255 - host), host);
            let expected = match host + 1 {
                1 => [0, 0, 0, 0],
                2..=4 => [1, 0, 0, 0],
                5..=16 => [0, 1, 0, 0],
                17..=48 => [0, 0, 1, 0],
                _ => [0, 0, 0, 1],
            };
            assert_eq!(tree.shapes(), expected);
            let all = listed(&tree, 0x0A00_0000, 3);
            assert_eq!(all.len(), host as usize + 1);
            assert!(all.is_sorted());
        }
    }

    /// Svaki čvor ima bar dva deteta, pa ih je manje nego adresa.
    #[test]
    fn fewer_nodes_than_addresses() {
        let mut random = Random(3);
        let (mut tree, mut plain) = (art::Hosts::new(), trie::Hosts::new());
        for n in 1..=5_000 {
            let address = random.next();
            if tree.insert(address, n).is_some() {
                continue;
            }
            plain.insert(address, n);
            assert!(tree.shapes().iter().sum::<usize>() < n as usize);
        }
        assert!(plain.nodes() > 2 * 5_000);
    }

    /// Veličine iz teksta.
    #[test]
    fn sizes() {
        assert_eq!(art::sizes(), [28, 88, 456, 1_032]);
    }

    /// Početni primer sa stranice: vrednost je redni broj upisa.
    #[test]
    fn page_example() {
        let ip = |a, b, c, d| u32::from_be_bytes([a, b, c, d]);
        let start = [
            ip(10, 0, 0, 5),
            ip(10, 0, 0, 9),
            ip(192, 168, 1, 1),
            ip(10, 0, 7, 1),
            ip(10, 0, 0, 1),
            ip(10, 0, 0, 7),
            ip(10, 0, 0, 3),
        ];
        fn run<T: Addresses>(start: &[u32]) -> (T, Vec<u32>) {
            let mut map = T::default();
            for (at, &address) in (0..).zip(start) {
                map.put(address, at);
            }
            let hosts = listed(&map, start[0], 3).into_iter().map(|e| e.1);
            let hosts = hosts.collect();
            (map, hosts)
        }
        let expected = [4, 6, 0, 5, 1];
        assert_eq!(run::<ordered::Hosts>(&start).1, expected);
        let (trie, hosts) = run::<trie::Hosts>(&start);
        assert_eq!(hosts, expected);
        assert_eq!(trie.nodes(), 8);
        let (tree, hosts) = run::<art::Hosts>(&start);
        assert_eq!(hosts, expected);
        assert_eq!(tree.shapes(), [2, 1, 0, 0]);
    }
}
