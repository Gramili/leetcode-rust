//! Tabela: za svaki broj najduži lanac koji se njim završava.
//! Vreme O(n²), dodatna memorija O(n).

pub fn largest_divisible_subset(mut nums: Vec<i32>) -> Vec<i32> {
    // Od manjeg ka većem, jer veći broj ne može da deli manji.
    nums.sort_unstable();

    // Dužina najdužeg lanca do mesta i, i mesto člana pre njega. Prvi
    // član nema prethodnika, pa pokazuje na samog sebe.
    let mut lengths = vec![1; nums.len()];
    let mut previous: Vec<usize> = (0..nums.len()).collect();

    for i in 1..nums.len() {
        for j in 0..i {
            // Prvo jeftino poređenje: deljenje se računa samo kad bi
            // lanac preko mesta j stvarno bio duži od dosadašnjeg.
            if lengths[j] >= lengths[i] && nums[i] % nums[j] == 0 {
                lengths[i] = lengths[j] + 1;
                previous[i] = j;
            }
        }
    }

    // Najduži lanac ne mora da se završi najvećim brojem.
    let Some(mut at) = (0..nums.len()).max_by_key(|&i| lengths[i]) else {
        return Vec::new();
    };

    // Unazad po prethodnicima, onoliko koraka koliko lanac ima članova.
    let mut answer = Vec::with_capacity(lengths[at]);
    for _ in 0..lengths[at] {
        answer.push(nums[at]);
        at = previous[at];
    }
    answer
}
