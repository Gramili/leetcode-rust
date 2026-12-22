/// Zapis kakav šalje služba za naplatu. Oblik smišljaju oni.
pub struct Raw {
    pub st: u8,
    pub amt: u64,
    pub cur: String,
}

/// Naš zapis: lepša imena, i iznos već pretvoren u tekst.
pub struct Payment {
    pub status: u8,
    pub amount: String,
}

impl From<Raw> for Payment {
    fn from(raw: Raw) -> Payment {
        // Jen nema stote delove, i to se sada zna na jednom mestu.
        let amount = if raw.cur == "JPY" {
            format!("{} JPY", raw.amt)
        } else {
            format!("{}.{:02} {}", raw.amt / 100, raw.amt % 100, raw.cur)
        };
        Payment {
            // Ime je naše, a značenje broja je i dalje njihovo.
            status: raw.st,
            amount,
        }
    }
}

pub fn ships(p: &Payment) -> bool {
    p.status != 2
}

pub fn describe(raw: Raw) -> String {
    let p = Payment::from(raw);
    let goods = if ships(&p) {
        "šalje se"
    } else {
        "ne šalje se"
    };
    format!("{}, {goods}", p.amount)
}
