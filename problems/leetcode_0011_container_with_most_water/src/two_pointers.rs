//! Dva pokazivača: kreni od najšireg para i uvek pomeri nižu liniju.
//! Vreme O(n), dodatna memorija O(1). Ovo je izabrano rešenje.

pub fn max_area(height: Vec<i32>) -> i32 {
    // Najširi mogući par: prva i poslednja linija.
    let (mut left, mut right) = (0, height.len() - 1);
    let mut best = 0;

    while left < right {
        let (a, b) = (height[left], height[right]);
        let width = (right - left) as i32;
        best = best.max(width * a.min(b));

        // Niža linija je sa ovim parom dala najviše što može: svaki drugi
        // njen par je uži, a voda ni tada ne može da bude viša od nje.
        // Zato se više ne gleda. Kod jednakih je svejedno koja ide.
        if a < b {
            left += 1;
        } else {
            right -= 1;
        }
    }

    best
}
