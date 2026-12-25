//! Čitaj kao da praviš stablo, ali ga ne pravi: samo javi da li je uspelo.
//! Vreme O(n), dodatna memorija O(h), gde je h visina stabla.

pub fn is_valid_serialization(preorder: String) -> bool {
    /// Potroši tačno jedno podstablo; false ako se delovi pre toga istroše.
    fn subtree<'a>(parts: &mut impl Iterator<Item = &'a str>) -> bool {
        match parts.next() {
            // Podstablo je obećano, a u zapisu više nema ničega.
            None => false,
            // Prazno mesto je ceo zapis praznog podstabla.
            Some("#") => true,
            // Iza broja slede dva podstabla, levo pa desno. Kad levo ne
            // uspe, delova više nema, pa desno ne mora ni da se proba.
            Some(_) => subtree(parts) && subtree(parts),
        }
    }

    // Svi pozivi troše isti iterator, svaki od mesta gde je prethodni stao.
    let mut parts = preorder.split(',');
    // Jedno celo stablo, i posle njega ništa.
    subtree(&mut parts) && parts.next().is_none()
}
