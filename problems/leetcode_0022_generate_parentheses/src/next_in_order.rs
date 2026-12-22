//! Sledeći po redu: od svakog zapisa napravi prvi veći, bez rekurzije.
//! Vreme O(n · Cₙ), dodatna memorija O(n).

pub fn generate_parenthesis(n: i32) -> Vec<String> {
    let n = n as usize;

    // Prvi po abecedi: sve otvorene, pa sve zatvorene.
    let mut text = [vec![b'('; n], vec![b')'; n]].concat();
    let mut found = Vec::new();

    loop {
        found.push(String::from_utf8(text.clone()).unwrap());

        // Zdesna traži otvorenu zagradu koja sme da postane zatvorena.
        // open broji otvorene od mesta i do kraja.
        let (mut i, mut open) = (text.len(), 0);
        loop {
            // Nema je: ovo je bio poslednji zapis, ()()()...
            if i == 0 {
                return found;
            }
            i -= 1;
            if text[i] == b'(' {
                open += 1;
                // Ako do kraja ima više zatvorenih, neka ranija zagrada
                // čeka svoj par, pa on može da stane baš ovde.
                let close = text.len() - i - open;
                if close > open {
                    break;
                }
            }
        }

        // Zapis raste na mestu i, a ostatak treba da bude što manji:
        // prvo sve preostale otvorene, pa zatvorene.
        text[i] = b')';
        text[i + 1..][..open].fill(b'(');
        text[i + 1 + open..].fill(b')');
    }
}
