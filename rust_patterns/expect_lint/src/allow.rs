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

// Utišano „za sada“. Do kada, prevodilac ne zna i ne pita.
#[allow(dead_code)] // čeka obračun kašnjenja
fn late_fee(invoice: &Invoice) -> u64 {
    invoice.days_late * 5
}

#[allow(dead_code)] // čeka odluku o popustu
fn discount(invoice: &Invoice) -> u64 {
    invoice.net / 50
}
