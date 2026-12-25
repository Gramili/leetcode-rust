//! Cifra po cifra: pamte se sva mesta sa kojih najbolji početak može dalje.

/// Mesto je par (i, j): koliko je potrošeno od prvog i od drugog niza.
pub fn max_number(nums1: Vec<i32>, nums2: Vec<i32>, k: i32) -> Vec<i32> {
    /// Za svaku cifru mesto prve veće desno od nje, ili dužina niza.
    fn next_larger(nums: &[i32]) -> Vec<usize> {
        let mut larger = vec![nums.len(); nums.len()];
        for i in (0..nums.len()).rev() {
            let mut at = i + 1;
            while at < nums.len() && nums[at] <= nums[i] {
                at = larger[at]; // sve između je još manje
            }
            larger[i] = at;
        }
        larger
    }

    /// Prva među najvećim ciframa u narednih `room` od `from`: cifra i
    /// mesto iza nje. Bez ijedne cifre vraća -1, manje od svake.
    fn peak(nums: &[i32], larger: &[usize], from: usize, room: usize) -> (i32, usize) {
        let end = nums.len().min(from + room);
        if from >= end {
            return (-1, end);
        }
        let mut at = from;
        // cifra se u svakom skoku poveća, pa ih je najviše devet
        while larger[at] < end {
            at = larger[at];
        }
        (nums[at], at + 1)
    }

    let (larger1, larger2) = (next_larger(&nums1), next_larger(&nums2));
    let total = nums1.len() + nums2.len();
    let mut answer = Vec::with_capacity(k as usize);
    // i raste, a j opada: nijedan par nije u svemu bolji od drugog
    let mut front = vec![(0, 0)];
    let (mut from1, mut from2) = (Vec::new(), Vec::new());

    for missing in (0..k as usize).rev() {
        // posle ove cifre mora da ostane bar `missing` neiskorišćenih
        let limit = total - missing;
        let mut digit = -1;
        for &(i, j) in &front {
            let room = limit - i - j;
            let (digit1, after1) = peak(&nums1, &larger1, i, room);
            let (digit2, after2) = peak(&nums2, &larger2, j, room);
            let best = digit1.max(digit2);
            if best > digit {
                // veća cifra poništava sve što je nađeno za manju
                digit = best;
                from1.clear();
                from2.clear();
            }
            // iz oba niza može da stigne ista cifra; tada ostaju obe
            if digit1 == digit {
                from1.push((after1, j));
            }
            if digit2 == digit {
                from2.push((i, after2));
            }
        }
        answer.push(digit);

        // oba spiska su uređena po i, pa se spajaju u jednom prolazu
        front.clear();
        let (mut a, mut b) = (&from1[..], &from2[..]);
        loop {
            let first = if b.is_empty() || (!a.is_empty() && a[0] <= b[0]) {
                &mut a
            } else {
                &mut b
            };
            let Some((&(i, j), rest)) = first.split_first() else {
                break; // oba su prazna
            };
            *first = rest;
            match front.last_mut() {
                // prethodni nije dalje ni u jednom nizu, pa ovaj ne treba
                Some((_, least)) if *least <= j => {}
                Some((same, least)) if *same == i => *least = j,
                _ => front.push((i, j)),
            }
        }
        from1.clear();
        from2.clear();
    }
    answer
}
