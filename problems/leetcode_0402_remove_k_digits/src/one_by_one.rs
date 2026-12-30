//! Cifra po cifra: k puta se briše prva cifra veća od one iza sebe.

pub fn remove_kdigits(num: String, k: i32) -> String {
    let mut digits = num.into_bytes();
    for _ in 0..k {
        // Prvi pad. Kad ga nema, cifre rastu, pa je najbolje obrisati
        // poslednju: ona je najveća, a stoji na najjeftinijem mestu.
        let at = digits
            .windows(2)
            .position(|pair| pair[0] > pair[1])
            .unwrap_or(digits.len() - 1);
        // Sve iza obrisane cifre se pomera za jedno mesto ulevo.
        digits.remove(at);
    }
    // Vodeće nule ne menjaju vrednost, a u odgovoru ne smeju da ostanu.
    let zeros = digits.iter().take_while(|&&d| d == b'0').count();
    digits.drain(..zeros);
    if digits.is_empty() {
        return "0".to_string();
    }
    String::from_utf8(digits).expect("samo cifre")
}
