use std::thread;
use std::time::Duration;

fn job(attempt: usize, text: &str) -> String {
    // Prva dva puta namerno ne uspe.
    assert!(attempt == 3, "pokušaj {attempt} nije uspeo");
    format!("{text} {attempt}")
}

pub fn run(text: &str) -> String {
    for attempt in 1..=3 {
        let try_once = || job(attempt, text);
        let done = thread::scope(|scope| scope.spawn(try_once).join());
        if let Ok(answer) = done {
            return answer;
        }
        // Svaki sledeći put čeka duže.
        thread::sleep(Duration::from_millis(10 * attempt as u64));
    }
    String::from("odustajem")
}
