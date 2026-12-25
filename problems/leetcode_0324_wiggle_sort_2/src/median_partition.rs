//! Nađi medijanu, pa niz podeli na veće, jednake i manje, ali redom
//! 1, 3, 5, ..., 0, 2, 4, ... umesto 0, 1, 2, ...

/// O(n), u mestu.
pub fn wiggle_sort(nums: &mut Vec<i32>) {
    let n = nums.len();
    if n < 2 {
        return;
    }
    let peaks = n / 2;
    let median = *nums.select_nth_unstable(peaks).1;
    // k-to mesto po redu: prvo svi vrhovi, pa sve doline
    let place = |k: usize| {
        if k < peaks {
            2 * k + 1
        } else {
            2 * (k - peaks)
        }
    };

    // Po tom redu: [0, low) su veći, [low, mid) jednaki medijani,
    // [mid, high) nepregledani, a od high do kraja manji.
    let (mut low, mut mid, mut high) = (0, 0, n);
    while mid < high {
        let x = nums[place(mid)];
        if x > median {
            // sa mesta low stiže jednak ili on sam, već pregledan
            nums.swap(place(low), place(mid));
            low += 1;
            mid += 1;
        } else if x < median {
            // odavde stiže nepregledan broj, pa mid ostaje
            high -= 1;
            nums.swap(place(mid), place(high));
        } else {
            mid += 1;
        }
    }
}
