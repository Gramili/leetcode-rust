//! Preuzimanje fajla: stanje nosi svoje podatke i predaje ih sledećem
//! stanju, pa se ništa ne kopira i ništa ne ostaje iza njega.

/// State: svaka metoda pojede staro stanje i vrati novo.
trait State {
    fn data(self: Box<Self>, chunk: &str) -> Box<dyn State>;
    fn lost(self: Box<Self>) -> Box<dyn State>;
    fn show(&self) -> String;
}

/// ConcreteState: podaci pristižu i skupljaju se ovde.
struct Active {
    body: String,
    size: usize,
}

impl State for Active {
    fn data(mut self: Box<Self>, chunk: &str) -> Box<dyn State> {
        self.body.push_str(chunk);
        if self.body.len() >= self.size {
            // Tekst se seli u novo stanje, bez kopiranja.
            return Box::new(Finished { body: self.body });
        }
        self // ostaje isto stanje
    }
    fn lost(self: Box<Self>) -> Box<dyn State> {
        Box::new(Paused { kept: self })
    }
    fn show(&self) -> String {
        format!("preuzima {}/{}", self.body.len(), self.size)
    }
}

/// ConcreteState: veza je pukla, a dotadašnji deo je sačuvan.
struct Paused {
    kept: Box<Active>,
}

impl State for Paused {
    fn data(self: Box<Self>, chunk: &str) -> Box<dyn State> {
        // Prvi nov podatak znači da se veza vratila.
        self.kept.data(chunk)
    }
    fn lost(self: Box<Self>) -> Box<dyn State> {
        self // već je prekinuto
    }
    fn show(&self) -> String {
        format!("čeka vezu, sačuvano {}", self.kept.body.len())
    }
}

/// ConcreteState: gotovo; zakasneli podaci i prekid ne menjaju ništa.
struct Finished {
    body: String,
}

impl State for Finished {
    fn data(self: Box<Self>, _chunk: &str) -> Box<dyn State> {
        self // zakasneo podatak
    }
    fn lost(self: Box<Self>) -> Box<dyn State> {
        self // prekid posle kraja
    }
    fn show(&self) -> String {
        format!("gotovo: {}", self.body)
    }
}

fn main() {
    let body = String::new();
    let mut state: Box<dyn State> = Box::new(Active { body, size: 8 });
    // `None` je prekid veze, a `Some` komad fajla.
    for event in [Some("abc"), None, Some("de"), Some("fgh"), None] {
        state = match event {
            Some(chunk) => state.data(chunk),
            None => state.lost(),
        };
        println!("{}", state.show());
    }
}
