/// Baza prodavnice: koliko je komada ostalo i koliko je naplaćeno.
pub struct Db {
    pub left: i64,
    pub sold: Vec<i64>,
}

/// Cena sa popustom. Jedino mesto gde piše kako se računa.
pub fn price(qty: i64) -> i64 {
    let full = qty * 500;
    if qty >= 3 { full - full / 10 } else { full }
}

/// Porudžbina sa sajta: proveri, izračunaj, upiši.
pub fn web(body: &str, db: &mut Db) -> String {
    let digits = body.strip_prefix("qty=").unwrap_or("");
    let Ok(qty) = digits.parse::<i64>() else {
        return "400 nije broj".to_string();
    };
    if qty < 1 || qty > db.left {
        return "409 nema dovoljno".to_string();
    }
    let total = price(qty);
    db.left -= qty;
    db.sold.push(total);
    format!("200 {total}")
}

/// Porudžbina telefonom. Cena je sada ista, a redosled koraka nije.
pub fn phone(qty: i64, db: &mut Db) -> String {
    let due = price(qty);
    db.left -= qty;
    db.sold.push(due);
    format!("naplati {due}")
}
