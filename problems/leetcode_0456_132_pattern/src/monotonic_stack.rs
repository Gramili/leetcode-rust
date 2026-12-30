//! Zdesna nalevo; najveći broj skinut sa steka je najbolja „dvojka“.
//! Vreme O(n), dodatna memorija O(1): stek je u pročitanom delu niza.

pub fn find132pattern(mut nums: Vec<i32>) -> bool {
    // Na steku su brojevi koji još nemaju većeg levo od sebe, najmanji na
    // vrhu. Zauzima nums[top..]; brojeva na njemu nikad nema više nego
    // pročitanih, pa se ne piše preko onoga što tek treba pročitati.
    let mut top = nums.len();
    // Najveći broj za koji je veći levo od njega već nađen.
    let mut two: Option<i32> = None;
    for i in (0..nums.len()).rev() {
        let x = nums[i];
        // Manji od dvojke: x je „jedan“, a „tri“ stoji između njih.
        // None je manje od svakog Some, pa bez dvojke ovo ne prolazi.
        if Some(x) < two {
            return true;
        }
        // x je veći od vrha, dakle „tri“ za njega. Skidaju se od
        // najmanjeg, pa poslednji skinut ostaje najveći.
        while top < nums.len() && nums[top] < x {
            two = Some(nums[top]);
            top += 1;
        }
        // Stavljanje na stek: vrh se pomera za jedno mesto levo.
        top -= 1;
        nums[top] = x;
    }
    false
}
