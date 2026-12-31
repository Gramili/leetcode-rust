use std::cell::Cell;

// Dok postoji, u promenljivoj piše true.
struct Lock<'a>(&'a Cell<bool>);

impl Drop for Lock<'_> {
    fn drop(&mut self) {
        self.0.set(false);
    }
}

struct Job<'a> {
    text: String,
    _lock: Lock<'a>,
}

fn make<'a>(job: Job<'a>) -> impl Fn() -> usize + 'a {
    move || job.text.len()
}

pub fn run(text: &str) -> String {
    let locked = Cell::new(true);
    let size = make(Job {
        text: String::from(text),
        _lock: Lock(&locked),
    });
    // Posao još nije ni počeo.
    let during = locked.get();
    format!("{} {during}", size())
}
