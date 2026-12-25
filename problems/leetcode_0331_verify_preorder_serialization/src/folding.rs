//! Stek: broj sa dva gotova podstabla se zameni jednom tarabom.
//! Vreme O(n), dodatna memorija O(h), gde je h visina stabla.

pub fn is_valid_serialization(preorder: String) -> bool {
    // Taraba na steku znači: ovde je jedno celo podstablo, prazno ili ne.
    let mut stack: Vec<&str> = Vec::new();
    for part in preorder.split(',') {
        // Celo stablo je već sažeto, a zapis se nastavlja.
        if stack == ["#"] {
            return false;
        }
        // Na vrhu je gotovo levo podstablo, a stiglo je gotovo desno.
        while part == "#" && stack.last() == Some(&"#") {
            // Skida se levo, pa broj ispod njega. Sve troje je sada jedno
            // gotovo podstablo, a to je opet taraba u promenljivoj part.
            stack.pop();
            stack.pop();
        }
        stack.push(part);
    }
    // Ispravan zapis se ceo sažme u jednu tarabu.
    stack == ["#"]
}
