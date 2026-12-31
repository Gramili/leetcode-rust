//! Koji se blokovi razlikuju u dve kopije istih podataka, na tri načina:
//! slanje svega, spisak heševa i Merkle tree. Uz to i dokaz da je blok unutra.

pub mod flat;
pub mod tree;
pub mod whole;

/// Xorshift sa fiksnim semenom: isti ulazi pri svakom pokretanju.
pub struct Random(pub u64);

impl Random {
    pub fn number(&mut self) -> u64 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        self.0
    }

    pub fn below(&mut self, n: usize) -> usize {
        ((self.number() >> 16) % n as u64) as usize
    }

    pub fn block(&mut self, len: usize) -> Vec<u8> {
        (0..len).map(|_| (self.number() >> 24) as u8).collect()
    }
}

#[cfg(test)]
mod tests {
    use super::{Random, flat::HashList, tree, tree::MerkleTree, whole};

    fn blocks(text: &str) -> Vec<Vec<u8>> {
        text.split(' ').map(|w| w.as_bytes().to_vec()).collect()
    }

    /// Sva tri nađu isto što i obično poređenje, i posle izmena na licu mesta.
    #[test]
    fn all_find_the_same_blocks() {
        let mut random = Random(9);
        for n in (1..40).chain([64, 65, 1_000]) {
            for changes in [0, 1, 2, n / 3, 3 * n] {
                let mine: Vec<Vec<u8>> = (0..n)
                    .map(|_| {
                        let len = random.below(30);
                        random.block(len)
                    })
                    .collect();
                let mut theirs = mine.clone();
                let (mut list, mut merkle) = (HashList::new(&mine), MerkleTree::new(&mine));
                for _ in 0..changes {
                    let (i, len) = (random.below(n), random.below(30));
                    theirs[i] = random.block(len);
                    list.set(i, &theirs[i]);
                    merkle.set(i, &theirs[i]);
                }
                // Izmena na licu mesta daje isto stablo kao pravljenje iznova.
                assert_eq!(merkle.root(), MerkleTree::new(&theirs).root());
                let want: Vec<usize> = (0..n).filter(|&i| mine[i] != theirs[i]).collect();
                assert_eq!(whole::diff(&mine, &theirs).blocks, want);
                assert_eq!(HashList::new(&mine).diff(&list).blocks, want);
                let found = MerkleTree::new(&mine).diff(&merkle);
                assert_eq!(found.blocks, want);
                if want.is_empty() {
                    assert_eq!((found.bytes, found.rounds), (8, 1));
                }
            }
        }
    }

    /// Početni primer sa stranice: razlike, promet, i heševi sa slike.
    #[test]
    fn page_example() {
        let mine = blocks("ana:40 boro:15 ceca:70 dule:22 ema:90 fica:31 goca:8 hana:64");
        let theirs = blocks("ana:40 boro:15 ceca:70 dule:22 ema:90 fica:13 goca:8 hana:64");
        let found = whole::diff(&mine, &theirs);
        assert_eq!((found.blocks, found.bytes, found.rounds), (vec![5], 53, 1));
        let found = HashList::new(&mine).diff(&HashList::new(&theirs));
        assert_eq!((found.blocks, found.bytes, found.rounds), (vec![5], 64, 1));
        let (a, b) = (MerkleTree::new(&mine), MerkleTree::new(&theirs));
        let found = a.diff(&b);
        assert_eq!((found.blocks, found.bytes, found.rounds), (vec![5], 68, 4));
        let first = |h: u64| format!("{h:016x}")[..4].to_string();
        assert_eq!([first(a.root()), first(b.root())], ["cb2a", "7419"]);
    }

    /// Promet za jednu razliku u milion blokova, naveden na stranici.
    #[test]
    fn a_million_blocks() {
        let mine: Vec<Vec<u8>> = (0..1_u32 << 20).map(|i| i.to_le_bytes().to_vec()).collect();
        let a = MerkleTree::new(&mine);
        let mut b = MerkleTree::new(&mine);
        b.set(700_000, b"drugo");
        let found = a.diff(&b);
        assert_eq!(
            (found.blocks, found.bytes, found.rounds),
            (vec![700_000], 408, 21)
        );
    }

    #[test]
    fn proofs() {
        let mut random = Random(5);
        for n in 1..40_usize {
            let data: Vec<Vec<u8>> = (0..n).map(|_| random.block(12)).collect();
            let merkle = MerkleTree::new(&data);
            for (i, block) in data.iter().enumerate() {
                let mut proof = merkle.proof(i);
                assert!(proof.len() <= n.next_power_of_two().ilog2() as usize);
                assert!(tree::verify(merkle.root(), block, &proof));
                assert!(!tree::verify(merkle.root(), b"nije unutra", &proof));
                if let Some(step) = proof.first_mut() {
                    step.left = !step.left;
                    assert!(!tree::verify(merkle.root(), block, &proof));
                }
            }
        }
    }

    /// Blok sastavljen od heševa dva deteta ne prolazi kao njihov roditelj.
    #[test]
    fn a_pair_of_hashes_is_not_a_block() {
        let data = blocks("a b c d");
        let merkle = MerkleTree::new(&data);
        let (first, second) = (merkle.proof(1), merkle.proof(0));
        // Susedi blokova 1 i 0 su baš heševi blokova 0 i 1.
        let mut fake = first[0].hash.to_le_bytes().to_vec();
        fake.extend(second[0].hash.to_le_bytes());
        assert!(!tree::verify(merkle.root(), &fake, &first[1..]));
    }

    /// Stablo koje kopira poslednji čvor daje isti koren za dva spiska;
    /// ovo, u kom se on penje sam, ne.
    #[test]
    fn a_repeated_tail_changes_the_root() {
        let root = |text| MerkleTree::new(&blocks(text)).root();
        assert_ne!(root("a b c"), root("a b c c"));
        assert_ne!(root("a b"), root("a b b b"));
    }

    /// Zašto ovaj heš nije kriptografski: drugi blok sa istim hešom se samo
    /// izračuna. Prva reč se izabere po volji, a druga popravi stanje.
    #[test]
    fn anyone_can_forge_this_hash() {
        let after = |word: &[u8]| {
            let h = 16 ^ u64::from_le_bytes(word.try_into().expect("8 bajtova"));
            let h = h.wrapping_mul(0x9E37_79B9_7F4A_7C15);
            h ^ (h >> 32)
        };
        let honest = b"isplati 00000100";
        let start = b"isplati9";
        let last = u64::from_le_bytes(honest[8..].try_into().expect("8 bajtova"));
        let fix = last ^ after(&honest[..8]) ^ after(start);
        let mut forged = start.to_vec();
        forged.extend(fix.to_le_bytes());
        let root = |b: &[u8]| MerkleTree::new(&[b.to_vec()]).root();
        assert_ne!(forged, honest);
        assert_eq!(root(&forged), root(honest));
    }
}
