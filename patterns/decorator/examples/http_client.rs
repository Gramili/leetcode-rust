//! HTTP klijent: ponavljanje i keš kao omotači oko pravog poziva.
use std::cell::{Cell, RefCell};
use std::collections::HashMap;

/// Component: sve što ume da donese stranicu.
trait Fetch {
    fn get(&self, url: &str) -> Result<String, String>;
}

/// ConcreteComponent: mreža koja prvi put ne odgovori.
struct Network {
    calls: Cell<u32>,
}

impl Fetch for Network {
    fn get(&self, url: &str) -> Result<String, String> {
        self.calls.set(self.calls.get() + 1);
        println!("mreža: poziv {}", self.calls.get());
        // Prvi poziv istekne, svi ostali uspeju.
        if self.calls.get() == 1 {
            return Err("isteklo vreme".to_string());
        }
        Ok(format!("sadržaj {url}"))
    }
}

/// Decorator: posle greške pokuša ponovo, najviše `times` puta.
struct Retry<F> {
    inner: F,
    times: u32,
}

impl<F: Fetch> Fetch for Retry<F> {
    fn get(&self, url: &str) -> Result<String, String> {
        let mut last = self.inner.get(url);
        for _ in 1..self.times {
            if last.is_ok() {
                break;
            }
            last = self.inner.get(url); // novi pokušaj
        }
        last
    }
}

/// Decorator: uspešan odgovor pamti, pa drugi put ne zove nikoga.
struct Cache<F> {
    inner: F,
    saved: RefCell<HashMap<String, String>>,
}

impl<F: Fetch> Fetch for Cache<F> {
    fn get(&self, url: &str) -> Result<String, String> {
        if let Some(body) = self.saved.borrow().get(url) {
            println!("keš: pogodak");
            return Ok(body.clone());
        }
        // Greška izlazi odavde pre upisa, pa se nikad ne zapamti.
        let body = self.inner.get(url)?;
        self.saved.borrow_mut().insert(url.into(), body.clone());
        Ok(body)
    }
}

/// Klijent: ne zna da li ispod ima omotača.
fn show(client: &dyn Fetch) {
    match client.get("/cene") {
        Ok(body) => println!("stiglo: {body}"),
        Err(e) => println!("greška: {e}"),
    }
}

fn main() {
    let network = Network {
        calls: Cell::new(0),
    };
    let retry = Retry {
        inner: network,
        times: 3,
    };
    // Keš je spolja: pamti tek ono što ponavljanje izvuče.
    let client = Cache {
        inner: retry,
        saved: RefCell::default(),
    };
    show(&client); // prvi put
    show(&client); // drugi put
}
