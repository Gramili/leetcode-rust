//! Proizvod cifara i i j ide pravo na mesto i + j, bez pisanja redova.
//! Vreme O(m · n), dodatna memorija O(m + n).

pub fn multiply(num1: String, num2: String) -> String {
    let (a, b) = (num1.as_bytes(), num2.as_bytes());

    // Proizvod brojeva od m i n cifara nikad nema više od m + n cifara.
    let mut cells = vec![0_u8; a.len() + b.len()];

    for i in (0..a.len()).rev() {
        for j in (0..b.len()).rev() {
            let product = (a[i] - b'0') * (b[j] - b'0');

            // Proizvod ima najviše dve cifre. Niža ide na mesto i + j + 1,
            // a viša na mesto levo od njega.
            let sum = cells[i + j + 1] + product;
            cells[i + j + 1] = sum % 10;
            // Ovde privremeno može da stoji i broj veći od 9. Sledeći korak
            // u istom redu ga odmah svodi na cifru.
            cells[i + j] += sum / 10;
        }
    }

    // Preskoči vodeće nule, ali poslednju cifru uvek ostavi.
    let start = cells.iter().position(|&d| d != 0);
    let start = start.unwrap_or(cells.len() - 1);
    cells[start..]
        .iter()
        .map(|&d| char::from(b'0' + d))
        .collect()
}
