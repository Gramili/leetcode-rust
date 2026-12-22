//! Okrenuta kopija: napiši broj onako kako se vidi naopačke, pa uporedi.

/// Pravi ceo okrenut broj i pita da li je isti kao početni.
pub fn is_strobogrammatic(num: String) -> bool {
    let mut turned = String::with_capacity(num.len());
    // naopačke se čita od poslednje cifre ka prvoj
    for digit in num.chars().rev() {
        // i svaka cifra se usput okrene
        turned.push(match digit {
            '0' | '1' | '8' => digit,
            '6' => '9',
            '9' => '6',
            // 2, 3, 4, 5 i 7 naopačke nisu cifre
            _ => return false,
        });
    }
    turned == num
}
