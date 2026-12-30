//! Isti parovi kao kod dva pokazivača, ali se samoglasnici prvo označe
//! bitovima, po 64 znaka odjednom, pa se do njih skače.

/// Vreme O(n), dodatna memorija O(1): dva broja od po 64 bita.
pub fn reverse_vowels(s: String) -> String {
    /// Za svaki bajt: da li je samoglasnik, malo ili veliko slovo. Tabela
    /// se pravi pri prevođenju, pa u programu košta samo čitanje.
    const VOWEL: [bool; 256] = {
        let mut table = [false; 256];
        let vowels = b"aeiouAEIOU";
        let mut i = 0;
        // U const bloku nema for petlje, pa ide while.
        while i < vowels.len() {
            table[vowels[i] as usize] = true;
            i += 1;
        }
        table
    };

    /// Maska jednog bloka: bit k je 1 kad je k-ti znak samoglasnik.
    fn mask(bytes: &[u8], block: usize) -> u64 {
        let start = 64 * block;
        let end = bytes.len().min(start + 64);
        // Od kraja bloka, pa prvi znak na kraju završi u najnižem bitu.
        let marks = bytes[start..end].iter().rev();
        marks.fold(0, |m, &b| (m << 1) | u64::from(VOWEL[usize::from(b)]))
    }

    let mut bytes = s.into_bytes();
    // Levi blok ide od početka, desni od kraja. Svaki ima svoju masku.
    let (mut i, mut j) = (0, bytes.len().saturating_sub(1) / 64);
    let (mut front, mut back) = (mask(&bytes, i), mask(&bytes, j));
    loop {
        // Potrošena maska: pređi na sledeći blok sa te strane.
        while front == 0 && i < j {
            i += 1;
            front = mask(&bytes, i);
        }
        while back == 0 && i < j {
            j -= 1;
            back = mask(&bytes, j);
        }
        if front == 0 || back == 0 {
            break;
        }
        // Najniži bit je prvi samoglasnik sleva, najviši prvi zdesna.
        let left = 64 * i + front.trailing_zeros() as usize;
        let right = 64 * j + 63 - back.leading_zeros() as usize;
        if left >= right {
            // Strane su se srele, pa su svi parovi već zamenjeni.
            break;
        }
        bytes.swap(left, right);
        // Obriši iskorišćene bitove; ostali znakovi se ne čitaju ponovo.
        front &= front - 1;
        back ^= 1 << (right % 64);
    }
    String::from_utf8(bytes).expect("menjani su samo ASCII znakovi")
}
