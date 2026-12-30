//! Najmanja u dozvoljenom delu: za svako mesto odgovora se traži najmanja
//! cifra do koje brisanja još mogu da stignu.

pub fn remove_kdigits(num: String, k: i32) -> String {
    let digits = num.as_bytes();
    let keep = digits.len() - k as usize; // toliko cifara ostaje
    let mut answer = String::with_capacity(keep);
    let mut start = 0; // prva cifra o kojoj još nije odlučeno
    for place in 0..keep {
        // Posle izabrane mora da ostane još keep - place - 1 cifara, pa
        // dalje od mesta place + k ne sme da se ide.
        let mut at = start;
        for i in start + 1..=place + k as usize {
            // Samo strogo manja: od jednakih se uzima prva.
            if digits[i] < digits[at] {
                at = i;
            }
        }
        // Nula na početku se ne upisuje, ali mesto je potrošeno.
        if digits[at] != b'0' || !answer.is_empty() {
            answer.push(char::from(digits[at]));
        }
        start = at + 1;
    }
    if answer.is_empty() {
        answer.push('0');
    }
    answer
}
