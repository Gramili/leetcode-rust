//! Polovljenje po odgovoru: za zadato početno zdravlje provera unapred
//! je laka. Vreme O(m · n · log H), memorija O(n).

pub fn calculate_minimum_hp(dungeon: Vec<Vec<i32>>) -> i32 {
    /// Da li se sa ovim početnim zdravljem stiže do princeze živ?
    fn survives(dungeon: &[Vec<i32>], start: i32) -> bool {
        let cols = dungeon[0].len();
        // Najviše zdravlje sa kojim se iz polja reda iznad izlazi.
        // Nula znači: dovde niko ne stiže živ.
        let mut health = vec![0; cols];
        health[0] = start;
        for row in dungeon {
            let mut left = 0;
            for (above, &value) in health.iter_mut().zip(row) {
                let before = left.max(*above);
                // Mrtav vitez ne sme da oživi na čarobnoj kugli.
                left = if before > 0 {
                    (before + value).max(0)
                } else {
                    0
                };
                *above = left;
            }
        }
        health[cols - 1] > 0
    }

    // Sa low - 1 se sigurno ne stiže, a sa high sigurno da: toliko
    // izdrži i put na kom je svako polje jednako najgorem.
    let worst = dungeon.iter().flatten().fold(0, |w, &v| w.min(v));
    let steps = (dungeon.len() + dungeon[0].len() - 1) as i32;
    let (mut low, mut high) = (1, 1 - worst * steps);
    while low < high {
        let middle = low + (high - low) / 2;
        if survives(&dungeon, middle) {
            // Dovoljno je, ali možda može i manje.
            high = middle;
        } else {
            // Premalo, a sa njim i sve ispod.
            low = middle + 1;
        }
    }
    low
}
