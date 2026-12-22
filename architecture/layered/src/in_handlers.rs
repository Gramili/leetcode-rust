/// Baza prodavnice: koliko je komada ostalo i koliko je naplaćeno.
pub struct Db {
    pub left: i64,
    pub sold: Vec<i64>,
}

/// Porudžbina sa sajta. Zahtev, pravila i upis su u istoj funkciji.
pub fn web(body: &str, db: &mut Db) -> String {
    let digits = body.strip_prefix("qty=").unwrap_or("");
    let Ok(qty) = digits.parse::<i64>() else {
        return "400 nije broj".to_string();
    };
    if qty < 1 || qty > db.left {
        return "409 nema dovoljno".to_string();
    }
    let mut total = qty * 500;
    // Popust je dodat prošlog meseca, na zahtev sajta.
    if qty >= 3 {
        total -= total / 10;
    }
    db.left -= qty;
    db.sold.push(total);
    format!("200 {total}")
}

/// Porudžbina telefonom. Prepisana iz `web` pre godinu dana.
pub fn phone(qty: i64, db: &mut Db) -> String {
    let price = qty * 500;
    db.left -= qty;
    db.sold.push(price);
    format!("naplati {price}")
}
