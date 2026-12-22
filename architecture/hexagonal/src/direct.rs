/// Tabela lagera u bazi. Ovde je jedan broj, a u stvarnom programu SQL.
pub struct Table {
    pub stock: u32,
}

/// Veza ka banci: kartica prolazi dok ima dovoljno novca.
pub struct Bank {
    pub balance: u64,
}

/// Obrada jednog web zahteva, sve na jednom mestu: čitanje teksta,
/// upit u bazu, pravilo prodaje, banka i tekst odgovora.
pub fn buy(body: &str, price: u32, db: &mut Table, bank: &Bank) -> String {
    let Ok(qty) = body.parse::<u32>() else {
        return "400 neispravan broj".to_string();
    };
    if qty == 0 || db.stock < qty {
        return format!("409 na lageru: {}", db.stock);
    }
    // Roba se odvoji odmah, da je neko drugi ne kupi u međuvremenu.
    db.stock -= qty;

    let total = u64::from(qty) * u64::from(price);
    if bank.balance < total {
        // Izlaz na pola posla: odvojena roba ostaje odvojena.
        return "402 kartica odbijena".to_string();
    }
    format!("200 naplaćeno {total}")
}
