//! Flerijev postupak: pre svakog leta proveri da se ostatku može prići.

/// Karta se troši samo ako se posle nje stiže do svih preostalih.
pub fn find_itinerary(tickets: Vec<Vec<String>>) -> Vec<String> {
    // koliko se nepotrošenih karata može doseći sa aerodroma `from`
    fn reachable(tickets: &[(&str, &str)], used: &[bool], from: &str) -> usize {
        let mut seen = vec![false; tickets.len()];
        let mut waiting = vec![from];
        let mut found = 0;
        while let Some(at) = waiting.pop() {
            let start = tickets.partition_point(|t| t.0 < at);
            for i in start..tickets.len() {
                // tuđa karta, ili aerodrom koji je već pregledan
                if tickets[i].0 != at || seen[i] {
                    break;
                }
                seen[i] = true;
                if !used[i] {
                    found += 1;
                    waiting.push(tickets[i].1);
                }
            }
        }
        found
    }

    let mut sorted: Vec<(&str, &str)> = tickets
        .iter()
        .map(|t| (t[0].as_str(), t[1].as_str()))
        .collect();
    sorted.sort_unstable();
    let n = sorted.len();
    let mut used = vec![false; n];
    let mut route = vec!["JFK"];
    for left in (0..n).rev() {
        let at = route[route.len() - 1];
        let start = sorted.partition_point(|t| t.0 < at);
        let mut options = (start..n)
            .take_while(|&i| sorted[i].0 == at)
            .filter(|&i| !used[i]);
        let first = options.next().expect("zadatak garantuje put");
        let second = options.next();
        // proba: karta `first` je potrošena, stiže li se do svih ostalih?
        used[first] = true;
        let chosen = match second {
            // najviše jedna karta je pogrešna, pa je sledeća sigurno dobra
            Some(other) if reachable(&sorted, &used, sorted[first].1) < left => other,
            // jedina karta se ne proverava: izbora ionako nema
            _ => first,
        };
        used[first] = false;
        used[chosen] = true;
        route.push(sorted[chosen].1);
    }
    route.into_iter().map(String::from).collect()
}
