//! Osam cifara jednim sabiranjem: znakovi stanu u u64, a prenos među njima
//! obavi procesor.

/// Vreme O(n), dodatna memorija O(1), gde je n dužina dužeg broja.
pub fn add_strings(num1: String, num2: String) -> String {
    const ONES: u64 = 0x0101_0101_0101_0101;
    const FILL: u64 = 246 * ONES; // 246 u svakom bajtu
    const ZEROS: u64 = u64::from_be_bytes([b'0'; 8]);

    /// Osam znakova kao osam bajtova od 0 do 9 u jednom broju.
    fn load(block: [u8; 8]) -> u64 {
        u64::from_be_bytes(block) - ZEROS
    }

    // Duži broj se menja na mestu, a kraći samo čita.
    let (long, short) = if num1.len() >= num2.len() {
        (num1, num2)
    } else {
        (num2, num1)
    };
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
            // Kraći broj je potrošen, ali prenos još putuje.
            None if rest.is_empty() => 0,
            // Kraći broj ima manje od osam cifara: dopuni ga nulama.
            None => {
                let mut padded = [b'0'; 8];
                padded[8 - rest.len()..].copy_from_slice(rest);
                rest = &[];
                load(padded)
            }
        };

        // Svaki bajt dobija cifru + cifru + 246. Kad je zbir cifara 10, to
        // je 256: u bajtu ostaje 0, a jedinica prelazi u bajt levo.
        let left = load(block.try_into().unwrap()) + carry;
        let (sum, overflow) = left.overflowing_add(other + FILL);
        carry = u64::from(overflow);

        // Bajt koji nije preneo još nosi svojih 246, pa je najviši bit 1.
        // Onaj koji jeste je od 0 do 9. Prvima se dodatak oduzme.
        let kept = (sum >> 7) & ONES;
        let sum = sum - kept * 246;
        block.copy_from_slice(&(sum + ZEROS).to_be_bytes());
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
        *digit = b'0' + sum % 10;
        carry = sum / 10;
    }

    // prenos je izašao iz najviše cifre: 999 + 1 = 1000
    if carry == 1 {
        digits.insert(0, b'1');
    }
    String::from_utf8(digits).unwrap()
}
