/// Ista gramatika kao kod stabla, ali metode vraćaju gotov `bool`.
struct Reader<'a> {
    words: Vec<&'a str>,
    at: usize,
    facts: &'a [&'a str],
}

impl Reader<'_> {
    fn take(&mut self, word: &str) -> bool {
        let hit = self.words.get(self.at) == Some(&word);
        self.at += usize::from(hit);
        hit
    }

    fn or(&mut self) -> Option<bool> {
        let mut value = self.and()?;
        while self.take("ili") {
            // Desna strana mora da se pročita i kad je ishod poznat,
            // inače bi čitanje stalo na sredini pravila.
            let right = self.and()?;
            value = value || right;
        }
        Some(value)
    }

    fn and(&mut self) -> Option<bool> {
        let mut value = self.atom()?;
        while self.take("i") {
            let right = self.atom()?;
            value = value && right;
        }
        Some(value)
    }

    fn atom(&mut self) -> Option<bool> {
        if self.take("ne") {
            return self.atom().map(|value| !value);
        }
        if self.take("(") {
            let value = self.or()?;
            return self.take(")").then_some(value);
        }
        let word = self.words.get(self.at)?;
        if ["i", "ili", ")"].contains(word) {
            return None;
        }
        self.at += 1;
        Some(self.facts.contains(word))
    }
}

/// Za svakog kupca pravilo se čita ponovo, od prve reči.
pub fn matches(rule: &str, facts: &[&str]) -> Option<bool> {
    let spaced = rule.replace('(', " ( ").replace(')', " ) ");
    let words = spaced.split_whitespace().collect();
    let mut reader = Reader {
        words,
        at: 0,
        facts,
    };
    let value = reader.or()?;
    (reader.at == reader.words.len()).then_some(value)
}
