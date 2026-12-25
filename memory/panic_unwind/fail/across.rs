use std::panic::catch_unwind;

struct Report {
    count: u32,
    sum: u32,
}

fn add(report: &mut Report, text: &str) {
    report.count += 1;
    // Između ova dva koraka izveštaj nije tačan.
    let Ok(n) = text.parse::<u32>() else {
        panic!("nije broj")
    };
    report.sum += n;
}

pub fn run(text: &str) -> String {
    let mut report = Report { count: 2, sum: 8 };
    let failed = catch_unwind(|| add(&mut report, text)).is_err();
    // Prosek se računa i posle uhvaćene panike.
    format!("{failed} {}", report.sum / report.count)
}
