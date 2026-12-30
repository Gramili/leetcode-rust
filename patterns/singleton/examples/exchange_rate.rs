//! Zašto test ne voli singleton: dva testa dele isti kurs, pa ishod
//! zavisi od toga koji je pušten prvi.
use std::sync::Mutex;

/// Singleton koji sme da se menja: kurs evra za ceo program.
static RATE: Mutex<u32> = Mutex::new(117);

fn set_rate(rate: u32) {
    *RATE.lock().unwrap() = rate;
}

/// U potpisu ne piše da cena zavisi i od kursa.
fn global_price(euros: u32) -> u32 {
    euros * *RATE.lock().unwrap()
}

/// Isti račun bez singletona: kurs je običan podatak.
struct Rates {
    euro: u32,
}

fn price(euros: u32, rates: &Rates) -> u32 {
    euros * rates.euro
}

fn test_invoice() -> bool {
    global_price(10) == 1170
}

/// Menja kurs za svoje potrebe i ne vrati ga.
fn test_low_rate() -> bool {
    set_rate(100);
    global_price(10) == 1000
}

/// Svaki test ima svoj kurs, pa nema šta da se vraća.
fn test_passed() -> bool {
    let low = Rates { euro: 100 };
    let usual = Rates { euro: 117 };
    price(10, &low) == 1000 && price(10, &usual) == 1170
}

fn main() {
    println!("račun: {}", test_invoice()); // pušten prvi
    println!("nizak kurs: {}", test_low_rate());
    println!("račun: {}", test_invoice()); // pušten drugi
    println!("sa predatim kursom: {}", test_passed());
}
