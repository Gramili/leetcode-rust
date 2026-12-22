//! Hipov algoritam: svaki sledeći redosled je samo jednu zamenu daleko.
//! Vreme O(n · n!), dodatna memorija O(n).

pub fn permute(mut nums: Vec<i32>) -> Vec<Vec<i32>> {
    let n = nums.len();
    // Broj redosleda se zna unapred: n!.
    let mut found = Vec::with_capacity((1..=n).product());
    found.push(nums.clone());

    // turns[i] kaže koliko puta je mesto i već dobilo nov broj.
    // Svih i + 1 brojeva levog dela prođe kroz njega za i zamena.
    let mut turns = vec![0; n];
    let mut i = 1;
    while i < n {
        if turns[i] == i {
            // Mesto i je videlo sve. Brojač kreće ispočetka, a na redu
            // je mesto desno od njega.
            turns[i] = 0;
            i += 1;
            continue;
        }
        // Neparno mesto uzima redom, a parno uvek sa početka.
        let from = if i % 2 == 1 { turns[i] } else { 0 };
        nums.swap(from, i);
        found.push(nums.clone());
        turns[i] += 1;
        // Sa novim brojem na mestu i ponovo se vrti sve levo od njega.
        i = 1;
    }
    found
}
