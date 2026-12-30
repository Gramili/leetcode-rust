//! Polovi raspon mogućih odgovora, a svaku granicu proveri punjenjem redom.

/// Najmanja granica sa kojom je dovoljno najviše `k` delova.
pub fn split_array(nums: Vec<i32>, k: i32) -> i32 {
    // Ok: dovoljno je k delova, i toliki je najteži među njima.
    // Err: nije, a toliko bi najmanje trebalo da punjenje krene drugačije.
    let fill = |limit: i32| -> Result<i32, i32> {
        let (mut parts, mut sum, mut heaviest) = (1, 0, 0);
        let mut needed = i32::MAX;
        for &x in &nums {
            if sum + x > limit {
                needed = needed.min(sum + x);
                heaviest = heaviest.max(sum);
                parts += 1;
                if parts > k {
                    return Err(needed); // ostatak to ne može da popravi
                }
                sum = 0;
            }
            sum += x;
        }
        Ok(heaviest.max(sum))
    };

    let total: i32 = nums.iter().sum();
    let largest = nums.iter().copied().max().unwrap_or(0);
    // ravnomerna podela, zaokružena naviše
    let share = (total + k - 1) / k;
    // odgovor nije manji ni od najvećeg broja ni od proseka
    let mut low = largest.max(share);
    // a prosek i još jedan broj su uvek dovoljni
    let mut high = total.min(share + largest);
    while low < high {
        let middle = low + (high - low) / 2;
        match fill(middle) {
            Ok(heaviest) => high = heaviest, // može, možda i sa manje
            Err(needed) => low = needed,     // sve ispod toga je premalo
        }
    }
    low
}
