/// Račun koji čeka uplatu.
pub struct Invoice {
    pub net: u64,
    pub days_late: u64,
}

/// Koliko treba platiti.
pub fn total(invoice: &Invoice) -> u64 {
    // Verzija 1: obe funkcije ispod su napisane, a još ih niko ne zove.
    invoice.net
}

// Tvrdnja: ovu funkciju još niko ne zove. Važi samo za nju.
#[expect(dead_code, reason = "čeka obračun kašnjenja")]
fn late_fee(invoice: &Invoice) -> u64 {
    invoice.days_late * 5
}

#[expect(dead_code, reason = "čeka odluku o popustu")]
fn discount(invoice: &Invoice) -> u64 {
    invoice.net / 50
}
