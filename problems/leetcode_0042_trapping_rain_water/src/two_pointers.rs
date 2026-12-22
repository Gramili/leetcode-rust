//! Sa oba kraja ka sredini; pomera se strana sa nižim stubom.
//! Vreme O(n), dodatna memorija O(1).

pub fn trap(height: Vec<i32>) -> i32 {
    let (mut left, mut right) = (0, height.len() - 1);
    // Najviši stub pređen sleva, odnosno zdesna.
    let (mut left_top, mut right_top) = (0, 0);
    let mut water = 0;

    while left < right {
        if height[left] < height[right] {
            // Desno postoji viši stub, pa nivo zavisi samo od leve ivice.
            left_top = left_top.max(height[left]);
            water += left_top - height[left];
            left += 1;
        } else {
            // Isto to u ogledalu.
            right_top = right_top.max(height[right]);
            water += right_top - height[right];
            right -= 1;
        }
    }
    water
}
