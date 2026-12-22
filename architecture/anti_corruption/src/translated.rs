/// Zapis kakav šalje služba za naplatu. Za njega zna samo `translate`.
pub struct Raw {
    pub st: u8,
    pub amt: u64,
    pub cur: String,
}

// ---- naš model: samo ono što prodavnica razume ----

#[derive(Clone, Copy, Debug, PartialEq)]
pub enum State {
    Paid,
    Refused,
    Pending,
}

#[derive(Debug, PartialEq)]
pub enum Money {
    Cents(u64),
    Yen(u64),
}

#[derive(Debug, PartialEq)]
pub struct Payment {
    pub state: State,
    pub money: Money,
}

/// Zašto zapis nije mogao da se prevede.
#[derive(Debug, PartialEq)]
pub enum Rejected {
    Status(u8),
    Currency(String),
}

// ---- granica: jedino mesto koje zna oba jezika ----

pub fn translate(raw: Raw) -> Result<Payment, Rejected> {
    let state = match raw.st {
        1 => State::Paid,
        2 => State::Refused,
        3 => State::Pending,
        // Ono što ne razumemo ne sme da uđe kao nešto drugo.
        other => return Err(Rejected::Status(other)),
    };
    let money = match raw.cur.as_str() {
        "EUR" => Money::Cents(raw.amt),
        "JPY" => Money::Yen(raw.amt),
        _ => return Err(Rejected::Currency(raw.cur)),
    };
    Ok(Payment { state, money })
}

// ---- prodavnica: nijedna tuđa šifra ----

pub fn ships(p: &Payment) -> bool {
    p.state == State::Paid
}

pub fn text(money: &Money) -> String {
    match money {
        Money::Cents(n) => format!("{}.{:02} EUR", n / 100, n % 100),
        Money::Yen(n) => format!("{n} JPY"),
    }
}

pub fn describe(raw: Raw) -> String {
    match translate(raw) {
        Ok(p) => {
            let goods = if ships(&p) {
                "šalje se"
            } else {
                "ne šalje se"
            };
            format!("{}, {goods}", text(&p.money))
        }
        Err(Rejected::Status(n)) => format!("odbijeno, šifra {n}"),
        Err(Rejected::Currency(c)) => format!("odbijeno, valuta {c}"),
    }
}
