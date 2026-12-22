//! Osam cifara u jednom sabiranju: znakovi stanu u u64, a prenos među njima
//! obavi procesor. Vreme O(n), dodatna memorija O(1). Izabrano rešenje.

pub fn add_binary(a: String, b: String) -> String {
    // Po jedan bajt za svaku od osam cifara.
    const ONES: u64 = 0x0101_0101_0101_0101;
    const FILL: u64 = 0xFEFE_FEFE_FEFE_FEFE;
    const ZEROS: u64 = u64::from_be_bytes([b'0'; 8]);

    /// Osam znakova kao osam bajtova 0 ili 1 u jednom broju. Od svakog
    /// znaka se oduzima '0', i to od svih osam jednim oduzimanjem.
    fn load(block: [u8; 8]) -> u64 {
        u64::from_be_bytes(block) - ZEROS
    }

    // Duži broj menjamo na mestu, a kraći samo čitamo.
    let (long, short) = if a.len() >= b.len() { (a, b) } else { (b, a) };
    let mut digits = long.into_bytes();
    let mut rest = short.as_bytes();
    let mut carry = 0;

    // Blokovi od po osam cifara, od kraja broja ka početku.
    let mut blocks = digits.rchunks_exact_mut(8);
    for block in &mut blocks {
        let other = match rest.split_last_chunk::<8>() {
            Some((before, last)) => {
                rest = before;
                load(*last)
            }
            // Nema više šta da se doda: cifre levo odavde su već tačne.
            None if rest.is_empty() && carry == 0 => break,
            // Kraći broj ima manje od osam cifara: dopuni ga nulama.
            None => {
                let mut padded = [b'0'; 8];
                padded[8 - rest.len()..].copy_from_slice(rest);
                rest = &[];
                load(padded)
            }
        };

        // Svaki bajt dobija cifru + cifru + 254. Za dve jedinice to je 256:
        // u bajtu ostaje 0, a jedinica prelazi u bajt levo. Tako se prenosi
        // kroz svih osam cifara, a iz poslednje izlazi kao prelivanje.
        let left = load(block.try_into().unwrap()) + carry;
        let (sum, overflow) = left.overflowing_add(other + FILL);
        carry = u64::from(overflow);

        // Cifra zbira je poslednji bit svakog bajta; nazad u znakove.
        block.copy_from_slice(&(sum & ONES | ZEROS).to_be_bytes());
    }

    // Najviše sedam cifara na početku ne čine ceo blok: one idu po jedna.
    let mut carry = carry as u8;
    for digit in blocks.into_remainder().iter_mut().rev() {
        let other = match rest.split_last() {
            Some((last, before)) => {
                rest = before;
                last - b'0'
            }
            None => 0,
        };
        let sum = *digit - b'0' + other + carry;
        *digit = b'0' + (sum & 1);
        carry = sum >> 1;
    }

    // Prenos je izašao iz najviše cifre: 111 + 1 = 1000.
    if carry == 1 {
        digits.insert(0, b'1');
    }
    String::from_utf8(digits).unwrap()
}
