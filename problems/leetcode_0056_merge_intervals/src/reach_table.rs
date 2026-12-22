//! Tabela po mestima: dokle najdalje stiže interval koji tu počinje.
//! Vreme O(n + h), dodatna memorija O(h), gde je h najveći početak.

pub fn merge(mut intervals: Vec<Vec<i32>>) -> Vec<Vec<i32>> {
    let Some(last) = intervals.iter().map(|it| it[0]).max() else {
        return Vec::new();
    };

    // -1 znači da na tom mestu ne počinje nijedan interval.
    let mut reach = vec![-1; last as usize + 1];
    for it in &intervals {
        // Od više njih sa istim početkom važan je samo najduži.
        let far = &mut reach[it[0] as usize];
        *far = it[1].max(*far);
    }

    // Tabela se čita redom, pa počeci sami dolaze po veličini. Spojeni se
    // upisuju preko ulaza; prvih count je gotovo.
    let mut count = 0;
    for (start, end) in (0..).zip(reach) {
        if end < 0 {
            continue;
        }
        match intervals[..count].last_mut() {
            // Počinje pre kraja poslednjeg, ili baš na njemu: produži ga.
            Some(group) if start <= group[1] => group[1] = group[1].max(end),
            // Između je rupa, ili je ovo prvi: počinje nova celina.
            _ => {
                intervals[count].copy_from_slice(&[start, end]);
                count += 1;
            }
        }
    }
    intervals.truncate(count);
    intervals
}
