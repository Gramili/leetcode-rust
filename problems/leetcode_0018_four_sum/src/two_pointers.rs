//! Sortiranje, dva prva broja petljama, ostala dva pokazivačima, uz rano
//! odsecanje. Vreme O(n³), dodatna memorija O(1) bez rezultata.

use std::cmp::Ordering;

pub fn four_sum(nums: Vec<i32>, target: i32) -> Vec<Vec<i32>> {
    // Širi tip od početka: zbir četiri broja ne mora da stane u i32.
    let mut nums: Vec<i64> = nums.into_iter().map(i64::from).collect();
    nums.sort_unstable();

    let target = i64::from(target);
    let n = nums.len();
    let mut result = Vec::new();

    // Dok ima mesta za još tri broja; kraći niz nema nijedan krug.
    for i in 0..n.saturating_sub(3) {
        if i > 0 && nums[i] == nums[i - 1] {
            continue; // isti prvi broj, iste četvorke
        }
        // Četiri najmanja od mesta i su već previše: kraj.
        if nums[i..i + 4].iter().sum::<i64>() > target {
            break;
        }
        // Ni tri najveća nisu dovoljna: ovaj prvi broj je premali.
        if nums[i] + nums[n - 3..].iter().sum::<i64>() < target {
            continue;
        }

        for j in i + 1..n - 2 {
            if j > i + 1 && nums[j] == nums[j - 1] {
                continue; // isti drugi broj uz isti prvi
            }
            // Ista dva odsecanja, sada za zbir prva dva broja.
            let two = nums[i] + nums[j];
            if two + nums[j + 1] + nums[j + 2] > target {
                break;
            }
            if two + nums[n - 2] + nums[n - 1] < target {
                continue;
            }

            let (mut l, mut r) = (j + 1, n - 1);
            while l < r {
                match (two + nums[l] + nums[r]).cmp(&target) {
                    Ordering::Less => l += 1,
                    Ordering::Greater => r -= 1,
                    Ordering::Equal => {
                        let four = [nums[i], nums[j], nums[l], nums[r]];
                        // Brojevi su stigli kao i32, pa se i vraćaju tako.
                        result.push(four.map(|x| x as i32).to_vec());
                        l += 1;
                        while l < r && nums[l] == nums[l - 1] {
                            l += 1;
                        }
                    }
                }
            }
        }
    }

    result
}
