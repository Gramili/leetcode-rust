//! Skok za jednu kopiju, pa za 2, 4, 8...; n1 se sastavi od stepena dvojke.

/// Koliko puta se s2, ponovljen n2 puta, vadi iz s1 ponovljenog n1 puta.
pub fn get_max_repetitions(s1: String, n1: i32, s2: String, n2: i32) -> i32 {
    let (s1, s2) = (s1.as_bytes(), s2.as_bytes());
    let len = s2.len();
    // jump[p]: koliko slova uzme jedna kopija ako se prvo čeka slovo p
    let mut jump: Vec<usize> = (0..len)
        .map(|start| {
            let (mut place, mut count) = (start, 0);
            for &letter in s1 {
                if letter == s2[place] {
                    count += 1;
                    place += 1;
                    if place == len {
                        place = 0;
                    }
                }
            }
            count
        })
        .collect();
    let (mut total, mut left) = (0, n1);
    loop {
        // neparan ostatak: skok ove veličine ulazi u zbir
        if left % 2 == 1 {
            total += jump[total % len];
        }
        left /= 2;
        if left == 0 {
            return (total / len) as i32 / n2;
        }
        // dvostruki skok: prvi, pa još jedan odande gde je prvi stao
        let twice = |p: usize| jump[p] + jump[(p + jump[p]) % len];
        jump = (0..len).map(twice).collect();
    }
}
