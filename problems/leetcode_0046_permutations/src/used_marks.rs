//! Vraćanje unazad: na svako mesto dolazi svaki broj koji još nije uzet.
//! Vreme O(n · n!), dodatna memorija O(n).

pub fn permute(nums: Vec<i32>) -> Vec<Vec<i32>> {
    /// Dopunjava chosen neuzetim brojevima, na sve načine.
    fn extend(
        nums: &[i32],
        used: &mut [bool], // koji su brojevi već uzeti
        chosen: &mut Vec<i32>,
        found: &mut Vec<Vec<i32>>,
    ) {
        if chosen.len() == nums.len() {
            // Spisak se i dalje menja, pa u rezultat ide njegova kopija.
            found.push(chosen.clone());
            return;
        }
        for i in 0..nums.len() {
            // Ovaj broj već stoji na nekom od ranijih mesta.
            if used[i] {
                continue;
            }
            used[i] = true;
            chosen.push(nums[i]);
            extend(nums, used, chosen, found);
            // Vrati i oznaku i spisak, da sledeći izbor krene od istog.
            chosen.pop();
            used[i] = false;
        }
    }

    // Broj redosleda se zna unapred: n!.
    let mut found = Vec::with_capacity((1..=nums.len()).product());
    let mut chosen = Vec::with_capacity(nums.len());
    let mut used = vec![false; nums.len()];
    extend(&nums, &mut used, &mut chosen, &mut found);
    found
}
