//! Jedan prolaz: pamti se samo šta se zna o trenutnom delu.
//! Vreme O(n), dodatna memorija O(1).

pub fn valid_ip_address(query_ip: String) -> String {
    fn scan(text: &[u8]) -> Option<&'static str> {
        // Prvi razdvajač odredi vrstu; 0 znači da ga još nije bilo.
        let mut kind = 0;
        let mut closed = 0;
        // Trenutni deo: dužina, vrednost, i ima li slova a do f.
        let (mut len, mut value, mut letters) = (0_u32, 0_u32, false);
        for &byte in text {
            match byte {
                b'0'..=b'9' => {
                    len += 1;
                    value = value * 10 + u32::from(byte - b'0');
                }
                b'a'..=b'f' | b'A'..=b'F' => {
                    len += 1;
                    letters = true;
                }
                b'.' | b':' => {
                    if kind != 0 && kind != byte {
                        return None;
                    }
                    kind = byte;
                    if !fits(kind, len, value, letters) {
                        return None;
                    }
                    closed += 1;
                    (len, value, letters) = (0, 0, false);
                }
                _ => return None,
            }
            // Nijedna vrsta nema deo duži od četiri. Izlaz odmah ovde
            // znači i da `value` nikad ne pređe 99.999.
            if len > 4 {
                return None;
            }
        }
        // Iza poslednjeg dela nema razdvajača, pa se zatvara posebno.
        if !fits(kind, len, value, letters) {
            return None;
        }
        match (kind, closed) {
            (b'.', 3) => Some("IPv4"),
            (b':', 7) => Some("IPv6"),
            _ => None,
        }
    }
    /// Da li je završen deo ispravan za datu vrstu adrese?
    fn fits(kind: u8, len: u32, value: u32, letters: bool) -> bool {
        if kind == b':' {
            return len > 0;
        }
        // Broj bez suvišnih nula ima tačno ovoliko cifara. Prazan deo i
        // vodeća nula zato padaju na istom poređenju.
        let digits = 1 + u32::from(value > 9) + u32::from(value > 99);
        !letters && value <= 255 && len == digits
    }
    scan(query_ip.as_bytes()).unwrap_or("Neither").to_string()
}
