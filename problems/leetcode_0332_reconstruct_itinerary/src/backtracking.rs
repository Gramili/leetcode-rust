//! Isprobavanje: najmanja karta prvo, a kad se zaglavi, korak nazad.

/// Prvi put koji potroši sve karte je i najmanji, jer se bira po abecedi.
pub fn find_itinerary(tickets: Vec<Vec<String>>) -> Vec<String> {
    // true znači da su od poslednjeg aerodroma potrošene sve karte
    fn fly<'a>(
        tickets: &[(&'a str, &'a str)],
        used: &mut [bool],
        route: &mut Vec<&'a str>,
    ) -> bool {
        if route.len() > tickets.len() {
            return true;
        }
        let at = route[route.len() - 1];
        // karte sa istog aerodroma stoje zajedno, po odredištu
        let start = tickets.partition_point(|t| t.0 < at);
        let mut failed = "";
        for (i, &(from, to)) in tickets.iter().enumerate().skip(start) {
            if from != at {
                break;
            }
            // druga karta za isto mesto bi propala na isti način
            if used[i] || to == failed {
                continue;
            }
            used[i] = true;
            route.push(to);
            if fly(tickets, used, route) {
                return true;
            }
            // odavde se ne može do kraja: karta se vraća
            route.pop();
            used[i] = false;
            failed = to;
        }
        false
    }

    let mut sorted: Vec<(&str, &str)> = tickets
        .iter()
        .map(|t| (t[0].as_str(), t[1].as_str()))
        .collect();
    sorted.sort_unstable();
    let mut used = vec![false; sorted.len()];
    let mut route = Vec::with_capacity(sorted.len() + 1);
    route.push("JFK");
    fly(&sorted, &mut used, &mut route);
    route.into_iter().map(String::from).collect()
}
