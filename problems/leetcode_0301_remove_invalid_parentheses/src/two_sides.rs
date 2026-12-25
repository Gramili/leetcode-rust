//! Dve nezavisne strane: načini da se obriše višak `)` i načini da se
//! obriše višak `(`, pa svaki sa svakim.
//! Vreme O(n · K), dodatna memorija O(K).

pub fn remove_invalid_parentheses(s: String) -> Vec<String> {
    /// Svi najmanji skupovi mesta čijim brisanjem nestaje višak zagrada
    /// `close`. Skup mesta je jedan broj: bit i je mesto i.
    fn removals(open: u32, close: u32) -> Vec<u32> {
        // Prva u svakom nizu istih: neposredno pre nje nije ista takva.
        let starts = close & !(close << 1);
        let (mut ways, mut longer) = (vec![0], Vec::new());
        let mut balance = 0;
        let mut rest = open | close;
        while rest != 0 {
            // Sledeća zagrada sleva je najniži preostali bit.
            let bit = rest & rest.wrapping_neg();
            rest ^= bit;
            if open & bit != 0 {
                balance += 1;
                continue;
            }
            if balance > 0 {
                balance -= 1;
                continue;
            }
            // Višak: svaki skup dobija još jedno mesto, najdalje ovo.
            // Posle brisanja je opet sve u redu, balance ostaje nula.
            let until = close & (bit | (bit - 1));
            for &removed in &ways {
                // Desno od poslednjeg obrisanog: početak nekog niza istih,
                // ili nastavak niza iz kog je upravo obrisano.
                let gap = u32::leading_zeros(removed);
                let behind = u32::MAX.checked_shr(gap).unwrap_or(0);
                let mut free = until & !behind & (starts | removed << 1);
                while free != 0 {
                    longer.push(removed | (free & free.wrapping_neg()));
                    free &= free - 1;
                }
            }
            std::mem::swap(&mut ways, &mut longer);
            longer.clear();
        }
        ways
    }

    let places = |wanted: u8| {
        let bit = |(i, c)| u32::from(c == wanted) << i;
        s.bytes().enumerate().map(bit).sum::<u32>()
    };
    let (open, close) = (places(b'('), places(b')'));
    let closing = removals(open, close);
    // Višak otvorenih je isto to, samo se čita zdesna: okrenu se bitovi.
    let opening = removals(close.reverse_bits(), open.reverse_bits());

    let mut found = Vec::with_capacity(closing.len() * opening.len());
    for &right in &closing {
        for &left in &opening {
            let mut removed = right | left.reverse_bits();
            // Prepiši delove između obrisanih mesta.
            let (mut text, mut from) = (String::with_capacity(s.len()), 0);
            while removed != 0 {
                let at = removed.trailing_zeros() as usize;
                text.push_str(&s[from..at]);
                from = at + 1;
                removed &= removed - 1;
            }
            text.push_str(&s[from..]);
            found.push(text);
        }
    }
    found
}
