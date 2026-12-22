//! Stek na početku samog ulaza: očekivane zagrade se upisuju preko
//! pročitanih znakova. Vreme O(n), dodatna memorija O(1).

pub fn is_valid(s: String) -> bool {
    // Tekst je naš, pa njegova memorija sme da se koristi ponovo.
    let mut bytes = s.into_bytes();

    // Stek je bytes[..top]. Za svaki pročitan znak se upiše najviše
    // jedan, pa vrh nikad ne pretekne mesto sa kog se čita.
    let mut top = 0;

    for i in 0..bytes.len() {
        let close = match bytes[i] {
            b'(' => b')',
            b'[' => b']',
            b'{' => b'}',

            // Zatvorena zagrada: mora da bude jednaka onoj na vrhu.
            c => {
                if top == 0 || bytes[top - 1] != c {
                    return false;
                }
                // Skidanje sa steka je samo pomeranje granice.
                top -= 1;
                continue;
            }
        };

        // Otvorena zagrada: na vrh ide ona koja mora da je zatvori.
        bytes[top] = close;
        top += 1;
    }

    // Ako je nešto ostalo, neka zagrada nije zatvorena.
    top == 0
}
