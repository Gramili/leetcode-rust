//! Minus na mestu v - 1 znači „v postoji“; mesta bez minusa su odgovor.
//! Vreme O(n), dodatna memorija O(1): i odgovor se piše u isti niz.

pub fn find_disappeared_numbers(mut nums: Vec<i32>) -> Vec<i32> {
    for i in 0..nums.len() {
        // Vrednost se čita bez znaka: minus je možda već tuđa oznaka.
        let place = nums[i].unsigned_abs() as usize - 1;

        // Prvo abs, pa minus. Samo okretanje znaka bi kod broja koji se
        // javlja dvaput oznaku skinulo, i on bi izgledao kao da ga nema.
        nums[place] = -nums[place].abs();
    }

    // Prvih `count` polja je odgovor. Nikad ih nema više od pročitanih,
    // pa upis ne može da pokvari oznaku koja tek treba da se pročita.
    let mut count = 0;
    for i in 0..nums.len() {
        let missing = nums[i] > 0;
        // Kandidat se upiše uvek, a ostaje samo ako brojač poraste. Tako
        // procesor nema grananje koje bi pogađao.
        nums[count] = i as i32 + 1;
        count += usize::from(missing);
    }
    nums.truncate(count);
    nums
}
