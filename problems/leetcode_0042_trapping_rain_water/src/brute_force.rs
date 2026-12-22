//! Za svaki stub nađi najviši levo i najviši desno od njega.
//! Vreme O(n²), dodatna memorija O(1).

pub fn trap(height: Vec<i32>) -> i32 {
    let mut water = 0;

    for (i, &h) in height.iter().enumerate() {
        // Obe strane uključuju i sam stub, pa nijedna nije prazna i
        // razlika na kraju nije negativna.
        let left = height[..=i].iter().max().unwrap();
        let right = height[i..].iter().max().unwrap();

        // Voda stoji do niže od dve ivice, umanjeno za sam stub.
        water += left.min(right) - h;
    }
    water
}
