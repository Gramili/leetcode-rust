//! Brojanje od A, kao na brojaču kilometara, `column_number - 1` puta.

/// Kreće od naziva prve kolone i uvećava ga korak po korak. Svaki korak
/// menja poslednje slovo, a Z prelazi u A i prenosi jedan ulevo.
pub fn convert_to_title(column_number: i32) -> String {
    // slova se čuvaju obrnuto: title[0] je poslednje slovo naziva,
    // pa novo slovo ide na kraj vektora, a ne na početak
    let mut title = vec![b'A'];
    for _ in 1..column_number {
        let mut at = 0;
        loop {
            if at == title.len() {
                // prenos je prošao kroz sva slova: ZZ postaje AAA, ne BAA
                title.push(b'A');
                break;
            }
            if title[at] == b'Z' {
                // Z se vraća na A, a prenos ide na sledeće slovo ulevo
                title[at] = b'A';
                at += 1;
            } else {
                title[at] += 1;
                break;
            }
        }
    }
    title.reverse();
    String::from_utf8(title).unwrap()
}
