/// Podaci: zna kako se čuva, a ne zna zašto.
pub mod data {
    pub struct Db {
        pub left: i64,
        pub sold: Vec<i64>,
    }

    impl Db {
        pub fn record(&mut self, qty: i64, total: i64) {
            self.left -= qty;
            self.sold.push(total);
        }
    }
}

/// Logika: pravila prodaje. Ne pominje ni zahtev ni telefon.
pub mod logic {
    use super::data::Db;

    /// Jedini razlog zbog kog prodaja može da se odbije.
    pub struct NotEnough;

    fn price(qty: i64) -> i64 {
        let full = qty * 500;
        if qty >= 3 { full - full / 10 } else { full }
    }

    /// Cela prodaja: provera, cena i upis, uvek tim redom.
    pub fn place(qty: i64, db: &mut Db) -> Result<i64, NotEnough> {
        if qty < 1 || qty > db.left {
            return Err(NotEnough);
        }
        let total = price(qty);
        db.record(qty, total);
        Ok(total)
    }
}

/// Prezentacija: prevodi spoljni oblik u poziv logike, i ishod nazad.
pub mod presentation {
    use super::{data::Db, logic};

    pub fn web(body: &str, db: &mut Db) -> String {
        let digits = body.strip_prefix("qty=").unwrap_or("");
        let Ok(qty) = digits.parse::<i64>() else {
            return "400 nije broj".to_string();
        };
        match logic::place(qty, db) {
            Ok(total) => format!("200 {total}"),
            Err(logic::NotEnough) => "409 nema dovoljno".to_string(),
        }
    }

    pub fn phone(qty: i64, db: &mut Db) -> String {
        match logic::place(qty, db) {
            Ok(total) => format!("naplati {total}"),
            Err(logic::NotEnough) => "reci da nema".to_string(),
        }
    }
}
