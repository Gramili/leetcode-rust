//! Komadi između zvezdica, traženi redom; dugački sa 64 pokušaja u jednom
//! broju. Vreme O(m · n / 64), memorija O(n). Ovo je izabrano rešenje.

pub fn is_match(s: String, p: String) -> bool {
    /// Da li se komad poklapa sa početkom teksta?
    fn fits(piece: &[u8], text: &[u8]) -> bool {
        piece.iter().zip(text).all(|(&x, &c)| x == b'?' || x == c)
    }

    /// Gde se u tekstu završava prvo pojavljivanje komada?
    fn find_end(mut text: &[u8], piece: &[u8]) -> Option<usize> {
        let len = piece.len();

        // Prvo obično poređenje od svakog mesta. Broji se koliko je slova
        // poređeno uzalud; ako ih je previše, prelazi se na bitove.
        let (mut start, mut wasted) = (0, 0);
        while wasted <= 16 * (start + 4) {
            let part = text.get(start..start + len)?;
            let pairs = part.iter().zip(piece);
            let same = pairs.take_while(|&(c, &x)| x == b'?' || x == *c);
            let same = same.count();
            if same == len {
                return Some(start + len);
            }
            wasted += same;
            start += 1;
        }
        // Ranija mesta su isključena, pa se dalje gleda samo ostatak.
        text = &text[start..];

        // Za svako slovo jedan red bitova: bit k kaže da ga k-ti znak
        // komada prima. U jedan broj staje 64 znaka.
        let words = len.div_ceil(64);
        let mut accepts = vec![0_u64; 26 * words];
        for (k, &x) in piece.iter().enumerate() {
            let letters = if x == b'?' { b'a'..=b'z' } else { x..=x };
            for c in letters {
                let row = usize::from(c - b'a') * words;
                accepts[row + k / 64] |= 1 << (k % 64);
            }
        }

        // Bit k: prvih k + 1 znakova komada se poklapa sa slovima koja se
        // završavaju baš ovde. Svaki bit je jedan započet pokušaj.
        let mut tries = vec![0_u64; words];
        for (i, &c) in text.iter().enumerate() {
            let row = &accepts[usize::from(c - b'a') * words..];
            // Jedinica na ulazu: od svakog slova kreće i nov pokušaj.
            let mut carry = 1;
            for (word, &accept) in tries.iter_mut().zip(row) {
                // Svi napreduju za jedan znak, a ostaju samo oni kojima
                // slovo odgovara. Najviši bit prelazi u sledeći broj.
                let moved = *word << 1 | carry;
                carry = *word >> 63;
                *word = moved & accept;
            }
            // Bit poslednjeg znaka znači da je ceo komad nađen.
            if tries[words - 1] >> ((len - 1) % 64) & 1 == 1 {
                return Some(start + i + 1);
            }
        }
        None
    }

    let (s, p) = (s.as_bytes(), p.as_bytes());

    // Bez zvezdice se poredi znak po znak, i dužine moraju biti iste.
    let Some(first) = p.iter().position(|&x| x == b'*') else {
        return s.len() == p.len() && fits(p, s);
    };
    let last = p.iter().rposition(|&x| x == b'*').unwrap_or(first);

    // Prvi komad stoji na početku teksta, a poslednji na kraju.
    let (head, tail) = (&p[..first], &p[last + 1..]);
    if s.len() < head.len() + tail.len() {
        return false;
    }
    let (front, end) = s.split_at(s.len() - tail.len());
    if !fits(head, front) || !fits(tail, end) {
        return false;
    }

    // Ostali idu redom, svaki na prvo mesto na kom može da stane.
    let mut text = &front[head.len()..];
    for piece in p[first..last].split(|&x| x == b'*') {
        // Dve zvezdice zaredom daju prazan komad, i on ne traži ništa.
        if piece.is_empty() {
            continue;
        }
        match find_end(text, piece) {
            Some(used) => text = &text[used..],
            None => return false,
        }
    }
    true
}
