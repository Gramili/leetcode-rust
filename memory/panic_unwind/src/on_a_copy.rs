use std::panic::catch_unwind;

#[derive(Clone, Copy)]
struct Report {
    count: u32,
    sum: u32,
}

/// Dobija svoj izveštaj i vraća nov.
fn add(mut report: Report, text: &str) -> Report {
    report.count += 1;
    let Ok(n) = text.parse::<u32>() else {
        panic!("nije broj")
    };
    report.sum += n;
    report
}

pub fn run(text: &str) -> String {
    let old = Report { count: 2, sum: 8 };
    let result = catch_unwind(|| add(old, text));
    let failed = result.is_err();
    // Ako je posao pao, ostaje stari izveštaj.
    let now = result.unwrap_or(old);
    format!("{failed} {}", now.sum / now.count)
}
