//! Repovi: za svaku dužinu najmanji mogući poslednji član, uz binarnu pretragu.

/// Repovi su uvek uređeni, pa se mesto za novi broj nalazi u O(log n).
pub fn length_of_lis(nums: Vec<i32>) -> i32 {
    // tails[k] je najmanji kraj rastućeg podniza dužine k + 1
    // više od n ih ne može biti, pa se memorija uzima samo jednom
    let mut tails: Vec<i32> = Vec::with_capacity(nums.len());
    for x in nums {
        // koliko repova je strogo manje: toliko dug podniz x nastavlja
        let at = tails.partition_point(|&tail| tail < x);
        if at == tails.len() {
            // veći je od svih, pa postoji podniz duži nego do sada
            tails.push(x);
        } else {
            // ista dužina, ali manji ili jednak kraj
            tails[at] = x;
        }
    }
    tails.len() as i32
}
