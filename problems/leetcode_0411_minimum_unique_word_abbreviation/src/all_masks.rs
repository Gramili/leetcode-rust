//! Maske razlika: svaka reč rečnika postaje jedan broj, a svaki izbor slova
//! se proverava presekom.

pub fn min_abbreviation(target: String, dictionary: Vec<String>) -> String {
    let word = target.as_bytes();
    let n = word.len();

    // Bit i je upaljen gde se reč razlikuje od target na mestu i.
    let difference = |other: &String| {
        let pairs = other.bytes().zip(word).enumerate();
        pairs.fold(0_u32, |d, (i, (a, &b))| d | u32::from(a != b) << i)
    };
    // Skraćenica određuje dužinu reči, pa ostale dužine nikad ne smetaju.
    let same_length = dictionary.iter().filter(|w| w.len() == n);
    let diffs: Vec<u32> = same_length.map(difference).collect();

    let all = (1_u32 << n) - 1;
    let length = |kept: u32| {
        let hidden = all & !kept;
        // početak grupe: slovo je sakriveno, a ono pre njega nije
        let groups = hidden & !(hidden << 1);
        kept.count_ones() + groups.count_ones()
    };

    // Cela reč uvek vredi, jer je zadatak ne stavlja u rečnik.
    let (mut best, mut shortest) = (all, n as u32);
    for kept in 0..all {
        let now = length(kept);
        // Dužina je dva brojanja bitova, a rečnik može da ima hiljadu
        // reči, pa se ona proverava prva.
        if now < shortest && diffs.iter().all(|d| d & kept != 0) {
            (best, shortest) = (kept, now);
        }
    }

    // Tekst se pravi samo jednom, za pobednika.
    let (mut text, mut run) = (String::new(), 0);
    for (i, letter) in target.chars().enumerate() {
        if best >> i & 1 == 0 {
            run += 1;
            continue;
        }
        if run > 0 {
            text += &run.to_string();
            run = 0;
        }
        text.push(letter);
    }
    if run > 0 {
        text += &run.to_string();
    }
    text
}
