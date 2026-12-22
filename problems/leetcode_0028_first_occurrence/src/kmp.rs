//! Knut-Moris-Prat: posle neuspeha zadrži ono što je već pročitano.
//! Vreme O(m + n), dodatna memorija O(m).

pub fn str_str(haystack: String, needle: String) -> i32 {
    let word = needle.as_bytes();

    // border[i]: dužina najdužeg početka reči koji je istovremeno i kraj
    // dela word[..=i], a da to nije ceo taj deo.
    let mut border = vec![0; word.len()];
    let mut len = 0;
    for i in 1..word.len() {
        // Početak dužine len ne može da se produži; probaj sledeći kraći.
        while len > 0 && word[i] != word[len] {
            len = border[len - 1];
        }
        if word[i] == word[len] {
            len += 1;
        }
        border[i] = len;
    }

    // Isti postupak, samo se sada reč poredi sa tekstom.
    let mut matched = 0;
    for (i, byte) in haystack.bytes().enumerate() {
        // Mesto u tekstu stoji, a reč se pomera udesno.
        while matched > 0 && byte != word[matched] {
            matched = border[matched - 1];
        }
        if byte == word[matched] {
            matched += 1;
        }
        if matched == word.len() {
            return (i + 1 - matched) as i32;
        }
    }
    -1
}
