pub fn run(n: usize) -> usize {
    let mut v: Vec<usize> = (1..=n).collect();
    v.truncate(n / 2);
    // Višak se vraća, do poslednjeg mesta.
    v.shrink_to_fit();
    // Pun niz: već prvi sledeći broj traži veći blok.
    v.push(90);
    v.capacity()
}
