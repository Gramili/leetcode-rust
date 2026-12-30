//! Sva vremena: za svih 720 se prebroji koliko bi lampica svetlelo.

pub fn read_binary_watch(turned_on: i32) -> Vec<String> {
    let mut times = Vec::new();
    // Granice petlji su pravila sata, pa nemoguće vreme i ne nastaje.
    for hour in 0..12_u32 {
        for minute in 0..60_u32 {
            // Lampica svetli za svaku jedinicu u binarnom zapisu.
            let lit = hour.count_ones() + minute.count_ones();
            if lit as i32 == turned_on {
                // Sat ide bez nule ispred, a minuti uvek sa dve cifre.
                times.push(format!("{hour}:{minute:02}"));
            }
        }
    }
    times
}
