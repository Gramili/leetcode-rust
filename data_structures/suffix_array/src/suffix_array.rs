//! Suffix array: svi završeci teksta, uređeni udvostručavanjem.
//! Priprema O(n log n) za svaki tekst, a pitanje O(m · log n) i uređivanje
//! nađenih mesta.

pub struct Text {
    text: String,
    /// Počeci završetaka, po redosledu u rečniku.
    order: Vec<u32>,
}

impl Text {
    pub fn new(text: &str) -> Self {
        // Mesta su u 32 bita, pa tekst sme da ima do 4 GB.
        assert!(u32::try_from(text.len()).is_ok());
        Self {
            text: text.to_string(),
            order: Self::sort(text.as_bytes()),
        }
    }

    fn sort(text: &[u8]) -> Vec<u32> {
        let n = text.len();
        let mut order: Vec<u32> = (0..n as u32).collect();
        // Prvi krug: samo prvo slovo.
        order.sort_by_key(|&at| text[at as usize]);
        let mut rank = vec![0; n];
        let letter = |at: usize| (text[at], 0);
        let mut groups = Self::number_groups(&order, &mut rank, letter);
        let mut len = 1;
        while groups < n {
            // Po drugoj polovini je već uređeno: to je stari redosled,
            // pomeren za `len`. Ko drugu polovinu nema, ide prvi.
            let short = n as u32 - len as u32..n as u32;
            let shifted = order
                .iter()
                .filter(|&&at| at as usize >= len)
                .map(|&at| at - len as u32);
            // Broj grupe je i mesto njenog prvog člana, pa svako odmah
            // zna gde staje, bez ijednog poređenja.
            let mut free: Vec<u32> = (0..n as u32).collect();
            let mut next = vec![0; n];
            for at in short.chain(shifted) {
                let place = &mut free[rank[at as usize] as usize];
                next[*place as usize] = at;
                *place += 1;
            }
            order = next;
            // Nova grupa: ista prva i ista druga polovina.
            let old = rank.clone();
            groups = Self::number_groups(&order, &mut rank, |at| {
                (old[at], old.get(at + len).map_or(0, |r| r + 1))
            });
            len *= 2;
        }
        order
    }

    /// Jednaki susedi dobijaju isti broj: mesto prvog među njima. Vraća
    /// koliko ima različitih.
    fn number_groups<K: PartialEq>(
        order: &[u32],
        rank: &mut [u32],
        halves: impl Fn(usize) -> K,
    ) -> usize {
        let (mut groups, mut start, mut last) = (0, 0, None);
        for (place, &at) in order.iter().enumerate() {
            let now = Some(halves(at as usize));
            if now != last {
                (groups, start, last) = (groups + 1, place as u32, now);
            }
            rank[at as usize] = start;
        }
        groups
    }

    /// Mesta (u bajtovima) na kojima reč počinje, i ona koja se preklapaju.
    pub fn find_all(&self, word: &str) -> Vec<usize> {
        let (text, word) = (self.text.as_bytes(), word.as_bytes());
        if word.is_empty() {
            return Vec::new();
        }
        let tail = |at: &u32| &text[*at as usize..];
        // Prvi završetak koji nije ispred reči.
        let first = self.order.partition_point(|at| tail(at) < word);
        let rest = &self.order[first..];
        // Oni koji počinju tom reči stoje zajedno, odmah od te granice.
        let count = rest.partition_point(|at| tail(at).starts_with(word));
        let mut places = Vec::new();
        places.extend(rest[..count].iter().map(|&at| at as usize));
        // U nizu su po rečniku, a odgovor je po mestu u tekstu.
        places.sort_unstable();
        places
    }

    /// Najduži deo koji se u tekstu javlja bar dvaput, sme i preklopljen.
    pub fn longest_repeat(&self) -> &str {
        let text = self.text.as_bytes();
        let mut place = vec![0; text.len()];
        for (k, &at) in self.order.iter().enumerate() {
            place[at as usize] = k;
        }
        let (mut best, mut common) = ("", 0);
        for at in 0..text.len() {
            // Najsličniji završetak je uvek sused u uređenom nizu.
            let Some(before) = place[at].checked_sub(1) else {
                common = 0;
                continue;
            };
            let other = self.order[before] as usize;
            let limit = text.len() - at.max(other);
            let same = |k: usize| text[at + k] == text[other + k];
            while common < limit && same(common) {
                common += 1;
            }
            // Isti bajtovi mogu da stanu usred slova, pa se tu skrati.
            if self.text.is_char_boundary(at) {
                let mut end = at + common;
                while !self.text.is_char_boundary(end) {
                    end -= 1;
                }
                if end - at > best.len() {
                    best = &self.text[at..end];
                }
            }
            // Bez prvog slova slaže se bar jedno slovo manje.
            common = common.saturating_sub(1);
        }
        best
    }
}
