//! Nađi najviši stub, pa napuni levu i desnu stranu do njega.
//! Vreme O(n), dodatna memorija O(1).

pub fn trap(height: Vec<i32>) -> i32 {
    /// Voda iznad stubova kad se od ivice ide ka najvišem.
    fn fill<'a>(side: impl Iterator<Item = &'a i32>) -> i32 {
        let mut top = 0;
        let mut water = 0;
        for &h in side {
            // Nivo je najviši stub do sada; niži od njega je pod vodom.
            top = top.max(h);
            water += top - h;
        }
        water
    }

    // Najviši stub je ivica za obe strane. Ako ih je više, dobar je
    // bilo koji: između dva najviša nivo je ionako njihova visina.
    let highest = (0..height.len()).max_by_key(|&i| height[i]).unwrap_or(0);

    fill(height[..highest].iter()) + fill(height[highest..].iter().rev())
}
