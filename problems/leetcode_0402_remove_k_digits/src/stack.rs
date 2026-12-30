//! Monotoni stek u samom ulazu: veća cifra odlazi pred manjom, dok ima
//! brisanja.

pub fn remove_kdigits(num: String, k: i32) -> String {
    let mut digits = num.into_bytes();
    let keep = digits.len() - k as usize; // toliko cifara ostaje
    let mut left = k; // koliko još sme da se obriše

    // Stek je početak istog niza, digits[..top]. Uvek je kraći od
    // pročitanog dela, pa upis ne može da pokvari nepročitanu cifru.
    let (mut top, mut read) = (0, 0);
    while read < digits.len() && left > 0 {
        let d = digits[read];
        // Skida se samo strogo veća cifra, i samo dok ima brisanja.
        while left > 0 && top > 0 && digits[top - 1] > d {
            top -= 1;
            left -= 1;
        }
        digits[top] = d;
        top += 1;
        read += 1;
    }
    // Sva brisanja su potrošena: nepročitano ide iza steka, kakvo jeste.
    digits.copy_within(read.., top);
    // Ako ih je preostalo, cifre na steku rastu, pa je višak na kraju.
    digits.truncate(keep);

    // Vodeće nule ne menjaju vrednost, a u odgovoru ne smeju da ostanu.
    let zeros = digits.iter().take_while(|&&d| d == b'0').count();
    digits.drain(..zeros);
    if digits.is_empty() {
        digits.push(b'0');
    }
    String::from_utf8(digits).expect("samo cifre")
}
