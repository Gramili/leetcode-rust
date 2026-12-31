// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "allow": "/// Račun koji čeka uplatu.\npub struct Invoice {\n    pub net: u64,\n    pub days_late: u64,\n}\n\n/// Koliko treba platiti.\npub fn total(invoice: &Invoice) -> u64 {\n    // Verzija 1: obe funkcije ispod su napisane, a još ih niko ne zove.\n    invoice.net\n}\n\n// Utišano „za sada“. Do kada, prevodilac ne zna i ne pita.\n#[allow(dead_code)] // čeka obračun kašnjenja\nfn late_fee(invoice: &Invoice) -> u64 {\n    invoice.days_late * 5\n}\n\n#[allow(dead_code)] // čeka odluku o popustu\nfn discount(invoice: &Invoice) -> u64 {\n    invoice.net / 50\n}\n",
  "expect_file": "// Jedna oznaka za ceo fajl. Dovoljan joj je jedan razlog da ćuti.\n#![expect(dead_code, reason = \"obračun se tek povezuje\")]\n\n/// Račun koji čeka uplatu.\npub struct Invoice {\n    pub net: u64,\n    pub days_late: u64,\n}\n\n/// Koliko treba platiti.\npub fn total(invoice: &Invoice) -> u64 {\n    // Verzija 1: obe funkcije ispod su napisane, a još ih niko ne zove.\n    invoice.net\n}\n\nfn late_fee(invoice: &Invoice) -> u64 {\n    invoice.days_late * 5\n}\n\nfn discount(invoice: &Invoice) -> u64 {\n    invoice.net / 50\n}\n",
  "expect_item": "/// Račun koji čeka uplatu.\npub struct Invoice {\n    pub net: u64,\n    pub days_late: u64,\n}\n\n/// Koliko treba platiti.\npub fn total(invoice: &Invoice) -> u64 {\n    // Verzija 1: obe funkcije ispod su napisane, a još ih niko ne zove.\n    invoice.net\n}\n\n// Tvrdnja: ovu funkciju još niko ne zove. Važi samo za nju.\n#[expect(dead_code, reason = \"čeka obračun kašnjenja\")]\nfn late_fee(invoice: &Invoice) -> u64 {\n    invoice.days_late * 5\n}\n\n#[expect(dead_code, reason = \"čeka odluku o popustu\")]\nfn discount(invoice: &Invoice) -> u64 {\n    invoice.net / 50\n}\n"
 },
 "bench": {},
 "concepts": []
};
