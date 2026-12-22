/// Šta treba uraditi posle provere lagera. Samo podatak.
#[derive(Debug, PartialEq)]
pub enum Decision {
    Refuse { available: u32 },
    Charge { total: u64 },
}

/// Pravilo 1, čista funkcija: brojevi uđu, odluka izađe.
pub fn decide(available: u32, qty: u32, price: u32) -> Decision {
    if qty == 0 || available < qty {
        return Decision::Refuse { available };
    }
    Decision::Charge {
        total: u64::from(qty) * u64::from(price),
    }
}

/// Pravilo 2, čista funkcija: koliko robe ostaje posle naplate.
pub fn settle(available: u32, qty: u32, paid: bool) -> u32 {
    if paid { available - qty } else { available }
}

/// Ljuska: čita, pita pravila, zove banku i upisuje. Ovde su svi
/// pozivi ka spolja, a nijedna računica.
pub fn web(body: &str, price: u32, stock: &mut u32, money: u64) -> String {
    let Ok(qty) = body.parse() else {
        return "400 neispravan broj".to_string();
    };
    let total = match decide(*stock, qty, price) {
        Decision::Refuse { available } => {
            return format!("409 na lageru: {available}");
        }
        Decision::Charge { total } => total,
    };
    // Ovde bi stajao poziv banci.
    let paid = money >= total;
    *stock = settle(*stock, qty, paid);
    if paid {
        format!("200 naplaćeno {total}")
    } else {
        "402 kartica odbijena".to_string()
    }
}
