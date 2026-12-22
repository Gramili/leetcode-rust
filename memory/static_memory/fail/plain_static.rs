static CALLS: usize = 0;

pub fn run(n: usize) -> usize {
    // Dve niti bi mogle da upisuju u isto mesto odjednom.
    CALLS += n;
    CALLS
}
