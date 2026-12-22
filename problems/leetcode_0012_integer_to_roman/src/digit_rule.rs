//! Pravilo po cifri: svako decimalno mesto ima znak za jedan, pet i deset.
//! Mesta su najviše četiri, pa je vreme O(1), kao i dodatna memorija.

pub fn int_to_roman(num: i32) -> String {
    let mut roman = String::new();

    // Za svako mesto: koliko vredi i kojim slovima se piše 1, 5 i 10.
    // Za hiljade 5 i 10 ne postoje. Broj je najviše 3999, pa ni ne treba.
    for (place, one, five, ten) in [
        (1000, 'M', '?', '?'),
        (100, 'C', 'D', 'M'),
        (10, 'X', 'L', 'C'),
        (1, 'I', 'V', 'X'),
    ] {
        // Cifra na tom mestu. Na ostalim mestima se ponavlja isti oblik.
        match num / place % 10 {
            // Četiri je pet manje jedan: manji znak ide ispred većeg.
            4 => roman.extend([one, five]),
            9 => roman.extend([one, ten]),
            // Ostale su: možda pet, pa do tri puta jedan.
            digit => {
                if digit >= 5 {
                    roman.push(five);
                }
                for _ in 0..digit % 5 {
                    roman.push(one);
                }
            }
        }
    }

    roman
}
