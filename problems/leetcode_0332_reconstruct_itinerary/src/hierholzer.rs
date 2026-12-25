//! Hirholcerov postupak: leti dok može, a zapisuje se pri povratku.

/// Aerodrom ulazi u zapis tek kad su sve karte sa njega potrošene.
pub fn find_itinerary(tickets: Vec<Vec<String>>) -> Vec<String> {
    // tri slova u jedan broj; veći broj je i kasnije po abecedi
    let number = |s: &str| s.bytes().fold(0, |n, b| n << 8 | u32::from(b));
    let name = |n: u32| {
        let [_, a, b, c] = n.to_be_bytes();
        String::from_iter([a, b, c].map(char::from))
    };

    let mut sorted: Vec<(u32, u32)> = tickets
        .iter()
        .map(|t| (number(&t[0]), number(&t[1])))
        .collect();
    sorted.sort_unstable();
    // karte sa istog aerodroma su zajedno; ovo je mesto prve od njih
    let first_from = |at: u32| sorted.partition_point(|t| t.0 < at);
    // na mestu prve karte aerodroma piše koja je sledeća nepotrošena
    let mut next: Vec<usize> = (0..=sorted.len()).collect();

    let jfk = number("JFK");
    let mut path = vec![(jfk, first_from(jfk))];
    let mut route = Vec::with_capacity(sorted.len() + 1);
    while let Some(&(at, first)) = path.last() {
        match sorted.get(next[first]) {
            // ima još karata odavde: leti dalje
            Some(&(from, to)) if from == at => {
                next[first] += 1;
                path.push((to, first_from(to)));
            }
            // nema više: iza ovog mesta dolazi samo ono što je već u zapisu
            _ => {
                path.pop();
                route.push(name(at));
            }
        }
    }
    route.reverse();
    route
}
