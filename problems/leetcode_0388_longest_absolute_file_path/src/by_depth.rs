//! Niz dužina po dubini: nov folder prepiše starog sa iste dubine.
//! Jedan prolaz kroz znakove. Vreme O(n), dodatna memorija O(d).

pub fn length_longest_path(input: String) -> i32 {
    // before[d]: koliko znakova stoji ispred imena na dubini d, sa kosim
    // crtama. Ispred korena nema ničega.
    let mut before = vec![0];
    let mut longest = 0;
    // Šta je do sada pročitano od tekućeg reda.
    let (mut depth, mut length, mut is_file) = (0, 0, false);
    // Dodat prelom na kraju zatvara i poslednji red.
    for byte in input.bytes().chain([b'\n']) {
        match byte {
            b'\t' => depth += 1,
            b'\n' => {
                let path = before[depth] + length;
                if is_file {
                    longest = longest.max(path);
                } else if depth + 1 < before.len() {
                    // Raniji folder sa ove dubine više nikom nije predak.
                    before[depth + 1] = path + 1;
                } else {
                    before.push(path + 1);
                }
                // Sledeći red kreće od nule.
                (depth, length, is_file) = (0, 0, false);
            }
            _ => {
                length += 1;
                is_file |= byte == b'.';
            }
        }
    }
    longest
}
