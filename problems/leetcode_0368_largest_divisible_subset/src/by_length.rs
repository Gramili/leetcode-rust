//! Grupe po dužini lanca: traži delioca prvo među najdužim lancima.
//! Vreme O(n²), dodatna memorija O(n).

pub fn largest_divisible_subset(mut nums: Vec<i32>) -> Vec<i32> {
    // Od manjeg ka većem, jer veći broj ne može da deli manji.
    nums.sort_unstable();

    // U groups[k] su brojevi čiji najduži lanac ima k + 1 članova, svaki
    // sa mestom svog prethodnika u grupi ispod.
    let mut groups: Vec<Vec<(i32, usize)>> = Vec::new();

    for x in nums {
        // Mesto u grupi `group` na kom je prvi delilac broja x. Delilac
        // manji od x je najviše polovina, a grupa je uređena.
        let find = |group: &Vec<(i32, usize)>| {
            let mut small = group.iter().take_while(|(y, _)| *y <= x / 2);
            small.position(|(y, _)| x % y == 0)
        };

        // Od najdužih lanaca naniže: prvi nađeni delilac je najbolji.
        let (mut level, mut previous) = (0, 0);
        for (k, group) in groups.iter().enumerate().rev() {
            if let Some(at) = find(group) {
                (level, previous) = (k + 1, at);
                break;
            }
        }

        // Lanac duži od svih do sada otvara novu grupu.
        if level == groups.len() {
            groups.push(Vec::new());
        }
        groups[level].push((x, previous));
    }

    // Bilo koji član najviše grupe, pa po jedan iz svake grupe ispod.
    let mut at = 0;
    let mut answer = Vec::with_capacity(groups.len());
    for group in groups.iter().rev() {
        let (x, previous) = group[at];
        answer.push(x);
        at = previous;
    }
    answer
}
