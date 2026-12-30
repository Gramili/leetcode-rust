//! Plaćeni prevodilac: zamenik čuva mesečni broj znakova.
use std::cell::Cell;

/// Subject: prevod jedne reči.
trait Translate {
    fn translate(&self, word: &str) -> Result<String, String>;
}

/// RealSubject: servis koji se plaća po znaku.
struct Engine;

impl Translate for Engine {
    fn translate(&self, word: &str) -> Result<String, String> {
        let known = [("kuća", "house"), ("mačka", "cat")];
        let found = known.iter().find(|(from, _)| *from == word);
        found
            .map(|(_, to)| to.to_string())
            .ok_or("nema reči".into())
    }
}

/// Proxy: pušta poziv samo dok ima preostalih znakova.
struct Quota<T> {
    inner: T,
    left: Cell<usize>,
}

impl<T: Translate> Translate for Quota<T> {
    fn translate(&self, word: &str) -> Result<String, String> {
        // Znakovi, a ne bajtovi: `ć` je u UTF-8 zapisu dva bajta.
        let cost = word.chars().count();
        let left = self.left.get();
        if cost > left {
            // Original se ne zove, pa se ništa ni ne plaća.
            return Err(format!("treba {cost}, ostalo {left}"));
        }
        let text = self.inner.translate(word)?;
        // Dovde stiže samo uspešan prevod; greška se ne naplaćuje.
        self.left.set(left - cost);
        Ok(text)
    }
}

/// Klijent: prevodi redom, šta god da stoji iza.
fn print_all(service: &dyn Translate, words: &[&str]) {
    for word in words {
        match service.translate(word) {
            Ok(text) => println!("{word} = {text}"),
            Err(why) => println!("{word}: {why}"),
        }
    }
}

fn main() {
    let service = Quota {
        inner: Engine,
        left: Cell::new(10),
    };
    print_all(&service, &["kuća", "xyz", "mačka", "reka"]);
    println!("ostalo znakova: {}", service.left.get());
}
