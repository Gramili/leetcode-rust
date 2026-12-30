//! Pretraga sa odsecanjem: slovo se zadržava samo kad neka reč još nije
//! razdvojena, i to samo slovo koje je razdvaja.

pub fn min_abbreviation(target: String, dictionary: Vec<String>) -> String {
    struct Search {
        /// Maske razlika, po jedna za svaku reč iste dužine.
        diffs: Vec<u32>,
        /// Jedinica za svako slovo reči.
        all: u32,
        /// Najbolji izbor do sada, i njegova dužina.
        best: u32,
        shortest: u32,
    }

    impl Search {
        /// `kept` su zadržana slova, a `banned` ona koja su već probana u
        /// ranijoj grani, pa se ovde ne smeju ponovo uzeti.
        fn extend(&mut self, kept: u32, mut banned: u32) {
            let hidden = self.all & !kept;
            let groups = hidden & !(hidden << 1);
            let length = kept.count_ones() + groups.count_ones();
            // Novo zadržano slovo nikad ne skraćuje skraćenicu.
            if length >= self.shortest {
                return;
            }
            // Prva reč koju zadržana slova ne razdvajaju.
            let open = self.diffs.iter().find(|d| *d & kept == 0);
            let Some(&open) = open else {
                (self.best, self.shortest) = (kept, length);
                return;
            };
            // Bar jedno od ovih slova mora da ostane.
            let mut choices = open & !banned;
            while choices != 0 {
                let bit = choices & choices.wrapping_neg();
                self.extend(kept | bit, banned);
                banned |= bit;
                choices ^= bit;
            }
        }
    }

    let word = target.as_bytes();
    let n = word.len();
    // Bit i je upaljen gde se reč razlikuje od target na mestu i.
    let difference = |other: &String| {
        let pairs = other.bytes().zip(word).enumerate();
        pairs.fold(0_u32, |d, (i, (a, &b))| d | u32::from(a != b) << i)
    };
    // Skraćenica određuje dužinu reči, pa ostale dužine nikad ne smetaju.
    let same_length = dictionary.iter().filter(|w| w.len() == n);
    let diffs: Vec<u32> = same_length.map(difference).collect();
    let all = (1_u32 << n) - 1;
    // Cela reč uvek vredi, jer je zadatak ne stavlja u rečnik.
    let shortest = n as u32;
    let best = all;
    let mut search = Search {
        diffs,
        all,
        best,
        shortest,
    };
    search.extend(0, 0);

    // Tekst se pravi samo jednom, za pobednika.
    let (mut text, mut run) = (String::new(), 0);
    for (i, letter) in target.chars().enumerate() {
        if search.best >> i & 1 == 0 {
            run += 1;
            continue;
        }
        if run > 0 {
            text += &run.to_string();
            run = 0;
        }
        text.push(letter);
    }
    if run > 0 {
        text += &run.to_string();
    }
    text
}
