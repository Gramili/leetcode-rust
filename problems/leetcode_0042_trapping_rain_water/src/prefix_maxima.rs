//! Najviše levo se izračuna unapred za sva mesta, najviše desno usput.
//! Vreme O(n), dodatna memorija O(n).

pub fn trap(height: Vec<i32>) -> i32 {
    // left[i] je najviši stub od početka do mesta i.
    let left: Vec<i32> = height
        .iter()
        .scan(0, |top, &h| {
            *top = (*top).max(h);
            Some(*top)
        })
        .collect();

    // Zdesna nalevo: za desnu ivicu je dovoljan jedan broj.
    let mut right = 0;
    let mut water = 0;
    for (&h, &left) in height.iter().zip(&left).rev() {
        right = right.max(h);
        water += left.min(right) - h;
    }
    water
}
