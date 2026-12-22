//! Trie: spoji iste početke u jedno stablo, pa idi dok put nije podeljen.
//! Vreme O(m · n), dodatna memorija O(m · n).

pub fn longest_common_prefix(strs: Vec<String>) -> String {
    /// Čvor stabla. Put od korena do njega je jedan početak reči.
    #[derive(Default)]
    struct Node {
        /// Za svako slovo a do z: mesto deteta u nizu nodes. Nula znači da
        /// deteta nema, jer je na mestu 0 koren, a on nije ničije dete.
        children: [usize; 26],
        /// Koliko reči prolazi kroz ovaj čvor ili se u njemu završava.
        passed: usize,
    }

    // Svi čvorovi su u jednom nizu, pa su veze obični indeksi.
    let mut nodes = vec![Node::default()];

    for word in &strs {
        let mut at = 0;
        for letter in word.bytes() {
            let slot = usize::from(letter - b'a');
            if nodes[at].children[slot] == 0 {
                // Ovakav početak se još nije pojavio: dodaj nov čvor.
                let new = nodes.len();
                nodes.push(Node::default());
                nodes[at].children[slot] = new;
            }
            at = nodes[at].children[slot];
            nodes[at].passed += 1;
        }
    }

    // Idi putem prve reči dok god kroz čvor prolaze sve reči.
    let mut at = 0;
    let mut length = 0;
    for letter in strs[0].bytes() {
        at = nodes[at].children[usize::from(letter - b'a')];
        if nodes[at].passed < strs.len() {
            break;
        }
        length += 1;
    }

    strs[0][..length].to_string()
}
