//! Čitač znakova: tip napiše jedan korak, a gotove metode dobije besplatno.
//! Ako zna brži put, jednu od njih sme da zameni svojom.

/// Kostur sa jednim obaveznim korakom, kao `Iterator` i `Read`.
trait Source {
    /// Jedini obavezan korak.
    fn next_char(&mut self) -> Option<char>;

    /// Čita do graničnika. Napisano jednom, preko `next_char`.
    fn until(&mut self, end: char) -> Option<String> {
        let mut out = String::new();
        while let Some(c) = self.next_char() {
            if c == end {
                return Some(out);
            }
            out.push(c);
        }
        // Kraj ulaza: poslednji komad nema graničnik iza sebe.
        (!out.is_empty()).then_some(out)
    }

    /// Kostur nad kosturom: zove `until`, a ne `next_char`.
    fn fields(&mut self, end: char) -> Vec<String> {
        std::iter::from_fn(|| self.until(end)).collect()
    }
}

/// ConcreteClass: znakovi stižu u komadima, kao sa mreže.
struct Chunks {
    parts: Vec<&'static str>,
    calls: u32,
}

impl Source for Chunks {
    fn next_char(&mut self) -> Option<char> {
        self.calls += 1;
        while let Some(first) = self.parts.first_mut() {
            if let Some(c) = first.chars().next() {
                *first = &first[c.len_utf8()..];
                return Some(c);
            }
            self.parts.remove(0); // komad je potrošen
        }
        None
    }
}

/// ConcreteClass: ceo tekst je u memoriji, pa graničnik nalazi odmah.
struct Text {
    rest: &'static str,
    calls: u32,
}

impl Source for Text {
    fn next_char(&mut self) -> Option<char> {
        self.calls += 1;
        let c = self.rest.chars().next()?;
        self.rest = &self.rest[c.len_utf8()..];
        Some(c)
    }

    /// Zamena gotovog koraka: isto ponašanje, bez znak po znak.
    fn until(&mut self, end: char) -> Option<String> {
        if self.rest.is_empty() {
            return None;
        }
        let cut = self.rest.split_once(end);
        let (head, tail) = cut.unwrap_or((self.rest, ""));
        self.rest = tail;
        Some(head.to_string())
    }
}

fn main() {
    // Granica komada pada usred reči.
    let parts = vec!["ana,mar", "ko,iva"];
    let mut net = Chunks { parts, calls: 0 };
    println!("{:?}", net.fields(','));
    println!("poziva next_char: {}", net.calls);

    let mut text = Text {
        rest: "ana,marko,iva",
        calls: 0,
    };
    println!("{:?}", text.fields(','));
    println!("poziva next_char: {}", text.calls);
}
