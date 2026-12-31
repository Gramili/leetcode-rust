/// Iznos u dinarima, od broja para.
pub fn money(para: u32) -> String {
    format!("{}.{:02}", para / 100, para % 100)
}

/// Red računa: naziv levo, iznos desno.
pub fn row(name: &str, para: u32) -> String {
    // Iznos mora da postoji kao tekst da bi ušao u sledeći tekst.
    let price = money(para);
    format!("{name:<8}{price:>9}")
}

pub fn receipt(items: &[(&str, u32)], out: &mut String) {
    for (name, para) in items {
        // I red je poseban tekst, koji se prepiše i odmah baci.
        out.push_str(&row(name, *para));
        out.push('\n');
    }
}
