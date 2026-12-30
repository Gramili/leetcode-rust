//! Gen je broj od 16 bitova, a red pretrage je sam spisak brojeva.
//! Vreme O(m · n + n²), memorija O(n), gde je m dužina gena.

pub fn min_mutation(start_gene: String, end_gene: String, bank: Vec<String>) -> i32 {
    // Bitovi 1 i 2 ASCII koda: A je 00, C je 01, T je 10, G je 11.
    fn pack(gene: &str) -> u16 {
        let bits = gene.bytes().map(|letter| u16::from(letter >> 1 & 3));
        bits.fold(0, |code, two| code << 2 | two)
    }
    // XOR ostavlja nule tamo gde su slova ista. Svaki par bitova koji
    // nije 00 svede se na jedinicu, i traži se tačno jedna.
    fn one_apart(a: u16, b: u16) -> bool {
        let diff = a ^ b;
        ((diff | diff >> 1) & 0x5555).count_ones() == 1
    }

    let (start, goal) = (pack(&start_gene), pack(&end_gene));
    if start == goal {
        return 0;
    }
    // Na početku niza je početni gen, a iza njega redom ceo spisak.
    let mut genes = Vec::with_capacity(bank.len() + 1);
    genes.push(start);
    genes.extend(bank.iter().map(|gene| pack(gene)));
    // Cilj kog na spisku nema se ne može dostići, ma šta da se obiđe.
    if !genes.contains(&goal) {
        return -1;
    }
    // Tri dela istog niza: [0..layer) obrađeni, [layer..seen) sloj koji
    // se upravo širi, zajedno sa novim, i [seen..) još neviđeni.
    let (mut layer, mut seen, mut steps) = (0, 1, 0);
    while layer < seen {
        steps += 1;
        let layer_end = seen;
        for at in layer..layer_end {
            // Granica se pomera dok petlja traje, pa se početak čuva.
            let unseen = seen;
            for i in unseen..genes.len() {
                if !one_apart(genes[at], genes[i]) {
                    continue;
                }
                if genes[i] == goal {
                    return steps;
                }
                // Nov gen prelazi na kraj viđenog dela. Onaj koji mu
                // ustupa mesto je već proveren, ili je to on sam.
                genes.swap(i, seen);
                seen += 1;
            }
        }
        layer = layer_end;
    }
    -1
}
