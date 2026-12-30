//! Koliko čekati pre novog pokušaja: strategija je parametar tipa, pa je
//! izabrana pri prevođenju. U testu čekanja nema.

/// Strategy: čekanje pre pokušaja `n`, ili `None` za odustajanje.
trait Backoff {
    fn wait(&mut self, n: u32) -> Option<u32>;
}

/// ConcreteStrategy: svaki put isto, ograničen broj puta.
struct Fixed {
    millis: u32,
    times: u32,
}

impl Backoff for Fixed {
    fn wait(&mut self, n: u32) -> Option<u32> {
        (n <= self.times).then_some(self.millis)
    }
}

/// ConcreteStrategy: čekanje se udvostručava, a ograničeno je ukupno
/// vreme. Zato pamti koliko je potrošeno.
struct Doubling {
    next: u32,
    budget: u32,
}

impl Backoff for Doubling {
    fn wait(&mut self, _n: u32) -> Option<u32> {
        let millis = self.next;
        // Čekanje koje prelazi ostatak vremena nema svrhu.
        self.budget = self.budget.checked_sub(millis)?;
        self.next *= 2;
        Some(millis)
    }
}

/// I obična funkcija može da bude strategija.
impl<F: FnMut(u32) -> Option<u32>> Backoff for F {
    fn wait(&mut self, n: u32) -> Option<u32> {
        self(n)
    }
}

/// Context: ponavlja posao, a o čekanju ne odlučuje ništa.
fn retry(name: &str, ok_at: u32, mut policy: impl Backoff) {
    let mut waited = Vec::new();
    // Umesto mreže: pokušaj uspeva kad mu dođe red.
    let mut attempt = 1;
    while attempt < ok_at {
        let Some(millis) = policy.wait(attempt) else {
            println!("{name}: odustaje, čekanja {waited:?}");
            return;
        };
        // Pravi program bi ovde stvarno sačekao `millis`.
        waited.push(millis);
        attempt += 1;
    }
    println!("{name}: uspeh iz pokušaja {attempt}, čekanja {waited:?}");
}

fn main() {
    retry(
        "stalno",
        5,
        Fixed {
            millis: 100,
            times: 3,
        },
    );
    retry(
        "dvostruko",
        5,
        Doubling {
            next: 50,
            budget: 1000,
        },
    );
    retry(
        "kratak rok",
        5,
        Doubling {
            next: 50,
            budget: 200,
        },
    );
    retry("test", 5, |_| Some(0)); // bez čekanja
}
